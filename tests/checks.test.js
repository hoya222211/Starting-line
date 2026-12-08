const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

// 첫 주사위가 n 이 나오는 시드를 찾는다
function seedForRoll(LifeSim, n) {
  for (let seed = 1; seed < 100000; seed++) if (LifeSim.createRng(seed).int(1, 20) === n) return seed;
  throw new Error('seed not found');
}

function musicState(LifeSim, GAME_DATA, wealth, debt = false) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth, debt, parent: 'warm',
    talents: ['pitch', 'math'], rare: null }, 1, GAME_DATA);
  s.stats.sense = 19;           // 스탯 보정 0 (기획서 6-2 예시 재현)
  s.plan = 'music_lesson';
  return s;
}

test('기획서 6-2 예시: 빠듯한 집 음악 오디션 18 대 20 실패', () => {
  const { LifeSim, GAME_DATA } = load();
  const check = GAME_DATA.checks.find(c => c.id === 'check_music_audition');
  const r = LifeSim.resolveCheck(check, musicState(LifeSim, GAME_DATA, 'poor'), LifeSim.createRng(seedForRoll(LifeSim, 13)));
  assert.strictEqual(r.roll, 13);
  assert.strictEqual(r.total, 18);
  assert.strictEqual(r.target, 20);
  assert.strictEqual(r.success, false);
  assert.ok(r.targetMods.some(m => m.reason === '레슨을 받을 형편이 아니었다' && m.value === 5));
  assert.ok(r.text.length > 0);
});

test('같은 조건 넉넉한 집은 목표치 15로 성공', () => {
  const { LifeSim, GAME_DATA } = load();
  // 형편에 따른 목표치만 보는 예시라 실력 기준(minStat, v0.15)은 뺀다
  const check = Object.assign({}, GAME_DATA.checks.find(c => c.id === 'check_music_audition'), { minStat: 0 });
  const r = LifeSim.resolveCheck(check, musicState(LifeSim, GAME_DATA, 'rich'), LifeSim.createRng(seedForRoll(LifeSim, 13)));
  assert.strictEqual(r.target, 15);
  assert.strictEqual(r.success, true);
});

test('빚 + 돈 드는 판정이면 목표치 +2, 0인 보정은 목록에 없다', () => {
  const { LifeSim, GAME_DATA } = load();
  const check = GAME_DATA.checks.find(c => c.id === 'check_music_audition');
  const r = LifeSim.resolveCheck(check, musicState(LifeSim, GAME_DATA, 'rich', true), LifeSim.createRng(5));
  assert.ok(r.targetMods.some(m => m.value === 2 && m.reason === '빚 독촉 전화가 연습을 끊었다'));
  assert.ok(r.mods.every(m => m.value !== 0));
  assert.ok(r.targetMods.every(m => m.value !== 0));
});

test('applyCheckRecord 는 형편 때문에 오른 목표치를 누적한다', () => {
  const { LifeSim, GAME_DATA } = load();
  const check = GAME_DATA.checks.find(c => c.id === 'check_music_audition');
  const s = musicState(LifeSim, GAME_DATA, 'poor');
  const r = LifeSim.resolveCheck(check, s, LifeSim.createRng(1));
  assert.strictEqual(LifeSim.applyCheckRecord(s, r).record.wealthPenaltyTotal, 5);
});

test('수능 형편 이유: 학원을 다니면 "인강 하나로" 대신 학원에 맞는 문장 (v0.57)', () => {
  const { LifeSim, GAME_DATA: D } = require('./load').load();
  const s = LifeSim.newGame(7, D);
  s.wealthNow = 'normal'; s.birth.wealth = 'normal';
  const chk = D.checks.find(c => c.id === 'check_suneung');
  const why = st => LifeSim.resolveCheck(chk, st, LifeSim.createRng(1), D).targetMods.find(m => m.type === 'wealth').reason;
  s.plan = 'hi_self';
  assert.strictEqual(why(s), '인강 하나로 버텼다');
  s.plan = 'hi_academy';
  assert.strictEqual(why(s), '주말 특강과 입시 컨설팅은 엄두를 못 냈다');
  s.plan = 'none'; s.flags.retaking = 'academy';
  assert.strictEqual(why(s), '주말 특강과 입시 컨설팅은 엄두를 못 냈다');
});
