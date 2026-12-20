// 공직 루트: 사관학교·경찰대, ROTC, 부사관, 진급 심사, 계급 정년, 공무원 시험 (기획서 7-3-2, v0.9)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function person(LifeSim, D, gender, study) {
  const s = LifeSim.createCharacter({ gender, region: 'metro', wealth: 'normal', debt: false, parent: 'warm',
    talents: ['language', 'speech'], rare: null }, 7, D);
  s.age = 20; s.periodId = 'youth'; s.stats.study = study;
  s.flags.suneungDone = true; s.flags.suneungTier = 'top'; s.flags.track = 'humanities';
  return s;
}
const ev = (D, id) => D.events.find(e => e.id === id);
const pick = (LifeSim, e, s, label) => LifeSim.visibleChoices(e, s).find(c => c.choice.label.includes(label));

test('사관학교·경찰대는 학업 90 이상일 때만, 문·이과 모두', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const e = ev(D, 'hi_decision');
  for (const track of ['humanities', 'science']) {
    const s = person(LifeSim, D, 'f', 92); s.flags.track = track;
    assert.ok(pick(LifeSim, e, s, '사관학교'));
    assert.ok(pick(LifeSim, e, s, '경찰대'));
  }
  assert.ok(!pick(LifeSim, e, person(LifeSim, D, 'm', 85), '사관학교'));
});

test('사관학교 4년 뒤 소위 임관, 따로 입대하지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  let s = person(LifeSim, D, 'm', 95);
  const e = ev(D, 'hi_decision');
  s = LifeSim.applyChoice(s, e, pick(LifeSim, e, s, '사관학교').index, D, LifeSim.createRng(1)).state;
  assert.ok(!LifeSim.isEligible(ev(D, 'mil_enlist'), s), '생도는 입영 통지서를 받지 않는다');
  s.age = 24;
  const g = ev(D, 'pub_academy_grad');
  assert.ok(LifeSim.isEligible(g, s));
  s = LifeSim.applyChoice(s, g, pick(LifeSim, g, s, '소위').index, D, LifeSim.createRng(1)).state;
  assert.strictEqual(s.job.kind, 'public');
  assert.strictEqual(s.job.branch, 'officer');
  assert.ok(s.flags.served);
  assert.match(LifeSim.jobSummary(s, D), /소위/);
  assert.ok(LifeSim.salaryOf(s, D).gross > 0);
});

test('진급 심사: 제목에 계급과 심사 이름, 계급 정년', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, 'm', 95);
  s.age = 30;
  LifeSim.startJob(s, { kind: 'public', branch: 'officer', rank: 2 }, D);   // 대위
  s.job.yearsInRank = 5;
  const p = ev(D, 'pub_promotion');
  assert.ok(LifeSim.isEligible(p, s));
  assert.ok(!LifeSim.isEligible(ev(D, 'co_promotion'), s), '회사 승진 심사는 나오지 않는다');
  assert.strictEqual(LifeSim.eventTitle(p, s, D), '소령 진급 심사');
  // 두 번 떨어지면 계급 정년
  LifeSim.promoteFail(s, D); LifeSim.promoteFail(s, D);
  assert.ok(!LifeSim.promoDue(s, D));
  assert.ok(LifeSim.isEligible(ev(D, 'pub_forced_out'), s));
  // 경찰은 '승진 심사'
  const c = person(LifeSim, D, 'f', 95); c.age = 30;
  LifeSim.startJob(c, { kind: 'public', branch: 'police' }, D); c.job.yearsInRank = 6;
  assert.strictEqual(LifeSim.eventTitle(p, c, D), '경감 승진 심사');
});

