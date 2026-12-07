const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const mk = (LifeSim, D, wealth, talents) => LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth, debt: false, parent: 'warm',
  talents, rare: null }, 5, D);

test('끝내 몰랐던 것: 발견 못 한 재능, 그 재능의 문이 형편 때문에 잠겼으면 함께 알려 준다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = mk(LifeSim, D, 'poor', ['pitch', 'math']);
  s.talentsKnown = ['math'];
  s.record.wealthLocked = [{ id: 'music_lesson', age: 14 }];
  const m = LifeSim.missedThings(s, D);
  assert.strictEqual(m.talentLines.length, 1);
  assert.ok(m.talentLines[0].includes('음감') && m.talentLines[0].includes('음악 레슨'), m.talentLines[0]);
  assert.ok(m.lockedLines[0].includes('14세') && m.lockedLines[0].includes('레슨비'), m.lockedLines[0]);
  assert.ok(!m.talentLines.join('').includes('{'));
});

test('끝내 몰랐던 것: 재능이 없거나 다 찾았을 때 문장', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const none = mk(LifeSim, D, 'rich', []);
  assert.deepStrictEqual(LifeSim.missedThings(none, D).talentLines, [D.missed.noTalent]);
  const all = mk(LifeSim, D, 'rich', ['math']); all.talentsKnown = ['math'];
  assert.deepStrictEqual(LifeSim.missedThings(all, D).talentLines, [D.missed.allFound]);
});

test('빠듯한 집은 중학생 시기에 형편 때문에 잠긴 계획이 기록된다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  let s = LifeSim.newGame(11, D);
  s.birth.wealth = 'poor'; s.wealthNow = 'poor';
  const rng = LifeSim.createRng(3);
  for (let g = 0; g < 200 && s.alive && s.age < 15; g++) {
    const r = LifeSim.advanceYear(s, D, rng); s = r.state;
    if (r.needPlan) { const open = LifeSim.getPlans(s, D).filter(p => !p.locked); s = LifeSim.setPlan(s, open[0].plan.id, D, { isChange: false }); continue; }
    if (r.event) { const c = LifeSim.visibleChoices(r.event, s).find(x => !x.locked); s = LifeSim.applyChoice(s, r.event, c.index, D, rng).state; }
  }
  if (s.alive) assert.ok((s.record.wealthLocked || []).some(x => x.id === 'music_lesson'), JSON.stringify(s.record.wealthLocked));
});
