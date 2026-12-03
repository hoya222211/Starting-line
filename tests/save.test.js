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