test('ROTC: 4년제 학생이 붙으면 입대하지 않고 졸업 뒤 임관, 남성은 졸업이 2년 빨라진다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  let s = person(LifeSim, D, 'm', 60);
  s.flags.university = true; s.flags.uniTier = 'top'; s.flags.uniDecided = true; s.flags.major = 'business'; s.flags.gradAge = 26;
  s.route = 'study';
  assert.ok(!LifeSim.isEligible(ev(D, 'mil_enlist'), s), 'ROTC 모집 전에는 입영하지 않는다');
  const r = ev(D, 'uni_rotc');
  assert.ok(LifeSim.isEligible(r, s));
  s.stats.health = 100;
  let won = null;
  for (let seed = 1; seed < 40 && !won; seed++) {
    const t = LifeSim.applyChoice(s, r, pick(LifeSim, r, s, '지원').index, D, LifeSim.createRng(seed)).state;
    if (t.flags.rotcPending) won = t;
  }
  assert.ok(won, '체력 100이면 언젠가 붙는다');
  assert.strictEqual(won.flags.gradAge, 24);
  assert.ok(!LifeSim.isEligible(ev(D, 'mil_enlist'), won));
  won.age = 24;
  assert.ok(!LifeSim.isEligible(ev(D, 'job_season'), won), '임관 대상자는 공채 시즌 대신 임관');
  const c = ev(D, 'pub_rotc_commission');
  assert.ok(LifeSim.isEligible(c, won));
  const st = LifeSim.applyChoice(won, c, 0, D, LifeSim.createRng(1)).state;
  assert.strictEqual(st.job.term, 2);
});

test('부사관: 복무 중 지원해 붙으면 하사, 복무가 끝난다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, 'm', 40);
  s.flags.inService = true; s.flags.serviceEnd = 22;
  const e = ev(D, 'mil_nco');
  assert.ok(LifeSim.isEligible(e, s));
  const o = e.choices[0].check.onSuccess;
  assert.strictEqual(o.getJob.branch, 'nco');
  LifeSim.startJob(s, o.getJob, D);
  assert.strictEqual(s.flags.inService, false);
  assert.ok(s.flags.served);
  assert.match(LifeSim.jobSummary(s, D), /하사/);
});

test('공무원 시험: 해마다 시험, 응시 횟수가 쌓이고 합격하면 9급', () => {
  const { LifeSim, GAME_DATA: D } = load();
  let s = person(LifeSim, D, 'f', 70);
  s.age = 25; s.flags.university = true; s.flags.gradAge = 24; s.flags.uniDecided = true;
  const st = ev(D, 'exam_start');
  assert.ok(LifeSim.isEligible(st, s));
  assert.ok(pick(LifeSim, st, s, '5급'), '학업 70이면 5급 공채도');
  s = LifeSim.applyChoice(s, st, pick(LifeSim, st, s, '9급').index, D, LifeSim.createRng(1)).state;
  assert.strictEqual(s.route, 'exam');
  const t = ev(D, 'exam_try');
  assert.ok(!LifeSim.isEligible(t, s), '준비를 시작한 해에는 시험이 없다');
  s.age = 26;
  assert.ok(LifeSim.isEligible(t, s));
  s.stats.study = 100;
  let passed = null;
  for (let seed = 1; seed < 40 && !passed; seed++) {
    const r = LifeSim.applyChoice(s, t, pick(LifeSim, t, s, '9급').index, D, LifeSim.createRng(seed)).state;
    assert.strictEqual(r.flags.examTries, 1);
    if (r.job) passed = r;
  }
  assert.ok(passed);
  assert.strictEqual(passed.job.branch, 'civil');
  assert.strictEqual(passed.route, 'public');
});

test('공직으로 20년 넘게 일하면 제복과 명패 엔딩', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, 'f', 60);
  s.age = 80; s.flags.publicYears = 25; s.stats.bond = 50; s.stats.money = 30000;
  assert.strictEqual(LifeSim.judgeEnding(s, D.endings).id, 'uniform');
});

