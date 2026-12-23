// 🛍️ 상점·반려동물·집·청약 (기획서 3-6, 3-8, v0.11)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function adult(LifeSim, D, money, region) {
  const s = LifeSim.createCharacter({ gender: 'f', region: region || 'metro', wealth: 'normal', debt: false, parent: 'busy',
    talents: [], rare: null }, 9, D);
  s.age = 30; s.stats.money = money; s.stats.mental = 50; s.stats.health = 50; s.stats.sense = 30;
  return s;
}
const all = (l) => [].concat(l.car, l.goods, l.exp, l.home, l.pets);

test('20세 전에는 살 수 없고, 돈이 모자라면 잠긴다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const kid = adult(LifeSim, D, 99999); kid.age = 15;
  assert.ok(all(LifeSim.shopList(kid, D)).every(x => x.locked));
  const poor = adult(LifeSim, D, 100);
  const l = LifeSim.shopList(poor, D);
  assert.ok(l.car.find(x => x.id === 'car_casper').locked);
  assert.ok(!l.exp.find(x => x.id === 'dinner').locked);
  assert.strictEqual(LifeSim.buy(poor, 'car_casper', D).text, null);
});

test('물건: 사면 돈이 빠지고 매년 효과, 수명이 다하면 사라진다. 차는 하나만', () => {
  const { LifeSim, GAME_DATA: D } = load();
  let s = adult(LifeSim, D, 10000);
  s = LifeSim.buy(s, 'piano', D).state;
  assert.strictEqual(s.stats.money, 10000 - 300);
  assert.ok(LifeSim.shopList(s, D).goods.find(x => x.id === 'piano').locked, '이미 가진 물건');
  const before = s.stats.sense;
  const t = LifeSim.clone(s); t.age += 1;
  LifeSim.ownedYear(t, D, LifeSim.createRng(1));
  assert.strictEqual(t.stats.sense, before + 1);
  t.age = s.age + 30;   // 수명 20년 ±20%
  const r = LifeSim.ownedYear(t, D, LifeSim.createRng(1));
  assert.ok(!t.owned.items.length && r.lines.length, '수명이 다했다');
  s = LifeSim.buy(s, 'car_casper', D).state;
  s = LifeSim.buy(s, 'car_sonata', D).state;
  assert.deepStrictEqual(s.owned.items.map(x => x.id).filter(x => x.startsWith('car')), ['car_sonata']);
});

test('경험은 해마다 한 번, 부모님이 안 계시면 효도 여행이 잠긴다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  let s = adult(LifeSim, D, 5000);
  s = LifeSim.buy(s, 'trip', D).state;
  assert.strictEqual(s.stats.mental, 56);
  assert.ok(LifeSim.shopList(s, D).exp.find(x => x.id === 'trip').locked);
  s.age += 1;
  assert.ok(!LifeSim.shopList(s, D).exp.find(x => x.id === 'trip').locked);
  s.family.father.alive = false; s.family.mother.alive = false;
  assert.ok(LifeSim.shopList(s, D).exp.find(x => x.id === 'parents_trip').locked);
});

test('반려동물: 최대 2마리, 매년 돌봄비와 멘탈, 수명이 다하면 기록을 남기고 떠난다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  let s = adult(LifeSim, D, 5000);
  s = LifeSim.buy(s, 'dog:shelter', D).state;
  s = LifeSim.buy(s, 'cat:breeder', D).state;
  assert.strictEqual(s.owned.pets.length, 2);
  assert.notStrictEqual(s.owned.pets[0].name, s.owned.pets[1].name);
  assert.ok(LifeSim.shopList(s, D).pets.every(x => x.locked));
  const m = s.stats.money;
  const r = LifeSim.ownedYear(s, D, LifeSim.createRng(1));
  assert.strictEqual(s.stats.money, m - 250);
  assert.ok(r.costs.some(c => c.includes('-250')));
  s.owned.pets[0].age = s.owned.pets[0].life - 1;
  const r2 = LifeSim.ownedYear(s, D, LifeSim.createRng(1));
  assert.strictEqual(s.owned.pets.length, 1);
  assert.ok(r2.lines.some(l => l.includes('🕯️')));
});

