// 회사원 생활 이벤트와 직무 조건 (v1.59)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const ev = (D, id) => D.events.find(e => e.id === id);
const PRE = { marketing: 'wr_mk_', hr: 'wr_hr_', finance: 'wr_fi_', sales: 'wr_sl_', planning: 'wr_pn_', dev: 'wr_dv_', research: 'wr_rs_', production: 'wr_pd_', design: 'wr_ds_' };
function worker(LifeSim, D, spec, age) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.age = age;
  LifeSim.startJob(s, Object.assign({ kind: 'company', size: 'small' }, spec), D);
  Object.assign(s.job, { rank: spec.rank || 0, years: spec.years || 0 });
  s.stats.money = 1000;
  return s;
}

test('직무마다 전용 장면이 세 개씩 있고, 그 직무에게만 나온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  assert.strictEqual(new Set(D.events.map(e => e.id)).size, D.events.length, '겹치는 id');
  assert.strictEqual(D.career.roles.map(r => r.id).sort().join(), Object.keys(PRE).sort().join(), '장면이 없는 직무');
  for (const [role, p] of Object.entries(PRE)) {
    assert.strictEqual(D.events.filter(e => e.id.startsWith(p)).length, 3, role);
    const s = worker(LifeSim, D, { role, rank: 1, years: 8 }, 35);
    s.flags.married = true;
    const open = D.events.filter(e => e.id.startsWith('wr_') && LifeSim.isEligible(e, s)).map(e => e.id);
    assert.ok(open.length === 3 && open.every(id => id.startsWith(p)), `${role}: ${open}`);
  }
  const checks = new Set(D.checks.map(c => c.id));
  for (const c of D.events.filter(e => /^w[kr]_/.test(e.id)).flatMap(e => e.choices)) {
    if (c.check) assert.ok(checks.has(c.check.id) && c.check.onSuccess.result && c.check.onFail.result, c.label);
    else assert.ok(c.result, c.label);
  }
});

test('회사 규모·직급·근무 햇수에 맞는 장면만 나온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const ok = (id, spec, age) => LifeSim.isEligible(ev(D, id), worker(LifeSim, D, spec, age));
  assert.ok(ok('wk_first', {}, 25) && !ok('wk_first', { years: 5 }, 30));
  assert.ok(ok('wk_all', { size: 'small' }, 30) && !ok('wk_all', { size: 'large' }, 30));
  assert.ok(ok('wk_elevator', { size: 'large' }, 30) && !ok('wk_elevator', { size: 'small' }, 30));
  assert.ok(ok('wk_exec_door', { rank: 5 }, 50) && !ok('wk_exec_door', { rank: 4 }, 50));
  const vet = worker(LifeSim, D, {}, 30); vet.job = { kind: 'medical', profession: 'vet' };
  assert.ok(!LifeSim.matchesCondition({ role: ['dev'] }, vet), '회사원이 아니면 직무도 없다');
});

test('신입의 실수를 함께 고친 사람은 7년 뒤 그 신입을 다시 만난다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const start = worker(LifeSim, D, { rank: 1, years: 5 }, 32), after = ev(D, 'wk_newbie_after');
  const s = LifeSim.applyChoice(start, ev(D, 'wk_newbie'), 0, D, LifeSim.createRng(1)).state;
  assert.ok(!LifeSim.isEligible(after, s));
  s.age += 7; start.age += 7;
  assert.ok(LifeSim.isEligible(after, s) && !LifeSim.isEligible(after, start));
});
