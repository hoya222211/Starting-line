const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function adult(LifeSim, GAME_DATA, o = {}) {
  const s = LifeSim.createCharacter({ gender: o.gender || 'm', region: 'metro', wealth: o.wealth || 'normal', debt: false, parent: 'warm',
    talents: ['language', 'pitch'], rare: null }, 3, GAME_DATA);
  s.age = o.age || 26; s.periodId = LifeSim.periodOf(s.age).id; s.stats.study = 60; s.stats.social = 60;
  return s;
}
const ev = (D, id) => D.events.find(e => e.id === id);
const pickBy = (LifeSim, e, s, text) => LifeSim.visibleChoices(e, s).find(v => v.choice.label.includes(text));

test('연봉 = 통계 월평균 × 12 × 직급 배율, 20대 대·중소기업은 계산값', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = adult(LifeSim, GAME_DATA, { age: 35 });
  LifeSim.startJob(s, { kind: 'company', size: 'large', role: 'dev' }, GAME_DATA);
  s.job.rank = 1;   // 대리
  let sal = LifeSim.salaryOf(s, GAME_DATA);
  assert.strictEqual(sal.gross, Math.round(562 * 12 * 0.95));
  assert.ok(!sal.computed);
  s.age = 27;
  sal = LifeSim.salaryOf(s, GAME_DATA);
  assert.strictEqual(sal.gross, Math.round(384 * 12 * 0.95));
  assert.ok(sal.computed, '20대 대기업 값은 계산값');
  s.job.size = 'small'; s.age = 45; s.job.rank = 0;
  assert.strictEqual(LifeSim.salaryOf(s, GAME_DATA).gross, Math.round(355 * 12 * 0.85));
});

test('공채 시즌: 직무를 고르면 지원 이벤트가 이어지고, 학과 가점이 그 직무에 붙는다', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = adult(LifeSim, GAME_DATA, { age: 26 });
  s.route = 'study'; Object.assign(s.flags, { university: true, uniTier: 'top', major: 'cs', gradAge: 26 });
  const season = ev(GAME_DATA, 'job_season');
  assert.ok(LifeSim.isEligible(season, s));
  const dev = pickBy(LifeSim, season, s, '개발');
  const r = LifeSim.applyChoice(s, season, dev.index, GAME_DATA, LifeSim.createRng(1)).state;
  assert.strictEqual(r.flags.jobRole, 'dev');
  assert.strictEqual(r.pendingEventId, 'job_apply');
  const apply = ev(GAME_DATA, 'job_apply');
  assert.ok(apply.chainOnly, '지원 이벤트는 이어질 때만 나온다');
  const large = GAME_DATA.checks.find(c => c.id === 'check_job_large');
  const res = LifeSim.resolveCheck(large, r, LifeSim.createRng(1), GAME_DATA);
  assert.ok(res.mods.some(m => m.label.includes('학과') && m.value === 3), JSON.stringify(res.mods));
  r.flags.jobRole = 'sales';
  assert.ok(!LifeSim.resolveCheck(large, r, LifeSim.createRng(1), GAME_DATA).mods.some(m => m.label.includes('학과')));
});

test('이어지기만 하는 이벤트는 무작위로 뽑히지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = adult(LifeSim, GAME_DATA, { age: 26 });
  s.route = 'study'; Object.assign(s.flags, { university: true, jobRole: 'dev', jobTried: true });
  for (let i = 0; i < 300; i++) {
    const e = LifeSim.pickEvent(s, GAME_DATA, LifeSim.createRng(i));
    assert.ok(!e || !e.chainOnly, e && e.id);
  }
});

test('합격하면 가상 회사의 사원이 되고, 회사 루트로 바뀐다', () => {
  const { LifeSim, GAME_DATA } = load();
  const apply = ev(GAME_DATA, 'job_apply');
  for (let seed = 1; seed < 80; seed++) {
    const s = adult(LifeSim, GAME_DATA, { age: 26 });
    s.route = 'study'; Object.assign(s.flags, { university: true, jobRole: 'dev', jobTried: true });
    const c = pickBy(LifeSim, apply, s, '대기업');
    const r = LifeSim.applyChoice(s, apply, c.index, GAME_DATA, LifeSim.createRng(seed));
    if (!r.check.success) continue;
    assert.strictEqual(r.state.route, 'company');
    assert.strictEqual(r.state.job.kind, 'company');
    assert.strictEqual(r.state.job.size, 'large');
    assert.strictEqual(r.state.job.role, 'dev');
    assert.strictEqual(r.state.job.rank, 0);
    assert.ok(GAME_DATA.career.companies.some(x => x.name === r.state.job.company));
    return;
  }
  assert.fail('80번 안에 합격이 한 번도 없었다');
});