test('공무원 보수는 2026 봉급표: 9급 1호봉 2,133,000원 × 12, 근무 햇수만큼 호봉이 오른다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, 'f', 70);
  s.age = 26;
  LifeSim.startJob(s, { kind: 'public', branch: 'civil', rank: 0 }, D);
  const a = LifeSim.salaryOf(s, D);
  assert.strictEqual(a.hobong, 1);
  assert.strictEqual(a.gross, Math.round(2133000 * 12 / 10000));
  assert.match(a.source, /봉급표/);
  s.job.years = 4;
  assert.strictEqual(LifeSim.salaryOf(s, D).hobong, 5);
  assert.match(LifeSim.jobSummary(s, D), /9급 5호봉/);
  // 병역을 마친 남성은 +1호봉 (군필 2호봉 시작, v1.11), 마지막 호봉에서 멈춘다 (9급 31호봉)
  const m = person(LifeSim, D, 'm', 70); m.age = 26; m.flags.served = true;
  LifeSim.startJob(m, { kind: 'public', branch: 'civil', rank: 0 }, D);
  assert.strictEqual(LifeSim.salaryOf(m, D).hobong, 2);
  m.job.years = 60;
  assert.strictEqual(LifeSim.salaryOf(m, D).hobong, 31);
  // 5급 공채 1호봉
  const g = person(LifeSim, D, 'f', 80); g.age = 28;
  LifeSim.startJob(g, { kind: 'public', branch: 'civil', rank: 4 }, D);
  assert.strictEqual(LifeSim.salaryOf(g, D).gross, Math.round(2896400 * 12 / 10000));
});
test('군인·경찰 보수도 2026 봉급표 (v0.11): 소위 1호봉, 하사 10호봉에서 멈춤, 경위, 장군은 준장 열', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, 'f', 95); s.age = 23;
  LifeSim.startJob(s, { kind: 'public', branch: 'officer' }, D);
  const a = LifeSim.salaryOf(s, D);
  assert.strictEqual(a.gross, Math.round(2150400 * 12 / 10000));
  assert.match(a.source, /군인의 봉급표/);
  s.job.years = 10;   // 소위 표는 3호봉까지
  assert.strictEqual(LifeSim.salaryOf(s, D).hobong, 3);
  s.job.rank = 6;     // 장군 → 준장 열 (11호봉에서 멈춤)
  assert.strictEqual(LifeSim.salaryOf(s, D).gross, Math.round(7248700 * 12 / 10000));
  const n = person(LifeSim, D, 'm', 60); n.age = 22;
  LifeSim.startJob(n, { kind: 'public', branch: 'nco' }, D);
  n.job.years = 30;
  assert.strictEqual(LifeSim.salaryOf(n, D).gross, Math.round(2372700 * 12 / 10000));
  const c = person(LifeSim, D, 'f', 95); c.age = 23;
  LifeSim.startJob(c, { kind: 'public', branch: 'police' }, D);
  assert.strictEqual(LifeSim.salaryOf(c, D).gross, Math.round(2507700 * 12 / 10000));
  assert.match(LifeSim.salaryOf(c, D).source, /경찰공무원 봉급표/);
});
test('사관학교·경찰대는 학업 90 에 더해 수능 단계도 넘어야 보인다 (v0.58)', () => {
  const { LifeSim, GAME_DATA: D } = require('./load').load();
  const ev = D.events.find(e => e.id === 'hi_decision');
  const s = LifeSim.newGame(3, D);
  s.stats.study = 95;
  const labels = tier => { s.flags.suneungTier = tier; return LifeSim.visibleChoices(ev, s).map(c => c.choice.label); };
  assert.ok(!labels('regional').some(l => /사관학교|경찰대/.test(l)), '지방 4년제 단계면 둘 다 없다');
  assert.ok(labels('low').includes('사관학교에 진학한다') && !labels('low').includes('경찰대에 진학한다'));
  assert.ok(labels('mid').includes('경찰대에 진학한다'));
  s.stats.study = 80;
  assert.ok(!labels('top').some(l => /사관학교|경찰대/.test(l)), '학업 90 기준은 그대로');
});

test('직역연금 (v0.59): 군인 20년이면 전역 다음 해부터 군인연금, 공무원은 65세부터, 짧으면 퇴직일시금', () => {
  const { LifeSim, GAME_DATA: D } = require('./load').load();
  const PP = D.public.pension;
  const mk = (branch, years, age) => {
    const s = LifeSim.newGame(5, D);
    s.age = age; s.job = null;
    Object.assign(s.flags, { publicYears: years, publicPayYears: years, publicPaySum: 300 * 12 * years, publicMil: PP.military.includes(branch) });
    return s;
  };
  // 군인 22년 → 월 300 × 보정 × 22 × 1.9%, 45세에 바로
  const m = mk('officer', 22, 45);
  assert.ok(LifeSim.settlePublic(m, D).includes('군인연금'));
  assert.strictEqual(m.flags.publicPension, Math.round(300 * PP.adj * 22 * PP.rate.military));
  m.age = 46;
  const p = LifeSim.pensionYear(m, D);
  assert.strictEqual(p.amount, m.flags.publicPension * 12);
  assert.strictEqual(p.parts.join(), '군인연금');
  // 공무원 30년 → 60세엔 아직, 65세부터. 기초연금은 없다
  const c = mk('civil', 30, 60);
  LifeSim.settlePublic(c, D);
  assert.strictEqual(LifeSim.pensionYear(c, D).amount, 0);
  c.age = 65; c.stats.money = 0;
  assert.strictEqual(LifeSim.pensionYear(c, D).parts.join(), '공무원연금');
  // 군인 8년 → 일시금, 연금 없음
  const short = mk('nco', 8, 30);
  const before = short.stats.money;
  assert.ok(LifeSim.settlePublic(short, D).includes('퇴직일시금'));
  assert.strictEqual(short.stats.money - before, Math.round(300 * PP.adj * 8 * PP.lumpRate));
  assert.ok(!short.flags.publicPension);
  // 한 번만 정산
  assert.strictEqual(LifeSim.settlePublic(short, D), null);
});

