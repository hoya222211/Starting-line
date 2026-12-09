const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function dead(LifeSim, GAME_DATA, over = {}) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: over.wealth || 'normal', debt: false,
    parent: 'warm', talents: ['math', 'pitch'], rare: null }, 1, GAME_DATA);
  s.age = over.age != null ? over.age : 80;
  s.alive = false;
  Object.assign(s.stats, { fame: 10, money: 50000, bond: 50 }, over.stats || {});
  Object.assign(s.flags, over.flags || {});
  if (over.route) s.route = over.route;
  return s;
}

test('엔딩 데이터는 21종, 장면 3문장', () => {
  const { GAME_DATA } = load();
  assert.strictEqual(GAME_DATA.endings.length, 21);
  for (const e of GAME_DATA.endings) assert.strictEqual(e.scene.length, 3, e.id);
});

test('20세 미만 사망은 다른 조건보다 먼저 early_end', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = dead(LifeSim, GAME_DATA, { age: 5, wealth: 'poor', stats: { fame: 95, bond: 90 } });
  const e = LifeSim.judgeEnding(s, GAME_DATA.endings);
  assert.strictEqual(e.id, 'early_end');
  assert.strictEqual(e.quiet, true);
});

test('엔딩 우선순위', () => {
  const { LifeSim, GAME_DATA } = load();
  const j = (o) => LifeSim.judgeEnding(dead(LifeSim, GAME_DATA, o), GAME_DATA.endings).id;
  assert.strictEqual(j({ wealth: 'poor', stats: { fame: 75, bond: 20 } }), 'dragon');
  assert.strictEqual(j({ flags: { ipo: true }, stats: { money: -100 } }), 'blaze');
  assert.strictEqual(j({ flags: { examTries: 10 } }), 'endless_exam');
  assert.strictEqual(j({ stats: { money: 10000, bond: 80 } }), 'ordinary_happy');
  assert.strictEqual(j({ stats: { fame: 75, bond: 20 } }), 'lonely_success');
  // v0.65: 어느 길이든 50세 넘어 혼자, 관계 9 이하 (dead() 의 기본 나이는 50세 이상이어야 한다)
  assert.strictEqual(j({ route: 'survival', stats: { bond: 5 } }), 'unknown_end');
  assert.strictEqual(j({ stats: { money: 20000 } }), 'default');
  // v0.8 직업·가족 엔딩
  assert.strictEqual(j({ flags: { star: true, musicPivot: true } }), 'stage_star');
  assert.strictEqual(j({ flags: { executive: true, licensed: true } }), 'exec_room');
  assert.strictEqual(j({ flags: { licensed: true } }), 'white_coat');
  assert.strictEqual(j({ flags: { musicPivot: true } }), 'song_goes_on');
  assert.strictEqual(j({ flags: { childCount: 2 }, stats: { bond: 65, money: 40000 } }), 'warm_family');
  assert.strictEqual(j({ route: 'survival', stats: { bond: 40, money: 20000 } }), 'endured');
  assert.strictEqual(j({ stats: { money: 90000 } }), 'quiet_wealth');
});

test('출발선 기록 3줄과 숫자', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = dead(LifeSim, GAME_DATA, { wealth: 'poor' });
  s.record.lockedPlanCount = 4;
  s.record.wealthPenaltyTotal = 15;
  const r = LifeSim.buildStartRecord(s, GAME_DATA);
  assert.strictEqual(r.lines.length, 3);
  assert.match(r.lines[0], /빠듯한 집/);
  assert.match(r.lines[0], /지방 광역시/);
  assert.match(r.lines[1], /4/);
  assert.match(r.lines[2], /\+15/);
});
