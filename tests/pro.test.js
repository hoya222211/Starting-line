// 재능 루트: 체육·미술·게임 (기획서 7-4-2, v0.10)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function kid(LifeSim, D, wealth, gender) {
  const s = LifeSim.createCharacter({ gender: gender || 'm', region: 'metro', wealth, debt: false, parent: 'warm',
    talents: ['athletic', 'reflex', 'aesthetic'], rare: null }, 3, D);
  return s;
}
const ev = (D, id) => D.events.find(e => e.id === id);
const pick = (LifeSim, e, s, label) => LifeSim.visibleChoices(e, s).find(c => c.choice.label.includes(label));
// 판정이 붙을 때까지 시드를 바꿔 본다
function until(LifeSim, D, s, e, label, ok) {
  for (let seed = 1; seed < 80; seed++) {
    const r = LifeSim.applyChoice(s, e, pick(LifeSim, e, s, label).index, D, LifeSim.createRng(seed)).state;
    if (ok(r)) return r;
  }
  return null;
}

test('체육: 운동부 종목 선택(야구는 빠듯하면 잠김) → 선수 생활 → 드래프트', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = kid(LifeSim, D, 'poor'); s.age = 14; s.periodId = 'middle'; s.plan = 'mid_sports';
  const p = ev(D, 'sp_pick');
  assert.ok(LifeSim.isEligible(p, s));
  assert.ok(pick(LifeSim, p, s, '야구').locked);
  assert.ok(!pick(LifeSim, p, s, '축구').locked);
  let t = LifeSim.applyChoice(s, p, pick(LifeSim, p, s, '축구').index, D, LifeSim.createRng(1)).state;
  assert.strictEqual(t.flags.sport, 'soccer');
  t.age = 18; t.periodId = 'high';
  assert.ok(LifeSim.getPlans(t, D).some(x => x.plan.id === 'hi_athlete'));
  t.plan = 'hi_athlete'; t.stats.health = 100;
  const d = ev(D, 'sp_draft');
  assert.ok(LifeSim.isEligible(d, t));
  const pro = until(LifeSim, D, t, d, '드래프트', r => r.job);
  assert.ok(pro);
  assert.strictEqual(pro.job.kind, 'pro');
  assert.strictEqual(pro.route, 'sports');
  assert.match(LifeSim.jobSummary(pro, D), /축구 신인/);
  assert.ok(!LifeSim.isEligible(ev(D, 'hi_suneung'), Object.assign(pro, { age: 19 })), '선수는 수능을 건너뛴다');
});

test('체육: 1군 → 스타 → 은퇴 → 코치 → 감독, 스타면 함성 속의 이름 엔딩', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = kid(LifeSim, D, 'normal'); s.age = 20; s.periodId = 'youth'; s.flags.sport = 'basketball'; s.flags.served = true;
  LifeSim.startJob(s, { kind: 'pro', field: 'sports', stage: 'rookie' }, D);
  assert.strictEqual(s.flags.retireAt, D.pro.fields.sports.retireAge);
  s.age = 22; s.stats.health = 100;
  const r1 = until(LifeSim, D, s, ev(D, 'sp_regular'), '내 플레이', r => r.job.stage === 'regular');
  assert.ok(r1);
  r1.age = r1.flags.starAt;
  const r2 = until(LifeSim, D, r1, ev(D, 'sp_star'), '결과', r => r.job.stage === 'star');
  assert.ok(r2 && r2.flags.sportsStar);
  r2.age = 34;
  const ret = ev(D, 'sp_retire');
  assert.ok(LifeSim.isEligible(ret, r2));
  const r3 = LifeSim.applyChoice(r2, ret, 0, D, LifeSim.createRng(1)).state;
  assert.strictEqual(r3.pendingEventId, 'sp_pivot');
  const r4 = LifeSim.applyChoice(r3, ev(D, 'sp_pivot'), 0, D, LifeSim.createRng(1)).state;
  assert.strictEqual(r4.job.stage, 'coach');
  assert.strictEqual(r4.flags.proPivot, 'sports');
  r4.age = r4.flags.managerAt; r4.stats.social = 100;
  const r5 = until(LifeSim, D, r4, ev(D, 'sp_manager'), '감독', r => r.job.stage === 'manager');
  assert.ok(r5);
  r5.age = 80; r5.stats.bond = 50; r5.stats.money = 20000;
  assert.strictEqual(LifeSim.judgeEnding(r5, D.endings).id, 'arena_name');
});

