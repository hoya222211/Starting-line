// 방송인의 생활 (v1.44): 직업 이벤트 20개 이상, 이어지는 이야기, 마지막 방송
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const isHost = e => e.condition && (e.condition.musicStage || []).join() === 'broadcaster';
function host(LifeSim, D, age) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: ['speech'], rare: null }, 3, D);
  s.age = age; s.route = 'music';
  LifeSim.startJob(s, { kind: 'music', stage: 'broadcaster' }, D);
  return s;
}

test('방송인 전용 이벤트가 20개 이상이고, 배우에게는 나오지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const list = D.events.filter(isHost);
  assert.ok(list.length >= 20, `${list.length}`);
  const s = host(LifeSim, D, 32);
  assert.ok(list.filter(e => LifeSim.isEligible(e, s)).length >= 12);
  s.job.stage = 'actor';
  assert.strictEqual(list.filter(e => LifeSim.isEligible(e, s)).length, 0);
  const talents = D.birth.talents.map(t => t.id);
  for (const id of ['check_talk', 'check_live', 'check_talk_award']) assert.ok(talents.includes(D.checks.find(c => c.id === id).talent), id);
});

test('깎아내리는 농담을 하면 3년 뒤, 새벽 라디오를 맡으면 7년 뒤에만 이야기가 이어진다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const ev = id => D.events.find(e => e.id === id);
  for (const [from, to, pick, other, years] of [['bc_mean_joke', 'bc_mean_joke_after', 1, 0, 3], ['bc_radio', 'bc_radio_after', 0, 1, 7]]) {
    const s = host(LifeSim, D, 32);
    const r = LifeSim.applyChoice(s, ev(from), pick, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(ev(to), r), '바로 나오지 않는다');
    r.age += years;
    assert.ok(LifeSim.isEligible(ev(to), r));
    const no = LifeSim.applyChoice(s, ev(from), other, D, LifeSim.createRng(1)).state;
    no.age += years;
    assert.ok(!LifeSim.isEligible(ev(to), no));
  }
});

test('일이 끝나기 직전 해(69세)에 마지막 방송이 반드시 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const e = D.events.find(x => x.id === 'bc_last_show');
  assert.strictEqual(e.ageMin, D.career.survivalUntil - 1);
  assert.ok(e.forced && LifeSim.isEligible(e, host(LifeSim, D, 69)));
});
