// 스트리머 생활 (v1.41): 직업 이벤트 20개 이상, 이어지는 이야기, 마지막 방송
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const isStreamer = e => e.condition && e.condition.pro && (e.condition.pro.stage || []).join() === 'streamer';
function streamer(LifeSim, D, age) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: ['speech'], rare: null }, 3, D);
  s.age = age; s.route = 'esports';
  LifeSim.startJob(s, { kind: 'pro', field: 'esports', stage: 'streamer' }, D);
  return s;
}

test('스트리머 전용 이벤트가 20개 이상이고, 코치에게는 나오지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const list = D.events.filter(isStreamer);
  assert.ok(list.length >= 20, `${list.length}`);
  const s = streamer(LifeSim, D, 30);
  assert.ok(list.filter(e => LifeSim.isEligible(e, s)).length >= 12);
  s.job.stage = 'coach';
  assert.strictEqual(list.filter(e => LifeSim.isEligible(e, s)).length, 0);
});

test('광고 표시를 숨겼을 때만 2년 뒤 캡처가, 그냥 사인했을 때만 3년 뒤 채널 문제가 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const ev = id => D.events.find(e => e.id === id);
  for (const [from, to, bad, years] of [['st_sponsor', 'st_hidden_ad', 1, 2], ['st_agency', 'st_channel_owner', 0, 3]]) {
    const s = streamer(LifeSim, D, 30);
    const r = LifeSim.applyChoice(s, ev(from), bad, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(ev(to), r), '바로 나오지 않는다');
    r.age += years;
    assert.ok(LifeSim.isEligible(ev(to), r));
    const ok = LifeSim.applyChoice(s, ev(from), 2, D, LifeSim.createRng(1)).state;
    ok.age += years;
    assert.ok(!LifeSim.isEligible(ev(to), ok));
  }
});

test('일이 끝나기 직전 해(69세)에 마지막 방송이 반드시 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const e = D.events.find(x => x.id === 'st_last_stream');
  assert.strictEqual(e.ageMin, D.career.survivalUntil - 1);
  assert.ok(e.forced && LifeSim.isEligible(e, streamer(LifeSim, D, 69)));
});

test('스트리머 판정의 재능 id 가 실제로 있다', () => {
  const { GAME_DATA: D } = load();
  const ids = D.birth.talents.map(t => t.id);
  const list = D.checks.filter(c => c.id.startsWith('check_stream'));
  assert.strictEqual(list.length, 3);
  for (const c of list) assert.ok(ids.includes(c.talent), c.id);
});
