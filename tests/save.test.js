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
  // 이어지는 이벤트(진학 → 학과 선택)까지 따라가야 회사원이 나온다
  let chained = 0;
  for (let seed = 1; seed <= 60; seed++) if (LifeSim.simulateLife(seed, GAME_DATA).state.seenEvents.includes('uni_major')) chained++;
  assert.ok(chained > 0, 'uni_major 가 한 번도 안 나옴');
});

test('온라인 요약: 익명 값만, 재산은 정수 순자산 (v0.14)', () => {
  const { LifeSim, GAME_DATA } = load();
  const { state, ending } = LifeSim.simulateLife(3, GAME_DATA);
  const sum = LifeSim.lifeSummary(state, ending.id);
  assert.strictEqual(Object.keys(sum).sort().join(','), 'a,e,g,n,r,w');
  assert.ok(Number.isInteger(sum.n));
  assert.strictEqual(sum.n, Math.round(LifeSim.netWorth(state)));
});

test('보안 규칙의 엔딩·지역 목록이 게임 데이터와 같다 (v0.14)', () => {
  const { GAME_DATA } = load();
  const rules = require('fs').readFileSync(require('path').join(__dirname, '..', 'database.rules.json'), 'utf8');
  const lives = JSON.parse(rules).rules.lives.$w.$id;
  const ids = s => s.match(/\^\(([^)]*)\)\$/)[1].split('|').sort().join(',');
  assert.strictEqual(ids(lives.e['.validate']), GAME_DATA.endings.map(e => e.id).sort().join(','));
  assert.strictEqual(ids(lives.r['.validate']), GAME_DATA.birth.regions.map(r => r.id).sort().join(','));
});

test('의견 보내기 (v0.31): 종류·글자 수가 맞을 때만 보낼 모양을 만든다', () => {
  const { LifeSim } = load();
  assert.strictEqual(JSON.stringify(LifeSim.feedbackRecord('bug', '  버튼이 안 눌려요  ', 32, true)), JSON.stringify({ k: 'bug', m: '버튼이 안 눌려요', d: 'mobile', a: 32 }));
  assert.strictEqual(JSON.stringify(LifeSim.feedbackRecord('idea', '엔딩을 더 늘려 주세요', null, false)), JSON.stringify({ k: 'idea', m: '엔딩을 더 늘려 주세요', d: 'pc' }));
  assert.strictEqual(LifeSim.feedbackRecord('bug', '짧음', 1, false), null);              // 5자 미만
  assert.strictEqual(LifeSim.feedbackRecord('spam', '아무 종류나 안 됨', 1, false), null);  // 목록에 없는 종류
  assert.strictEqual(LifeSim.feedbackRecord('etc', 'ㄱ'.repeat(1001), 1, false), null);   // 1000자 넘음
});
