// 공직 생활 이벤트와 계급 조건 (v1.58)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const PRE = { officer: 'of_', nco: 'nc_', police: 'pl_', civil: 'cv_' };
const ev = (D, id) => D.events.find(e => e.id === id);
function server(LifeSim, D, branch, rank, age) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  LifeSim.startJob(s, { kind: 'public', branch, rank }, D);
  s.age = age; s.stats.money = 1000;
  return s;
}

test('공직 갈래마다 전용 이벤트가 20개 이상이고, 다른 갈래의 장면은 섞이지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  assert.strictEqual(new Set(D.events.map(e => e.id)).size, D.events.length, '겹치는 id');
  for (const b of ['officer', 'nco', 'police', 'civil', 'teacher', 'teacherSec']) {
    // 심사·계급 정년처럼 공직 모두에게 오는 이벤트도 그 갈래의 이벤트로 센다
    const n = D.events.filter(({ condition: c = {} }) => c.branch ? c.branch.includes(b) : (c.jobKind || []).join() === 'public').length;
    assert.ok(n >= 20, `${b} ${n}`);
    const s = server(LifeSim, D, b, 0, 40);
    const open = D.events.filter(e => LifeSim.isEligible(e, s)).map(e => e.id);
    for (const [other, p] of Object.entries(PRE)) if (other !== b) assert.ok(!open.some(id => id.startsWith(p)), `${b} ← ${p}`);
  }
  const checks = new Set(D.checks.map(c => c.id));
  for (const c of D.events.filter(e => /^(of|nc|pl|cv)_/.test(e.id)).flatMap(e => e.choices)) {
    if (c.check) assert.ok(checks.has(c.check.id) && c.check.onSuccess.result && c.check.onFail.result, c.label);
    else assert.ok(c.result, c.label);
  }
});

test('계급에 맞는 장면만 나온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const ok = (id, branch, rank, age) => LifeSim.isEligible(ev(D, id), server(LifeSim, D, branch, rank, age));
  assert.ok(ok('of_first', 'officer', 0, 25) && !ok('of_first', 'officer', 2, 30));
  assert.ok(ok('of_birthday', 'officer', 2, 30) && !ok('of_birthday', 'officer', 1, 30) && !ok('of_birthday', 'officer', 3, 40));
  assert.ok(ok('of_speech', 'officer', 4, 45) && !ok('of_speech', 'officer', 3, 45));
  assert.ok(ok('pl_chief', 'police', 3, 45) && !ok('pl_chief', 'police', 2, 45));
  const idle = server(LifeSim, D, 'civil', 0, 30); idle.job = null;
  assert.ok(!LifeSim.matchesCondition({ rank: { max: 3 } }, idle), '직업이 없으면 계급도 없다');
});

test('이어지는 이야기는 그 선택을 한 사람에게 몇 해 뒤에 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [b, id, years] of [['officer', 'of_quiet', 6], ['nco', 'nc_letters', 5], ['police', 'pl_bread', 8], ['civil', 'cv_mailbox', 4]]) {
    const start = server(LifeSim, D, b, 1, 32), after = ev(D, id + '_after');
    const s = LifeSim.applyChoice(start, ev(D, id), 0, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(after, s), id);
    s.age += years; start.age += years;
    assert.ok(LifeSim.isEligible(after, s) && !LifeSim.isEligible(after, start), id);
  }
});
