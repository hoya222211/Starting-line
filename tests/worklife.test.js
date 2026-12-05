// 회사 생활 더하기·전문직·노후 수입 (기획서 7-3, 7-3-1, v0.8)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function adult(LifeSim, D, o = {}) {
  const s = LifeSim.createCharacter({ gender: o.gender || 'm', region: 'metro', wealth: 'normal', debt: false, parent: 'warm',
    talents: ['language', 'pitch'], rare: null }, 3, D);
  s.age = o.age || 26; s.periodId = LifeSim.periodOf(s.age).id; s.stats.social = 60;
  return s;
}
const ev = (D, id) => D.events.find(e => e.id === id);
const pick = (LifeSim, e, s, text) => LifeSim.visibleChoices(e, s).find(v => v.choice.label.includes(text));

test('취직하면 공부 계획이 직장 계획으로 바뀌고, 직장 계획은 직업이 있을 때만 보인다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D, { age: 26 });
  s.plan = 'yo_study';
  assert.ok(!LifeSim.getPlans(s, D).some(p => p.plan.id === 'yo_job'), '직업이 없으면 안 보인다');
  LifeSim.startJob(s, { kind: 'company', size: 'small', role: 'dev' }, D);
  assert.strictEqual(s.plan, 'yo_job');
  assert.ok(LifeSim.getPlans(s, D).some(p => p.plan.id === 'yo_job'));
  // 사람 만나기처럼 스스로 고른 생활 계획은 그대로 둔다
  const t = adult(LifeSim, D, { age: 26 });
  t.plan = 'yo_people';
  LifeSim.startJob(t, { kind: 'company', size: 'small', role: 'dev' }, D);
  assert.strictEqual(t.plan, 'yo_people');
});

test('승진 심사 제목에 다음 직급이 나온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D, { age: 35 });
  LifeSim.startJob(s, { kind: 'company', size: 'large', role: 'dev' }, D);
  s.job.rank = 1;
  assert.strictEqual(LifeSim.eventTitle(ev(D, 'co_promotion'), s, D), '과장 승진 심사');
  s.job.rank = 4;
  assert.strictEqual(LifeSim.eventTitle(ev(D, 'co_promotion'), s, D), '임원 승진 심사');
  assert.strictEqual(LifeSim.eventTitle(ev(D, 'ad_burnout'), s, D), '번아웃');
});

test('이직: 중소기업은 경력직 판정으로 대기업에, 대기업은 다른 대기업으로 (직급 그대로)', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const e = ev(D, 'ad_job_offer');
  let moved = false;
  for (let seed = 1; seed < 60 && !moved; seed++) {
    const s = adult(LifeSim, D, { age: 34 });
    LifeSim.startJob(s, { kind: 'company', size: 'small', role: 'dev' }, D);
    s.job.rank = 2;
    assert.ok(!pick(LifeSim, e, s, '조건이 더 좋은'), '중소기업에는 대기업끼리 이직 선택지가 없다');
    const r = LifeSim.applyChoice(s, e, pick(LifeSim, e, s, '경력직').index, D, LifeSim.createRng(seed));
    if (!r.check.success) { assert.strictEqual(r.state.job.size, 'small'); continue; }
    moved = true;
    assert.strictEqual(r.state.job.size, 'large');
    assert.strictEqual(r.state.job.rank, 2);
    assert.ok(D.career.companies.some(c => c.name === r.state.job.company));
  }
  assert.ok(moved, '60번 안에 한 번은 붙는다');
  const s = adult(LifeSim, D, { age: 34 });
  LifeSim.startJob(s, { kind: 'company', size: 'large', role: 'dev' }, D);
  const before = s.job.company;
  const r = LifeSim.applyChoice(s, e, pick(LifeSim, e, s, '조건이 더 좋은').index, D, LifeSim.createRng(1));
  assert.notStrictEqual(r.state.job.company, before);
});

test('고졸 취업에 대기업 생산직 공채가 있다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const e = ev(D, 'hs_job');
  for (let seed = 1; seed < 80; seed++) {
    const s = adult(LifeSim, D, { age: 20 });
    s.stats.health = 80;
    const r = LifeSim.applyChoice(s, e, pick(LifeSim, e, s, '대기업 생산직').index, D, LifeSim.createRng(seed));
    if (!r.check.success) { assert.strictEqual(r.state.route, 'survival'); continue; }
    assert.strictEqual(r.state.job.size, 'large');
    assert.strictEqual(r.state.job.role, 'production');
    return;
  }
  assert.fail('80번 안에 합격이 없었다');
});

