// 게임 선수의 새 길과 생활 (v1.64)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const ev = (D, id) => D.events.find(e => e.id === id);
function person(LifeSim, D, gender = 'f', age = 21) {
  const s = LifeSim.createCharacter({ gender, region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.age = age; s.stats.reflex = 60; s.stats.social = 50; s.stats.money = 1000; s.job = null; s.route = 'study';
  return s;
}
function gamer(LifeSim, D, stage, flags = {}, age = 22, gender = 'f') {
  const s = person(LifeSim, D, gender, age);
  LifeSim.startJob(s, { kind: 'pro', field: 'esports', stage }, D);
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

test('준프로·프로게이머·우승 스타마다 전용 이벤트가 20개 이상이고, 빠진 글이 없다', () => {
  const { GAME_DATA: D } = load();
  assert.strictEqual(new Set(D.events.map(e => e.id)).size, D.events.length, '겹치는 id');
  const all = D.events.filter(e => /^pg_/.test(e.id));
  for (const st of D.pro.fields.esports.athleteStages) {
    const n = all.filter(e => !e.condition.flagIs && !e.condition.gender && !/_after$/.test(e.id) && e.condition.pro && (e.condition.pro.stage || []).includes(st)).length;
    assert.ok(n >= 20, st + ' ' + n);
  }
  const checks = new Set(D.checks.map(c => c.id));
  for (const c of all.flatMap(e => e.choices)) {
    if (c.check) assert.ok(checks.has(c.check.id) && c.check.onSuccess.result && c.check.onFail.result, c.label);
    else assert.ok(c.result, c.label);
  }
});

test('아마추어 대회와 대학 리그에서 준프로가 된다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D);
  assert.ok(LifeSim.isEligible(ev(D, 'pg_in_open'), s) && !LifeSim.isEligible(ev(D, 'pg_in_uni'), s), '대학생이 아니면 대학 리그는 없다');
  s.flags.university = true; s.flags.gradAge = 23;
  assert.ok(LifeSim.isEligible(ev(D, 'pg_in_uni'), s));
  assert.ok(!LifeSim.isEligible(ev(D, 'pg_in_open'), s), '대학생은 대학 리그로');
  s.flags.university = false;
  s.flags.retaking = true;
  assert.ok(!LifeSim.isEligible(ev(D, 'pg_in_open'), s), '재수 중에는 없다');
  s.flags.retaking = false; s.stats.reflex = 45;
  assert.ok(!LifeSim.isEligible(ev(D, 'pg_in_open'), s), '반응이 모자라면 없다');
  s.stats.reflex = 60;
  for (const [id, from] of [['pg_in_open', 'open'], ['pg_in_uni', 'uni']]) {
    const r = roll(LifeSim, D, s, id, 0);
    assert.strictEqual([r.job.field, r.job.stage, r.flags.pgFrom, !!r.job.team].join(), 'esports,semi,' + from + ',true');
  }
});

test('은퇴한 선수만 복귀할 수 있고, 두 해 뒤 다시 은퇴해 다음 길을 고른다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = gamer(LifeSim, D, 'pro', {}, 26);
  s.flags.proPivotNow = true;
  let r = LifeSim.applyChoice(s, ev(D, 'es_pivot'), 0, D, LifeSim.createRng(1)).state;
  r.pendingEventId = null; r.age = 27; r.job.stageYears = 1;
  assert.ok(LifeSim.isEligible(ev(D, 'pg_in_back'), r));
  assert.ok(!LifeSim.isEligible(ev(D, 'pg_in_back'), Object.assign(gamer(LifeSim, D, 'coach', {}, 27), {})), '선수가 아니었던 코치');
  r = roll(LifeSim, D, r, 'pg_in_back', 0);
  assert.strictEqual([r.job.stage, r.flags.pgFrom, r.flags.retireAt].join(), 'pro,back,29');
  r.age = 29; r.pendingEventId = null;
  assert.ok(LifeSim.isEligible(ev(D, 'es_retire'), r));
  r = LifeSim.applyChoice(r, ev(D, 'es_retire'), 0, D, LifeSim.createRng(1)).state;
  assert.strictEqual(r.pendingEventId, 'pg_last_seat', '은퇴하는 날의 마지막 장면');
  r = LifeSim.applyChoice(r, ev(D, 'pg_last_seat'), 0, D, LifeSim.createRng(1)).state;
  assert.strictEqual(r.pendingEventId, 'es_pivot', '두 번째 은퇴에도 다음 길을 고른다');
});

test('콜업·결승 뒤에는 선수 생활의 한 장면이 이어진다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [stage, id] of [['semi', 'es_debut'], ['pro', 'es_star']]) {
    const r = LifeSim.applyChoice(gamer(LifeSim, D, stage), ev(D, id), 0, D, LifeSim.createRng(5)).state;
    assert.match(r.pendingEventId, /^pg_/);
  }
});

test('길마다 다른 장면이 나오고, 전역 이야기는 선수로 복무한 사람에게만 나온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [from, key] of [[null, 'ac'], ['open', 'op'], ['uni', 'un'], ['back', 'bk']]) {
    const s = gamer(LifeSim, D, 'pro', from ? { pgFrom: from } : {}, from === 'back' ? 28 : 22);
    const open = D.events.filter(e => /^pg_(ac|op|un|bk)_/.test(e.id) && LifeSim.isEligible(e, s)).map(e => e.id);
    assert.ok(open.length === 2 && open.every(id => id.startsWith('pg_' + key + '_')), open.join());
  }
  for (const id of ['pg_debut_booth', 'pg_nick']) {
    assert.ok(LifeSim.isEligible(ev(D, id), gamer(LifeSim, D, 'pro', { pgFrom: 'uni' }, 24)), id);
    assert.ok(!LifeSim.isEligible(ev(D, id), gamer(LifeSim, D, 'pro', { pgFrom: 'back' }, 24)), '복귀한 선수의 ' + id);
  }
  assert.ok(!LifeSim.isEligible(ev(D, 'pg_graduation'), gamer(LifeSim, D, 'semi', { pgFrom: 'uni' }, 20)), '대학생의 고등학교 졸업식');
  const mil = ev(D, 'pg_ac_military');
  assert.ok(LifeSim.isEligible(mil, gamer(LifeSim, D, 'pro', { served: true }, 23, 'm')));
  assert.ok(!LifeSim.isEligible(mil, gamer(LifeSim, D, 'pro', { served: true, milExempt: true }, 23, 'm')), '메달로 면제');
});

test('아시안게임 금메달이면 병역 특례, 은메달이면 아니다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = gamer(LifeSim, D, 'pro', {}, 20, 'm');
  assert.ok(roll(LifeSim, D, s, 'pg_asiad', 0).flags.milExempt);
  assert.ok(!roll(LifeSim, D, s, 'pg_asiad', 0, false).flags.served);
});

test('편지는 5년, 이상한 부탁은 3년 뒤 돌아온다 (은퇴해서 해설이 되어도)', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [id, pick, years] of [['pg_letter', 0, 5], ['pg_offer', 2, 3]]) {
    const s = LifeSim.applyChoice(gamer(LifeSim, D, 'pro'), ev(D, id), pick, D, LifeSim.createRng(1)).state;
    const after = ev(D, id + '_after');
    assert.ok(after.forced && !LifeSim.isEligible(after, s));
    s.age += years; s.job.stage = 'caster';
    assert.ok(LifeSim.isEligible(after, s), id);
  }
});
