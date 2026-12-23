// 음악을 가르치는 사람과 버스킹·크리에이터가 되는 길과 이벤트 (v1.55)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const ev = (D, id) => D.events.find(e => e.id === id);
function person(LifeSim, D, gender = 'f') {
  const s = LifeSim.createCharacter({ gender, region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.age = 27; s.stats.social = 60; s.stats.sense = 30; s.job = null; s.route = 'study';
  return s;
}
function musician(LifeSim, D, age, stage, flags = {}, years = 0) {
  const s = person(LifeSim, D);
  Object.assign(s.flags, flags);
  LifeSim.setMusicStage(s, stage, D);
  s.route = 'music'; s.age = age; s.job.stageYears = years;
  return s;
}
function roll(LifeSim, D, s, id, pick, want = true) {
  for (let i = 1; i < 300; i++) {
    const r = LifeSim.applyChoice(s, ev(D, id), pick, D, LifeSim.createRng(i));
    if (r.check.success === want) return r.state;
  }
  throw new Error(id);
}

test('트레이너·강사·원장·크리에이터는 각각 전용 이벤트가 20개 이상이고, 빠진 글이 없다', () => {
  const { GAME_DATA: D } = load();
  assert.strictEqual(new Set(D.events.map(e => e.id)).size, D.events.length, '겹치는 id');
  const all = D.events.filter(e => /^(ml|mk)_/.test(e.id));
  const common = all.filter(e => e.condition.musicStage && !e.condition.flagIs && !(e.condition.flags.has || []).length);
  for (const st of ['trainer', 'teacher', 'academy', 'creator']) {
    const n = common.filter(e => e.condition.musicStage.includes(st)).length;
    assert.ok(n >= 20, `${st} ${n}`);
  }
  const checks = new Set(D.checks.map(c => c.id));
  for (const c of all.flatMap(e => e.choices)) {
    if (c.check) assert.ok(checks.has(c.check.id) && c.check.onSuccess.result && c.check.onFail.result, c.label);
    else assert.ok(c.result, c.label);
  }
});

test('연습생이 아니어도 네 가지 길로 시작하고, 남성은 병역을 마친 뒤다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const set = { ml_in_vocal: ['trainer', 'vocal'], ml_in_piano: ['teacher', 'piano'], mk_in_room: ['creator', 'room'], mk_in_street: ['creator', 'street'] };
  for (const [id, [stage, from]] of Object.entries(set)) {
    const f = person(LifeSim, D), m = person(LifeSim, D, 'm');
    assert.ok(!LifeSim.isEligible(ev(D, id), f), id + ' 준비 전');
    f.birth.talents = ['pitch']; m.birth.talents = ['pitch'];
    assert.ok(LifeSim.isEligible(ev(D, id), f), id);
    assert.ok(!LifeSim.isEligible(ev(D, id), m), id + ' 병역 전');
    m.flags.served = true;
    assert.ok(LifeSim.isEligible(ev(D, id), m), id + ' 병역 뒤');
    const r = roll(LifeSim, D, f, id, 0);
    assert.strictEqual([r.job.stage, r.route, r.flags.mlFrom, r.flags.unknown].join(), [stage, 'music', from, true].join());
    assert.strictEqual(LifeSim.salaryOf(r, D).gross, D.music.stages[stage].unknown.pay);
    assert.ok(!Object.keys(set).some(k => LifeSim.isEligible(ev(D, k), r)));
  }
});

test('이름 없는 단계는 3년마다 벗어날 기회가 오고, 그 전에는 이름난 뒤의 일이 없다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const B = { trainer: 'ml_break_vocal', teacher: 'ml_break_piano', creator: 'mk_break' };
  for (const [stage, id] of Object.entries(B)) {
    const s = musician(LifeSim, D, 40, stage, { unknown: true, breakAt: 40, mlFrom: 'x' }, 10);
    for (const [st, other] of Object.entries(B)) assert.strictEqual(LifeSim.isEligible(ev(D, other), s), st === stage, other);
    for (const no of ['ml_in_academy', 'ml_star', 'ml_contract', 'mk_brand', 'mk_festival']) assert.ok(!LifeSim.isEligible(ev(D, no), s), no);
    const lose = roll(LifeSim, D, s, id, 0, false);
    assert.ok(!LifeSim.isEligible(ev(D, id), lose));
    lose.age += 3;
    assert.ok(LifeSim.isEligible(ev(D, id), lose));
    const win = roll(LifeSim, D, s, id, 0);
    assert.ok(!win.flags.unknown && LifeSim.salaryOf(win, D).gross >= D.music.stages[stage].pay);
    assert.strictEqual(LifeSim.applyChoice(s, ev(D, id), 2, D, LifeSim.createRng(1)).state.job.kind, 'survival');
  }
});

test('이름을 건 강사는 5년 뒤 입시학원을 열 수 있다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  assert.ok(!LifeSim.isEligible(ev(D, 'ml_in_academy'), musician(LifeSim, D, 40, 'teacher', {}, 4)));
  const s = musician(LifeSim, D, 40, 'teacher', { mlFrom: 'piano' }, 5);
  assert.ok(LifeSim.isEligible(ev(D, 'ml_in_academy'), s));
  assert.strictEqual(LifeSim.applyChoice(s, ev(D, 'ml_in_academy'), 0, D, LifeSim.createRng(1)).state.job.stage, 'academy');
});

test('출신별 이벤트는 그 사람에게만, 이어지는 이야기는 몇 년 뒤에, 마지막은 69세에', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const FROM = [['trainer', 'ml_tn_', { musicTrainee: true }], ['trainer', 'ml_id_', { musicTrainee: true, idolDebut: true }], ['trainer', 'ml_vo_', { mlFrom: 'vocal' }], ['teacher', 'ml_pn_', { mlFrom: 'piano' }],
    ['creator', 'mk_tn_', { musicTrainee: true }], ['creator', 'mk_id_', { musicTrainee: true, idolDebut: true }], ['creator', 'mk_st_', { mlFrom: 'street' }], ['creator', 'mk_rm_', { mlFrom: 'room' }]];
  const mine = FROM.map(f => f[1]).filter(p => p !== 'mk_st_').concat('mk_st_owner');   // mk_story 와 겹치지 않게
  for (const [stage, p, flags] of FROM) {
    const own = p === 'mk_st_' ? 'mk_st_owner' : p;
    const open = D.events.filter(e => LifeSim.isEligible(e, musician(LifeSim, D, 45, stage, flags))).map(e => e.id);
    for (const q of mine) assert.strictEqual(open.some(id => id.startsWith(q)), q === own, `${own} ← ${q}`);
  }
  for (const [stage, id, pick, after, years] of [['trainer', 'ml_quit', 0, 'ml_quit_after', 7], ['academy', 'ml_hope', 0, 'ml_hope_after', 5], ['creator', 'mk_one', 0, 'mk_one_after', 6], ['creator', 'mk_story', 0, 'mk_story_after', 3]]) {
    const s = LifeSim.applyChoice(musician(LifeSim, D, 35, stage), ev(D, id), pick, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(ev(D, after), s), after);
    s.age += years;
    assert.ok(LifeSim.isEligible(ev(D, after), s), after);
  }
  for (const [stage, id] of [['trainer', 'ml_last'], ['teacher', 'ml_last'], ['academy', 'ml_last'], ['creator', 'mk_last']]) {
    assert.strictEqual(ev(D, id).ageMin, D.career.survivalUntil - 1);
    assert.ok(ev(D, id).forced && LifeSim.isEligible(ev(D, id), musician(LifeSim, D, 69, stage)));
  }
});
