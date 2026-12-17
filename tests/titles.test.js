const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

test('칭호: 등급 높은 것이 대표, 배지는 3개까지, 누구나 하나는 받는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = LifeSim.createCharacter({ gender: 'm', region: 'metro', wealth: 'poor', debt: false, parent: 'warm', talents: [], rare: null }, 9, D);
  s.age = 70;
  const plain = LifeSim.lifeTitles(s, D);
  assert.strictEqual(plain.main.id, 'survivor');
  s.flags.nat20 = 3; s.flags.served = true; s.flags.married = true; s.flags.business = true; s.flags.executive = true;
  const t = LifeSim.lifeTitles(s, D);
  assert.strictEqual(t.main.id, 'dice_god');
  assert.strictEqual(t.badges.length, 3);
  assert.strictEqual(t.badges[0].id, 'executive');
});

test('칭호 데이터: id 유일, 등급 1~5, 이름·설명 있음, 조건 없는 기본 칭호가 있다', () => {
  const { GAME_DATA: D } = load();
  const ids = D.titles.map(t => t.id);
  assert.strictEqual(new Set(ids).size, ids.length);
  for (const t of D.titles) assert.ok(t.name && t.desc && t.rank >= 1 && t.rank <= 5 && t.condition, t.id);
  assert.ok(D.titles.some(t => Object.keys(t.condition).length === 0));
});

test('도감 힌트: 영아·아동 사망 엔딩을 뺀 모든 엔딩에 다음 목표 힌트가 있다', () => {
  const { GAME_DATA: D } = load();
  for (const e of D.endings) {
    if (e.id === 'early_end') assert.ok(!D.endingHints[e.id]);
    else assert.ok(D.endingHints[e.id], `힌트 없음: ${e.id}`);
  }
  for (const k of ['title', 'titles', 'collected', 'nextGoal', 'nextGoalNote']) assert.ok(D.dexText[k], k);
});

test('게임 중 칭호 알림 (v1.21): 사라지지 않는 칭호만, 한 번씩, 인생 핀', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = LifeSim.createCharacter({ gender: 'm', region: 'metro', wealth: 'poor', debt: false, parent: 'warm', talents: [], rare: null }, 9, D);
  s.age = 30;
  assert.strictEqual(LifeSim.newTitles(s, D).length, 0);          // 기본 칭호(조건 없음)는 알리지 않는다
  s.flags.served = true; s.flags.executive = true; s.stats.study = 99;
  const got = LifeSim.newTitles(s, D).map(t => t.id);
  assert.strictEqual(got.join(), 'executive,served');          // 등급 높은 순, 학업 95(스탯)는 엔딩에서만
  assert.strictEqual(LifeSim.newTitles(s, D).length, 0);          // 두 번 알리지 않는다
  assert.ok(s.milestones.some(m => m.icon === '🏷️'));
  // 돈·스탯·'없어야 하는' 조건은 나중에 바뀔 수 있어 빠진다
  for (const id of ['hundred_billion', 'from_zero', 'scholar', 'beloved', 'idol_whole', 'survivor']) {
    assert.ok(!LifeSim.titleLasting(D.titles.find(t => t.id === id).condition), id);
  }
  // 예전 저장본: 이미 가진 칭호는 조용히 본 것으로
  delete s.titlesSeen; s.flags.married = true;
  assert.strictEqual(LifeSim.newTitles(s, D).length, 0);
  assert.ok(s.titlesSeen.includes('married'));
});