test('계급 칭호 (v0.61): 갈래에서 오른 가장 높은 계급 하나만, 계급장 그림이 붙는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, 'm', 60);
  s.job = { kind: 'public', branch: 'police', rank: 0, yearsInRank: 0, years: 0, rankTries: 0 };
  LifeSim.notePublicRank(s, D);
  for (let i = 0; i < 3; i++) LifeSim.promoteJob(s, D);   // 경위 → 경감 → 경정 → 총경
  assert.strictEqual(s.flags.rank_police, 'ssupt');
  const ids = LifeSim.lifeTitles(s, D).all.map(t => t.id);
  assert.ok(ids.includes('rank_ssupt'));
  assert.ok(!ids.includes('rank_supt'));
  // 모든 계급 칭호의 계급장이 SVG 로 그려진다
  for (const t of D.titles.filter(t => t.insignia)) assert.match(D.art.insignia(t.insignia), /^<svg[\s\S]*<\/svg>$/);
});

test('임명·역량평가 (v0.63): 공무원 4급은 승진 심사 대신 역량평가, 총경은 경찰서장으로 표시', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, 'f', 60); s.age = 45;
  s.job = { kind: 'public', branch: 'civil', rank: 4, yearsInRank: 8, years: 20, rankTries: 0 };
  const gate = ev(D, 'pub_gate_g4');
  assert.ok(LifeSim.isEligible(gate, s));
  assert.ok(gate.priority > (ev(D, 'pub_promotion').priority || 0));
  assert.ok(!LifeSim.isEligible(ev(D, 'pub_gate_g3'), s));
  const p = person(LifeSim, D, 'm', 60); p.age = 50;
  p.job = { kind: 'public', branch: 'police', rank: 2, yearsInRank: 7, years: 20, rankTries: 0 };
  LifeSim.promoteJob(p, D);
  assert.match(p.milestones[p.milestones.length - 1].text, /총경 \(경찰서장\)/);
  assert.ok(LifeSim.isEligible(ev(D, 'pub_police_chief'), p));
});

test('교대 → 임용시험 → 초등교사 (v1.08): 서울 중위권 이상에서 열리고, 9호봉부터 교원 봉급표', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 11, D);
  s.age = 20; s.stats.study = 70; Object.assign(s.flags, { suneungDone: true, suneungTier: 'low', suneungTries: 1, track: 'liberal' });
  const dec = D.events.find(e => e.id === 'hi_decision');
  assert.ok(!LifeSim.visibleChoices(dec, s).some(v => v.choice.label.includes('교대')), '하위권 단계면 교대가 없다');
  s.flags.suneungTier = 'mid';
  const go = LifeSim.visibleChoices(dec, s).find(v => v.choice.label.includes('교대'));
  let r = LifeSim.applyChoice(s, dec, go.index, D, LifeSim.createRng(1)).state;
  assert.strictEqual(r.flags.major, 'elem_edu');
  assert.ok(!LifeSim.isEligible(D.events.find(e => e.id === 'uni_major'), r), '학과 고르기는 건너뛴다');
  r.age = r.flags.gradAge;
  assert.ok(!LifeSim.isEligible(D.events.find(e => e.id === 'job_season'), r), '교대 졸업생에게 공채 시즌은 없다');
  const ex = D.events.find(e => e.id === 'tc_exam');
  assert.ok(LifeSim.isEligible(ex, r));
  const lucky = Object.assign(LifeSim.createRng(1), { int: (a, b) => b });
  r = LifeSim.applyChoice(r, ex, 0, D, lucky).state;
  assert.strictEqual(r.job.branch, 'teacher');
  const pay = LifeSim.salaryOf ? LifeSim.salaryOf(r, D) : LifeSim.jobPay(r, D);
  assert.strictEqual(pay.hobong, 9);
  assert.strictEqual(pay.gross, Math.round(D.stats.teacherPay.rows[8][0] * 12 / 10000));
  assert.ok(!LifeSim.isEligible(ex, Object.assign({}, r, { age: r.age + 1 })), '교사가 되면 시험은 끝');
});