test('집: 계약금 30% + 대출, 사는 곳이 내 집, 대출은 해마다 갚고, 엔딩은 순자산으로 본다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  let s = adult(LifeSim, D, 12000);
  assert.ok(!LifeSim.shopList(s, D).home.find(x => x.id === 'apt_local').locked);
  assert.ok(LifeSim.shopList(s, D).home.find(x => x.id === 'apt_capital').locked);
  s = LifeSim.buy(s, 'apt_local', D).state;
  assert.strictEqual(s.stats.money, 12000 - 9000);
  assert.strictEqual(s.owned.loan.left, 21000);
  assert.strictEqual(s.life.housing, 'own');
  assert.strictEqual(LifeSim.netWorth(s), 3000 + 30000 - 21000);
  LifeSim.ownedYear(s, D, LifeSim.createRng(1));
  assert.strictEqual(s.owned.loan.left, 21000 - 840);
  // 엔딩 판정은 순자산 (집이 있으면 넉넉한 노년이 될 수 있다)
  s.stats.money = 60000; s.owned.loan = null; s.stats.bond = 40; s.age = 85;
  assert.strictEqual(LifeSim.judgeEnding(s, D.endings).id, 'quiet_wealth');
});

test('청약: 매달 넣으면 통장에 쌓이고, 2년 뒤부터 추첨, 당첨 이벤트에서 계약하거나 포기한다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  let s = adult(LifeSim, D, 3000);
  s = LifeSim.setLife(s, 'subscription', 'm25', D);
  LifeSim.ownedYear(s, D, LifeSim.createRng(1));
  assert.strictEqual(s.sub.balance, 300);
  assert.strictEqual(s.stats.money, 2700);
  // 당첨될 때까지 해를 넘긴다
  let won = false;
  for (let y = 0; y < 200 && !won; y++) { s.stats.money = 3000; LifeSim.ownedYear(s, D, LifeSim.createRng(y + 5)); won = !!s.flags.subWin; }
  assert.ok(won, '언젠가는 당첨된다');
  const ev = D.events.find(e => e.id === 'sub_win');
  assert.ok(LifeSim.isEligible(ev, s));
  // 계약금(지방 28,000 × 10%)이 모자라면 계약이 잠긴다
  s.stats.money = 0; s.sub.balance = 1000;
  assert.ok(LifeSim.visibleChoices(ev, s)[0].locked);
  s.stats.money = 6000;
  const r = LifeSim.applyChoice(s, ev, 0, D, LifeSim.createRng(1)).state;
  assert.strictEqual(r.owned.home.price, 28000);
  assert.strictEqual(r.stats.money, 6000 + 1000 - 2800);
  assert.strictEqual(r.sub.balance, 0);
  assert.ok(!r.flags.subWin);
  const f = LifeSim.applyChoice(s, ev, 1, D, LifeSim.createRng(1)).state;
  assert.strictEqual(f.sub.months, 0);
  assert.ok(!f.owned.home);
});
test('청약 통장 (v0.49): 65세에 저절로 해지되어 잔액이 내 돈으로, 그 뒤로는 고를 수 없다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D, 1000);
  LifeSim.ensureOwned(s);
  s.life.subscription = 'm25'; s.sub = { balance: 4000, months: 240 };
  s.age = 64;
  LifeSim.ownedYear(s, D, { next: () => 0.99 });
  assert.ok(s.sub.balance > 4000, '64세에는 계속 넣는다');
  const bal = s.sub.balance, money = s.stats.money;
  s.age = 65;
  const r = LifeSim.ownedYear(s, D, { next: () => 0.99 });
  assert.strictEqual(s.sub.balance, 0);
  assert.strictEqual(s.life.subscription, 'none');
  assert.strictEqual(s.stats.money, money + bal);
  assert.ok(r.lines.some(l => l.includes('해지')));
  const g = LifeSim.getLifeOptions(s, D).find(x => x.key === 'subscription');
  assert.ok(!g.unlocked && g.reason.includes('65'));
  assert.strictEqual(LifeSim.setLife(s, 'subscription', 'm10', D).life.subscription, 'none');
});

