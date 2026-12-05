const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function person(LifeSim, GAME_DATA, age, money = 0) {
  const s = LifeSim.createCharacter({ gender: 'm', region: 'metro', wealth: 'normal', debt: false, parent: 'busy',
    talents: ['math', 'pitch'], rare: null }, 3, GAME_DATA);
  s.age = age;
  s.stats.money = money;
  s.stats.health = 50; s.stats.mental = 50;
  return s;
}

test('운동 단계별 체력, 야식은 멘탈 +1 체력 -1', () => {
  const { LifeSim, GAME_DATA } = load();
  for (const [lvl, gain] of [['none', 0], ['some', 1], ['often', 2]]) {
    const s = LifeSim.setLife(person(LifeSim, GAME_DATA, 10), 'exercise', lvl, GAME_DATA);
    assert.strictEqual(LifeSim.applyLifeYear(s, GAME_DATA, LifeSim.createRng(1), 0).state.stats.health, 50 + gain);
  }
  const t = LifeSim.setLife(person(LifeSim, GAME_DATA, 10), 'lateSnack', true, GAME_DATA);
  const r = LifeSim.applyLifeYear(t, GAME_DATA, LifeSim.createRng(1), 0).state;
  assert.strictEqual(r.stats.mental, 51);
  assert.strictEqual(r.stats.health, 49);
});

test('20세 전에는 돈 관련 항목이 잠기고 생활비도 나가지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = person(LifeSim, GAME_DATA, 15, 300);
  const groups = LifeSim.getLifeOptions(s, GAME_DATA);
  assert.ok(groups.find(g => g.key === 'exercise').unlocked);
  assert.ok(!groups.find(g => g.key === 'invest').unlocked);
  assert.ok(!groups.find(g => g.key === 'donate').unlocked);
  assert.strictEqual(LifeSim.applyLifeYear(s, GAME_DATA, LifeSim.createRng(1), 0).state.stats.money, 300);
  // 잠긴 항목은 바꿀 수 없다
  assert.strictEqual(LifeSim.setLife(s, 'invest', 'stock', GAME_DATA).life.invest, 'deposit');
});

test('전세는 목돈이, 내 집은 집이 있어야 열린다 (청약은 v0.11부터 따로 통장)', () => {
  const { LifeSim, GAME_DATA } = load();
  const poor = LifeSim.getLifeOptions(person(LifeSim, GAME_DATA, 25, 1000), GAME_DATA);
  assert.ok(!poor.find(g => g.key === 'invest').options.some(o => o.id === 'subscription'));
  assert.ok(poor.find(g => g.key === 'housing').options.find(o => o.id === 'own').locked);
  assert.ok(!poor.find(g => g.key === 'subscription').options.find(o => o.id === 'm10').locked);
  assert.ok(poor.find(g => g.key === 'housing').options.find(o => o.id === 'jeonse').locked);
  const rich = LifeSim.getLifeOptions(person(LifeSim, GAME_DATA, 25, 20000), GAME_DATA);
  assert.ok(!rich.find(g => g.key === 'housing').options.find(o => o.id === 'jeonse').locked);
});

test('성인: 수입 - 생활비, 남은 돈에 예금 이자', () => {
  const { LifeSim, GAME_DATA } = load();
  const L = GAME_DATA.life;
  const s = person(LifeSim, GAME_DATA, 25, 10000);   // 수입은 이미 money 에 더해졌다고 보고 income 만 알려 준다
  const r = LifeSim.applyLifeYear(s, GAME_DATA, LifeSim.createRng(1), 1000);
  const afterLiving = 10000 - L.baseLiving;
  assert.strictEqual(r.state.stats.money, afterLiving + Math.round(afterLiving * L.returns.deposit.rate));
  assert.strictEqual(r.flow.living, L.baseLiving);
  assert.ok(r.line.includes('생활비'));
});

test('마이너스 자산이면 주식 수익도 손실도 없다 (빚은 그대로)', () => {
  const { LifeSim, GAME_DATA } = load();
  let s = person(LifeSim, GAME_DATA, 30, -5000);
  s = LifeSim.setLife(s, 'invest', 'stock', GAME_DATA);
  for (let seed = 1; seed <= 30; seed++) {
    const r = LifeSim.applyLifeYear(s, GAME_DATA, LifeSim.createRng(seed), 0);
    assert.strictEqual(r.flow.invest, 0);
    assert.strictEqual(r.state.stats.money, -5000 - GAME_DATA.life.baseLiving);
  }
});

test('기부를 5년 넘게 이어 가면 명성이 오른다', () => {
  const { LifeSim, GAME_DATA } = load();
  let s = LifeSim.setLife(person(LifeSim, GAME_DATA, 25, 50000), 'donate', true, GAME_DATA);
  s.stats.fame = 0;
  for (let i = 0; i < 7; i++) s = LifeSim.applyLifeYear(s, GAME_DATA, LifeSim.createRng(i), 3000).state;
  assert.strictEqual(s.flags.donateYears, 7);
  assert.ok(s.stats.fame >= 2, `fame ${s.stats.fame}`);
  assert.ok(s.flags.donatedTotal >= 7 * 30);
});
