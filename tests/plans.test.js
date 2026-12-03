const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function makeState(LifeSim, GAME_DATA, over = {}) {
  const birth = { gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm',
    talents: ['math', 'language'], rare: null, ...(over.birth || {}) };
  const s = LifeSim.createCharacter(birth, 3, GAME_DATA);
  s.periodId = over.periodId || 'middle';
  if (over.stats) Object.assign(s.stats, over.stats);
  return s;
}

test('빠듯한 집 중학생에게 음악 레슨은 잠겨 있다', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = makeState(LifeSim, GAME_DATA, { birth: { wealth: 'poor' } });
  const lesson = LifeSim.getPlans(s, GAME_DATA).find(p => p.plan.id === 'music_lesson');
  assert.ok(lesson.locked);
  assert.strictEqual(lesson.lockedReason, '레슨비를 낼 형편이 아니었다');
});

test('모든 형편·성별·빚 조합에서 시기마다 잠기지 않은 계획이 있다', () => {
  const { LifeSim, GAME_DATA } = load();
  for (const wealth of ['rich', 'normal', 'poor'])
    for (const gender of ['m', 'f'])
      for (const debt of [true, false])
        for (const periodId of ['elementary', 'middle', 'high', 'youth', 'thirties', 'midlife', 'senior']) {
          const s = makeState(LifeSim, GAME_DATA, { birth: { wealth, gender, debt }, periodId });
          const open = LifeSim.getPlans(s, GAME_DATA).filter(p => !p.locked);
          assert.ok(open.length >= 1, `${wealth}/${gender}/${debt}/${periodId}`);
        }
});

test('계획 변경은 멘탈 -5, 처음 고르면 변화 없음', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = makeState(LifeSim, GAME_DATA, { stats: { mental: 50 } });
  const a = LifeSim.setPlan(s, 'mid_sports', GAME_DATA, { isChange: false });
  assert.strictEqual(a.stats.mental, 50);
  assert.strictEqual(a.plan, 'mid_sports');
  const b = LifeSim.setPlan(a, 'mid_default', GAME_DATA, { isChange: true });
  assert.strictEqual(b.stats.mental, 45);
});

test('재능 분야 성장은 1.5배 반올림, 비용만큼 돈이 줄고, 100을 넘지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  // 음감(pitch) 재능 → sense 스탯. 음악 레슨 growth sense 4 → 6
  let s = makeState(LifeSim, GAME_DATA, { birth: { talents: ['pitch', 'math'] }, stats: { sense: 10, money: 1000 } });
  s.age = 25;   // 성인은 계획 비용을 스스로 낸다
  s = LifeSim.setPlan(s, 'music_lesson', GAME_DATA, { isChange: false });
  const r = LifeSim.applyPlanGrowth(s, GAME_DATA, LifeSim.createRng(1));
  assert.strictEqual(r.state.stats.sense, 16);
  assert.strictEqual(r.state.stats.money, 700);
  assert.match(r.line, /감성 \+6/);

  let t = makeState(LifeSim, GAME_DATA, { stats: { health: 99 } });
  t = LifeSim.setPlan(t, 'mid_sports', GAME_DATA, { isChange: false });
  assert.strictEqual(LifeSim.applyPlanGrowth(t, GAME_DATA, LifeSim.createRng(1)).state.stats.health, 100);
});

test('재능 힌트 확률이 1이면 숨겨진 재능이 공개되고, 재능이 없으면 공개되지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  const data = JSON.parse(JSON.stringify(GAME_DATA));
  data.plans.find(p => p.id === 'music_lesson').talentHint.chance = 1;
  let s = makeState(LifeSim, data, { birth: { talents: ['pitch', 'math'] } });
  s = LifeSim.setPlan(s, 'music_lesson', data, { isChange: false });
  const r = LifeSim.applyPlanGrowth(s, data, LifeSim.createRng(1));
  assert.strictEqual(r.revealedTalent, 'pitch');
  assert.ok(r.state.talentsKnown.includes('pitch'));

  let u = makeState(LifeSim, data, { birth: { talents: ['math', 'language'] } });
  u = LifeSim.setPlan(u, 'music_lesson', data, { isChange: false });
  assert.strictEqual(LifeSim.applyPlanGrowth(u, data, LifeSim.createRng(1)).revealedTalent, null);
});

test('20세 미만 계획 비용은 부모님이 내므로 본인 자산이 줄지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  let s = makeState(LifeSim, GAME_DATA, { stats: { money: 1000 } });
  s.age = 15;
  s = LifeSim.setPlan(s, 'mid_academy', GAME_DATA, { isChange: false });
  const r = LifeSim.applyPlanGrowth(s, GAME_DATA, LifeSim.createRng(1));
  assert.strictEqual(r.state.stats.money, 1000);
  assert.doesNotMatch(r.line, /자산/);
});

test('스탯이 70 이상이면 성장이 절반(올림)으로 줄어든다', () => {
  const { LifeSim, GAME_DATA } = load();
  let s = makeState(LifeSim, GAME_DATA, { stats: { health: 80 } });
  s = LifeSim.setPlan(s, 'mid_sports', GAME_DATA, { isChange: false });   // health +4
  assert.strictEqual(LifeSim.applyPlanGrowth(s, GAME_DATA, LifeSim.createRng(1)).state.stats.health, 82);
});
