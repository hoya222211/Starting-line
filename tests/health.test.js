const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function adult(LifeSim, D, gender) {
  const s = LifeSim.createCharacter({ gender: gender || 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.age = 60; s.periodId = LifeSim.periodOf(60).id; s.stats.money = 5000;
  return s;
}
const lucky = (LifeSim) => Object.assign(LifeSim.createRng(1), { int: (a, b) => b });

test('병 (v0.29): 암 통계는 출처와 함께 있고, 치료 판정 목표치는 생존율에 맞춘다', () => {
  const { GAME_DATA: D } = load();
  const CA = D.stats.cancer;
  assert.ok(CA.source && CA.year && CA.incidence.length >= 6);
  const chk = D.checks.find(c => c.id === 'check_cancer');
  // 주사위 1~20, 보정 없음: 여자 80% ≈ 79.4%, 남자 70% ≈ 68.2%
  assert.strictEqual((21 - chk.base) / 20, 0.8);
  assert.strictEqual((21 - chk.base - chk.extraMods[0].add) / 20, 0.7);
});

test('암이 발견되면 진단 이벤트가 반드시 나오고, 실손보험이 치료비 70%를 돌려준다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D); s.flags.cancerFound = true; s.life.insurance = true;
  const ev = D.events.find(e => e.id === 'hl_cancer');
  assert.ok(LifeSim.isEligible(ev, s));
  const idx = ev.choices.findIndex(c => c.label === '큰 병원에서 수술과 치료를 받는다 · 2,000만원');
  const r = LifeSim.applyChoice(s, ev, idx, D, lucky(LifeSim));
  assert.strictEqual(r.state.stats.money, 5000 - 2000 + 1400);
  assert.ok(r.resultText.includes('실손보험'));
  assert.ok(r.state.flags.cancerSurvivor);
  // 보험이 없으면 그대로
  const t = adult(LifeSim, D); t.flags.cancerFound = true;
  assert.strictEqual(LifeSim.applyChoice(t, ev, idx, D, lucky(LifeSim)).state.stats.money, 3000);
});

test('치료가 듣지 않으면 다음 해 남은 시간 이벤트, 그 뒤 해마다 높은 확률로 생을 마친다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D); s.flags.cancerFound = true;
  const ev = D.events.find(e => e.id === 'hl_cancer');
  const unlucky = Object.assign(LifeSim.createRng(1), { int: (a, b) => a });
  const r = LifeSim.applyChoice(s, ev, ev.choices.findIndex(c => c.label === '치료를 미룬다'), D, unlucky).state;
  assert.strictEqual(r.flags.cancerEndAge, 62);
  assert.ok(LifeSim.isEligible(D.events.find(e => e.id === 'hl_last_time'), r));
});

test('보험료는 나이에 따라 오르고 돈의 흐름에 보인다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D); s.life.insurance = true;
  const r = LifeSim.applyLifeYear(s, D, LifeSim.createRng(1), 0, 0, []);
  assert.strictEqual(r.flow.insurance, 120);
  assert.ok(r.line.includes('보험료'));
});

test('판정 id 는 겹치지 않는다 (v0.29 물리치료가 선수 재활 판정과 겹쳤던 것 방지)', () => {
  const { GAME_DATA: D } = load();
  const ids = D.checks.map(c => c.id);
  assert.strictEqual(ids.filter((id, i) => ids.indexOf(id) !== i).join(), '');
});
