// 솔로 가수가 되는 길과 이벤트 (v1.61)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const ev = (D, id) => D.events.find(e => e.id === id);
function person(LifeSim, D, gender = 'f') {
  const s = LifeSim.createCharacter({ gender, region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.age = 27; s.stats.sense = 52; s.stats.social = 50; s.job = null; s.route = 'study';
  return s;
}
function singer(LifeSim, D, age, stage, flags = {}, years = 0) {
  const s = person(LifeSim, D);
  Object.assign(s.flags, flags);
  LifeSim.setMusicStage(s, stage, D);
  s.route = 'music'; s.age = age; s.job.stageYears = years;
  return s;
}
function roll(LifeSim, D, s, id, pick, want = true) {
  for (let i = 1; i < 400; i++) {
    const r = LifeSim.applyChoice(s, ev(D, id), pick, D, LifeSim.createRng(i));
    if (r.check.success === want) return r.state;
  }
  throw new Error(id);
}

test('솔로 가수 전용 이벤트가 20개 이상이고, 빠진 글이 없다', () => {
  const { GAME_DATA: D } = load();
  assert.strictEqual(new Set(D.events.map(e => e.id)).size, D.events.length, '겹치는 id');
  const all = D.events.filter(e => /^sl_/.test(e.id));
  const common = all.filter(e => (e.condition.musicStage || []).join() === 'solo' && !e.condition.flagIs && !(e.condition.flags.has || []).length);
  assert.ok(common.length >= 20, String(common.length));
  const checks = new Set(D.checks.map(c => c.id));
  for (const c of all.flatMap(e => e.choices)) {
    if (c.check) assert.ok(checks.has(c.check.id) && c.check.onSuccess.result && c.check.onFail.result, c.label);
    else assert.ok(c.result, c.label);
  }
});

test('방송 오디션에 붙으면 무명 가수로 시작해 3년 뒤 이름을 알릴 판정이 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const f = person(LifeSim, D), m = person(LifeSim, D, 'm');
  assert.ok(!LifeSim.isEligible(ev(D, 'sl_in_tv'), f), '준비 전');
  f.birth.talents = ['pitch']; m.birth.talents = ['pitch'];
  assert.ok(LifeSim.isEligible(ev(D, 'sl_in_tv'), f) && !LifeSim.isEligible(ev(D, 'sl_in_tv'), m), '남성은 병역 뒤');
  const r = roll(LifeSim, D, f, 'sl_in_tv', 0);
  assert.strictEqual([r.job.stage, r.route, r.flags.slFrom, r.flags.unknown].join(), 'solo,music,tv,true');
  assert.strictEqual(LifeSim.salaryOf(r, D).gross, D.music.stages.solo.unknown.pay);
  assert.ok(!LifeSim.isEligible(ev(D, 'sl_award'), r), '무명에게 시상식은 없다');
  assert.ok(!LifeSim.isEligible(ev(D, 'sl_break'), r));
  r.age += 3; r.stats.sense = 60;
  assert.ok(LifeSim.isEligible(ev(D, 'sl_break'), r));
  const up = roll(LifeSim, D, r, 'sl_break', 0);
  assert.ok(!up.flags.unknown && LifeSim.salaryOf(up, D).gross >= D.music.stages.solo.pay);
  assert.ok(!LifeSim.isEligible(ev(D, 'sl_break'), up));
});

test('거리의 가수·작곡가·보컬 트레이너는 3년 뒤 바로 솔로 가수가 되고, 떨어지면 하던 일을 한다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [stage, id, from] of [['creator', 'sl_in_street', 'street'], ['composer', 'sl_in_studio', 'studio'], ['trainer', 'sl_in_studio', 'studio']]) {
    assert.ok(!LifeSim.isEligible(ev(D, id), singer(LifeSim, D, 32, stage, {}, 2)));
    assert.ok(!LifeSim.isEligible(ev(D, id), singer(LifeSim, D, 32, stage, { unknown: true }, 5)));
    const s = singer(LifeSim, D, 32, stage, {}, 3);
    assert.ok(LifeSim.isEligible(ev(D, id), s), stage);
    const r = roll(LifeSim, D, s, id, 0);
    assert.strictEqual([r.job.stage, r.flags.slFrom, !!r.flags.unknown].join(), ['solo', from, false].join());
    assert.strictEqual(roll(LifeSim, D, s, id, 0, false).job.stage, stage);
  }
});

test('출신마다 전용 이벤트가 두 개씩 나온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [flags, key] of [[{ idolDebut: true }, 'id'], [{ slFrom: 'tv' }, 'tv'], [{ slFrom: 'street' }, 'st'], [{ slFrom: 'studio' }, 'sd']]) {
    const s = singer(LifeSim, D, 40, 'solo', flags, 12);
    const open = D.events.filter(e => /^sl_(id|tv|st|sd)_/.test(e.id) && LifeSim.isEligible(e, s)).map(e => e.id);
    assert.ok(open.length === 2 && open.every(id => id.startsWith('sl_' + key + '_')), open.join());
  }
});

test('섬 학교는 8년 뒤, 순위 조작은 3년 뒤 돌아온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [id, pick, years] of [['sl_island', 0, 8], ['sl_chart', 2, 3]]) {
    const s = LifeSim.applyChoice(singer(LifeSim, D, 35, 'solo', {}, 5), ev(D, id), pick, D, LifeSim.createRng(1)).state;
    const after = ev(D, id + '_after');
    assert.ok(!LifeSim.isEligible(after, s) && after.forced);
    s.age += years;
    assert.ok(LifeSim.isEligible(after, s), id);
  }
});
