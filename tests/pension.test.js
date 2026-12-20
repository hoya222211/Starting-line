// 돈의 흐름에 보이는 연금 (v1.51)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function adult(LifeSim, D, age, flags) {
  const s = LifeSim.newGame(5, D);
  s.age = age; s.job = null; s.stats.money = 50000; Object.assign(s.flags, flags);
  return s;
}
const pub = (years, mil) => ({ workYears: years, publicYears: years, publicPayYears: years, publicPaySum: 300 * 12 * years, publicMil: mil });

test('공직은 재직 중 예상액 → 퇴직 뒤 기다리는 연금 → 받는 중으로 바뀐다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D, 55, pub(30, false));
  s.job = { kind: 'public', branch: 'teacher', rank: 0, years: 30 };
  const expect = LifeSim.pensionInfo(s, D);
  assert.strictEqual(expect.length, 1, '공직 햇수는 국민연금으로 세지 않는다');
  const n = LifeSim.won(Math.round(300 * D.public.pension.adj * 30 * D.public.pension.rate.civil));
  assert.ok(expect[0].includes('공무원연금') && expect[0].includes(n) && expect[0].includes('예상'), expect[0]);
  s.job = null; s.age = 62;
  LifeSim.settlePublic(s, D);
  assert.ok(LifeSim.pensionInfo(s, D)[0].includes(n) && LifeSim.pensionInfo(s, D)[0].includes('65세부터'));
  s.age = 65;
  const now = LifeSim.pensionInfo(s, D);
  assert.ok(now.length === 1 && now[0].includes(n) && now[0].includes('받는 중'), now.join());
});

test('군인은 20년이 안 되면 몇 년 남았는지와 일시금, 채우면 전역 다음 해부터 받는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D, 35, pub(12, true));
  s.job = { kind: 'public', branch: 'officer', rank: 2, years: 12 };
  assert.match(LifeSim.pensionInfo(s, D)[0], /군인연금 12년 — 8년 더.*퇴직일시금/);
  Object.assign(s.flags, pub(22, true)); s.age = 45;
  assert.match(LifeSim.pensionInfo(s, D)[0], /군인연금 월 .*전역 다음 해부터/);
  s.job = null;
  LifeSim.settlePublic(s, D);
  assert.match(LifeSim.pensionInfo(s, D)[0], /받는 중/);
});

test('일반 직장인은 국민연금이 일한 햇수에 따라 보인다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const P = D.stats.pension.national;
  const row = (age, w) => LifeSim.pensionInfo(adult(LifeSim, D, age, { workYears: w }), D);
  assert.deepStrictEqual(row(30, 0).length, 0);
  assert.match(row(27, 3)[0], /국민연금 3년 — 7년 더 일하면/);
  assert.ok(row(40, 12)[0].includes(LifeSim.won(Math.round(P.over10))));
  assert.ok(row(60, 30)[0].includes(LifeSim.won(Math.round(P.over20))));
  assert.match(row(66, 25)[0], /국민연금 월 .* 받는 중/);
  assert.match(row(66, 4)[0], /국민연금 없음/);
});

test('돈의 흐름 줄에서 연금은 수입과 따로, 종류마다 보이고 합계는 그대로다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  let s = adult(LifeSim, D, 64, Object.assign(pub(22, true), { workYears: 40 }));
  s.periodId = 'senior'; s.plan = 'sn_default'; s.stats.health = 100;
  for (let seed = 1; s.age < 65; seed++) s = LifeSim.advanceYear(s, D, LifeSim.createRng(seed)).state;
  assert.match(s.lastFlow.line, /군인연금 \+/);
  assert.match(s.lastFlow.line, /국민연금 \+/);
  assert.ok(!/수입/.test(s.lastFlow.line), '일한 돈이 없으면 수입 칸도 없다');
  const p = LifeSim.pensionYear(s, D);
  assert.strictEqual(s.lastFlow.flow.income, p.amount);
  const pins = s.milestones.filter(m => m.icon === '🧓').length;
  assert.strictEqual(pins, 1);
  for (let seed = 1; s.age < 66; seed++) s = LifeSim.advanceYear(s, D, LifeSim.createRng(seed)).state;
  assert.strictEqual(s.milestones.filter(m => m.icon === '🧓').length, pins, '해마다 다시 알리지 않는다');
});
