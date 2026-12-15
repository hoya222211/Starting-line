// 저녁의 집 (v0.77): 지금 상태에서 그릴 사람·동물·차를 고른다
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function base(over) {
  const { LifeSim, GAME_DATA } = load();
  return Object.assign({ age: 40, life: { housing: 'jeonse' }, flags: {},
    family: { father: { age: 70, alive: true }, mother: { age: 68, alive: false }, spouse: { age: 41 }, children: [{ age: 0 }, { age: 9 }, { age: 33 }] },
    owned: { items: [{ id: 'car_mid', age: 35 }], pets: [{ type: 'dog' }, { type: 'cat' }], home: null } }, over, { D: GAME_DATA, L: LifeSim });
}

test('가족·반려동물·차를 상태대로 고른다', () => {
  const s = base();
  const h = s.D.art.homeOf(s, s.L.housingNow(s, s.D));
  assert.strictEqual(h.housing, 'jeonse');
  assert.deepStrictEqual([...h.kids], [0, 9]);       // 서른 넘은 자식은 따로 산다
  assert.strictEqual(h.grown, 1);
  assert.deepStrictEqual([...h.parents], []);        // 부모님 집에 살 때만
  assert.deepStrictEqual([...h.pets], ['dog', 'cat']);
  assert.strictEqual(h.car, 'car_mid');
  const out = s.D.art.home(h);
  assert.match(out.svg, /^<svg /);
  assert.match(out.alt, /배우자/);
  assert.match(out.alt, /쏘나타/);   // 예전 저장본의 중형차는 쏘나타로 (v1.12)
});

test('사는 곳: 부모님이 모두 돌아가셨거나 집이 없으면 월세로 그린다', () => {
  const s = base({ life: { housing: 'parents' } });
  let h = s.D.art.homeOf(s, s.L.housingNow(s, s.D));
  assert.deepStrictEqual([...h.parents], [70]);
  s.family.father.alive = false;
  assert.strictEqual(s.L.housingNow(s, s.D), 'monthly');
  s.life.housing = 'own';
  assert.strictEqual(s.L.housingNow(s, s.D), 'monthly');
  s.owned.home = { id: 'apt_local' };
  h = s.D.art.homeOf(s, s.L.housingNow(s, s.D));
  assert.deepStrictEqual([h.housing, h.view], ['own', 'local']);
});

test('혼자 사는 사람의 저녁', () => {
  const s = base({ family: { father: { alive: false }, mother: { alive: false }, spouse: null, children: [] }, owned: { items: [], pets: [] } });
  const out = s.D.art.home(s.D.art.homeOf(s, 'monthly'));
  assert.match(out.alt, /혼자/);
  assert.doesNotMatch(out.alt, /차가|강아지/);
});