test('차 (v1.12): 실제 모델·수입차, 나이로 사라지지 않고, 바꾸면 중고값을 받는다. 같은 해 끝난 물건은 한 줄', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const cars = LifeSim.shopList(adult(LifeSim, D, 0), D).car;
  assert.ok(cars.some(c => c.name === '현대 캐스퍼') && cars.some(c => c.name === '현대 팰리세이드') && D.shop.items.filter(i => i.imported).length >= 3);
  let s = adult(LifeSim, D, 20000);
  s = LifeSim.buy(s, 'car_sonata', D).state;
  assert.strictEqual(s.flags.car, 'car_sonata');
  const t = LifeSim.clone(s); t.age += 40;
  LifeSim.ownedYear(t, D, LifeSim.createRng(1));
  assert.ok(t.owned.items.some(x => x.id === 'car_sonata'), '차는 수명으로 사라지지 않는다');
  s.age += 2;
  const value = LifeSim.carOf(s, D).value, money = s.stats.money;
  s = LifeSim.buy(s, 'car_palisade', D).state;
  assert.strictEqual(s.stats.money, money - 4800 + value);
  assert.deepStrictEqual(s.owned.items.filter(x => /^car_/.test(x.id)).map(x => x.id), ['car_palisade']);
  // 전손 이벤트: 차가 없어지고 플래그도 지운다
  const ev = D.events.find(e => e.id === 'car_total');
  assert.ok(LifeSim.isEligible(ev, s));
  const r = LifeSim.applyChoice(s, ev, 0, D, LifeSim.createRng(1)).state;
  assert.ok(!r.owned.items.some(x => /^car_/.test(x.id)) && !r.flags.car);
  // 오래 탄 차: 10년 뒤 정비소 견적서
  s.age += 11;
  assert.ok(LifeSim.isEligible(D.events.find(e => e.id === 'car_fix_bill'), s));
  // 예전 저장본의 경차는 캐스퍼로
  const old = adult(LifeSim, D, 0); old.owned = { items: [{ id: 'car_small', age: 25 }], exp: {}, pets: [], home: null, loan: null };
  LifeSim.ensureOwned(old);
  assert.strictEqual(old.owned.items[0].id, 'car_casper');
  assert.strictEqual(old.flags.car, 'car_casper');
  // 같은 해에 산 물건 셋이 같은 해에 끝나면 한 줄
  let g = adult(LifeSim, D, 5000);
  for (const id of ['pc', 'gym', 'massage']) g = LifeSim.buy(g, id, D).state;
  for (const o of g.owned.items) o.life = 6;
  g.age += 6;
  const lines = LifeSim.ownedYear(g, D, LifeSim.createRng(1)).lines.filter(l => /정리|보내 줄/.test(l));
  assert.strictEqual(lines.length, 1);
});

test('새 물건·경험 (v1.14): 나이·가족 조건, 아이 학원은 자녀 대학 판정 가점', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D, 5000);
  const l = LifeSim.shopList(s, D);
  assert.ok(l.goods.find(x => x.id === 'hearing').locked && l.goods.find(x => x.id === 'glasses').locked, '30세에는 보청기·돋보기가 잠긴다');
  assert.ok(l.goods.find(x => x.id === 'dishwasher').locked && !l.goods.find(x => x.id === 'robot').locked);
  assert.ok(l.exp.find(x => x.id === 'academy').locked, '학원 갈 나이의 아이가 없다');
  s.family.children = [{ age: 10 }, { age: 3 }];
  let t = LifeSim.buy(s, 'academy', D).state;
  assert.deepStrictEqual(t.family.children.map(c => c.academy || 0), [1, 0]);
  // 학원 6년이면 +3: 같은 주사위로 학원 없는 아이보다 점수가 높다
  const K = D.family.kids;
  assert.strictEqual(Math.min(K.academyBonus.max, Math.floor(6 / K.academyBonus.per)), 3);
});