test('체육: 1군 승격을 세 번 떨어지면 방출 → 다음 길', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = kid(LifeSim, D, 'normal'); s.age = 20; s.periodId = 'youth';
  LifeSim.startJob(s, { kind: 'pro', field: 'sports', stage: 'rookie' }, D);
  s.flags.proTries = 3; s.age = 26;
  assert.ok(!LifeSim.isEligible(ev(D, 'sp_regular'), s));
  assert.ok(LifeSim.isEligible(ev(D, 'sp_released'), s));
  assert.ok(LifeSim.salaryOf(s, D).gameValue);
});

test('미술: 공모전 → 신진 작가 → 개인전 → 전업 작가 → 큰 상, 정년은 없고 전향할 수 있다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = kid(LifeSim, D, 'poor', 'f'); s.age = 24; s.periodId = 'youth'; s.plan = 'yo_art'; s.stats.sense = 100;
  const c = ev(D, 'ar_contest_plan');
  assert.ok(LifeSim.isEligible(c, s));
  const a = until(LifeSim, D, s, c, '작품', r => r.job);
  assert.ok(a);
  assert.strictEqual(a.route, 'art');
  assert.ok(!a.flags.retireAt, '미술은 은퇴 나이가 없다');
  a.age = a.flags.proNext;
  const b = until(LifeSim, D, a, ev(D, 'ar_solo'), '전시', r => r.job.stage === 'artist');
  assert.ok(b);
  b.age = b.flags.starAt;
  const st = until(LifeSim, D, b, ev(D, 'ar_award'), '결과', r => r.job.stage === 'star');
  assert.ok(st && st.flags.artStar);
  st.age = 80; st.stats.bond = 50; st.stats.money = 20000;
  assert.strictEqual(LifeSim.judgeEnding(st, D.endings).id, 'canvas_time');
  // 35세 압박 → 전향
  b.age = 36;
  const ag = ev(D, 'ar_age');
  assert.ok(LifeSim.isEligible(ag, b));
  const p1 = LifeSim.applyChoice(b, ag, 1, D, LifeSim.createRng(1)).state;
  const p2 = LifeSim.applyChoice(p1, ev(D, 'ar_pivot'), 0, D, LifeSim.createRng(1)).state;
  assert.strictEqual(p2.job.stage, 'illustrator');
  assert.strictEqual(p2.flags.proPivot, 'art');
});
test('게임: 아카데미(빠듯하면 잠김, 혼자 연습은 열림) → 준프로 → 1군 → 우승 → 26세 은퇴 → 스트리머·코치', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = kid(LifeSim, D, 'poor', 'f'); s.age = 15; s.periodId = 'middle'; s.plan = 'mid_game'; s.stats.reflex = 60;
  const a = ev(D, 'es_academy');
  assert.ok(LifeSim.isEligible(a, s));
  assert.ok(pick(LifeSim, a, s, '아카데미').locked);
  assert.ok(!pick(LifeSim, a, s, '혼자').locked);
  let t = LifeSim.applyChoice(s, a, pick(LifeSim, a, s, '혼자').index, D, LifeSim.createRng(1)).state;
  t.age = 16; t.stats.reflex = 100;
  const tr = ev(D, 'es_tryout');
  assert.ok(LifeSim.isEligible(tr, t));
  const semi = until(LifeSim, D, t, tr, '테스트', r => r.job);
  assert.ok(semi);
  assert.strictEqual(semi.job.stage, 'semi');
  assert.strictEqual(semi.flags.retireAt, D.pro.fields.esports.retireAge);
  semi.age = semi.flags.proNext;
  const p = until(LifeSim, D, semi, ev(D, 'es_debut'), '기회', r => r.job.stage === 'pro');
  assert.ok(p);
  p.age = p.flags.starAt;
  const st = until(LifeSim, D, p, ev(D, 'es_star'), '마지막', r => r.job.stage === 'star');
  assert.ok(st && st.flags.esportsStar);
  st.age = 26;
  const ret = ev(D, 'es_retire');
  assert.ok(LifeSim.isEligible(ret, st));
  const r1 = LifeSim.applyChoice(st, ret, 0, D, LifeSim.createRng(1)).state;
  r1.stats.social = 100;
  const pv = ev(D, 'es_pivot');
  const r2 = until(LifeSim, D, r1, pv, '스트리머', r => r.job.stage === 'streamer');
  assert.ok(r2);
  assert.strictEqual(r2.flags.proPivot, 'esports');
  r2.age = 80; r2.stats.bond = 50; r2.stats.money = 20000;
  assert.strictEqual(LifeSim.judgeEnding(r2, D.endings).id, 'last_game');
});
test('상무와 메달 병역 특례 (v0.11): 체육 선수는 일반 입영 대신 상무 이벤트, 아시안게임 금메달이면 면제', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = kid(LifeSim, D, 'normal'); s.age = 18; s.stats.health = 100;
  LifeSim.startJob(s, { kind: 'pro', field: 'sports', stage: 'rookie' }, D);
  s.route = 'sports'; s.flags.sportsPro = true;
  s.age = 21;
  assert.ok(!LifeSim.isEligible(ev(D, 'mil_enlist'), s), '체육 선수는 일반 입영 통지가 오지 않는다');
  assert.ok(!LifeSim.isEligible(ev(D, 'mil_sangmu'), s));
  s.age = 24;
  const m = ev(D, 'mil_sangmu');
  assert.ok(LifeSim.isEligible(m, s));
  const ok = until(LifeSim, D, s, m, '상무', r => r.flags.sangmu);
  assert.ok(ok && ok.flags.inService);
  // 아시안게임 금메달 → 면제 (복무 전)
  const g = LifeSim.clone(s); g.age = 23; LifeSim.setProStage(g, 'regular', D);
  const a = ev(D, 'sp_asiad');
  assert.ok(LifeSim.isEligible(a, g));
  const gold = until(LifeSim, D, g, a, '금메달', r => r.flags.milExempt);
  assert.ok(gold, '금메달이면 면제');
  assert.ok(gold.flags.served && !gold.flags.inService);
  assert.ok(!LifeSim.isEligible(m, Object.assign(LifeSim.clone(gold), { age: 24 })), '면제되면 입영 이벤트가 없다');
  // 여성 선수는 메달을 따도 병역 플래그가 생기지 않는다
  const f = kid(LifeSim, D, 'normal', 'f'); f.age = 23; f.stats.health = 100;
  LifeSim.startJob(f, { kind: 'pro', field: 'sports', stage: 'regular' }, D); f.route = 'sports';
  const fg = until(LifeSim, D, f, a, '금메달', r => r.stats.fame >= 12);
  assert.ok(fg && !fg.flags.milExempt);
});
test('선수가 되는 길 (v0.12): 체육 선생님 권유, 선수반 권유면 계획과 상관없이 드래프트, 대학 리그 드래프트', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = kid(LifeSim, D, 'normal'); s.age = 14; s.periodId = 'middle'; s.plan = 'mid_default';
  const m = ev(D, 'sp_scout_mid');
  assert.ok(LifeSim.isEligible(m, s), '운동신경 재능이 있으면 선생님이 알아본다');
  const t = LifeSim.applyChoice(s, m, 0, D, LifeSim.createRng(1)).state;
  assert.strictEqual(t.plan, 'mid_sports');
  assert.ok(t.talentsKnown.includes('athletic'));
  // 재능도 없고 체력도 낮으면 나오지 않는다
  const n = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  n.age = 14; n.plan = 'mid_default'; n.stats.health = 30;
  assert.ok(!LifeSim.isEligible(m, n));
  // 선수반 → 18세 드래프트 (고등학교 계획이 달라도)
  const h = LifeSim.clone(t); h.age = 16; h.flags.sport = 'soccer';
  const hs = ev(D, 'sp_scout_high');
  const ht = LifeSim.applyChoice(h, hs, 0, D, LifeSim.createRng(1)).state;
  ht.age = 18; ht.plan = 'hi_default';
  assert.ok(LifeSim.isEligible(ev(D, 'sp_draft'), ht));
  // 대학 리그 드래프트
  const u = LifeSim.clone(t); u.age = 22; u.flags.sport = 'soccer'; u.flags.university = true; u.stats.health = 100;
  const cd = ev(D, 'sp_college_draft');
  assert.ok(LifeSim.isEligible(cd, u));
  const pro = until(LifeSim, D, u, cd, '드래프트', r => r.job && r.job.kind === 'pro');
  assert.ok(pro && pro.flags.sportsPro);
});