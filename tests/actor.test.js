// 배우의 생활 (v1.43): 직업 이벤트 20개 이상, 이어지는 이야기, 마지막 컷
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const isActor = e => e.condition && (e.condition.musicStage || []).join() === 'actor';
function actor(LifeSim, D, age) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: ['looks'], rare: null }, 3, D);
  s.age = age; s.route = 'music';
  LifeSim.startJob(s, { kind: 'music', stage: 'actor' }, D);
  return s;
}

test('배우 전용 이벤트가 20개 이상이고, 방송인에게는 나오지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const list = D.events.filter(isActor);
  assert.ok(list.length >= 20, `${list.length}`);
  const s = actor(LifeSim, D, 32);
  assert.ok(list.filter(e => LifeSim.isEligible(e, s)).length >= 12);
  s.job.stage = 'broadcaster';
  assert.strictEqual(list.filter(e => LifeSim.isEligible(e, s)).length, 0);
  const talents = D.birth.talents.map(t => t.id);
  for (const id of ['check_act', 'check_act_cast', 'check_act_award']) assert.ok(talents.includes(D.checks.find(c => c.id === id).talent), id);
});

test('폭언을 못 본 척하면 3년 뒤, 소극장 무대에 서면 6년 뒤에만 이야기가 이어진다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const ev = id => D.events.find(e => e.id === id);
  for (const [from, to, pick, other, years] of [['act_abuse', 'act_abuse_after', 2, 1, 3], ['act_theater', 'act_theater_after', 0, 1, 6]]) {
    const s = actor(LifeSim, D, 32);
    const r = LifeSim.applyChoice(s, ev(from), pick, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(ev(to), r), '바로 나오지 않는다');
    r.age += years;
    assert.ok(LifeSim.isEligible(ev(to), r));
    const no = LifeSim.applyChoice(s, ev(from), other, D, LifeSim.createRng(1)).state;
    no.age += years;
    assert.ok(!LifeSim.isEligible(ev(to), no));
  }
});

test('일이 끝나기 직전 해(69세)에 마지막 컷이 반드시 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const e = D.events.find(x => x.id === 'act_last_cut');
  assert.strictEqual(e.ageMin, D.career.survivalUntil - 1);
  assert.ok(e.forced && LifeSim.isEligible(e, actor(LifeSim, D, 69)));
});
