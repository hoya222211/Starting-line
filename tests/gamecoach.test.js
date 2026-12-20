// 게임 코치·감독이 되는 길과 이벤트 (v1.48)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const ev = (D, id) => D.events.find(e => e.id === id);
function person(LifeSim, D, gender = 'f') {
  const s = LifeSim.createCharacter({ gender, region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: ['math'], rare: null }, 3, D);
  s.age = 26; s.stats.social = 60; s.stats.study = 65; s.stats.reflex = 50; s.job = null; s.route = 'study';
  return s;
}
function staff(LifeSim, D, age, stage, flags, years = 0) {
  const s = person(LifeSim, D);
  Object.assign(s.flags, flags);
  LifeSim.startJob(s, { kind: 'pro', field: 'esports', stage }, D);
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

test('코치와 감독은 각각 전용 이벤트가 20개 이상이고, 선택지에 빠진 글이 없다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const own = D.events.filter(e => e.id.startsWith('gc_') && !e.id.startsWith('gc_in_'));
  for (const st of ['coach', 'manager']) {
    const n = own.filter(e => e.condition.pro.stage.includes(st)).length;
    assert.ok(n >= 20, `${st} ${n}`);
  }
  const checks = new Set(D.checks.map(c => c.id));
  for (const c of own.flatMap(e => e.choices)) {
    if (c.check) assert.ok(checks.has(c.check.id) && c.check.onSuccess.result && c.check.onFail.result, c.label);
    else assert.ok(c.result, c.label);
  }
  const sp = person(LifeSim, D); sp.age = 35; sp.flags.sport = 'soccer';
  LifeSim.startJob(sp, { kind: 'pro', field: 'sports', stage: 'coach' }, D);
  assert.ok(!D.events.some(e => e.id.startsWith('gc_') && LifeSim.isEligible(e, sp)), '체육 코치에게는 나오지 않는다');
});

test('선수가 아니어도 분석가·연습생 출신으로 팀에 들어가고, 남성은 병역을 마친 뒤다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const f = person(LifeSim, D), m = person(LifeSim, D, 'm');
  assert.ok(!LifeSim.isEligible(ev(D, 'gc_in_trainee'), f), '테스트를 준비한 적이 없다');
  f.flags.esTried = m.flags.esTried = 'solo';
  for (const [id, from] of [['gc_in_analyst', 'analyst'], ['gc_in_trainee', 'trainee']]) {
    assert.ok(LifeSim.isEligible(ev(D, id), f), id);
    m.flags.served = false;
    assert.ok(!LifeSim.isEligible(ev(D, id), m), id + ' 병역 전');
    m.flags.served = true;
    assert.ok(LifeSim.isEligible(ev(D, id), m), id + ' 병역 뒤');
    const a = roll(LifeSim, D, f, id, 0);
    assert.deepStrictEqual([a.flags.gcFrom, a.job.stage, D.pro.teams.esports.includes(a.job.team)], [from, 'coach', true]);
  }
});

test('전력 분석관은 수입이 적고, 3년마다 1군 코치에 도전하며, 그 전에는 감독 제의가 없다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const S = D.pro.fields.esports.stages.coach;
  const p = person(LifeSim, D); p.periodId = 'youth'; p.plan = 'yo_study';
  const s = roll(LifeSim, D, p, 'gc_in_analyst', 0);
  assert.ok(!LifeSim.getPlans(s, D).some(x => x.plan.id === 'yo_scrim'));
  assert.strictEqual(LifeSim.salaryOf(s, D).gross, S.unknown.pay);
  assert.ok(s.milestones.some(m => m.text.includes(S.unknown.name)));
  assert.ok(!LifeSim.isEligible(ev(D, 'gc_break'), s));
  s.age += 3;
  assert.ok(LifeSim.isEligible(ev(D, 'gc_break'), s));
  const lose = roll(LifeSim, D, s, 'gc_break', 0, false);
  assert.ok(!LifeSim.isEligible(ev(D, 'gc_break'), lose));
  lose.age += 3;
  assert.ok(LifeSim.isEligible(ev(D, 'gc_break'), lose));
  assert.ok(!LifeSim.isEligible(ev(D, 'es_manager'), lose));
  const ok = roll(LifeSim, D, s, 'gc_break', 0);
  assert.ok(LifeSim.salaryOf(ok, D).gross >= S.pay);
  ok.age += 4;
  assert.ok(LifeSim.isEligible(ev(D, 'es_manager'), ok));
  assert.strictEqual(LifeSim.applyChoice(s, ev(D, 'gc_break'), 2, D, LifeSim.createRng(1)).state.job.kind, 'survival');
});

