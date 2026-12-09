// 관계가 이끄는 노년 (v0.65): 치매, 관계별 이벤트, 고독사 엔딩
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function elder(LifeSim, D, bond) {
  const s = LifeSim.createCharacter({ gender: 'm', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 11, D);
  s.age = 80; s.periodId = 'twilight'; s.stats.bond = bond; s.stats.health = 30;
  return s;
}
const ev = (D, id) => D.events.find(e => e.id === id);

test('돌봄 의논·생신상·가족에게 털어놓기는 가족(배우자·자녀)이 있을 때만', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = elder(LifeSim, D, 70);
  assert.ok(!LifeSim.isEligible(ev(D, 'el_care_talk'), s), '가족이 없으면 안 나온다');
  s.flags.dementiaFound = true;
  assert.ok(!LifeSim.visibleChoices(ev(D, 'hl_dementia'), s).some(c => c.choice.label.includes('가족')));
  s.flags.married = true;
  assert.ok(LifeSim.isEligible(ev(D, 'el_care_talk'), s));
  assert.ok(LifeSim.visibleChoices(ev(D, 'hl_dementia'), s).some(c => c.choice.label.includes('가족')));
  assert.ok(!LifeSim.isEligible(ev(D, 'el_silent_phone'), s), '관계가 높으면 조용한 전화기는 없다');
});

test('고독사 엔딩은 어느 길이든, 혼자 관계가 아주 낮을 때 — 안부 확인 서비스가 있으면 아니다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = elder(LifeSim, D, 5); s.route = 'company';
  assert.strictEqual(LifeSim.judgeEnding(s, D.endings).id, 'unknown_end');
  assert.match(D.endings.find(e => e.id === 'unknown_end').note(), /고독사/);
  s.flags.welfareCheck = true;
  assert.notStrictEqual(LifeSim.judgeEnding(s, D.endings).id, 'unknown_end');
});

test('100세 청려장 (v0.67): 100세에만, 가족 사진 선택지는 가족이 있을 때만', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = elder(LifeSim, D, 40);
  const e = ev(D, 'el_cheongryeojang');
  assert.ok(!LifeSim.isEligible(e, s));
  s.age = 100;
  assert.ok(LifeSim.isEligible(e, s));
  assert.match(LifeSim.eventText ? LifeSim.eventText(e, s, D) : e.text, /청려장/);
  assert.ok(!LifeSim.visibleChoices(e, s).some(c => c.choice.label.includes('가족')));
});
