// 미술 학원 강사·웹툰 작가가 되는 길과 이벤트 (v1.53)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const ev = (D, id) => D.events.find(e => e.id === id);
function person(LifeSim, D, gender = 'f', talents = []) {
  const s = LifeSim.createCharacter({ gender, region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents, rare: null }, 3, D);
  s.age = 27; s.stats.social = 40; s.stats.sense = 40; s.job = null; s.route = 'study';
  return s;
}
function artist(LifeSim, D, age, stage, flags, years = 0) {
  const s = person(LifeSim, D, 'f', ['aesthetic']);
  s.stats.social = 60; s.stats.sense = 60;
  Object.assign(s.flags, flags);
  LifeSim.startJob(s, { kind: 'pro', field: 'art', stage }, D);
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

test('강사와 웹툰 작가는 각각 전용 이벤트가 20개 이상이고 서로 섞이지 않는다', () => {
  const { GAME_DATA: D } = load();
  const checks = new Set(D.checks.map(c => c.id));
  assert.strictEqual(new Set(D.events.map(e => e.id)).size, D.events.length, '겹치는 id');
  for (const [stage, p] of [['teacher', 'at_'], ['webtoon', 'wt_']]) {
    const own = D.events.filter(e => e.id.startsWith(p) && !e.id.startsWith(p + 'in_'));
    const common = own.filter(e => !(e.condition.flagIs && e.condition.flagIs.alFrom) && !(e.condition.flags.has || []).includes('proPivot'));
    assert.ok(common.length >= 20, `${stage} ${common.length}`);
    for (const e of own) assert.strictEqual(e.condition.pro.stage.join(), stage, e.id);
    for (const c of own.flatMap(e => e.choices)) {
      if (c.check) assert.ok(checks.has(c.check.id) && c.check.onSuccess.result && c.check.onFail.result, c.label);
      else assert.ok(c.result, c.label);
    }
  }
});

test('작가가 아니어도 다섯 가지 길로 시작하고, 남성은 병역을 마친 뒤다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const office = s => { s.job = { kind: 'company', size: 'small', rank: 0, years: 1 }; s.stats.sense = 50; };
  const set = {
    at_in_alum: [s => { s.flags.artPrep = true; }, 'teacher', 'alum'],
    at_in_center: [s => { s.stats.sense = 50; s.stats.social = 55; }, 'teacher', 'center'],
    wt_in_board: [s => { s.stats.sense = 60; }, 'webtoon', 'board'],
    wt_in_story: [s => { s.flags.major = 'korean'; }, 'webtoon', 'story'],
    wt_in_office: [office, 'webtoon', 'office']
  };
  for (const [id, [ready, stage, from]] of Object.entries(set)) {
    const f = person(LifeSim, D), m = person(LifeSim, D, 'm');
    assert.ok(!LifeSim.isEligible(ev(D, id), f), id + ' 준비 전');
    ready(f); ready(m);
    assert.ok(LifeSim.isEligible(ev(D, id), f), id);
    assert.ok(!LifeSim.isEligible(ev(D, id), m), id + ' 병역 전');
    m.flags.served = true;
    assert.ok(LifeSim.isEligible(ev(D, id), m), id + ' 병역 뒤');
    const r = roll(LifeSim, D, f, id, 0);
    assert.strictEqual([r.job.stage, r.flags.alFrom, r.flags.unknown].join(), [stage, from, true].join());
    assert.strictEqual(LifeSim.salaryOf(r, D).gross, D.pro.fields.art.stages[stage].unknown.pay);
    assert.ok(!LifeSim.isEligible(ev(D, 'at_in_center'), r) && !LifeSim.isEligible(ev(D, 'dr_in_sns'), r), '다른 새 길과 겹치지 않는다');
  }
});