test('연봉이 있으면 계획의 돈 성장 대신 실수령 연봉이 들어온다', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = adult(LifeSim, GAME_DATA, { age: 34 });
  s.plan = 'th_career'; s.awaitingPlan = false;
  LifeSim.startJob(s, { kind: 'company', size: 'small', role: 'sales' }, GAME_DATA);
  s.age = 34;
  const r = LifeSim.advanceYear(s, GAME_DATA, LifeSim.createRng(5));
  const gross = Math.round(318 * 12 * 0.85);
  const net = Math.round(gross * GAME_DATA.career.takeHome);
  // v0.64: '일에 몰두'는 실수령의 5% 성과급이 붙는다
  assert.strictEqual(r.state.lastFlow.flow.income, net + Math.round(net * 0.05), '계획의 돈(2000)은 더하지 않는다');
  assert.ok(r.state.lastFlow.flow.living > GAME_DATA.life.baseLiving, '수입이 늘면 생활비도 는다');
});

test('승진 심사: 연차가 차면 나오고, 성별 불리함은 임원 심사에만', () => {
  const { LifeSim, GAME_DATA } = load();
  const promo = ev(GAME_DATA, 'co_promotion');
  const s = adult(LifeSim, GAME_DATA, { age: 30, gender: 'f' });
  s.route = 'company';
  LifeSim.startJob(s, { kind: 'company', size: 'large', role: 'hr' }, GAME_DATA);
  s.job.yearsInRank = 3;
  assert.ok(!LifeSim.isEligible(promo, s), '연차가 덜 찼다');
  s.job.yearsInRank = 4;
  assert.ok(LifeSim.isEligible(promo, s));
  const normalCheck = GAME_DATA.checks.find(c => c.id === 'check_promotion');
  assert.ok(!LifeSim.resolveCheck(normalCheck, s, LifeSim.createRng(1), GAME_DATA).targetMods.some(m => m.type === 'extra'));
  const execCheck = GAME_DATA.checks.find(c => c.id === 'check_promotion_exec');
  const fr = LifeSim.resolveCheck(execCheck, s, LifeSim.createRng(1), GAME_DATA);
  assert.ok(fr.targetMods.some(m => m.type === 'extra' && m.value === 4 && m.reason));
  const m = adult(LifeSim, GAME_DATA, { age: 50, gender: 'm' });
  assert.ok(!LifeSim.resolveCheck(execCheck, m, LifeSim.createRng(1), GAME_DATA).targetMods.some(x => x.type === 'extra'));
  // 부장에서는 임원 심사 선택지만 보인다
  s.job.rank = 4; s.job.yearsInRank = 6;
  const vis = LifeSim.visibleChoices(promo, s);
  assert.ok(vis.length >= 1 && vis.every(v => v.choice.check.id === 'check_promotion_exec'));
});

test('승진하면 직급이 오르고, 떨어지면 2년 뒤 다시 심사', () => {
  const { LifeSim, GAME_DATA } = load();
  const promo = ev(GAME_DATA, 'co_promotion');
  let up = false, down = false;
  for (let seed = 1; seed < 200 && !(up && down); seed++) {
    const s = adult(LifeSim, GAME_DATA, { age: 30 });
    s.route = 'company';
    LifeSim.startJob(s, { kind: 'company', size: 'large', role: 'hr' }, GAME_DATA);
    s.job.yearsInRank = 4;
    const c = LifeSim.visibleChoices(promo, s)[0];
    const r = LifeSim.applyChoice(s, promo, c.index, GAME_DATA, LifeSim.createRng(seed));
    if (r.check.success) { up = true; assert.strictEqual(r.state.job.rank, 1); assert.strictEqual(r.state.job.yearsInRank, 0); }
    else {
      down = true;
      assert.strictEqual(r.state.job.rank, 0);
      assert.ok(!LifeSim.isEligible(promo, r.state));
      r.state.job.yearsInRank += 2;
      assert.ok(LifeSim.isEligible(promo, r.state), '2년 뒤 다시');
    }
  }
  assert.ok(up && down);
});

