const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function setup(over = {}) {
  const { LifeSim, GAME_DATA } = load();
  const data = JSON.parse(JSON.stringify(GAME_DATA));
  data.events = [];
  const s = LifeSim.createCharacter({ gender: 'm', region: 'capital', wealth: over.wealth || 'normal', debt: false,
    parent: 'warm', talents: ['math', 'pitch'], rare: null }, 1, data);
  s.age = 17;
  s.periodId = 'high';
  return { LifeSim, data, s };
}

const ev = (o) => Object.assign({ id: 'e1', title: 't', ageMin: 17, ageMax: 19, route: [], condition: {},
  weight: 1, once: true, text: 'x', choices: [{ label: 'a', result: 'r' }] }, o);

test('once 이벤트는 본 뒤엔 다시 안 나온다', () => {
  const { LifeSim, s } = setup();
  const e = ev({});
  assert.ok(LifeSim.isEligible(e, s));
  s.seenEvents.push('e1');
  assert.ok(!LifeSim.isEligible(e, s));
});

test('나이 경계 포함', () => {
  const { LifeSim, s } = setup();
  s.age = 19; assert.ok(LifeSim.isEligible(ev({}), s));
  s.age = 20; assert.ok(!LifeSim.isEligible(ev({}), s));
  s.age = 16; assert.ok(!LifeSim.isEligible(ev({}), s));
});

test('flags.not, 스탯 범위, 형편, 루트 조건', () => {
  const { LifeSim, s } = setup({ wealth: 'poor' });
  s.flags.university = true;
  assert.ok(!LifeSim.isEligible(ev({ condition: { flags: { not: ['university'] } } }), s));
  assert.ok(LifeSim.isEligible(ev({ condition: { flags: { has: ['university'] } } }), s));
  s.stats.study = 60;
  assert.ok(!LifeSim.isEligible(ev({ condition: { study: { max: 50 } } }), s));
  assert.ok(LifeSim.isEligible(ev({ condition: { wealth: ['poor'] } }), s));
  assert.ok(!LifeSim.isEligible(ev({ condition: { wealth: ['rich'] } }), s));
  assert.ok(!LifeSim.isEligible(ev({ route: ['study'] }), s));
  s.route = 'study';
  assert.ok(LifeSim.isEligible(ev({ route: ['study'] }), s));
});

test('잠긴 선택지와 숨김 선택지', () => {
  const { LifeSim, s } = setup({ wealth: 'poor' });
  const e = ev({ choices: [
    { label: '학원', lockedIf: { wealth: ['poor'] }, lockedReason: '학원비가 없다', result: 'r' },
    { label: '재수', showIf: { flags: { has: ['canRetry_check_suneung'] } }, result: 'r' },
    { label: '혼자', result: 'r' }
  ] });
  const lock = LifeSim.choiceLocked(e.choices[0], s);
  assert.ok(lock.locked);
  assert.strictEqual(lock.reason, '학원비가 없다');
  const vis = LifeSim.visibleChoices(e, s);
  assert.strictEqual(vis.length, 2);
  assert.strictEqual(vis[1].index, 2);
});

test('해당 이벤트가 없으면 pickEvent 는 null', () => {
  const { LifeSim, data, s } = setup();
  assert.strictEqual(LifeSim.pickEvent(s, data, LifeSim.createRng(1)), null);
  data.events.push(ev({ ageMin: 40, ageMax: 50 }));
  assert.strictEqual(LifeSim.pickEvent(s, data, LifeSim.createRng(1)), null);
  data.events.push(ev({ id: 'e2' }));
  assert.strictEqual(LifeSim.pickEvent(s, data, LifeSim.createRng(1)).id, 'e2');
});

test('효과는 0~100으로 고정, 돈은 음수 허용, 본 이벤트로 기록', () => {
  const { LifeSim, data, s } = setup();
  s.age = 25;   // 성인이어야 본인 자산에서 지출된다
  s.stats.money = 0;
  const e = ev({ ageMax: 99, choices: [{ label: 'a', effects: { mental: -200, money: -500 }, setFlag: { hurt: true }, result: '아팠다' }] });
  const r = LifeSim.applyChoice(s, e, 0, data, LifeSim.createRng(1));
  assert.strictEqual(r.state.stats.mental, 0);
  assert.strictEqual(r.state.stats.money, -500);
  assert.ok(r.state.flags.hurt);
  assert.ok(r.state.seenEvents.includes('e1'));
  assert.match(r.resultText, /아팠다/);
  assert.strictEqual(r.check, null);
});

