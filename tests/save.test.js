const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function memStorage() {
  const m = {};
  return {
    getItem: k => (k in m ? m[k] : null),
    setItem: (k, v) => { m[k] = String(v); },
    removeItem: k => { delete m[k]; },
    _m: m
  };
}
const broken = {
  getItem() { throw new Error('denied'); },
  setItem() { throw new Error('quota'); },
  removeItem() { throw new Error('denied'); }
};

test('저장 후 불러오면 같은 상태', () => {
  const { LifeSim, GAME_DATA } = load();
  const st = memStorage();
  const s = LifeSim.newGame(9, GAME_DATA);
  assert.strictEqual(LifeSim.saveGame(s, st), true);
  assert.strictEqual(JSON.stringify(LifeSim.loadGame(st)), JSON.stringify(s));
});

test('버전이 다르거나 깨진 저장본은 null 이고 지워진다', () => {
  const { LifeSim } = load();
  const st = memStorage();
  st.setItem('hanbeon.save.v1', JSON.stringify({ version: 0, age: 3 }));
  assert.strictEqual(LifeSim.loadGame(st), null);
  assert.strictEqual(st.getItem('hanbeon.save.v1'), null);
  st.setItem('hanbeon.save.v1', '{깨진');
  assert.strictEqual(LifeSim.loadGame(st), null);
});

test('저장소가 모두 예외를 던져도 게임은 멈추지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = LifeSim.newGame(1, GAME_DATA);
  assert.strictEqual(LifeSim.saveGame(s, broken), false);
  assert.strictEqual(LifeSim.loadGame(broken), null);
  assert.doesNotThrow(() => LifeSim.clearSave(broken));
  assert.doesNotThrow(() => LifeSim.recordEnding('default', 80, broken));
  assert.strictEqual(Object.keys(LifeSim.loadCollection(broken)).length, 0);
});

test('엔딩 도감: 횟수와 최고 나이', () => {
  const { LifeSim } = load();
  const st = memStorage();
  LifeSim.recordEnding('default', 70, st);
  LifeSim.recordEnding('default', 85, st);
  const c = LifeSim.loadCollection(st);
  assert.strictEqual(c.default.count, 2);
  assert.strictEqual(c.default.bestAge, 85);
});

test('clearSave 는 진행 중 저장만 지운다', () => {
  const { LifeSim, GAME_DATA } = load();
  const st = memStorage();
  LifeSim.saveGame(LifeSim.newGame(2, GAME_DATA), st);
  LifeSim.recordEnding('icon', 90, st);
  LifeSim.clearSave(st);
  assert.strictEqual(LifeSim.loadGame(st), null);
  assert.strictEqual(LifeSim.loadCollection(st).icon.count, 1);
});

test('나의 지난 인생: 최근 20개만 남고 총 횟수는 계속 센다 (v0.13)', () => {
  const { LifeSim } = load();
  const st = memStorage();
  assert.strictEqual(JSON.stringify(LifeSim.loadLives(st)), "{\"lives\":[],\"total\":0}");
  for (let i = 0; i < 25; i++) LifeSim.recordLife({ age: i, id: 'default', title: 't', birth: {} }, st);
  const L = LifeSim.loadLives(st);
  assert.strictEqual(L.total, 25);
  assert.strictEqual(L.lives.length, 20);
  assert.strictEqual(L.lives[0].age, 24);   // 최근 순
  assert.strictEqual(JSON.stringify(LifeSim.loadLives(broken)), "{\"lives\":[],\"total\":0}");
});

test('남의 인생 엿보기: 끝까지 살고 엔딩이 나온다 (v0.13)', () => {
  const { LifeSim, GAME_DATA } = load();
  for (let seed = 1; seed <= 30; seed++) {
    const { state, ending } = LifeSim.simulateLife(seed, GAME_DATA);
    assert.strictEqual(state.alive, false);
    assert.ok(ending && ending.title);
  }
});
