// 가게·스타트업의 길과 이벤트 (v1.62)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const ev = (D, id) => D.events.find(e => e.id === id);
function person(LifeSim, D, gender = 'f') {
  const s = LifeSim.createCharacter({ gender, region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.age = 30; s.stats.study = 60; s.stats.social = 55; s.stats.money = 3000; s.job = null; s.route = 'study';
  return s;
}
function owner(LifeSim, D, stage, flags = {}, years = 0) {
  const s = person(LifeSim, D);
  LifeSim.startJob(s, { kind: 'business', stage }, D);
  s.job.years = years;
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

test('가게와 스타트업에 전용 이벤트가 20개 이상씩 있고, 빠진 글이 없다', () => {
  const { GAME_DATA: D } = load();
  assert.strictEqual(new Set(D.events.map(e => e.id)).size, D.events.length, '겹치는 id');
  const has = stages => D.events.filter(e => /^(gs|su|bz)_/.test(e.id) && !e.condition.flagIs && (e.condition.bizStage || []).some(x => stages.includes(x))).length;
  assert.ok(has(['shop']) >= 20 && has(['startup', 'growth']) >= 20, has(['shop']) + ',' + has(['startup', 'growth']));
  const checks = new Set(D.checks.map(c => c.id));
  for (const e of D.events.filter(x => /^(gs|su)_/.test(x.id))) for (const c of e.choices) {
    if (c.check) assert.ok(checks.has(c.check.id) && c.check.onSuccess.result && c.check.onFail.result, c.label);
    else assert.ok(c.result, c.label);
  }
  for (const e of D.events) for (const id of e.then || []) assert.ok(ev(D, id), e.id + ' → ' + id);
});

test('노점은 3년 뒤 첫 가게를 얻을 수 있고, 떨어지면 노점을 계속한다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const f = person(LifeSim, D), m = person(LifeSim, D, 'm');
  assert.ok(LifeSim.isEligible(ev(D, 'gs_in_truck'), f) && !LifeSim.isEligible(ev(D, 'gs_in_truck'), m), '남성은 병역 뒤');
  const r = roll(LifeSim, D, f, 'gs_in_truck', 0);
  assert.strictEqual([r.job.stage, r.route, r.flags.gsFrom].join(), 'stall,business,truck');
  assert.ok(!LifeSim.isEligible(ev(D, 'gs_stall_up'), r) && !LifeSim.isEligible(ev(D, 'gs_tr_truck'), r));
  r.age += 3;
  assert.ok(LifeSim.isEligible(ev(D, 'gs_stall_up'), r));
  assert.strictEqual(roll(LifeSim, D, r, 'gs_stall_up', 0).job.stage, 'shop');
  assert.strictEqual(roll(LifeSim, D, r, 'gs_stall_up', 0, false).job.stage, 'stall');
  const quit = LifeSim.applyChoice(r, ev(D, 'gs_stall_up'), 2, D, LifeSim.createRng(1)).state;
  assert.strictEqual(quit.job.kind, 'survival');
});

test('회사원이 창업하면 퇴직하고 새 회사를 열며, 떨어지면 회사에 남는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D);
  LifeSim.startJob(s, { kind: 'company', size: 'large', role: 'dev' }, D);
  s.job.years = 4;
  assert.ok(LifeSim.isEligible(ev(D, 'su_in_inside'), s));
  const r = roll(LifeSim, D, s, 'su_in_inside', 0);
  assert.strictEqual([r.job.kind, r.job.stage, r.flags.suFrom, r.flags.pitchAt - r.age].join(), 'business,startup,inside,2');
  assert.strictEqual(roll(LifeSim, D, s, 'su_in_inside', 0, false).job.kind, 'company');
});

test('가게를 닫은 사람은 다시 창업할 수 있고, 투자 도전 횟수를 처음부터 센다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D);
  assert.ok(!LifeSim.isEligible(ev(D, 'su_in_again'), s));
  Object.assign(s.flags, { bizClosed: 1, business: 'shop', gsFrom: 'truck', pitchTries: 4 });
  assert.ok(LifeSim.isEligible(ev(D, 'su_in_again'), s));
  const r = roll(LifeSim, D, s, 'su_in_again', 0);
  assert.strictEqual([r.job.stage, r.flags.pitchTries].join(), 'startup,0');
});

test('돌아오는 이야기는 그 선택을 한 사람에게만 반드시 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [id, pick, after, stage, years] of [['gs_taste', 0, 'gs_taste_after', 'shop', 9], ['gs_origin', 2, 'gs_origin_after', 'shop', 3], ['su_first_user', 0, 'su_first_user_after', 'growth', 6], ['su_promise', 2, 'su_promise_after', 'startup', 3]]) {
    const s = owner(LifeSim, D, stage);
    s.age = 35;
    const r = LifeSim.applyChoice(s, ev(D, id), pick, D, LifeSim.createRng(1)).state;
    r.age = 35 + years;
    assert.ok(ev(D, after).forced && LifeSim.isEligible(ev(D, after), r), after);
    s.age = 35 + years;
    assert.ok(!LifeSim.isEligible(ev(D, after), s), after);
  }
});

test('단계와 출신에 맞는 장면만 나오고, 스타트업에는 가게 알림이 오지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const shop = owner(LifeSim, D, 'shop', { gsFrom: 'alba' }, 8), up = owner(LifeSim, D, 'startup'), stall = owner(LifeSim, D, 'stall');
  const ok = (id, s) => LifeSim.isEligible(ev(D, id), s);
  assert.ok(ok('gs_al_boss', shop) && !ok('gs_tr_truck', shop) && ok('gs_neighbor', shop) && !ok('su_bug', shop) && !ok('gs_s3_owner', shop));
  assert.ok(ok('su_ramen', up) && !ok('gs_cat', up) && !ok('su_li_price', up) && !ok('su_ai', up));
  assert.ok(ok('gs_st_dog', stall) && !ok('gs_cat', stall));
  const rent = D.notices.find(n => n.id === 'bz_rent');
  assert.strictEqual([shop, up, stall].map(s => LifeSim.noticeFits(rent, s, 5)).join(), 'true,false,false');
  assert.ok(D.art.jobScenes[D.art.jobOf(stall)].svg, '노점 그림');
  shop.age = up.age = 69; up.job.stage = 'growth';
  assert.ok(ok('gs_last', shop) && ok('su_last', up));
});
