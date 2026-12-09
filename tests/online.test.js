const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

test('재산 탑3는 한국 시간 0시에 새로 시작 (v0.72)', () => {
  const { LifeSim } = load();
  // 2026-12-09 23:59 KST = 14:59 UTC → 그날 0시 KST = 12-08 15:00 UTC
  assert.strictEqual(LifeSim.kstDayStart(Date.UTC(2026, 11, 9, 14, 59)), Date.UTC(2026, 11, 8, 15, 0));
  // 2026-12-10 00:01 KST = 12-09 15:01 UTC → 새 날
  assert.strictEqual(LifeSim.kstDayStart(Date.UTC(2026, 11, 9, 15, 1)), Date.UTC(2026, 11, 9, 15, 0));
});