test('60세 정년퇴직 이벤트가 나오고, 퇴직하면 연봉이 없다', () => {
  const { LifeSim, GAME_DATA } = load();
  const ret = ev(GAME_DATA, 'co_retire');
  const s = adult(LifeSim, GAME_DATA, { age: 59 });
  s.route = 'company';
  LifeSim.startJob(s, { kind: 'company', size: 'small', role: 'hr' }, GAME_DATA);
  assert.ok(!LifeSim.isEligible(ret, s));
  s.age = 60;
  assert.ok(ret.forced && LifeSim.isEligible(ret, s));
  const rest = pickBy(LifeSim, ret, s, '쉰다');
  const r = LifeSim.applyChoice(s, ret, rest.index, GAME_DATA, LifeSim.createRng(1)).state;
  assert.strictEqual(r.job, null);
  assert.strictEqual(LifeSim.salaryOf(r, GAME_DATA).gross, 0);
  assert.ok(!LifeSim.isEligible(ret, r));
});

test('생계 루트는 최저임금 기준 수입', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = adult(LifeSim, GAME_DATA, { age: 30 });
  const d = GAME_DATA.events.find(e => e.id === 'job_season2');
  s.route = 'study';
  const alba = pickBy(LifeSim, Object.assign({}, d), s, '아르바이트');
  const r = LifeSim.applyChoice(s, d, alba.index, GAME_DATA, LifeSim.createRng(1)).state;
  assert.strictEqual(r.route, 'survival');
  assert.strictEqual(r.job.kind, 'survival');
  assert.strictEqual(LifeSim.salaryOf(r, GAME_DATA).gross, GAME_DATA.stats.minimumWage.yearly);
});

test('고졸 취업: 바로 일을 시작하면 중소기업 생산직 지원이 이어진다', () => {
  const { LifeSim, GAME_DATA } = load();
  const dec = ev(GAME_DATA, 'hi_decision');
  const s = adult(LifeSim, GAME_DATA, { age: 20 });
  Object.assign(s.flags, { suneungDone: true, suneungTier: 'none', suneungTries: 3 });
  const work = pickBy(LifeSim, dec, s, '일을 시작');
  const r = LifeSim.applyChoice(s, dec, work.index, GAME_DATA, LifeSim.createRng(1)).state;
  assert.strictEqual(r.pendingEventId, 'hs_job');
  const hs = ev(GAME_DATA, 'hs_job');
  let hired = false;
  for (let seed = 1; seed < 60 && !hired; seed++) {
    const c = pickBy(LifeSim, hs, r, '생산직');
    const x = LifeSim.applyChoice(r, hs, c.index, GAME_DATA, LifeSim.createRng(seed));
    if (x.check.success) { hired = true; assert.strictEqual(x.state.job.role, 'production'); assert.strictEqual(x.state.job.size, 'small'); }
    else assert.strictEqual(x.state.job.kind, 'survival');
  }
  assert.ok(hired);
});

test('의사: 졸업 → 면허 → 수련 5년 → 통계 보수 / 약사는 바로 통계 보수', () => {
  const { LifeSim, GAME_DATA } = load();
  const lic = ev(GAME_DATA, 'md_license');
  const s = adult(LifeSim, GAME_DATA, { age: 28 });
  s.stats.study = 99;
  Object.assign(s.flags, { university: true, uniTier: 'top', major: 'medicine', medical: true, gradAge: 28 });
  s.route = 'study';
  assert.ok(LifeSim.isEligible(lic, s));
  let r = null;
  for (let seed = 1; seed < 50; seed++) {
    const x = LifeSim.applyChoice(s, lic, 0, GAME_DATA, LifeSim.createRng(seed));
    if (x.check.success) { r = x.state; break; }
  }
  assert.ok(r, '면허 시험은 대부분 붙는다');
  assert.strictEqual(r.job.kind, 'medical');
  assert.ok(r.job.training);
  assert.strictEqual(LifeSim.salaryOf(r, GAME_DATA).gross, GAME_DATA.career.trainingPay[0]);
  assert.ok(LifeSim.jobSummary(r, GAME_DATA).includes('인턴'));
  r.job.years = 2;
  assert.strictEqual(LifeSim.salaryOf(r, GAME_DATA).gross, GAME_DATA.career.trainingPay[2]);
  assert.ok(LifeSim.jobSummary(r, GAME_DATA).includes('레지던트 2년차'));
  r.job.years = 5;
  LifeSim.careerYear(r, GAME_DATA);
  assert.ok(!r.job.training, '5년 뒤 수련 끝');
  r.job.years = 5;   // 전문의 첫해
  // 전문의 첫해는 통계 평균 × 0.7, 15년 차부터 × 1.15 (v0.33)
  const M = GAME_DATA.career.medicalExp;
  assert.strictEqual(LifeSim.salaryOf(r, GAME_DATA).gross, Math.round(GAME_DATA.stats.medicalPay.doctor * M.start));
  assert.ok(LifeSim.jobSummary(r, GAME_DATA).includes('전문의 1년차'));
  r.job.years = 5 + 30;
  assert.strictEqual(LifeSim.salaryOf(r, GAME_DATA).gross, Math.round(GAME_DATA.stats.medicalPay.doctor * M.max));
  const p = adult(LifeSim, GAME_DATA, { age: 26 });
  LifeSim.startJob(p, { kind: 'medical', profession: 'pharmacist' }, GAME_DATA);
  assert.strictEqual(LifeSim.salaryOf(p, GAME_DATA).gross, Math.round(GAME_DATA.stats.medicalPay.pharmacist * GAME_DATA.career.medicalExp.start));
  const v = adult(LifeSim, GAME_DATA, { age: 26 });
  LifeSim.startJob(v, { kind: 'medical', profession: 'vet' }, GAME_DATA);
  const vs = LifeSim.salaryOf(v, GAME_DATA);
  assert.ok(vs.gameValue, '수의사 보수는 게임 값');
});

