// 생계 루트 보강 (v0.44): 노동 현실 이벤트와 통계 출처
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

test('생계 루트 이벤트는 16개 이상, 통계를 쓰는 이벤트는 출처와 연도를 보여 준다', () => {
  const { GAME_DATA: D } = load();
  const sv = D.events.filter(e => (e.route || []).includes('survival'));
  assert.ok(sv.length >= 16, `${sv.length}`);
  const L = D.stats.labor;
  for (const [id, st] of [['sv_wage_theft', L.wageTheft], ['sv_site_safety', L.accident], ['sv_platform', L.platform]]) {
    const e = D.events.find(x => x.id === id);
    assert.ok(e.text.includes(st.source) && e.text.includes(String(st.year)), id);
  }
});

test('정규직 전환에 붙으면 중소기업 회사원이 된다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'poor', debt: false, parent: 'warm', talents: ['speech'], rare: null }, 3, D);
  s.age = 30; s.periodId = 'thirties'; s.route = 'survival'; s.stats.social = 60;
  LifeSim.startJob(s, { kind: 'survival' }, D);
  const e = D.events.find(x => x.id === 'sv_regular');
  assert.ok(LifeSim.isEligible(e, s));
  for (let seed = 1; seed < 100; seed++) {
    const r = LifeSim.applyChoice(s, e, 0, D, LifeSim.createRng(seed));
    if (!r.check.success) continue;
    assert.strictEqual(r.state.job.kind, 'company');
    assert.strictEqual(r.state.job.size, 'small');
    return;
  }
  assert.fail('붙는 시드가 없다');
});