test('사범대 → 중등 임용시험 → 중·고등 교사 (v1.09): 4년제 교육과, 공채 시즌 없이 중등 시험', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 12, D);
  s.age = 20; s.stats.study = 75; Object.assign(s.flags, { university: true, uniTier: 'national', uniDecided: true, track: 'science' });
  const maj = D.events.find(e => e.id === 'uni_major');
  const vis = LifeSim.visibleChoices(maj, s);
  const go = vis.find(v => v.choice.label === '수학교육과');
  assert.ok(go && !vis.some(v => v.choice.label === '국어교육과'), '계열에 맞는 교육과만');
  let r = LifeSim.applyChoice(s, maj, go.index, D, LifeSim.createRng(1)).state;
  assert.ok(r.flags.sabeom && r.flags.teacherTrack);
  r.age = r.flags.gradAge;
  assert.ok(!LifeSim.isEligible(D.events.find(e => e.id === 'job_season'), r));
  const ex = D.events.find(e => e.id === 'tc_exam');
  const labels = LifeSim.visibleChoices(ex, r).map(v => v.choice.label);
  assert.ok(labels.includes('중등 임용시험을 본다') && !labels.includes('초등 임용시험을 본다'));
  const idx = LifeSim.visibleChoices(ex, r).find(v => v.choice.label === '중등 임용시험을 본다').index;
  r = LifeSim.applyChoice(r, ex, idx, D, Object.assign(LifeSim.createRng(1), { int: (a, b) => b })).state;
  assert.strictEqual(r.job.branch, 'teacherSec');
  // 전문대에서는 교육과가 없다
  s.flags.uniTier = 'college';
  assert.ok(!LifeSim.visibleChoices(maj, s).some(v => /교육과/.test(v.choice.label)));
});

test('임용시험은 붙을 때까지 (v1.10): 접는 길은 세 번 떨어진 뒤에야, 교원 정년 퇴임은 62세', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const ex = D.events.find(e => e.id === 'tc_exam');
  const quit = (tries) => LifeSim.visibleChoices(ex, { flags: { kyodae: true, teacherTrack: true, tcTries: tries } })
    .some(v => v.choice.label.includes('접고'));
  assert.ok(!quit(2) && quit(3));
  assert.ok(ex.ageMax >= 55);
  const tc = D.events.find(e => e.id === 'tc_retire'), pub = D.events.find(e => e.id === 'pub_retire');
  assert.strictEqual(tc.ageMin, 62);
  assert.ok(!pub.condition.branch.includes('teacher') && !pub.condition.branch.includes('teacherSec'));
});

test('군인은 퇴임이 아니라 전역 (v1.52): 전역식 이벤트, 인생 기록, 엔딩 명패', () => {
  const { LifeSim, GAME_DATA: D } = require('./load').load();
  const ev = id => D.events.find(e => e.id === id);
  const plate = s => D.art.endingScene('uniform', s).alt;
  for (const [branch, rank, name] of [['officer', 5, '대령'], ['nco', 3, '원사'], ['police', 3, null], ['civil', 4, null]]) {
    const s = LifeSim.newGame(5, D); s.age = 60;
    LifeSim.startJob(s, { kind: 'public', branch, rank }, D);
    const mil = !!name;
    assert.strictEqual(LifeSim.isEligible(ev('pub_retire_mil'), s), mil, branch);
    assert.strictEqual(LifeSim.isEligible(ev('pub_retire'), s), !mil, branch);
    if (mil) assert.ok(plate(s).includes(name) && !plate(s).includes('예비역'), '복무 중이면 계급만');
    const r = LifeSim.applyChoice(s, ev(mil ? 'pub_retire_mil' : 'pub_retire'), 0, D, LifeSim.createRng(1)).state;
    assert.ok(!r.job);
    if (mil) {
      assert.ok(r.milestones.some(m => m.text === '정년 전역' && m.icon === '🎖️'));
      assert.ok(plate(r).includes('예비역 ' + name), plate(r));
    } else assert.ok(plate(r).includes('퇴임') && !plate(r).includes('명예'));
    assert.ok(!/명예 퇴임/.test(D.art.endingScene('uniform', r).svg));
  }
});
