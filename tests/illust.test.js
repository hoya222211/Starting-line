// 일러스트레이터·디자이너가 되는 길과 이벤트 (v1.50)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const ev = (D, id) => D.events.find(e => e.id === id);
function person(LifeSim, D, gender = 'f') {
  const s = LifeSim.createCharacter({ gender, region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: ['aesthetic'], rare: null }, 3, D);
  s.age = 27; s.stats.social = 60; s.stats.sense = 60; s.job = null; s.route = 'study';
  return s;
}
function artist(LifeSim, D, age, stage, flags, years = 0) {
  const s = person(LifeSim, D);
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

test('일러스트레이터와 디자이너는 각각 전용 이벤트가 20개 이상이고 서로 섞이지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const checks = new Set(D.checks.map(c => c.id));
  for (const [stage, p] of [['illustrator', 'il_'], ['designer', 'ds_']]) {
    const own = D.events.filter(e => e.id.startsWith(p) && (e.condition.pro || {}).field === 'art');
    const common = own.filter(e => !(e.condition.flagIs && e.condition.flagIs.drFrom) && !(e.condition.flags.has || []).includes('proPivot'));
    assert.ok(common.length >= 20, `${stage} ${common.length}`);
    for (const e of own) assert.deepStrictEqual(e.condition.pro.stage.join(), stage, e.id);
    for (const c of own.flatMap(e => e.choices)) {
      if (c.check) assert.ok(checks.has(c.check.id) && c.check.onSuccess.result && c.check.onFail.result, c.label);
      else assert.ok(c.result, c.label);
    }
  }
});

test('작가가 아니어도 네 가지 길로 시작하고, 남성은 병역을 마친 뒤다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const set = {
    dr_in_sns: [() => {}, 'illustrator', 'sns'],
    dr_in_friend: [s => { s.flags.artTrack = true; }, 'illustrator', 'friend'],
    dr_in_ppt: [s => { s.job = { kind: 'company', size: 'small', rank: 0, years: 1 }; }, 'designer', 'ppt'],
    dr_in_major: [s => { s.flags.major = 'design'; }, 'designer', 'major']
  };
  for (const [id, [ready, stage, from]] of Object.entries(set)) {
    const f = person(LifeSim, D), m = person(LifeSim, D, 'm');
    if (id !== 'dr_in_sns') assert.ok(!LifeSim.isEligible(ev(D, id), f), id + ' 준비 전');
    ready(f); ready(m);
    assert.ok(LifeSim.isEligible(ev(D, id), f), id);
    assert.ok(!LifeSim.isEligible(ev(D, id), m), id + ' 병역 전');
    m.flags.served = true;
    assert.ok(LifeSim.isEligible(ev(D, id), m), id + ' 병역 뒤');
    const r = roll(LifeSim, D, f, id, 0);
    assert.deepStrictEqual([r.job.stage, r.flags.drFrom, r.flags.unknown].join(), [stage, from, true].join());
    assert.strictEqual(LifeSim.salaryOf(r, D).gross, D.pro.fields.art.stages[stage].unknown.pay);
  }
});

test('회사 디자인 직무 5년이면 독립할 수 있고, 바로 디자이너로 시작한다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D); s.age = 34; s.flags.jobRole = 'design'; s.stats.money = 3000;
  s.job = { kind: 'company', size: 'small', rank: 1, years: 4 };
  assert.ok(!LifeSim.isEligible(ev(D, 'dr_in_studio'), s));
  s.job.years = 5;
  assert.ok(LifeSim.isEligible(ev(D, 'dr_in_studio'), s));
  const r = roll(LifeSim, D, s, 'dr_in_studio', 0);
  assert.ok(!r.flags.unknown && r.job.stage === 'designer' && LifeSim.salaryOf(r, D).gross === 3800);
});

test('이름 없는 단계는 3년마다 벗어날 기회가 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [stage, id, other] of [['illustrator', 'il_break', 'ds_break'], ['designer', 'ds_break', 'il_break']]) {
    const s = artist(LifeSim, D, 30, stage, { unknown: true, breakAt: 30, drFrom: 'x' });
    assert.ok(LifeSim.isEligible(ev(D, id), s) && !LifeSim.isEligible(ev(D, other), s));
    const lose = roll(LifeSim, D, s, id, 0, false);
    assert.ok(!LifeSim.isEligible(ev(D, id), lose));
    lose.age += 3;
    assert.ok(LifeSim.isEligible(ev(D, id), lose));
    assert.ok(!roll(LifeSim, D, s, id, 0).flags.unknown);
    assert.strictEqual(LifeSim.applyChoice(s, ev(D, id), 2, D, LifeSim.createRng(1)).state.job.kind, 'survival');
  }
});

test('출신별 이벤트는 그 사람에게만, 이어지는 이야기는 몇 년 뒤에, 마지막은 69세에', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const FROM = [['illustrator', 'il_ar_', { proPivot: 'art' }], ['illustrator', 'il_sn_', { drFrom: 'sns' }], ['illustrator', 'il_fr_', { drFrom: 'friend' }],
    ['designer', 'ds_ar_', { proPivot: 'art' }], ['designer', 'ds_pp_', { drFrom: 'ppt' }], ['designer', 'ds_mj_', { drFrom: 'major' }], ['designer', 'ds_st_', { drFrom: 'studio' }]];
  for (const [stage, mine, flags] of FROM) {
    const open = D.events.filter(e => LifeSim.isEligible(e, artist(LifeSim, D, 40, stage, flags))).map(e => e.id);
    for (const [, p] of FROM) assert.strictEqual(open.some(id => id.startsWith(p)), p === mine, `${mine} ← ${p}`);
    assert.strictEqual(open.includes('ds_credit'), stage === 'designer' && flags.drFrom !== 'studio', '자기 스튜디오에는 공을 가져갈 대표가 없다');
  }
  for (const [stage, id, after, years] of [['illustrator', 'il_rights', 'il_rights_after', 5], ['designer', 'ds_dark', 'ds_dark_after', 3]]) {
    const s = LifeSim.applyChoice(artist(LifeSim, D, 35, stage, {}), ev(D, id), 1, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(ev(D, after), s), after);
    s.age += years;
    assert.ok(LifeSim.isEligible(ev(D, after), s), after);
  }
  for (const [stage, id] of [['illustrator', 'il_last'], ['designer', 'ds_last']]) {
    assert.strictEqual(ev(D, id).ageMin, D.career.survivalUntil - 1);
    assert.ok(ev(D, id).forced && LifeSim.isEligible(ev(D, id), artist(LifeSim, D, 69, stage, {})));
  }
});