test('성과급은 연봉의 일부, 계열사 발령 거절은 승진이 늦어진다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D, { age: 35 });
  LifeSim.startJob(s, { kind: 'company', size: 'large', role: 'dev' }, D);
  s.job.yearsInRank = 3;
  const gross = LifeSim.salaryOf(s, D).gross;
  const b = ev(D, 'co_bonus_season');
  const r = LifeSim.applyChoice(s, b, pick(LifeSim, b, s, '저축').index, D, LifeSim.createRng(1));
  assert.strictEqual(r.state.stats.money - s.stats.money, Math.round(gross * 0.15));
  const t = ev(D, 'co_transfer');
  const r2 = LifeSim.applyChoice(s, t, pick(LifeSim, t, s, '거절').index, D, LifeSim.createRng(1));
  assert.strictEqual(r2.state.job.yearsInRank, 2);
});

test('구조조정: 희망퇴직은 퇴직금·위로금을 받고 다음 길을 고르는 이벤트로 이어진다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D, { age: 48 });
  LifeSim.startJob(s, { kind: 'company', size: 'large', role: 'dev' }, D);
  s.job.years = 20;
  const e = ev(D, 'co_restructure');
  const r = LifeSim.applyChoice(s, e, pick(LifeSim, e, s, '희망퇴직').index, D, LifeSim.createRng(1));
  assert.strictEqual(r.state.job, null);
  assert.match(r.resultText, /위로금/);
  assert.match(r.resultText, /퇴직금/);
  assert.strictEqual(r.state.pendingEventId, 'co_after_layoff');
  assert.ok(r.state.milestones.some(m => m.text === '희망퇴직'));
  // 버티기는 판정이라 결과가 하나로 고정되지 않는다
  const stay = pick(LifeSim, e, s, '버틴다');
  assert.ok(stay.choice.check);
});

test('전문직: 개원에 성공하면 보수가 오르고 게임 값으로 표시된다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D, { age: 40 });
  s.flags.major = 'pharmacy';
  LifeSim.startJob(s, { kind: 'medical', profession: 'fromMajor' }, D);
  const base = LifeSim.salaryOf(s, D).gross;
  s.job.ownClinic = true;
  const sal = LifeSim.salaryOf(s, D);
  assert.strictEqual(sal.gross, Math.round(base * D.career.clinicMult));
  assert.ok(sal.gameValue);
  assert.ok(D.events.filter(e => (e.route || []).includes('medical')).length >= 3);
});

test('노후 수입: 65세부터 일한 햇수에 따른 국민연금, 자산이 적으면 기초연금', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const P = D.stats.pension;
  const s = adult(LifeSim, D, { age: 64 });
  s.flags.workYears = 25; s.stats.money = 50000;
  assert.strictEqual(LifeSim.pensionYear(s, D).amount, 0, '65세 전에는 없다');
  s.age = 65;
  assert.strictEqual(LifeSim.pensionYear(s, D).amount, Math.round(P.national.over20 * 12));
  s.flags.workYears = 12;
  assert.strictEqual(LifeSim.pensionYear(s, D).amount, Math.round(P.national.over10 * 12));
  s.flags.workYears = 3; s.stats.money = 1000;
  assert.strictEqual(LifeSim.pensionYear(s, D).amount, Math.round(P.basic.monthly * 12));
  assert.ok(P.source && P.year);
});

test('한 해 일하면 국민연금 가입 햇수가 쌓이고, 65세가 되면 연금이 들어온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D, { age: 30 });
  LifeSim.startJob(s, { kind: 'company', size: 'small', role: 'dev' }, D);
  LifeSim.careerYear(s, D);
  assert.strictEqual(s.flags.workYears, 1);
  const o = adult(LifeSim, D, { age: 64 });
  o.flags.workYears = 30; o.plan = 'sn_default'; o.periodId = 'senior'; o.stats.health = 100;
  let st = o;
  for (let seed = 1; st.age < 65; seed++) st = LifeSim.advanceYear(st, D, LifeSim.createRng(seed)).state;
  assert.ok(st.flags.pensionStarted);
  assert.ok(st.milestones.some(m => m.icon === '🧓'));
});
