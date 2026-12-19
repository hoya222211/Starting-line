// e스포츠 해설의 생활 (v1.42): 직업 이벤트 20개 이상, 이어지는 이야기, 마지막 중계
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const isCaster = e => e.condition && e.condition.pro && e.condition.pro.field === 'esports' && (e.condition.pro.stage || []).join() === 'caster';
function caster(LifeSim, D, age, field) {
  const s = LifeSim.createCharacter({ gender: 'm', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: ['speech'], rare: null }, 3, D);
  s.age = age; s.route = field || 'esports';
  LifeSim.startJob(s, { kind: 'pro', field: field || 'esports', stage: 'caster' }, D);
  return s;
}

test('게임 해설 전용 이벤트가 20개 이상이고, 체육 해설에게는 나오지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const list = D.events.filter(isCaster);
  assert.ok(list.length >= 20, `${list.length}`);
  assert.ok(list.filter(e => LifeSim.isEligible(e, caster(LifeSim, D, 30))).length >= 12);
  assert.strictEqual(list.filter(e => LifeSim.isEligible(e, caster(LifeSim, D, 30, 'sports'))).length, 0);
  const talents = D.birth.talents.map(t => t.id);
  for (const id of ['check_cast', 'check_cast_read']) assert.ok(talents.includes(D.checks.find(c => c.id === id).talent), id);
});

test('이상한 경기를 덮으면 2년 뒤, 지망생을 가르치면 8년 뒤에만 이야기가 이어진다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const ev = id => D.events.find(e => e.id === id);
  for (const [from, to, pick, other, years] of [['ec_odd_match', 'ec_odd_after', 2, 0, 2], ['ec_student', 'ec_student_back', 0, 1, 8]]) {
    const s = caster(LifeSim, D, 35);
    const r = LifeSim.applyChoice(s, ev(from), pick, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(ev(to), r), '바로 나오지 않는다');
    r.age += years;
    assert.ok(LifeSim.isEligible(ev(to), r));
    const no = LifeSim.applyChoice(s, ev(from), other, D, LifeSim.createRng(1)).state;
    no.age += years;
    assert.ok(!LifeSim.isEligible(ev(to), no));
  }
});

test('일이 끝나기 직전 해(69세)에 마지막 중계가 반드시 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const e = D.events.find(x => x.id === 'ec_last_cast');
  assert.strictEqual(e.ageMin, D.career.survivalUntil - 1);
  assert.ok(e.forced && LifeSim.isEligible(e, caster(LifeSim, D, 69)));
});
