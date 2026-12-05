// 멘탈이 낮으면 판정·성장이 불리하다 (기획서 7-3-3, v0.9)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function person(LifeSim, D, mental) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'rich', debt: false, parent: 'warm',
    talents: ['language', 'speech'], rare: null }, 9, D);
  s.age = 30; s.periodId = 'thirties'; s.stats.mental = mental; s.stats.social = 60;
  return s;
}

test('멘탈 20 이하면 판정에서 −2, 10 이하면 −4, 이유가 괄호로 붙는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const chk = D.checks.find(c => c.id === 'check_promotion');
  const t = (m) => LifeSim.resolveCheck(chk, person(LifeSim, D, m), LifeSim.createRng(1), D);
  assert.ok(!t(50).targetMods.some(x => x.type === 'mental'));
  const a = t(20).targetMods.find(x => x.type === 'mental');
  assert.strictEqual(a.value, 2);
  assert.ok(a.reason.length > 0);
  assert.strictEqual(t(5).targetMods.find(x => x.type === 'mental').value, 4);
  // 아동 보호 신고는 예외
  const rep = D.checks.find(c => c.id === 'check_child_report');
  assert.ok(!LifeSim.resolveCheck(rep, person(LifeSim, D, 5), LifeSim.createRng(1), D).targetMods.some(x => x.type === 'mental'));
});

test('멘탈 20 이하인 해에는 계획 성장이 절반', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const fine = person(LifeSim, D, 60); fine.plan = 'th_selfdev'; fine.stats.study = 10;
  const low = person(LifeSim, D, 15); low.plan = 'th_selfdev'; low.stats.study = 10;
  const a = LifeSim.applyPlanGrowth(fine, D, LifeSim.createRng(1), { mood: 'good' }).state.stats.study - 10;
  const r = LifeSim.applyPlanGrowth(low, D, LifeSim.createRng(1), { mood: 'good' });
  assert.strictEqual(r.state.stats.study - 10, Math.floor(a / 2));
  assert.match(r.line, /지쳐서/);
});

test('번아웃은 멘탈 20 이하일 때 몇 년마다 다시 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const e = D.events.find(x => x.id === 'ad_burnout');
  const s = person(LifeSim, D, 10);
  assert.ok(LifeSim.isEligible(e, s));
  const r = LifeSim.applyChoice(s, e, 1, D, LifeSim.createRng(1)).state;
  r.stats.mental = 10;
  assert.ok(!LifeSim.isEligible(e, r), '바로 다음 해에는 안 나온다');
  r.age = 34;
  assert.ok(LifeSim.isEligible(e, r), '4년 뒤 다시');
});
