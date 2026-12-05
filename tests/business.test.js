// 장사·창업 루트 (기획서 7-5, v0.9)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function owner(LifeSim, D) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'business',
    talents: ['business', 'speech'], rare: null }, 5, D);
  s.age = 35; s.periodId = 'thirties'; s.stats.social = 60; s.stats.mental = 60;
  return s;
}
const ev = (D, id) => D.events.find(e => e.id === id);

test('장사 루트로 가면 작은 가게가 열리고 해마다 이익(운 0.6~1.4배)이 들어온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = owner(LifeSim, D);
  const e = { id: 't', title: 't', choices: [{ label: 'x', changeRoute: 'business' }] };
  const r = LifeSim.applyChoice(s, e, 0, D, LifeSim.createRng(1)).state;
  assert.strictEqual(r.job.kind, 'business');
  assert.strictEqual(r.job.stage, 'shop');
  const before = r.stats.money;
  const c = LifeSim.careerYear(r, D);
  const base = D.business.stages.shop.profit;
  assert.ok(c.gross >= base * 0.6 && c.gross <= base * 1.4, String(c.gross));
  assert.strictEqual(r.job.years, 1);
  assert.match(LifeSim.jobSummary(r, D), /작은 가게/);
  assert.strictEqual(r.stats.money, before, '돈은 game.js 에서 더한다');
});

test('이벤트로 이익 배율이 오르내리고, 바닥나면 폐업 위기', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = owner(LifeSim, D);
  LifeSim.startJob(s, { kind: 'business' }, D);
  LifeSim.addBizMult(s, -0.6, D);
  assert.strictEqual(s.job.mult, 0.4);
  const c = ev(D, 'bz_crisis');
  assert.ok(LifeSim.isEligible(c, s));
  const r = LifeSim.applyChoice(s, c, 0, D, LifeSim.createRng(1)).state;
  assert.strictEqual(r.job.kind, 'survival');
  assert.strictEqual(r.route, 'survival');
  assert.ok(r.milestones.some(m => m.text === D.business.text.closed));
});

test('3년이 지나고 장사가 잘되면 2호점 → 프랜차이즈', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = owner(LifeSim, D);
  LifeSim.startJob(s, { kind: 'business' }, D);
  const ex = ev(D, 'bz_expand');
  assert.ok(!LifeSim.isEligible(ex, s));
  s.job.years = 3;
  assert.ok(LifeSim.isEligible(ex, s));
  LifeSim.setBizStage(s, 'shop2', D);
  s.job.years = 6;
  assert.ok(LifeSim.isEligible(ev(D, 'bz_franchise'), s));
  const g1 = LifeSim.salaryOf(s, D).gross;
  LifeSim.setBizStage(s, 'franchise', D);
  assert.ok(LifeSim.salaryOf(s, D).gross > g1);
});

test('스타트업: 초기엔 돈을 쓰고, 투자 유치 → 성장 → 상장하면 ipo 플래그', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = owner(LifeSim, D);
  LifeSim.startJob(s, { kind: 'business', stage: 'startup' }, D);
  assert.ok(LifeSim.careerYear(s, D).net < 0, '투자 전에는 손해');
  s.flags.pitchAt = s.age;
  const p = ev(D, 'bz_pitch');
  assert.ok(LifeSim.isEligible(p, s));
  const o = p.choices[0].check.onSuccess;
  assert.strictEqual(o.bizStage, 'growth');
  const ipo = ev(D, 'bz_ipo').choices[0].check.onSuccess;
  assert.ok(ipo.setFlag.ipo);
  // 발표를 4번 하면 접는 선택지만 남는다
  s.flags.pitchTries = 4;
  const vis = LifeSim.visibleChoices(p, s);
  assert.strictEqual(vis.length, 1);
});

test('가게 매각: 이익 × 3 을 받고 쉰다, 70세가 되면 가게를 접는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = owner(LifeSim, D);
  LifeSim.startJob(s, { kind: 'business' }, D);
  s.age = 60; s.job.years = 5;
  const e = ev(D, 'bz_sell');
  assert.ok(LifeSim.isEligible(e, s));
  const m0 = s.stats.money;
  const r = LifeSim.applyChoice(s, e, 0, D, LifeSim.createRng(1)).state;
  assert.ok(r.stats.money > m0);
  assert.strictEqual(r.job, null);
  const t = owner(LifeSim, D);
  LifeSim.startJob(t, { kind: 'business' }, D);
  t.age = 70;
  LifeSim.careerYear(t, D);
  assert.strictEqual(t.job, null);
});
