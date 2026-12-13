// 음악 루트 (기획서 7-4, v0.8)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function person(LifeSim, D, o = {}) {
  const s = LifeSim.createCharacter({ gender: o.gender || 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm',
    talents: ['pitch', 'speech'], rare: null }, 5, D);
  s.age = o.age || 18; s.periodId = LifeSim.periodOf(s.age).id; s.stats.sense = 70; s.stats.social = 60;
  return s;
}
const ev = (D, id) => D.events.find(e => e.id === id);
const pick = (LifeSim, e, s, text) => LifeSim.visibleChoices(e, s).find(v => v.choice.label.includes(text));
// 판정이 원하는 결과가 나올 때까지 시드를 바꿔 본다
function until(LifeSim, D, s, e, text, want) {
  for (let seed = 1; seed < 200; seed++) {
    const r = LifeSim.applyChoice(s, e, pick(LifeSim, e, s, text).index, D, LifeSim.createRng(seed));
    if (r.check.success === want) return r.state;
  }
  throw new Error(`${e.id} ${want} 결과가 나오지 않았다`);
}

test('고등학생 오디션에 붙으면 연습생이 되고, 수능을 건너뛰며, 19세부터 데뷔 평가를 받는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = until(LifeSim, D, person(LifeSim, D, { age: 17 }), ev(D, 'hi_audition_offer'), '오디션', true);
  assert.strictEqual(s.route, 'music');
  assert.strictEqual(s.job.kind, 'music');
  assert.strictEqual(s.job.stage, 'trainee');
  assert.strictEqual(s.flags.debutAt, 19);
  s.age = 19;
  assert.ok(!LifeSim.isEligible(ev(D, 'hi_suneung'), s));
  assert.ok(LifeSim.isEligible(ev(D, 'mu_debut'), s));
  s.age = 18;
  assert.ok(!LifeSim.isEligible(ev(D, 'mu_debut'), s), '평가 나이 전에는 안 나온다');
});

test('데뷔 평가: 붙으면 가수(수입 게임 값), 떨어지면 2년 뒤, 세 번 떨어지면 전향', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const base = person(LifeSim, D, { age: 20 });
  LifeSim.startJob(base, { kind: 'music', stage: 'trainee' }, D);
  const debut = ev(D, 'mu_debut');
  const ok = until(LifeSim, D, base, debut, '평가', true);
  assert.strictEqual(ok.job.stage, 'debut');
  const sal = LifeSim.salaryOf(ok, D);
  assert.strictEqual(sal.gross, D.music.stages.debut.pay);
  assert.ok(sal.gameValue);
  assert.strictEqual(ok.flags.comebackAt, 22);
  let s = until(LifeSim, D, base, debut, '평가', false);
  assert.strictEqual(s.flags.debutAt, 22);
  assert.ok(!LifeSim.isEligible(debut, s));
  s.flags.debutTries = 3; s.age = 26;
  assert.ok(!LifeSim.isEligible(debut, s));
  assert.ok(LifeSim.isEligible(ev(D, 'mu_pivot'), s), '세 번 떨어지면 전향 이벤트');
});

test('데뷔하면 그룹이 생기고, 컴백이 히트할 때마다 인지도가 한 단계씩 올라 톱스타가 된다 (v0.81)', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, { age: 24 });
  LifeSim.startJob(s, { kind: 'music', stage: 'trainee' }, D);
  LifeSim.setMusicStage(s, 'debut', D);
  const g = s.job.group;
  assert.ok(D.music.group.names[s.birth.gender].includes(g.name) && g.size >= 4 && g.size <= 7 && g.pos);
  assert.match(LifeSim.jobSummary(s, D), new RegExp(g.name));
  s.flags.comebackAt = 24;
  let star = s;
  for (const want of ['mid', 'hot', 'star']) {
    star = until(LifeSim, D, star, ev(D, 'mu_comeback'), '내가 쓴 곡', true);
    assert.strictEqual(star.job.stage, want);
    star.flags.comebackAt = star.age;
  }
  assert.strictEqual(star.job.group.name, g.name);
  assert.ok(star.flags.star);
  assert.strictEqual(LifeSim.judgeEnding(Object.assign(star, { age: 80 }), D.endings).id, 'stage_star');
  s.age = 31;
  assert.ok(!LifeSim.isEligible(ev(D, 'mu_age_pressure'), s));   // v0.83: 서른의 무대 대신 그룹 다음
  s.age = s.flags.nextAt;
  assert.ok(LifeSim.isEligible(ev(D, 'mu_next'), s));
});

