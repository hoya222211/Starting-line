// 운동을 늦게 시작하는 길 (v1.49): 중학교 때 종목을 못 골라도 고등학교·어른이 되어 시작할 수 있다
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const ev = (D, id) => D.events.find(e => e.id === id);
function teen(LifeSim, D, flags = {}) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: ['athletic'], rare: null }, 3, D);
  s.age = 17; s.periodId = 'high'; s.stats.health = 60; Object.assign(s.flags, flags);
  return s;
}
const has = (LifeSim, D, s, id) => LifeSim.getPlans(s, D).some(p => p.plan.id === id);

test('종목을 고르지 못한 채 고등학생이 되어도 운동 계획이 보이고, 18세 드래프트까지 이어진다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const kid of [false, true]) {
    let s = teen(LifeSim, D, kid ? { sportsKid: true } : {});
    assert.ok(has(LifeSim, D, s, 'hi_sports') && !has(LifeSim, D, s, 'hi_athlete'));
    s = LifeSim.setPlan(s, 'hi_sports', D, { isChange: false });
    const late = ev(D, 'sp_pick_late');
    assert.ok(LifeSim.isEligible(late, s));
    const open = LifeSim.visibleChoices(late, s);
    assert.strictEqual(open.length, 5, '종목 넷과 그만두기');
    s = LifeSim.applyChoice(s, late, open[0].index, D, LifeSim.createRng(1)).state;
    assert.strictEqual(s.plan, 'hi_athlete');
    assert.strictEqual(!!s.flags.lateSport, !kid, '중학교 운동부였으면 늦은 것이 아니다');
    assert.ok(has(LifeSim, D, s, 'hi_athlete') && !has(LifeSim, D, s, 'hi_sports'));
    s.age = 18;
    assert.ok(LifeSim.isEligible(ev(D, 'sp_draft'), s));
    const r = LifeSim.applyChoice(s, ev(D, 'sp_draft'), 0, D, LifeSim.createRng(1));
    assert.strictEqual(JSON.stringify(r.check).includes('몇 년 늦게'), !kid);
  }
});

test('중학교 운동부 계획은 표시를 남기고, 어른이 되어 시작해도 선수 테스트로 이어진다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  assert.ok(LifeSim.setPlan(teen(LifeSim, D), 'mid_sports', D, {}).flags.sportsKid);
  for (const uni of [false, true]) {
    let s = teen(LifeSim, D, uni ? { university: true } : {});
    s.age = 21; s.periodId = 'youth';
    assert.ok(LifeSim.isEligible(ev(D, 'sp_club'), s));
    s = LifeSim.applyChoice(s, ev(D, 'sp_club'), 0, D, LifeSim.createRng(1)).state;
    assert.ok(LifeSim.isEligible(ev(D, uni ? 'sp_college_draft' : 'sp_tryout_adult'), s));
    s.age = 26; s.flags.gradAge = 24;
    assert.ok(!LifeSim.isEligible(ev(D, 'sc_in_school'), s), '학교 때 뛴 적이 없다');
  }
});