test('집 개편 (v1.15): 종류 5개, 집값이 움직이고, 팔기·갈아타기', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D, 60000);
  let l = LifeSim.shopList(s, D);
  assert.strictEqual(l.home.map(h => h.id).join(), ['villa', 'officetel', 'apt_local', 'apt_capital', 'apt_seoul'].join());
  let t = LifeSim.buy(s, 'villa', D).state;
  assert.strictEqual(t.owned.home.paid, 15000);
  l = LifeSim.shopList(t, D);
  assert.ok(l.home.find(h => h.id === 'villa').locked, '같은 집은 다시 못 산다');
  assert.ok(l.home.find(h => h.id === 'sell_home'), '팔기가 보인다');
  // 갈아타기: 빌라를 팔고 수도권 아파트로
  const u = LifeSim.buy(t, 'apt_capital', D);
  assert.strictEqual(u.state.owned.home.id, 'apt_capital');
  assert.match(u.text, /빌라 매도/);
  // 팔기: 월세로, 대출이 없어진다
  const v = LifeSim.buy(u.state, 'sell_home', D).state;
  assert.ok(!v.owned.home && !v.owned.loan && v.life.housing === 'monthly');
  // 집값: 서울 핵심지는 30년 동안 대체로 오르고 빌라는 대체로 내린다 (게임 값)
  const rng = LifeSim.createRng(7);
  const w = { ...LifeSim.buy(adult(LifeSim, D, 60000), 'apt_seoul', D).state };
  for (let i = 0; i < 30; i++) { w.age++; LifeSim.ownedYear(w, D, rng); }
  assert.ok(w.owned.home.price > 150000);
});

test('매년 하기 (v1.57): 켜면 올해부터 해마다 한 번, 돈이 모자라거나 할 수 없는 해는 건너뛰고, 끄면 멈춘다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  let s = adult(LifeSim, D, 5000);
  s.family.children = [{ age: 10 }];
  const next = () => { s = LifeSim.clone(s); s.age += 1; s.family.children[0].age += 1; return LifeSim.ownedYear(s, D, LifeSim.createRng(1)); };
  const on = LifeSim.setYearly(s, 'academy', true, D);
  s = on.state;
  assert.ok(on.text, '올해 바로 한 번');
  assert.strictEqual(s.stats.money, 4400);
  assert.strictEqual(LifeSim.setYearly(s, 'academy', true, D).state.stats.money, 4400, '같은 해에 두 번 내지 않는다');
  assert.ok(next().costs.some(c => c.includes('아이 학원')));
  assert.strictEqual([s.stats.money, s.family.children[0].academy].join(), '3800,2');
  s.stats.money = 100;
  assert.ok(next().costs.some(c => c.includes('모자라')));
  assert.strictEqual([s.stats.money, s.family.children[0].academy].join(), '100,2');
  s.stats.money = 5000; s.family.children[0].age = 18;
  next();   // 19세가 된 아이
  assert.strictEqual(s.stats.money, 5000);
  assert.ok(LifeSim.shopList(s, D).exp.find(x => x.id === 'academy').yearly, '켜 둔 것은 그대로');
  s.family.children[0].age = 12;
  s = LifeSim.setYearly(s, 'academy', false, D).state;
  next();
  assert.strictEqual(s.stats.money, 5000);
  assert.ok(!LifeSim.setYearly(s, 'piano', true, D).text, '물건은 매년 하기가 없다');
});
