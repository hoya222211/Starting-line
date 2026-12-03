const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

// 한 판을 끝까지 자동으로 돌린다. 계획은 기본 계획, 이벤트는 첫 번째 열린 선택지.
function playThrough(LifeSim, data, seed, opts = {}) {
  let s = LifeSim.newGame(seed, data);
  if (opts.health0) s.stats.health = 0;
  const rng = LifeSim.createRng(seed * 7 + 1);
  const log = { needPlanAges: [], stops: {}, lines: 0, years: 0 };
  for (let guard = 0; guard < 400 && s.alive; guard++) {
    const r = LifeSim.advanceYear(s, data, rng);
    s = r.state;
    if (opts.health0) s.stats.health = 0;
    if (r.needPlan) {
      log.needPlanAges.push(s.age);
      const def = LifeSim.getPlans(s, data).find(p => p.plan.default);
      s = LifeSim.setPlan(s, def.plan.id, data, { isChange: false });
      continue;
    }
    if (r.died) break;
    log.years++;
    if (r.line) log.lines++;
    if (r.event) {
      log.stops[s.periodId] = (log.stops[s.periodId] || 0) + 1;
      const open = LifeSim.visibleChoices(r.event, s).find(c => !c.locked);
      s = LifeSim.applyChoice(s, r.event, open.index, data, rng).state;
    }
  }
  return { state: s, log };
}

function noKidDeath(data) {
  data.stats.childMortality = { infant: { all: 0 }, child: { all: 0 }, teen: { all: 0 }, byWealth: false };
  return data;
}

test('이벤트가 하나도 없어도 끝까지 진행되고 매년 한 줄이 있다', () => {
  const { LifeSim, GAME_DATA } = load();
  const data = noKidDeath(JSON.parse(JSON.stringify(GAME_DATA)));
  data.events = [];
  const { state, log } = playThrough(LifeSim, data, 11);
  assert.strictEqual(state.alive, false);
  assert.strictEqual(log.lines, log.years);
});

test('아동 사망 0일 때 사망 나이는 40~100, 70~90 사이가 60% 이상', () => {
  const { LifeSim, GAME_DATA } = load();
  const data = noKidDeath(JSON.parse(JSON.stringify(GAME_DATA)));
  data.events = [];
  let inRange = 0;
  const N = 500;
  for (let seed = 1; seed <= N; seed++) {
    const age = playThrough(LifeSim, data, seed).state.age;
    assert.ok(age >= 40 && age <= 100, `age ${age}`);
    if (age >= 70 && age <= 90) inRange++;
  }
  assert.ok(inRange / N >= 0.6, `ratio ${inRange / N}`);
});

test('아동 사망 0이면 체력 0이어도 40세 전에는 죽지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  const data = noKidDeath(JSON.parse(JSON.stringify(GAME_DATA)));
  data.events = [];
  for (let seed = 1; seed <= 50; seed++) {
    assert.ok(playThrough(LifeSim, data, seed, { health0: true }).state.age >= 40);
  }
});

test('영아 사망 확률 1이면 첫해에 사망', () => {
  const { LifeSim, GAME_DATA } = load();
  const data = JSON.parse(JSON.stringify(GAME_DATA));
  data.stats.childMortality.infant.all = 1;
  const s = LifeSim.newGame(3, data);
  const r = LifeSim.advanceYear(s, data, LifeSim.createRng(1));
  assert.strictEqual(r.died, true);
  assert.strictEqual(r.state.alive, false);
  assert.strictEqual(r.state.age, 0);
});

test('실제 통계값으로 20세 미만 사망 비율이 기대치 ±50% 이내', () => {
  const { LifeSim, GAME_DATA } = load();
  const m = GAME_DATA.stats.childMortality;
  const survive = (1 - m.infant.all) * Math.pow(1 - m.child.all, 9) * Math.pow(1 - m.teen.all, 10);
  const expected = 1 - survive;
  const N = 20000;
  let early = 0;
  for (let seed = 1; seed <= N; seed++) {
    let s = LifeSim.newGame(seed, GAME_DATA);
    const rng = LifeSim.createRng(seed);
    while (s.alive && s.age < 20) {
      const r = LifeSim.advanceYear(s, { ...GAME_DATA, events: [] }, rng);
      s = r.state;
      if (r.needPlan) s = LifeSim.setPlan(s, LifeSim.getPlans(s, GAME_DATA).find(p => p.plan.default).plan.id, GAME_DATA, {});
    }
    if (!s.alive) early++;
  }
  const ratio = early / N;
  assert.ok(ratio >= expected * 0.5 && ratio <= expected * 1.5, `ratio ${ratio} expected ${expected}`);
});

