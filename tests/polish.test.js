const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function adult(LifeSim, GAME_DATA, age = 33) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm',
    talents: ['pitch', 'speech'], rare: null }, 8, GAME_DATA);
  s.age = age; s.periodId = 'thirties';
  return s;
}

test('성인의 공부 컨디션 문장에는 숙제·시험 기간 같은 학생 문장이 없다', () => {
  const { LifeSim, GAME_DATA } = load();
  let s = LifeSim.setPlan(adult(LifeSim, GAME_DATA), 'th_selfdev', GAME_DATA, {});
  for (const mood of ['good', 'normal', 'idle', 'slump']) for (let seed = 1; seed <= 30; seed++) {
    const r = LifeSim.applyPlanGrowth(s, GAME_DATA, LifeSim.createRng(seed), { mood, jitter: 0 });
    assert.ok(!/숙제|시험 기간|받아쓰기|성적이/.test(r.text), r.text);
  }
});

test('성인 한 해 성장 줄에는 수입(자산)을 다시 적지 않는다 (돈의 흐름에만)', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = LifeSim.setPlan(adult(LifeSim, GAME_DATA), 'th_career', GAME_DATA, {});
  const r = LifeSim.applyPlanGrowth(s, GAME_DATA, LifeSim.createRng(1), { mood: 'normal', jitter: 0 });
  assert.ok(!/자산/.test(r.line), r.line);
  assert.ok(r.state.stats.money > s.stats.money, '수입은 그대로 더해진다');
});

test('부모님 집에 살면 월세·혼밥 알림이 나오지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = adult(LifeSim, GAME_DATA, 25);
  for (let seed = 1; seed <= 200; seed++) {
    const ids = LifeSim.planYear(s, GAME_DATA, LifeSim.createRng(seed), false).notices.map(n => n.id);
    assert.ok(!ids.includes('yo_rent_up') && !ids.includes('yo_alone'), ids.join(','));
  }
});

test('계절 알림은 1년에 1개까지, 1~2세에게 놀이터·질문 알림은 없다', () => {
  const { LifeSim, GAME_DATA } = load();
  for (let seed = 1; seed <= 200; seed++) {
    const y = LifeSim.planYear(adult(LifeSim, GAME_DATA, 40), GAME_DATA, LifeSim.createRng(seed), false);
    assert.ok(y.notices.filter(n => n.id.startsWith('season_')).length <= 1);
    const baby = adult(LifeSim, GAME_DATA, 1);
    const ids = LifeSim.planYear(baby, GAME_DATA, LifeSim.createRng(seed), false).notices.map(n => n.id);
    assert.ok(!ids.includes('kid_playground') && !ids.includes('kid_question'), ids.join(','));
  }
});