test('이름이 알려진 일러스트레이터는 바로 웹툰 작가로 옮길 수 있다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  assert.ok(!LifeSim.isEligible(ev(D, 'wt_in_illust'), artist(LifeSim, D, 30, 'illustrator', { drFrom: 'sns', unknown: true })));
  for (const flags of [{ drFrom: 'sns' }, { proPivot: 'art' }]) {
    const s = artist(LifeSim, D, 30, 'illustrator', flags);
    assert.ok(LifeSim.isEligible(ev(D, 'wt_in_illust'), s));
    const r = roll(LifeSim, D, s, 'wt_in_illust', 0);
    assert.ok(r.job.stage === 'webtoon' && !r.flags.unknown && LifeSim.salaryOf(r, D).gross === 5000);
    assert.ok(LifeSim.isEligible(ev(D, 'wt_il_count'), r) && !LifeSim.isEligible(ev(D, 'wt_ar_gallery'), r));
  }
});

test('이름 없는 단계는 3년마다 벗어날 기회가 오고, 그때까지 편집자·원고료 이야기는 나오지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [stage, id, other] of [['teacher', 'at_break', 'wt_break'], ['webtoon', 'wt_break', 'at_break']]) {
    const s = artist(LifeSim, D, 30, stage, { unknown: true, breakAt: 30, alFrom: 'x' });
    assert.ok(LifeSim.isEligible(ev(D, id), s) && !LifeSim.isEligible(ev(D, other), s));
    const lose = roll(LifeSim, D, s, id, 0, false);
    assert.ok(!LifeSim.isEligible(ev(D, id), lose));
    lose.age += 3;
    assert.ok(LifeSim.isEligible(ev(D, id), lose));
    assert.ok(!roll(LifeSim, D, s, id, 0).flags.unknown);
    assert.strictEqual(LifeSim.applyChoice(s, ev(D, id), 2, D, LifeSim.createRng(1)).state.job.kind, 'survival');
  }
  const open = u => D.events.filter(e => e.id.startsWith('wt_') && LifeSim.isEligible(e, artist(LifeSim, D, 30, 'webtoon', { unknown: u }, 6))).map(e => e.id);
  assert.strictEqual(open(true).sort().join(), ['wt_chair', 'wt_family', 'wt_name', 'wt_note', 'wt_zero'].join());
  assert.ok(open(false).includes('wt_contract'));
});

test('출신별 이벤트는 그 사람에게만, 이어지는 이야기는 몇 년 뒤에, 마지막은 69세에', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const FROM = [['teacher', 'at_ar_', { proPivot: 'art' }], ['teacher', 'at_al_', { alFrom: 'alum' }], ['teacher', 'at_ce_', { alFrom: 'center' }],
    ['webtoon', 'wt_ar_', { proPivot: 'art' }], ['webtoon', 'wt_bo_', { alFrom: 'board' }], ['webtoon', 'wt_st_', { alFrom: 'story' }], ['webtoon', 'wt_of_', { alFrom: 'office' }], ['webtoon', 'wt_il_', { alFrom: 'illust', drFrom: 'sns' }]];
  for (const [stage, mine, flags] of FROM) {
    const open = D.events.filter(e => LifeSim.isEligible(e, artist(LifeSim, D, 40, stage, flags, 6))).map(e => e.id);
    for (const [, p] of FROM) assert.strictEqual(open.some(id => id.startsWith(p)), p === mine, `${mine} ← ${p}`);
  }
  for (const [stage, id, pick, after, years] of [['teacher', 'at_fix', 1, 'at_fix_after', 5], ['teacher', 'at_quiet', 0, 'at_quiet_after', 9], ['webtoon', 'wt_trace', 1, 'wt_trace_after', 3]]) {
    const s = LifeSim.applyChoice(artist(LifeSim, D, 35, stage, {}), ev(D, id), pick, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(ev(D, after), s), after);
    s.age += years;
    assert.ok(LifeSim.isEligible(ev(D, after), s), after);
  }
  for (const [stage, id] of [['teacher', 'at_last'], ['webtoon', 'wt_last']]) {
    assert.strictEqual(ev(D, id).ageMin, D.career.survivalUntil - 1);
    assert.ok(ev(D, id).forced && LifeSim.isEligible(ev(D, id), artist(LifeSim, D, 69, stage, {})));
  }
});