test('8·14·17·20·30·40·60세에 계획을 고르고, 유년기엔 고르지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  const data = noKidDeath(JSON.parse(JSON.stringify(GAME_DATA)));
  data.events = [];
  const { log } = playThrough(LifeSim, data, 21);
  assert.deepStrictEqual(Array.from(log.needPlanAges), [8, 14, 17, 20, 30, 40, 60]);
});

test('이벤트가 충분하면 계획 있는 시기마다 멈춤 1~4회', () => {
  const { LifeSim, GAME_DATA } = load();
  const data = noKidDeath(JSON.parse(JSON.stringify(GAME_DATA)));
  data.events = [];
  for (let i = 0; i < 40; i++) {
    data.events.push({ id: 'g' + i, title: 't', ageMin: 0, ageMax: 120, route: [], condition: {},
      weight: 1, once: false, text: 'x', choices: [{ label: 'a', result: 'r' }] });
  }
  for (let seed = 1; seed <= 30; seed++) {
    const { state, log } = playThrough(LifeSim, data, seed);
    // 끝까지 살아낸 시기만 검사한다 (중간에 사망하면 그 시기는 제외)
    for (const p of LifeSim.PERIODS.filter(x => x.hasPlan && x.to < state.age)) {
      const n = log.stops[p.id] || 0;
      assert.ok(n >= 1 && n <= 4, `seed ${seed} ${p.id}: ${n}`);
    }
    if (state.age >= 62) assert.ok((log.stops.senior || 0) <= 4);
  }
});

test('forced 이벤트는 해당 나이에 반드시 나온다 (수능처럼)', () => {
  const { LifeSim, GAME_DATA } = load();
  const data = noKidDeath(JSON.parse(JSON.stringify(GAME_DATA)));
  data.events = [{ id: 'must', title: '수능', ageMin: 19, ageMax: 19, route: [], condition: {}, weight: 1,
    once: true, forced: true, text: 'x', choices: [{ label: 'a', result: 'r' }] }];
  // 같은 나이대에 자주 뽑히는 다른 이벤트가 있어도 forced 가 이겨야 한다
  data.events.push({ id: 'filler', title: 'f', ageMin: 17, ageMax: 19, route: [], condition: {}, weight: 50,
    once: false, text: 'x', choices: [{ label: 'a', result: 'r' }] });
  for (let seed = 1; seed <= 30; seed++) {
    let s = LifeSim.newGame(seed, data);
    const rng = LifeSim.createRng(seed);
    let seenAt = null;
    while (s.alive && s.age < 20) {
      const r = LifeSim.advanceYear(s, data, rng);
      s = r.state;
      if (r.needPlan) { s = LifeSim.setPlan(s, LifeSim.getPlans(s, data).find(p => p.plan.default).plan.id, data, {}); continue; }
      if (r.event) { if (r.event.id === 'must') seenAt = s.age; s = LifeSim.applyChoice(s, r.event, 0, data, rng).state; }
    }
    assert.strictEqual(seenAt, 19, `seed ${seed}`);
  }
});

test('유년기 1~7세 문장은 모두 다르고 데이터에 있는 문장이다', () => {
  const { LifeSim, GAME_DATA } = load();
  const data = noKidDeath(JSON.parse(JSON.stringify(GAME_DATA)));
  data.events = [];
  const all = [].concat(...Object.values(data.childhood.byAge), ...Object.values(data.childhood.byParent));
  for (let seed = 1; seed <= 30; seed++) {
    let s = LifeSim.newGame(seed, data);
    const rng = LifeSim.createRng(seed);
    const texts = [];
    while (s.age < 7) {
      const r = LifeSim.advanceYear(s, data, rng);
      s = r.state;
      texts.push(r.text);
    }
    assert.strictEqual(new Set(texts).size, texts.length, `seed ${seed}: ${texts.join(' | ')}`);
    for (const t of texts) assert.ok(all.includes(t), t);
  }
});