test('판정 선택지: 성공·실패에 따라 다른 루트, 실패 시 재도전 표시', () => {
  const { LifeSim, data } = setup();
  const e = ev({ choices: [{ label: '수능', check: { id: 'check_suneung',
    onSuccess: { changeRoute: 'study', setFlag: { university: true } },
    onFail: { changeRoute: 'survival' } } }] });
  let sawSuccess = false, sawFail = false;
  for (let seed = 1; seed <= 60; seed++) {
    const { s } = setup();
    const r = LifeSim.applyChoice(s, e, 0, data, LifeSim.createRng(seed));
    assert.ok(r.check);
    if (r.check.success) { sawSuccess = true; assert.strictEqual(r.state.route, 'study'); assert.ok(r.state.flags.university); }
    else { sawFail = true; assert.strictEqual(r.state.route, 'survival'); assert.ok(r.state.flags.canRetry_check_suneung); }
  }
  assert.ok(sawSuccess && sawFail);
});

test('빠듯한 집은 재도전 기회가 없어 실패해도 재도전 표시가 없다', () => {
  const { LifeSim, data } = setup();
  const e = ev({ choices: [{ label: '수능', check: { id: 'check_suneung', onSuccess: {}, onFail: {} } }] });
  for (let seed = 1; seed <= 40; seed++) {
    const { s } = setup({ wealth: 'poor' });
    const r = LifeSim.applyChoice(s, e, 0, data, LifeSim.createRng(seed));
    if (!r.check.success) assert.ok(!r.state.flags.canRetry_check_suneung);
  }
});

test('useRetry 선택지는 재도전 횟수를 하나 쓰고 표시를 지운다', () => {
  const { LifeSim, data, s } = setup();
  s.flags.canRetry_check_suneung = true;
  const e = ev({ choices: [{ label: '재수', useRetry: 'check_suneung', result: '재수를 시작했다' }] });
  const r = LifeSim.applyChoice(s, e, 0, data, LifeSim.createRng(1));
  assert.strictEqual(r.state.retriesLeft, 0);
  assert.ok(!r.state.flags.canRetry_check_suneung);
});

test('20세 미만 이벤트의 돈 지출은 부모님 몫이라 본인 자산이 줄지 않는다 (수입은 그대로)', () => {
  const { LifeSim, data, s } = setup();
  s.age = 10;
  s.stats.money = 1000;
  const e = ev({ ageMin: 0, ageMax: 99, choices: [{ label: 'a', effects: { money: -600, study: 2 }, result: 'r' },
    { label: 'b', effects: { money: 300 }, result: 'r' }] });
  assert.strictEqual(LifeSim.applyChoice(s, e, 0, data, LifeSim.createRng(1)).state.stats.money, 1000);
  assert.strictEqual(LifeSim.applyChoice(s, e, 1, data, LifeSim.createRng(1)).state.stats.money, 1300);
  s.age = 25;
  assert.strictEqual(LifeSim.applyChoice(s, e, 0, data, LifeSim.createRng(1)).state.stats.money, 400);
});

test('이벤트가 뜨면 상태에 pendingEventId 가 저장되고, 선택하면 지워진다', () => {
  const { LifeSim, data, s } = setup();
  data.events = [ev({ id: 'must', ageMin: 0, ageMax: 99, forced: true, once: true })];
  s.age = 30; s.periodId = 'thirties'; s.plan = 'th_default';
  const r = LifeSim.advanceYear(s, data, LifeSim.createRng(1));
  assert.strictEqual(r.event.id, 'must');
  assert.strictEqual(r.state.pendingEventId, 'must');
  const after = LifeSim.applyChoice(r.state, r.event, 0, data, LifeSim.createRng(1)).state;
  assert.ok(!after.pendingEventId);
});

test('이벤트 문장 변형 (v0.30): 같은 이벤트가 다시 나오면 다음 문장을 쓴다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const ev = D.events.find(e => e.id === 'ad_burnout');
  assert.ok(Array.isArray(ev.text) && ev.text.length >= 3);
  const s = { eventTimes: {} };
  assert.strictEqual(LifeSim.eventText(ev, s), ev.text[0]);
  s.eventTimes.ad_burnout = 1;
  assert.strictEqual(LifeSim.eventText(ev, s), ev.text[1]);
  s.eventTimes.ad_burnout = ev.text.length;
  assert.strictEqual(LifeSim.eventText(ev, s), ev.text[0]);   // 다 쓰면 처음으로
  assert.strictEqual(LifeSim.eventText(ev, {}), ev.text[0]);  // 예전 저장본
  // 모든 이벤트 문장은 비어 있지 않은 글이거나 그런 글의 배열
  for (const e of D.events) for (const t of [].concat(e.text)) assert.ok(typeof t === 'string' && t.length > 3, e.id);
});