test('옛 저장: 회사원 플래그만 있고 job 이 없으면 사원으로 채운다', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = adult(LifeSim, GAME_DATA, { age: 33 });
  s.route = 'company'; s.flags.employed = true; s.flags.company = 'large';
  delete s.job;
  LifeSim.careerYear(s, GAME_DATA);
  assert.strictEqual(s.job.kind, 'company');
  assert.strictEqual(s.job.size, 'large');
});

test('경력 가산 (v0.33): 해설위원·코치·강사는 같은 자리에서 해마다 +3%, 15년까지. 현역 선수는 그대로', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D, { age: 40 });
  s.job = { kind: 'pro', field: 'sports', stage: 'regular', years: 10 };
  LifeSim.setProStage(s, 'caster', D);
  const base = D.pro.fields.sports.stages.caster.pay;
  assert.strictEqual(LifeSim.salaryOf(s, D).gross, base);
  for (let i = 0; i < 10; i++) LifeSim.careerYear(s, D);
  assert.strictEqual(LifeSim.salaryOf(s, D).gross, Math.round(base * 1.3));
  s.job.stageYears = 40;
  assert.strictEqual(LifeSim.salaryOf(s, D).gross, Math.round(base * 1.45));
  LifeSim.setProStage(s, 'manager', D);   // 자리가 바뀌면 처음부터
  assert.strictEqual(LifeSim.salaryOf(s, D).gross, D.pro.fields.sports.stages.manager.pay);
  const a = adult(LifeSim, D, { age: 25 });
  a.job = { kind: 'pro', field: 'sports', stage: 'regular', years: 0, stageYears: 8 };
  assert.strictEqual(LifeSim.salaryOf(a, D).gross, D.pro.fields.sports.stages.regular.pay);
});

test('미술 작가는 정년이 없어 전업 작가도 해마다 오른다 (v0.37)', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D, { age: 35 });
  s.job = { kind: 'pro', field: 'art', stage: 'artist', years: 5, stageYears: 10 };
  for (const id of ['emerging', 'artist', 'star']) assert.ok(D.pro.fields.art.stages[id].grow, id);
  assert.strictEqual(LifeSim.salaryOf(s, D).gross, Math.round(D.pro.fields.art.stages.artist.pay * 1.3));
});

