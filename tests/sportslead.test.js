// 체육 코치·감독과 입시 체육학원이 되는 길과 이벤트 (v1.54)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const ev = (D, id) => D.events.find(e => e.id === id);
function person(LifeSim, D, gender = 'f') {
  const s = LifeSim.createCharacter({ gender, region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.age = 27; s.stats.social = 60; s.stats.health = 45; s.job = null; s.route = 'study';
  return s;
}
function leader(LifeSim, D, age, stage, flags, years = 0) {
  const s = person(LifeSim, D);
  Object.assign(s.flags, { sport: 'soccer' }, flags);
  LifeSim.startJob(s, { kind: 'pro', field: 'sports', stage }, D);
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

test('코치·감독·학원은 각각 누구나 만나는 전용 이벤트가 20개 이상이고, 빠진 글이 없다', () => {
  const { GAME_DATA: D } = load();
  assert.strictEqual(new Set(D.events.map(e => e.id)).size, D.events.length, '겹치는 id');
  const own = D.events.filter(e => /^(ct|pa)_(?!in_)/.test(e.id));
  const common = own.filter(e => !e.condition.flagIs && !(e.condition.flags.has || []).length);
  for (const st of ['coach', 'manager', 'academy']) {
    const n = common.filter(e => e.condition.pro.stage.includes(st)).length;
    assert.ok(n >= 20, `${st} ${n}`);
  }
  const checks = new Set(D.checks.map(c => c.id));
  for (const c of D.events.filter(e => /^(ct|pa)_/.test(e.id)).flatMap(e => e.choices)) {
    if (c.check) assert.ok(checks.has(c.check.id) && c.check.onSuccess.result && c.check.onFail.result, c.label);
    else assert.ok(c.result, c.label);
  }
});

test('선수가 아니어도 네 가지 길로 시작하고, 남성은 병역을 마친 뒤다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const sport = s => { s.flags.sport = 'baseball'; };
  const fit = s => { s.stats.health = 65; };
  const set = { ct_in_school: [sport, 'coach', 'school'], ct_in_club: [fit, 'coach', 'club'], pa_in_prep: [sport, 'academy', 'prep'], pa_in_gym: [fit, 'academy', 'gym'] };
  for (const [id, [ready, stage, from]] of Object.entries(set)) {
    const f = person(LifeSim, D), m = person(LifeSim, D, 'm');
    assert.ok(!LifeSim.isEligible(ev(D, id), f), id + ' 준비 전');
    ready(f); ready(m);
    assert.ok(LifeSim.isEligible(ev(D, id), f), id);
    assert.ok(!LifeSim.isEligible(ev(D, id), m), id + ' 병역 전');
    m.flags.served = true;
    assert.ok(LifeSim.isEligible(ev(D, id), m), id + ' 병역 뒤');
    const r = roll(LifeSim, D, f, id, 0);
    assert.strictEqual([r.job.stage, r.flags.ldFrom, r.flags.unknown].join(), [stage, from, true].join());
    assert.strictEqual(LifeSim.salaryOf(r, D).gross, D.pro.fields.sports.stages[stage].unknown.pay);
    if (stage === 'coach') assert.ok(D.pro.teams[r.flags.sport].includes(r.job.team), '종목에 맞는 구단');
    assert.ok(!Object.keys(set).some(k => LifeSim.isEligible(ev(D, k), r)));
  }
  // 동호회에서 늦게 시작한 사람은 종목이 이미 있어 고르지 않고, 학교 감독님의 전화는 오지 않는다
  const club = person(LifeSim, D); Object.assign(club.flags, { sport: 'volleyball', clubSport: true, lateSport: true });
  assert.ok(!LifeSim.isEligible(ev(D, 'ct_in_school'), club) && LifeSim.isEligible(ev(D, 'ct_in_club'), club));
  assert.strictEqual(LifeSim.visibleChoices(ev(D, 'ct_in_club'), club).length, 2);
});

test('이름 없는 단계는 3년마다 벗어날 기회가 오고, 그 전에는 감독 제의도 해설 제의도 없다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [stage, id, other] of [['coach', 'ct_break', 'pa_break'], ['academy', 'pa_break', 'ct_break']]) {
    const s = leader(LifeSim, D, 40, stage, { unknown: true, breakAt: 40, ldFrom: 'x', managerAt: 40 }, 6);
    assert.ok(LifeSim.isEligible(ev(D, id), s) && !LifeSim.isEligible(ev(D, other), s));
    for (const no of ['sp_manager', 'sc_in_coach', 'pa_in_coach', 'ct_umpire', 'pa_hire']) assert.ok(!LifeSim.isEligible(ev(D, no), s), no);
    const lose = roll(LifeSim, D, s, id, 0, false);
    assert.ok(!LifeSim.isEligible(ev(D, id), lose));
    lose.age += 3;
    assert.ok(LifeSim.isEligible(ev(D, id), lose));
    const win = roll(LifeSim, D, s, id, 0);
    assert.ok(!win.flags.unknown && LifeSim.salaryOf(win, D).gross >= D.pro.fields.sports.stages[stage].pay);
    assert.strictEqual(LifeSim.applyChoice(s, ev(D, id), 2, D, LifeSim.createRng(1)).state.job.kind, 'survival');
  }
});

