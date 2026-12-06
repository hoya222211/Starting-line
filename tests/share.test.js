const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

test('엔딩 공유 카드: 출생·나이·엔딩·출발선 기록이 들어가고 큰 사건은 3개까지', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = LifeSim.createCharacter({ gender: 'f', region: 'rural', wealth: 'poor', debt: false, parent: 'warm',
    talents: [], rare: null }, 3, GAME_DATA);
  s.age = 42;
  s.milestones = [1, 2, 3, 4, 5].map(i => ({ age: 20 + i, icon: '📌', text: `사건${i}` }));
  s.record.lockedPlanCount = 4; s.record.wealthPenaltyTotal = 25;
  const ending = GAME_DATA.endings.find(e => e.id === 'default');
  const info = LifeSim.shareCardInfo(s, ending, GAME_DATA);
  assert.ok(info.born.includes('빠듯한 집') && info.born.includes('농어촌'));
  assert.ok(info.died.includes('42세'));
  assert.strictEqual(info.title, ending.title);
  assert.strictEqual(info.events.length, 3);
  assert.ok(info.events[2].includes('사건5'));
  assert.ok(info.record.includes('4개') && info.record.includes('+25'));
  assert.ok(info.text.includes('42세') && !info.text.includes('{'));
  assert.ok(info.url.startsWith('https://'));
});

test('금액 표시: 억 단위로 끊어 읽기 쉽게', () => {
  const { LifeSim } = load();
  assert.strictEqual(LifeSim.won(149789), '14억 9,789만원');
  assert.strictEqual(LifeSim.won(30000), '3억원');
  assert.strictEqual(LifeSim.won(500), '500만원');
  assert.strictEqual(LifeSim.won(-25000), '-2억 5,000만원');
  assert.strictEqual(LifeSim.won(0), '0만원');
});
