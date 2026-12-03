const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

test('같은 시드의 RNG는 같은 수열을 만든다', () => {
  const { LifeSim } = load();
  const a = LifeSim.createRng(42);
  const b = LifeSim.createRng(42);
  for (let i = 0; i < 10; i++) assert.strictEqual(a.next(), b.next());
});

test('int(1,20)은 1~20 정수만, 양 끝도 나온다', () => {
  const { LifeSim } = load();
  const r = LifeSim.createRng(7);
  const seen = new Set();
  for (let i = 0; i < 1000; i++) {
    const v = r.int(1, 20);
    assert.ok(Number.isInteger(v) && v >= 1 && v <= 20);
    seen.add(v);
  }
  assert.ok(seen.has(1) && seen.has(20));
});

test('weighted는 가중치 0인 항목을 고르지 않는다', () => {
  const { LifeSim } = load();
  const r = LifeSim.createRng(3);
  const items = [{ w: 0, id: 'a' }, { w: 1, id: 'b' }];
  for (let i = 0; i < 100; i++) assert.strictEqual(r.weighted(items, it => it.w).id, 'b');
});

test('clamp', () => {
  const { LifeSim } = load();
  assert.strictEqual(LifeSim.clamp(150, 0, 100), 100);
  assert.strictEqual(LifeSim.clamp(-3, 0, 100), 0);
  assert.strictEqual(LifeSim.clamp(50, 0, 100), 50);
});
