const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function person(LifeSim, GAME_DATA, age, over = {}) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: over.wealth || 'normal', debt: false,
    parent: 'warm', talents: ['math', 'pitch'], rare: null }, 5, GAME_DATA);
  s.age = age;
  if (over.route) s.route = over.route;
  if (over.money != null) s.stats.money = over.money;
  return s;
}

test('알림 데이터는 80개 이상, id 유일, 문장 있음', () => {
  const { GAME_DATA } = load();
  const ids = GAME_DATA.notices.map(n => n.id);
  assert.ok(ids.length >= 80, `${ids.length}`);
  assert.strictEqual(new Set(ids).size, ids.length);
  for (const n of GAME_DATA.notices) assert.ok(n.text.length > 3, n.id);
});

test('planYear: 알림 3~5개(후보가 충분하면), 서로 다른 달, 달 순서, 이벤트 달 2~11', () => {
  const { LifeSim, GAME_DATA } = load();
  for (let seed = 1; seed <= 200; seed++) {
    const s = person(LifeSim, GAME_DATA, 30, { route: 'company' });
    const y = LifeSim.planYear(s, GAME_DATA, LifeSim.createRng(seed), true);
    assert.ok(y.notices.length >= 3 && y.notices.length <= 5, `${y.notices.length}`);
    const months = y.notices.map(n => n.month);
    assert.strictEqual(new Set(months).size, months.length);
    assert.deepStrictEqual(Array.from(months), Array.from(months).sort((a, b) => a - b));
    assert.ok(months.every(m => m >= 1 && m <= 12));
    assert.ok(y.eventMonth >= 2 && y.eventMonth <= 11);
    assert.strictEqual(LifeSim.planYear(s, GAME_DATA, LifeSim.createRng(seed), false).eventMonth, null);
  }
});

test('알림은 조건(나이·루트·형편·달·부모님)을 지킨다', () => {
  const { LifeSim, GAME_DATA } = load();
  const byId = Object.fromEntries(GAME_DATA.notices.map(n => [n.id, n]));
  for (let seed = 1; seed <= 300; seed++) {
    const kid = person(LifeSim, GAME_DATA, 5, { wealth: 'poor' });
    for (const n of LifeSim.planYear(kid, GAME_DATA, LifeSim.createRng(seed), false).notices) {
      const c = byId[n.id].cond;
      assert.ok(!c.route, `${n.id} 루트 알림이 5세에`);
      assert.ok(c.ageMin == null || c.ageMin <= 5, n.id);
      assert.ok(!c.wealth || c.wealth.includes('poor'), n.id);
      if (c.months) assert.ok(c.months.includes(n.month), `${n.id} ${n.month}월`);
    }
  }
  // 부모님이 계실 때는 산소 알림이 나오지 않는다
  const s = person(LifeSim, GAME_DATA, 50);
  for (let seed = 1; seed <= 100; seed++)
    assert.ok(!LifeSim.planYear(s, GAME_DATA, LifeSim.createRng(seed), false).notices.some(n => n.id === 'fm_grave'));
});

test('후보가 거의 없어도 오류 없이 0~5개', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = person(LifeSim, GAME_DATA, 0);
  const data = JSON.parse(JSON.stringify(GAME_DATA));
  data.notices = data.notices.slice(0, 1);
  const y = LifeSim.planYear(s, data, LifeSim.createRng(1), true);
  assert.ok(y.notices.length <= 1);
});

test('applyNotice: 효과 적용·0~100 고정, 20세 미만 지출은 내 돈에서 빠지지 않음', () => {
  const { LifeSim, GAME_DATA } = load();
  const n = { id: 'x', text: '테스트', effects: { health: -500, money: -30 } };
  const kid = person(LifeSim, GAME_DATA, 15, { money: 100 });
  const r = LifeSim.applyNotice(kid, n, GAME_DATA);
  assert.strictEqual(r.state.stats.health, 0);
  assert.strictEqual(r.state.stats.money, 100);
  const adult = person(LifeSim, GAME_DATA, 30, { money: 100 });
  assert.strictEqual(LifeSim.applyNotice(adult, n, GAME_DATA).state.stats.money, 70);
  assert.match(r.text, /테스트/);
});

test('같은 알림이 5년 안에 다시 나오지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  let s = person(LifeSim, GAME_DATA, 30, { route: 'company' });
  const rng = LifeSim.createRng(3);
  const years = [];
  for (let y = 0; y < 12; y++) {
    const plan = LifeSim.planYear(s, GAME_DATA, rng, false);
    for (const n of plan.notices) s = LifeSim.applyNotice(s, n, GAME_DATA).state;
    years.push(plan.notices.map(n => n.id));
    s.age += 1;
  }
  for (let i = 0; i < years.length; i++)
    for (let j = i + 1; j < Math.min(years.length, i + 5); j++)
      for (const id of years[i]) assert.ok(!years[j].includes(id), `${id} ${i}→${j}`);
});
