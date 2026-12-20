// 체육 해설위원이 되는 길과 이벤트 (v1.47)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const ev = (D, id) => D.events.find(e => e.id === id);
function person(LifeSim, D, over) {
  const s = LifeSim.createCharacter(Object.assign({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: ['speech'], rare: null }, over), 3, D);
  s.age = 26; s.stats.social = 60; s.stats.study = 65; s.job = null; s.route = 'study';
  return s;
}
function caster(LifeSim, D, age, flags, years = 0) {
  const s = person(LifeSim, D);
  Object.assign(s.flags, { sport: 'soccer' }, flags);
  LifeSim.startJob(s, { kind: 'pro', field: 'sports', stage: 'caster' }, D);
  s.age = age; s.job.stageYears = years;
  return s;
}
function roll(LifeSim, D, s, id, pick, want = true) {
  for (let i = 1; i < 300; i++) {
    const r = LifeSim.applyChoice(s, ev(D, id), pick, D, LifeSim.createRng(i));
    if (r.check.success === want) return r.state;
  }
  throw new Error(id);
}

test('체육 해설 전용 이벤트가 20개 이상이고, 게임 해설에게는 나오지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const own = D.events.filter(e => e.condition.pro && e.condition.pro.field === 'sports' && (e.condition.pro.stage || []).join() === 'caster');
  assert.ok(own.length >= 40, String(own.length));
  const checks = new Set(D.checks.map(c => c.id));
  for (const c of own.flatMap(e => e.choices)) {
    if (c.check) assert.ok(checks.has(c.check.id) && c.check.onSuccess.result && c.check.onFail.result, c.label);
    else assert.ok(c.result, c.label);
  }
  const es = person(LifeSim, D); es.age = 35;
  LifeSim.startJob(es, { kind: 'pro', field: 'esports', stage: 'caster' }, D);
  assert.ok(!D.events.some(e => e.id.startsWith('sc_') && LifeSim.isEligible(e, es)));
});

test('선수가 아니어도 기록·운동부 출신으로 인터넷 중계를 시작하고, 남성은 병역을 마친 뒤다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const f = person(LifeSim, D), m = person(LifeSim, D, { gender: 'm' });
  assert.ok(!LifeSim.isEligible(ev(D, 'sc_in_school'), f), '운동부였던 적이 없다');
  f.flags.sport = m.flags.sport = 'volleyball';
  for (const id of ['sc_in_data', 'sc_in_school']) {
    assert.ok(LifeSim.isEligible(ev(D, id), f), id);
    assert.ok(!LifeSim.isEligible(ev(D, id), m), id + ' 병역 전');
    m.flags.served = true;
    assert.ok(LifeSim.isEligible(ev(D, id), m), id + ' 병역 뒤');
    m.flags.served = false;
  }
  const a = roll(LifeSim, D, f, 'sc_in_data', 1);
  assert.deepStrictEqual([a.flags.sport, a.flags.scFrom, a.job.stage], ['baseball', 'data', 'caster'], '고른 종목의 해설이 된다');
  const b = roll(LifeSim, D, f, 'sc_in_school', 0);
  assert.deepStrictEqual([b.flags.sport, b.flags.scFrom], ['volleyball', 'school'], '뛰던 종목 그대로');
  assert.ok(!b.job.team);
});

test('인터넷 중계는 수입이 적고 훈련 계획을 쓰지 않으며, 3년마다 정규 중계석에 도전한다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const S = D.pro.fields.sports.stages.caster;
  const p = person(LifeSim, D); p.periodId = 'youth'; p.plan = 'yo_study';
  const s = roll(LifeSim, D, p, 'sc_in_data', 0);
  assert.notStrictEqual(s.plan, 'yo_train');
  assert.ok(!LifeSim.getPlans(s, D).some(x => x.plan.id === 'yo_train'));
  assert.strictEqual(LifeSim.salaryOf(s, D).gross, S.unknown.pay);
  assert.ok(s.milestones.some(m => m.text.includes(S.unknown.name)));
  assert.ok(!LifeSim.isEligible(ev(D, 'sc_break'), s));
  s.age += 3;
  assert.ok(LifeSim.isEligible(ev(D, 'sc_break'), s));
  const lose = roll(LifeSim, D, s, 'sc_break', 0, false);
  assert.ok(!LifeSim.isEligible(ev(D, 'sc_break'), lose));
  lose.age += 3;
  assert.ok(LifeSim.isEligible(ev(D, 'sc_break'), lose));
  const ok = roll(LifeSim, D, s, 'sc_break', 0);
  assert.ok(LifeSim.salaryOf(ok, D).gross >= S.pay);
  assert.strictEqual(LifeSim.applyChoice(s, ev(D, 'sc_break'), 2, D, LifeSim.createRng(1)).state.job.kind, 'survival');
});

test('코치는 중계석의 전화를 받고, 선수는 예전처럼 은퇴 뒤 바로 해설위원이 된다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D); s.flags.sport = 'soccer';
  LifeSim.startJob(s, { kind: 'pro', field: 'sports', stage: 'rookie' }, D);
  LifeSim.setProStage(s, 'coach', D);
  s.age = 45; s.job.stageYears = 2;
  assert.ok(!LifeSim.isEligible(ev(D, 'sc_in_coach'), s));
  s.job.stageYears = 3;
  assert.ok(LifeSim.isEligible(ev(D, 'sc_in_coach'), s));
  const c = roll(LifeSim, D, s, 'sc_in_coach', 0);
  assert.strictEqual(c.flags.scFrom, 'coach');
  assert.strictEqual(LifeSim.salaryOf(c, D).gross, D.pro.fields.sports.stages.caster.pay);
});

test('출신별·종목별 이벤트는 그 사람에게만 나온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const FROM = { sc_pl_: { proPivot: 'sports' }, sc_co_: { proPivot: 'sports', scFrom: 'coach' }, sc_da_: { scFrom: 'data' }, sc_sc_: { scFrom: 'school' } };
  for (const [mine, flags] of Object.entries(FROM)) for (const { id: sport } of D.pro.sports) {
    const open = D.events.filter(e => LifeSim.isEligible(e, caster(LifeSim, D, 41, Object.assign({ sport }, flags)))).map(e => e.id);
    for (const p of Object.keys(FROM)) assert.strictEqual(open.some(id => id.startsWith(p)), p === mine, `${mine} ← ${p}`);
    assert.strictEqual(open.filter(id => id.startsWith('sc_sp_')).join(), 'sc_sp_' + sport);
  }
});

test('이어지는 이야기는 몇 년 뒤에, 20년 전 선수 이야기는 20년 뒤에, 마지막 경기는 69세에 반드시', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [id, pick, after, years] of [['sc_undrafted', 0, 'sc_undrafted_back', 5], ['sc_limp', 2, 'sc_limp_after', 3]]) {
    const s = LifeSim.applyChoice(caster(LifeSim, D, 35), ev(D, id), pick, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(ev(D, after), s), after);
    s.age += years;
    assert.ok(LifeSim.isEligible(ev(D, after), s), after);
  }
  assert.ok(!LifeSim.isEligible(ev(D, 'sc_father_son'), caster(LifeSim, D, 50, {}, 19)));
  assert.ok(LifeSim.isEligible(ev(D, 'sc_father_son'), caster(LifeSim, D, 50, {}, 20)));
  const last = ev(D, 'sc_last');
  assert.strictEqual(last.ageMin, D.career.survivalUntil - 1);
  assert.ok(last.forced && LifeSim.isEligible(last, caster(LifeSim, D, 69)));
});