test('감독 제의는 4년마다 세 번까지 오고, 감독에서 물러나면 다시 기회가 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  let s = staff(LifeSim, D, 30, 'coach', { proPivot: 'esports', managerAt: 30 });
  for (let i = 0; i < 3; i++) {
    assert.ok(LifeSim.isEligible(ev(D, 'es_manager'), s), String(i));
    s = LifeSim.applyChoice(s, ev(D, 'es_manager'), 1, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(ev(D, 'es_manager'), s));
    s.age += 4;
  }
  assert.ok(!LifeSim.isEligible(ev(D, 'es_manager'), s), '네 번째는 없다');
  const mg = staff(LifeSim, D, 40, 'manager', { managerTries: 3 });
  const back = LifeSim.applyChoice(mg, ev(D, 'gc_mg_fired'), 1, D, LifeSim.createRng(1)).state;
  assert.strictEqual(back.job.stage, 'coach');
  back.age += 4;
  assert.ok(LifeSim.isEligible(ev(D, 'es_manager'), back));
});

test('스트리머·해설은 3년 뒤 코치로 들어갈 수 있다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const stage of ['streamer', 'caster']) {
    assert.ok(!LifeSim.isEligible(ev(D, 'gc_in_media'), staff(LifeSim, D, 32, stage, {}, 2)));
    const s = staff(LifeSim, D, 32, stage, {}, 3);
    assert.ok(LifeSim.isEligible(ev(D, 'gc_in_media'), s), stage);
    const c = roll(LifeSim, D, s, 'gc_in_media', 0);
    assert.deepStrictEqual([c.job.stage, c.flags.gcFrom, !!c.job.team], ['coach', 'media', true]);
  }
});

test('출신별·자리별 이벤트는 그 사람에게만 나온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const FROM = { gc_pl_: { proPivot: 'esports' }, gc_an_: { gcFrom: 'analyst' }, gc_tr_: { gcFrom: 'trainee' }, gc_md_: { proPivot: 'esports', gcFrom: 'media' } };
  for (const [mine, flags] of Object.entries(FROM)) for (const stage of ['coach', 'manager']) {
    const open = D.events.filter(e => LifeSim.isEligible(e, staff(LifeSim, D, 36, stage, flags))).map(e => e.id);
    for (const p of Object.keys(FROM)) assert.strictEqual(open.some(id => id.startsWith(p)), p === mine, `${mine} ← ${p}`);
    assert.strictEqual(open.some(id => id.startsWith('gc_co_')), stage === 'coach');
    assert.strictEqual(open.some(id => id.startsWith('gc_mg_')), stage === 'manager');
  }
});

test('이어지는 이야기는 몇 년 뒤에, 마지막 리플레이는 69세에 반드시', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [id, pick, after, years] of [['gc_dropout', 0, 'gc_dropout_after', 4], ['gc_cut', 2, 'gc_cut_after', 3]]) {
    const s = LifeSim.applyChoice(staff(LifeSim, D, 35, 'coach', {}), ev(D, id), pick, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(ev(D, after), s), after);
    s.age += years;
    assert.ok(LifeSim.isEligible(ev(D, after), s), after);
  }
  const last = ev(D, 'gc_last');
  assert.strictEqual(last.ageMin, D.career.survivalUntil - 1);
  assert.ok(last.forced && LifeSim.isEligible(last, staff(LifeSim, D, 69, 'manager', {})));
});
