// v0.79: 세 번째 데뷔 평가에 붙은 아이돌에게 '음악 다음의 길'이 뜨던 버그
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

test('세 번째 평가에 붙으면 전향 이벤트가 나오지 않고, 세 번 다 떨어지면 나온다', () => {
  const { LifeSim, GAME_DATA } = load();
  const cond = GAME_DATA.events.find(e => e.id === 'mu_pivot').condition;
  const s = { age: 21, flags: { debutTries: 3 }, job: { kind: 'music', stage: 'debut' }, stats: {} };
  assert.strictEqual(LifeSim.matchesCondition(cond, s), false);
  s.job.stage = 'trainee';
  assert.strictEqual(LifeSim.matchesCondition(cond, s), true);
});
