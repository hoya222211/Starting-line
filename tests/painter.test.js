// 미술 작가의 새 길과 생활 (v1.63)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const ev = (D, id) => D.events.find(e => e.id === id);
function person(LifeSim, D, gender = 'f', age = 30) {
  const s = LifeSim.createCharacter({ gender, region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.age = age; s.stats.sense = 60; s.stats.social = 50; s.stats.money = 1000; s.job = null; s.route = 'study';
  return s;
}
function painter(LifeSim, D, stage, flags = {}, years = 0, age = 45) {
  const s = person(LifeSim, D, 'f', age);
  LifeSim.startJob(s, { kind: 'pro', field: 'art', stage }, D);
  s.job.years = s.job.stageYears = years;
  Object.assign(s.flags, flags);
  return s;
}
function roll(LifeSim, D, s, id, pick, want = true) {
  for (let i = 1; i < 400; i++) {
    const r = LifeSim.applyChoice(s, ev(D, id), pick, D, LifeSim.createRng(i));
    if (r.check.success === want) return r.state;
  }
  throw new Error(id);
}

test('신진·전업·주목받는 작가마다 전용 이벤트가 20개 이상이고, 빠진 글이 없다', () => {
  const { GAME_DATA: D } = load();
  assert.strictEqual(new Set(D.events.map(e => e.id)).size, D.events.length, '겹치는 id');
  const all = D.events.filter(e => /^hw_/.test(e.id));
  for (const st of D.pro.fields.art.athleteStages) {
    const n = all.filter(e => !e.condition.flagIs && !/_after$/.test(e.id) && e.condition.pro && (e.condition.pro.stage || []).includes(st)).length;
    assert.ok(n >= 20, st + ' ' + n);
  }
  const checks = new Set(D.checks.map(c => c.id));
  for (const c of all.flatMap(e => e.choices)) {
    if (c.check) assert.ok(checks.has(c.check.id) && c.check.onSuccess.result && c.check.onFail.result, c.label);
    else assert.ok(c.result, c.label);
  }
});

test('늦은 나이와 담벼락에서 신진 작가가 되고, 서른다섯의 압박은 오지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [id, from, age] of [['hw_in_late', 'late', 42], ['hw_in_wall', 'wall', 30]]) {
    const f = person(LifeSim, D, 'f', age), m = person(LifeSim, D, 'm', age);
    if (from === 'wall') for (const s of [f, m]) { assert.ok(!LifeSim.isEligible(ev(D, id), s), '생계 일을 할 때만'); s.job = { kind: 'survival', years: 1 }; s.route = 'survival'; }
    assert.ok(LifeSim.isEligible(ev(D, id), f) && !LifeSim.isEligible(ev(D, id), m), '남성은 병역 뒤');
    m.flags.served = true;
    assert.ok(LifeSim.isEligible(ev(D, id), m));
    const r = roll(LifeSim, D, f, id, 0);
    assert.strictEqual([r.job.field, r.job.stage, r.flags.hwFrom].join(), 'art,emerging,' + from);
    r.age = 40;
    assert.ok(!LifeSim.isEligible(ev(D, 'ar_age'), r));
    r.age = r.flags.proNext = 62;
    assert.ok(LifeSim.isEligible(ev(D, 'ar_solo'), r), '늦게 시작해도 개인전이 온다');
  }
});

test('강사·일러스트레이터는 4년 뒤 바로 전업 작가가 되고, 떨어지면 하던 일을 한다. 두 번째 전향도 막히지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const stage of ['teacher', 'illustrator', 'designer', 'webtoon']) {
    assert.ok(!LifeSim.isEligible(ev(D, 'hw_in_side'), painter(LifeSim, D, stage, {}, 3)));
    assert.ok(!LifeSim.isEligible(ev(D, 'hw_in_side'), painter(LifeSim, D, stage, { unknown: true }, 6)));
    const s = painter(LifeSim, D, stage, {}, 4);
    assert.ok(LifeSim.isEligible(ev(D, 'hw_in_side'), s));
    const up = roll(LifeSim, D, s, 'hw_in_side', 0);
    assert.strictEqual([up.job.stage, up.flags.hwFrom].join(), 'artist,side');
    assert.strictEqual(roll(LifeSim, D, s, 'hw_in_side', 0, false).job.stage, stage);
    up.flags.proPivotNow = true;
    const again = LifeSim.applyChoice(up, ev(D, 'ar_pivot'), 0, D, LifeSim.createRng(1)).state;
    again.flags.proPivotNow = true; LifeSim.setProStage(again, 'artist', D);
    assert.ok(LifeSim.isEligible(ev(D, 'ar_pivot'), again));
  }
});

test('길마다 전용 이벤트가 두 개씩 나온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [from, key] of [[null, 'ct'], ['late', 'lt'], ['wall', 'wl'], ['side', 'sd']]) {
    const s = painter(LifeSim, D, 'artist', from ? { hwFrom: from } : {}, 9, from ? 45 : 34);
    const open = D.events.filter(e => /^hw_(ct|lt|wl|sd)_/.test(e.id) && LifeSim.isEligible(e, s)).map(e => e.id);
    assert.ok(open.length === 2 && open.every(id => id.startsWith('hw_' + key + '_')), open.join());
  }
});

test('나눠 준 그림은 8년, 두 점은 3년, 벽 하나는 6년 뒤 돌아온다 (다른 미술 일을 해도)', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [id, years] of [['hw_mover', 8], ['hw_twin', 3], ['hw_junior', 6]]) {
    const s = LifeSim.applyChoice(painter(LifeSim, D, 'artist', {}, 5), ev(D, id), 0, D, LifeSim.createRng(1)).state;
    const after = ev(D, id + '_after');
    assert.ok(after.forced && !LifeSim.isEligible(after, s));
    s.age += years;
    assert.ok(LifeSim.isEligible(after, s), id);
    s.job.stage = 'teacher';
    assert.ok(LifeSim.isEligible(after, s), id);
  }
});