test('감독 제의는 4년마다 세 번까지 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  let s = leader(LifeSim, D, 40, 'coach', { proPivot: 'sports', managerAt: 40 });
  for (let i = 0; i < 3; i++) {
    assert.ok(LifeSim.isEligible(ev(D, 'sp_manager'), s), `${i + 1}번째`);
    s = roll(LifeSim, D, s, 'sp_manager', 0, false);
    assert.ok(!LifeSim.isEligible(ev(D, 'sp_manager'), s));
    s.age += 4;
  }
  assert.ok(!LifeSim.isEligible(ev(D, 'sp_manager'), s));
});

test('출신별·종목별 이벤트는 그 사람에게만, 이어지는 이야기는 몇 년 뒤에, 마지막은 69세에', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const FROM = [['coach', 'ct_pl_', { proPivot: 'sports' }], ['coach', 'ct_sc_', { ldFrom: 'school' }], ['coach', 'ct_cl_', { ldFrom: 'club' }], ['manager', 'ct_me_', { ldFrom: 'media', proPivot: 'sports' }],
    ['academy', 'pa_pl_', { proPivot: 'sports' }], ['academy', 'pa_pr_', { ldFrom: 'prep' }], ['academy', 'pa_gy_', { ldFrom: 'gym' }], ['academy', 'pa_co_', { ldFrom: 'coach', proPivot: 'sports' }]];
  for (const [stage, mine, flags] of FROM) {
    const open = D.events.filter(e => LifeSim.isEligible(e, leader(LifeSim, D, 45, stage, flags, 6))).map(e => e.id);
    for (const [, p] of FROM) assert.strictEqual(open.some(id => id.startsWith(p)), p === mine, `${mine} ← ${p}`);
  }
  for (const { id } of D.pro.sports) {
    const open = D.events.filter(e => e.id.startsWith('ct_sp_') && LifeSim.isEligible(e, leader(LifeSim, D, 40, 'coach', { sport: id }))).map(e => e.id);
    assert.strictEqual(open.join(), 'ct_sp_' + id);
  }
  for (const [stage, id, pick, after, years] of [['coach', 'ct_injured', 1, 'ct_injured_after', 4], ['coach', 'ct_small', 0, 'ct_small_after', 8], ['academy', 'pa_rate', 1, 'pa_rate_after', 3], ['academy', 'pa_tab', 0, 'pa_tab_after', 7]]) {
    const s = LifeSim.applyChoice(leader(LifeSim, D, 35, stage, {}), ev(D, id), pick, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(ev(D, after), s), after);
    s.age += years;
    assert.ok(LifeSim.isEligible(ev(D, after), s), after);
  }
  for (const [stage, id] of [['coach', 'ct_last'], ['manager', 'ct_last'], ['academy', 'pa_last']]) {
    assert.strictEqual(ev(D, id).ageMin, D.career.survivalUntil - 1);
    assert.ok(ev(D, id).forced && LifeSim.isEligible(ev(D, id), leader(LifeSim, D, 69, stage, {})));
  }
});
