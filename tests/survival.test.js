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

test('전세 보증금 (v0.45): 전세에 살 때만 계약 이벤트, 확인 없이 계약하면 보증금 사고가 날 수 있다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = LifeSim.createCharacter({ gender: 'm', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.age = 30; s.periodId = 'thirties';
  const c = D.events.find(e => e.id === 'so_jeonse_contract');
  const lost = D.events.find(e => e.id === 'so_jeonse_lost');
  s.life.housing = 'monthly';
  assert.ok(!LifeSim.isEligible(c, s));
  s.life.housing = 'jeonse';
  assert.ok(LifeSim.isEligible(c, s));
  const safe = LifeSim.applyChoice(s, c, 0, D, LifeSim.createRng(1)).state;
  assert.ok(!LifeSim.isEligible(lost, safe), '보증보험이면 사고 없음');
  const risky = LifeSim.applyChoice(s, c, 2, D, LifeSim.createRng(1)).state;
  assert.ok(LifeSim.isEligible(lost, risky));
  assert.ok(lost.text.includes(D.stats.society.jeonseFraud.source));
});

test('노인 빈곤 (v0.46): 66세 이상, 가진 돈이 적을 때만. 자식이 있으면 선택지가 하나 더', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'poor', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.age = 70; s.periodId = 'senior'; s.stats.money = 500;
  const e = D.events.find(x => x.id === 'old_poverty');
  assert.ok(LifeSim.isEligible(e, s));
  assert.strictEqual(LifeSim.visibleChoices(e, s).length, 3);
  s.flags.childCount = 1;
  assert.strictEqual(LifeSim.visibleChoices(e, s).length, 4);
  s.stats.money = 50000;
  assert.ok(!LifeSim.isEligible(e, s));
  assert.ok(e.text.includes(D.stats.society.oldPoverty.source));
});

test('자영업 폐업 통계 (v0.47): 폐업 위기와 작은 가게 이벤트에 출처와 함께', () => {
  const { GAME_DATA: D } = load();
  const C = D.stats.society.closures;
  for (const id of ['bz_crisis', 'sv_small_shop']) {
    const e = D.events.find(x => x.id === id);
    assert.ok(e.text.includes(C.count) && e.text.includes(C.source), id);
  }
});

test('육아 (v0.48): 아이가 있어야 나오고, 부모님이 살아 계셔야 도움을 청할 수 있다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.age = 33; s.periodId = 'thirties';
  const e = D.events.find(x => x.id === 'fam_childcare');
  assert.ok(!LifeSim.isEligible(e, s));
  s.flags.childCount = 1; s.family.children = [{ age: 1 }];
  assert.ok(LifeSim.isEligible(e, s));
  assert.strictEqual(LifeSim.visibleChoices(e, s).length, 3);
  s.family.father.alive = false; s.family.mother.alive = false;
  assert.strictEqual(LifeSim.visibleChoices(e, s).length, 2);
  assert.ok(e.text.includes(D.stats.society.births.source));
});