test('전향: 그만두기를 고르면 전향 이벤트가 이어지고, 길마다 다른 음악 일이 된다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, { age: 23 });
  LifeSim.startJob(s, { kind: 'music', stage: 'trainee' }, D);
  const debut = ev(D, 'mu_debut');
  const r = LifeSim.applyChoice(s, debut, pick(LifeSim, debut, s, '그만둔다').index, D, LifeSim.createRng(1)).state;
  assert.strictEqual(r.pendingEventId, 'mu_pivot');
  const pivot = ev(D, 'mu_pivot');
  const t = LifeSim.applyChoice(r, pivot, pick(LifeSim, pivot, r, '보컬 트레이너').index, D, LifeSim.createRng(1)).state;
  assert.strictEqual(t.job.stage, 'trainer');
  assert.ok(t.flags.musicPivot);
  assert.ok(!t.flags.pivotNow);
  const w = LifeSim.applyChoice(r, pivot, pick(LifeSim, pivot, r, '내려놓고').index, D, LifeSim.createRng(1)).state;
  assert.strictEqual(w.route, 'survival');
  assert.strictEqual(w.job.kind, 'survival');
  // 판정이 있는 길은 결과가 하나로 고정되지 않는다
  assert.ok(pick(LifeSim, pivot, r, '작곡가').choice.check);
});

test('성인 오디션은 직장이 없을 때만, 음악 활동 계획이면 반드시 한 번, 음악 일은 70세에 그만둔다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, { age: 22 });
  assert.ok(LifeSim.isEligible(ev(D, 'mu_audition_adult'), s));
  assert.ok(!LifeSim.isEligible(ev(D, 'mu_audition_plan'), s), '음악 활동 계획이 아니면 반드시 나오지는 않는다');
  s.plan = 'yo_music';
  assert.ok(ev(D, 'mu_audition_plan').forced && LifeSim.isEligible(ev(D, 'mu_audition_plan'), s));
  // 진로를 정하기 전에 연습생이 되면 진로 결정·다시 수능은 더 나오지 않는다
  const r = Object.assign(person(LifeSim, D, { age: 21 }), {});
  Object.assign(r.flags, { suneungDone: true, retaking: 'self' });
  LifeSim.startJob(r, { kind: 'music', stage: 'trainee' }, D);
  r.age = 22;
  assert.ok(!LifeSim.isEligible(ev(D, 'hi_decision'), r));
  assert.ok(!LifeSim.isEligible(ev(D, 'hi_resuneung'), r));
  LifeSim.startJob(s, { kind: 'company', size: 'small', role: 'dev' }, D);
  assert.ok(!LifeSim.isEligible(ev(D, 'mu_audition_adult'), s));
  const o = person(LifeSim, D, { age: 70 });
  LifeSim.setMusicStage(o, 'teacher', D);
  LifeSim.careerYear(o, D);
  assert.strictEqual(o.job, null);
});

test('아이돌 (v0.42): 외모·춤 재능은 기획사 판정에 하나마다 +2', () => {
  const { LifeSim, GAME_DATA: D } = load();
  assert.ok(D.birth.talents.some(t => t.id === 'looks') && D.birth.talents.some(t => t.id === 'dance'));
  const s = person(LifeSim, D, { age: 20 });
  const chk = D.checks.find(c => c.id === 'check_music_audition');
  const sum = st => LifeSim.resolveCheck(chk, st, LifeSim.createRng(1), D).mods.filter(m => /외모|춤/.test(m.label)).reduce((a, m) => a + m.value, 0);
  assert.strictEqual(sum(s), 0);
  s.birth.talents = ['pitch', 'looks', 'dance'];
  assert.strictEqual(sum(s), 4);
});

test('아이돌 (v0.42·v0.43): 길거리 캐스팅·초등 엔터사 오디션은 외모 재능이 있어야, 외모만 있어도 열린다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, { age: 16 });
  assert.ok(!LifeSim.isEligible(ev(D, 'mu_street_cast'), s));
  s.birth.talents = ['looks'];
  assert.ok(LifeSim.isEligible(ev(D, 'mu_street_cast'), s));
  const k = person(LifeSim, D, { age: 10 });
  k.birth.talents = ['dance', 'pitch'];
  assert.ok(!LifeSim.isEligible(ev(D, 'mu_kid_audition'), k));
  k.birth.talents = ['looks'];
  assert.ok(LifeSim.isEligible(ev(D, 'mu_kid_audition'), k), '외모만');
  const cast = D.checks.find(c => c.id === 'check_cast_test');
  assert.ok(!cast.minStat && LifeSim.resolveCheck(cast, k, LifeSim.createRng(1), D).mods.some(m => m.label === '외모 재능' && m.value === 4));
  k.birth.talents = ['looks', 'dance', 'pitch'];
  assert.ok(LifeSim.isEligible(ev(D, 'mu_kid_audition'), k));
  // 붙으면 연습생, 일찍 들어갔으니 16세부터 데뷔 평가. 세 재능이 모두 드러난다
  const r = until(LifeSim, D, k, ev(D, 'mu_kid_audition'), '오디션', true);
  assert.strictEqual(r.job.stage, 'trainee');
  assert.strictEqual(r.flags.debutAt, 16);
  assert.strictEqual(['looks', 'dance', 'pitch'].filter(t => r.talentsKnown.includes(t)).length, 3);
  assert.ok(!LifeSim.isEligible(ev(D, 'mu_street_cast'), Object.assign(r, { age: 15 })), '이미 연습생이면 캐스팅 없음');
});

