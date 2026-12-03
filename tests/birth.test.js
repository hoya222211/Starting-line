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

test('재능은 서로 다른 2개, 목록 안의 id', () => {
  const { LifeSim, GAME_DATA } = load();
  const ids = GAME_DATA.birth.talents.map(t => t.id);
  for (let seed = 1; seed <= 300; seed++) {
    const b = LifeSim.rollBirth(LifeSim.createRng(seed), GAME_DATA);
    assert.strictEqual(b.talents.length, 2);
    assert.notStrictEqual(b.talents[0], b.talents[1]);
    assert.ok(ids.includes(b.talents[0]) && ids.includes(b.talents[1]));
    if (b.rare === 'gold_spoon') assert.strictEqual(b.wealth, 'rich');
  }
});

test('createCharacter 기본값과 재도전 횟수', () => {
  const { LifeSim, GAME_DATA } = load();
  const base = { gender: 'f', region: 'metro', debt: false, parent: 'warm', talents: ['math', 'pitch'], rare: null };
  const expect = { rich: 2, normal: 1, poor: 0 };
  for (const wealth of ['rich', 'normal', 'poor']) {
    const s = LifeSim.createCharacter({ ...base, wealth }, 5, GAME_DATA);
    assert.strictEqual(s.age, 0);
    assert.strictEqual(s.version, 1);
    assert.strictEqual(s.periodId, 'childhood');
    assert.strictEqual(s.talentsKnown.length, 0); // vm 컨텍스트 배열이라 deepStrictEqual 대신 길이로 비교
    assert.strictEqual(s.retriesLeft, expect[wealth]);
    assert.strictEqual(s.alive, true);
    for (const k of LifeSim.BOUNDED_STATS) assert.ok(s.stats[k] >= 0 && s.stats[k] <= 100, k);
  }
});

test('시작 자산: rich > normal > poor, 빚이 있으면 음수', () => {
  const { LifeSim, GAME_DATA } = load();
  const base = { gender: 'm', region: 'capital', parent: 'busy', talents: ['math', 'pitch'], rare: null };
  const m = w => LifeSim.createCharacter({ ...base, wealth: w, debt: false }, 1, GAME_DATA).stats.money;
  assert.ok(m('rich') > m('normal') && m('normal') > m('poor'));
  for (const w of ['rich', 'normal', 'poor']) {
    assert.ok(LifeSim.createCharacter({ ...base, wealth: w, debt: true }, 1, GAME_DATA).stats.money < 0, w);
  }
});