test('의사 전공 과 (v0.34): 인턴을 마치면 과를 고르고, 인원이 모자란 과일수록 당직이 많다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = adult(LifeSim, D, { age: 27 });
  LifeSim.startJob(s, { kind: 'medical', profession: 'doctor' }, D);
  const ev = D.events.find(e => e.id === 'md_specialty');
  assert.ok(!LifeSim.isEligible(ev, s), '인턴 첫해에는 아직');
  assert.strictEqual(LifeSim.dutyLevel(s, D), 1, '인턴 당직');
  s.job.years = 1;
  assert.ok(LifeSim.isEligible(ev, s));
  assert.strictEqual(ev.choices.length, D.career.specialties.length);
  // 지원율이 정원을 넘는 과(안과 185.3%)는 경쟁 판정, 모자란 과(소아청소년과 33.5%)는 바로
  const eye = ev.choices.find(c => c.label.includes('안과'));
  assert.strictEqual(eye.check.bonus[0].value, -4);
  const peds = ev.choices.findIndex(c => c.label.includes('소아청소년과'));
  const r = LifeSim.applyChoice(s, ev, peds, D, LifeSim.createRng(1)).state;
  assert.strictEqual(r.job.specialty, 'peds');
  assert.ok(!LifeSim.isEligible(ev, r));
  assert.ok(LifeSim.jobSummary(r, D).includes('소아청소년과 레지던트 1년차'));
  // 당직 단계: 소청과 3, 응급 2, 신경외과 1, 안과 0 / 50세부터 한 단계 줄고, 당직 적은 병원·개원이면 줄거나 없다
  const lv = (sp, o = {}) => { const x = LifeSim.clone(r); x.job.specialty = sp; Object.assign(x.job, o.job || {}); x.age = o.age || 35; return LifeSim.dutyLevel(x, D); };
  assert.deepStrictEqual(['peds', 'er', 'ns', 'eye'].map(sp => lv(sp)), [3, 2, 1, 0]);
  assert.strictEqual(lv('peds', { age: 52 }), 2);
  assert.strictEqual(lv('peds', { job: { dutyRelief: true } }), 1);
  assert.strictEqual(lv('er', { job: { ownClinic: true } }), 0);
  // 전문의 보수: 의사 평균 × 연차 배율 × (과 임금 ÷ 전문의 평균) — 소청과는 평균보다 적다
  const sp = LifeSim.clone(r); sp.job.training = false; sp.job.years = 5;
  const SP = D.stats.specialty;
  assert.strictEqual(LifeSim.salaryOf(sp, D).gross, Math.round(D.stats.medicalPay.doctor * D.career.medicalExp.start * SP.pay.peds / SP.payAvg));
  // 해마다 당직: 체력·멘탈이 깎이고 한 줄이 남는다
  const h0 = sp.stats.health, m0 = sp.stats.mental;
  const c = LifeSim.careerYear(sp, D);
  assert.strictEqual(sp.stats.health, h0 + D.career.duty.levels[3].health);
  assert.strictEqual(sp.stats.mental, m0 + D.career.duty.levels[3].mental);
  assert.ok(c.lines.some(l => l.startsWith('🌙')), c.lines.join('|'));
});

test('씀씀이 구간 (v1.26): 5천까지 60% · 1억까지 40% · 그 위 25%', () => {
  const { LifeSim, GAME_DATA: D } = load();
  assert.strictEqual(LifeSim.incomeSpend(0, D), 0);
  assert.strictEqual(LifeSim.incomeSpend(-500, D), 0);
  assert.strictEqual(LifeSim.incomeSpend(4000, D), 2400);
  assert.strictEqual(LifeSim.incomeSpend(10000, D), 5000);
  assert.strictEqual(LifeSim.incomeSpend(20000, D), 7500);
});

test('의료직의 갈림길 (v1.27): 면허 3년 뒤 개원 갈림길, 옮기면 보수가 오르고, 개원하면 개원 뒤 이벤트', () => {
  const { LifeSim, GAME_DATA: D } = load();
  let s = adult(LifeSim, D, { age: 34 });
  LifeSim.startJob(s, { kind: 'medical', profession: 'dentist' }, D);
  const cross = ev(D, 'md_crossroads');
  assert.ok(!LifeSim.isEligible(cross, s), '면허 첫해에는 아직');
  assert.ok(!LifeSim.isEligible(ev(D, 'ph_crossroads'), s), '약국 갈림길은 약사만');
  s.job.years = 3;
  assert.ok(LifeSim.isEligible(cross, s));
  const before = LifeSim.salaryOf(s, D).gross;
  const move = pickBy(LifeSim, cross, s, '조건이 좋은 곳');
  s = LifeSim.applyChoice(s, cross, move.index, D, LifeSim.createRng(1)).state;
  assert.strictEqual(s.job.payMult, 1.1);
  assert.strictEqual(LifeSim.salaryOf(s, D).gross, Math.round(before * 1.1));
  assert.ok(!LifeSim.isEligible(ev(D, 'cl_staff'), s), '개원 전에는 개원 뒤 이벤트 없음');
  s.age = 36; s.flags.ownClinic = true; s.job.ownClinic = true;
  assert.ok(LifeSim.isEligible(ev(D, 'cl_staff'), s));
  assert.ok(!LifeSim.isEligible(ev(D, 'md_headhunt'), s), '개원하면 이직 제안 없음');
  // 약사는 예전 '개원'(병원) 이벤트 대신 약국 갈림길
  const p = adult(LifeSim, D, { age: 34 });
  LifeSim.startJob(p, { kind: 'medical', profession: 'pharmacist' }, D);
  p.job.years = 3;
  assert.ok(LifeSim.isEligible(ev(D, 'ph_crossroads'), p));
  assert.ok(!LifeSim.isEligible(ev(D, 'md_open_clinic'), p));
});
