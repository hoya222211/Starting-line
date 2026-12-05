const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

test('형편 비율이 통계값과 ±0.02 이내', () => {
  const { LifeSim, GAME_DATA } = load();
  const count = { rich: 0, normal: 0, poor: 0 };
  const N = 10000;
  for (let seed = 1; seed <= N; seed++) {
    count[LifeSim.rollBirth(LifeSim.createRng(seed), GAME_DATA).wealth]++;
  }
  for (const k of ['rich', 'normal', 'poor']) {
    assert.ok(Math.abs(count[k] / N - GAME_DATA.stats.wealth[k]) <= 0.02, `${k}: ${count[k] / N}`);
  }
});

test('재능은 0~4개, 서로 다르고 목록 안의 id, 개수 비율은 talentCount 가중치에 가깝다', () => {
  const { LifeSim, GAME_DATA } = load();
  const ids = GAME_DATA.birth.talents.map(t => t.id);
  const N = 5000;
  const cnt = [0, 0, 0, 0, 0];
  for (let seed = 1; seed <= N; seed++) {
    const b = LifeSim.rollBirth(LifeSim.createRng(seed), GAME_DATA);
    assert.ok(b.talents.length >= 0 && b.talents.length <= 4);
    assert.strictEqual(new Set(b.talents).size, b.talents.length);
    for (const t of b.talents) assert.ok(ids.includes(t));
    cnt[b.talents.length]++;
    if (b.rare === 'gold_spoon') assert.strictEqual(b.wealth, 'rich');
  }
  const total = GAME_DATA.birth.talentCount.reduce((a, c) => a + c.weight, 0);
  for (const c of GAME_DATA.birth.talentCount) {
    assert.ok(Math.abs(cnt[c.n] / N - c.weight / total) <= 0.03, `${c.n}개: ${cnt[c.n] / N}`);
  }
});

test('createCharacter 기본값과 재도전 횟수', () => {
  const { LifeSim, GAME_DATA } = load();
  const base = { gender: 'f', region: 'metro', debt: false, parent: 'warm', talents: ['math', 'pitch'], rare: null };
  const expect = { rich: 2, normal: 1, poor: 0 };
  for (const wealth of ['rich', 'normal', 'poor']) {
    const s = LifeSim.createCharacter({ ...base, wealth }, 5, GAME_DATA);
    assert.strictEqual(s.age, 0);
    assert.strictEqual(s.version, LifeSim.SAVE_VERSION);
    assert.strictEqual(s.periodId, 'childhood');
    assert.strictEqual(s.talentsKnown.length, 0); // vm 컨텍스트 배열이라 deepStrictEqual 대신 길이로 비교
    assert.strictEqual(s.retriesLeft, expect[wealth]);
    assert.strictEqual(s.alive, true);
    for (const k of LifeSim.BOUNDED_STATS) assert.ok(s.stats[k] >= 0 && s.stats[k] <= 100, k);
  }
});

test('내 돈은 0에서 시작하고, 지금 형편·빚은 출생 형편과 같게 시작', () => {
  const { LifeSim, GAME_DATA } = load();
  const base = { gender: 'm', region: 'capital', parent: 'busy', talents: ['math', 'pitch'], rare: null };
  for (const w of ['rich', 'normal', 'poor']) for (const debt of [true, false]) {
    const s = LifeSim.createCharacter({ ...base, wealth: w, debt }, 1, GAME_DATA);
    assert.strictEqual(s.stats.money, 0);
    assert.strictEqual(s.wealthNow, w);
    assert.strictEqual(s.debtNow, debt);
    assert.strictEqual(s.version, LifeSim.SAVE_VERSION);
    assert.strictEqual(s.family.father.alive, true);
    assert.ok(s.family.father.age >= 28 && s.family.mother.age >= 28);
    assert.strictEqual(s.life.exercise, 'none');
  }
});