test('아이돌 활동 이벤트 (v0.82): 7년 재계약, 멤버 탈퇴, 역주행', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, { age: 20 });
  LifeSim.startJob(s, { kind: 'music', stage: 'trainee' }, D);
  LifeSim.setMusicStage(s, 'debut', D);
  Object.assign(s.flags, { contractAt: 27, viralFrom: 23 });
  assert.ok(!LifeSim.isEligible(ev(D, 'mu_contract'), s));
  assert.ok(!LifeSim.isEligible(ev(D, 'mu_viral'), s));
  s.age = 27;
  assert.ok(LifeSim.isEligible(ev(D, 'mu_contract'), s));
  assert.ok(LifeSim.isEligible(ev(D, 'mu_viral'), s));
  assert.match(String(ev(D, 'mu_contract').text), /7년/);
  const size = s.job.group.size;
  const leave = ev(D, 'mu_member_leave');
  const r = LifeSim.applyChoice(s, leave, 0, D, LifeSim.createRng(1)).state;
  assert.strictEqual(r.job.group.size, size - 1);
  s.flags.inService = true;
  assert.ok(!LifeSim.isEligible(ev(D, 'mu_festival'), s));   // 복무 중엔 활동 없음
});

test('컴백 뒤에는 활동기의 한 장면이 이어진다 (v0.82)', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, { age: 22 });
  LifeSim.startJob(s, { kind: 'music', stage: 'trainee' }, D);
  LifeSim.setMusicStage(s, 'debut', D);
  s.flags.comebackAt = 22;
  const cb = ev(D, 'mu_comeback');
  const r = LifeSim.applyChoice(s, cb, pick(LifeSim, cb, s, '안전한 곡').index, D, LifeSim.createRng(3)).state;
  assert.ok(cb.then.includes(r.pendingEventId), r.pendingEventId);
});

test('그룹마다 팬덤 이름이 있다 (v0.88)', () => {
  const { GAME_DATA: D } = load();
  const G = D.music.group;
  for (const n of [...G.names.m, ...G.names.f]) assert.ok(G.fandoms[n], n);
});

test('선수·프로게이머는 패러디 구단에 입단한다 (v0.90)', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, { age: 19 });
  s.flags.sport = 'baseball';
  LifeSim.startJob(s, { kind: 'pro', field: 'sports', stage: 'rookie' }, D);
  assert.ok(D.pro.teams.baseball.includes(s.job.team), s.job.team);
  assert.ok(LifeSim.jobSummary(s, D).includes(s.job.team));
  const e = person(LifeSim, D, { age: 18 });
  LifeSim.startJob(e, { kind: 'pro', field: 'esports', stage: 'semi' }, D);
  assert.ok(D.pro.teams.esports.includes(e.job.team));
});

test('트레이드·이적하면 같은 종목의 다른 팀으로 옮긴다 (v0.94)', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, { age: 19 });
  s.flags.sport = 'soccer';
  LifeSim.startJob(s, { kind: 'pro', field: 'sports', stage: 'rookie' }, D);
  const before = s.job.team;
  s.age = 24;
  LifeSim.moveTeam(s, D);
  assert.ok(D.pro.teams.soccer.includes(s.job.team) && s.job.team !== before);
  assert.equal(s.flags.teamMoves, 1);
});

test('한 구단 10년이면 원클럽맨, 스타로 12년이면 은퇴할 때 영구결번 (v0.96)', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, { age: 19 });
  s.flags.sport = 'baseball';
  LifeSim.startJob(s, { kind: 'pro', field: 'sports', stage: 'rookie' }, D);
  s.flags.sportsStar = true;
  s.flags.clubYears = 11;
  s.age = 33;
  LifeSim.careerYear(s, D);   // 한 해 더 뛰면 12년
  assert.ok(s.flags.oneClub && s.flags.retiredNumberDue);
  s.flags.proPivotNow = true;
  const ev = D.events.find(e => e.id === 'sp_jersey');
  assert.ok(LifeSim.isEligible(ev, s));
  const r = LifeSim.applyChoice(s, ev, 0, D, LifeSim.createRng(1)).state;
  assert.ok(r.flags.retiredNumber && r.milestones.some(m => m.text === s.job.team + ' 등번호 영구결번'));
  assert.equal(r.pendingEventId, 'sp_pivot');
});
