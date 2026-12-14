const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

// 진학이 정해진 학생 하나 (기본: 서울 4년제, 이과, 여성)
function student(LifeSim, GAME_DATA, opts = {}) {
  const s = LifeSim.createCharacter({ gender: opts.gender || 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm',
    talents: ['language', 'pitch'], rare: null }, 2, GAME_DATA);
  s.age = opts.age || 20; s.stats.study = opts.study != null ? opts.study : 60;
  s.flags.track = opts.track || 'science';
  s.flags.suneungDone = true; s.flags.suneungTier = opts.tier || 'top';
  return s;
}
const ev = (D, id) => D.events.find(e => e.id === id);
const labels = (LifeSim, e, s) => LifeSim.visibleChoices(e, s).map(v => v.choice.label);

test('17세에 문·이과를 반드시 고른다', () => {
  const { LifeSim, GAME_DATA } = load();
  const e = ev(GAME_DATA, 'hi_track');
  assert.ok(e && e.forced && e.ageMin === 17);
  const s = student(LifeSim, GAME_DATA, { age: 17 });
  delete s.flags.track;
  assert.ok(LifeSim.isEligible(e, s));
  const pick = LifeSim.visibleChoices(e, s).find(v => v.choice.label.includes('문과'));
  const r = LifeSim.applyChoice(s, e, pick.index, GAME_DATA, LifeSim.createRng(1)).state;
  assert.strictEqual(r.flags.track, 'liberal');
  assert.ok(!LifeSim.isEligible(e, Object.assign(r, { age: 18 })), '한 번만 고른다');
});

test('대학에 진학하면 바로 학과 고르기가 이어진다', () => {
  const { LifeSim, GAME_DATA } = load();
  const dec = ev(GAME_DATA, 'hi_decision');
  const s = student(LifeSim, GAME_DATA);
  const go = LifeSim.visibleChoices(dec, s).find(v => v.choice.label.includes('서울'));
  const r = LifeSim.applyChoice(s, dec, go.index, GAME_DATA, LifeSim.createRng(1)).state;
  assert.strictEqual(r.pendingEventId, 'uni_major');
  assert.ok(LifeSim.isEligible(ev(GAME_DATA, 'uni_major'), r));
  // 바로 일을 시작하면 학과 대신 첫 일자리 고르기로 이어진다
  const work = LifeSim.visibleChoices(dec, s).find(v => v.choice.label.includes('일을 시작'));
  assert.strictEqual(LifeSim.applyChoice(s, dec, work.index, GAME_DATA, LifeSim.createRng(1)).state.pendingEventId, 'hs_job');
});

test('학과 목록은 문·이과에 맞게 나온다', () => {
  const { LifeSim, GAME_DATA } = load();
  const e = ev(GAME_DATA, 'uni_major');
  const s = student(LifeSim, GAME_DATA, { track: 'liberal' });
  s.flags.university = true; s.flags.uniTier = 'top';
  const lib = labels(LifeSim, e, s);
  for (const n of ['경영', '경제', '국어국문', '사학', '철학']) assert.ok(lib.some(l => l.includes(n)), n);
  assert.ok(!lib.some(l => l.includes('컴퓨터')));
  s.flags.track = 'science';
  const sci = labels(LifeSim, e, s);
  for (const n of ['컴퓨터공학', '화학공학', '기계공학', '전자공학', '자연과학']) assert.ok(sci.some(l => l.includes(n)), n);
  assert.ok(!sci.some(l => l.includes('경영')));
});

test('의치한약수는 이과 + 서울 단계 + 학업 기준을 넘어야 나온다', () => {
  const { LifeSim, GAME_DATA } = load();
  const e = ev(GAME_DATA, 'uni_major');
  const cases = [['의대', 82], ['치대', 81], ['한의대', 79], ['약대', 79], ['수의대', 76]];   // v0.18
  for (const [name, min] of cases) {
    const s = student(LifeSim, GAME_DATA, { study: min });
    s.flags.university = true; s.flags.uniTier = 'top';
    assert.ok(labels(LifeSim, e, s).some(l => l.startsWith(name)), `${name} ${min} 이면 열림`);
    s.stats.study = min - 1;
    assert.ok(!labels(LifeSim, e, s).some(l => l.startsWith(name)), `${name} ${min - 1} 이면 안 나옴`);
    s.stats.study = 100; s.flags.track = 'liberal';
    assert.ok(!labels(LifeSim, e, s).some(l => l.startsWith(name)), `${name} 문과는 안 나옴`);
    s.flags.track = 'science'; s.flags.uniTier = 'regional';
    assert.ok(!labels(LifeSim, e, s).some(l => l.startsWith(name)), `${name} 지방 단계는 안 나옴`);
  }
});

test('졸업 나이: 4년제 4년, 전문대 2년, 의치한약수 6년, 남성은 병역 +2년', () => {
  const { LifeSim, GAME_DATA } = load();
  const e = ev(GAME_DATA, 'uni_major');
  const pick = (s, name) => {
    const c = LifeSim.visibleChoices(e, s).find(v => v.choice.label.startsWith(name));
    return LifeSim.applyChoice(s, e, c.index, GAME_DATA, LifeSim.createRng(1)).state;
  };
  const mk = (o) => { const s = student(LifeSim, GAME_DATA, o); s.flags.university = true; s.flags.uniTier = o.tier || 'top'; return s; };
  let r = pick(mk({}), '컴퓨터공학');
  assert.strictEqual(r.flags.major, 'cs');
  assert.strictEqual(r.flags.gradAge, 24);
  assert.strictEqual(pick(mk({ gender: 'm' }), '컴퓨터공학').flags.gradAge, 26);
  assert.strictEqual(pick(mk({ tier: 'college' }), '기계공학').flags.gradAge, 22);
  r = pick(mk({ study: 99 }), '의대');
  assert.strictEqual(r.flags.major, 'medicine');
  assert.ok(r.flags.medical);
  assert.strictEqual(r.flags.gradAge, 26);
  assert.ok(!LifeSim.isEligible(e, r), '학과는 한 번만 고른다');
});

test('공채 시즌은 졸업하는 해에 나오고, 의치한약수는 공채에 나가지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  const job = ev(GAME_DATA, 'job_season');
  const s = student(LifeSim, GAME_DATA);
  s.route = 'study'; s.flags.university = true; s.flags.uniTier = 'top'; s.flags.major = 'cs'; s.flags.gradAge = 26;
  s.age = 24; assert.ok(!LifeSim.isEligible(job, s), '졸업 전');
  s.age = 26; assert.ok(LifeSim.isEligible(job, s), '졸업한 해');
  s.flags.gradAge = 22; s.age = 22; assert.ok(LifeSim.isEligible(job, s), '전문대 졸업');
  s.flags.medical = true; assert.ok(!LifeSim.isEligible(job, s), '의치한약수');
  // 첫 공채에 떨어지면 다음 해에 다시 준비
  const again = ev(GAME_DATA, 'job_season2');
  const t = student(LifeSim, GAME_DATA);
  t.route = 'study'; t.flags.university = true; t.flags.major = 'cs'; t.flags.gradAge = 24; t.age = 25;
  t.seenEvents.push('job_season'); t.flags.jobTried = true;
  assert.ok(LifeSim.isEligible(again, t));
});

test('미대 (v0.40): 입시 미술을 했거나 미술 선생님 권유를 받으면 문·이과 상관없이 열리고, 미술 판정에 가점', () => {
  const { LifeSim, GAME_DATA } = load();
  const e = ev(GAME_DATA, 'uni_major');
  const s = student(LifeSim, GAME_DATA, { track: 'science' });
  s.flags.university = true; s.flags.uniTier = 'regional';
  assert.ok(!labels(LifeSim, e, s).some(l => l.includes('회화과')), '입시 미술을 안 했으면 없음');
  s.age = 17; s.periodId = 'high';
  const prep = LifeSim.setPlan(s, 'hi_art', GAME_DATA, {});
  assert.strictEqual(prep.flags.artPrep, true);
  prep.age = 20;
  const ls = labels(LifeSim, e, prep);
  assert.ok(ls.includes('회화과') && ls.includes('디자인과') && ls.some(l => l.includes('컴퓨터')));
  s.flags.track = 'liberal'; s.flags.artTrack = true;
  assert.ok(labels(LifeSim, e, s).includes('디자인과'), '선생님 권유(문과)');
  const c = LifeSim.visibleChoices(e, s).find(v => v.choice.label === '회화과');
  const r = LifeSim.applyChoice(s, e, c.index, GAME_DATA, LifeSim.createRng(1)).state;
  assert.strictEqual(r.flags.major, 'painting');
  assert.ok(r.flags.artTrack);
  const chk = GAME_DATA.checks.find(x => x.id === 'check_art_contest');
  const res = LifeSim.resolveCheck(chk, r, LifeSim.createRng(1), GAME_DATA);
  assert.ok(res.mods.some(m => m.label === '회화과 전공' && m.value === 2), JSON.stringify(res.mods));
  // v0.41: 디자인 직무가 생기고 디자인과 가점은 디자인 +3
  assert.ok(GAME_DATA.career.roles.some(x => x.id === 'design'));
  assert.strictEqual(GAME_DATA.majors.list.find(m => m.id === 'design').jobBonus.design, 3);
});

test('과학기술원 (v1.07): 이과 상위권에서 열리고, 의대는 없고, 연구 직무 가점, 남성은 전문연구요원', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const ev = D.events.find(e => e.id === 'hi_decision');
  const s = student(LifeSim, D, { track: 'science', gender: 'm' });
  s.age = 20; s.stats.study = 85; Object.assign(s.flags, { suneungDone: true, suneungTier: 'top', suneungTries: 1, track: 'science' });
  const vis = LifeSim.visibleChoices(ev, s);
  const top = vis.find(v => v.choice.setFlag && v.choice.setFlag.sciInst === 'top');
  assert.ok(top && vis.some(v => v.choice.setFlag && v.choice.setFlag.sciInst === 'mid'));
  const r = LifeSim.applyChoice(s, ev, top.index, D, LifeSim.createRng(1)).state;
  assert.ok(D.majors.universities.sci_top.includes(r.flags.uniName));
  const maj = D.events.find(e => e.id === 'uni_major');
  const labels = LifeSim.visibleChoices(maj, r).map(v => v.choice.label);
  assert.ok(!labels.some(l => /의예과|의대/.test(l)) && labels.length > 0, '과기원엔 의치한약수가 없다');
  // 학업 80 미만이면 한국대급은 닫힌다
  s.stats.study = 70;
  assert.ok(!LifeSim.visibleChoices(ev, s).some(v => v.choice.setFlag && v.choice.setFlag.sciInst === 'top'));
  // 연구 직무 가점
  Object.assign(r.flags, { major: 'cs', jobRole: 'research' });
  const res = LifeSim.resolveCheck(D.checks.find(c => c.id === 'check_job_large'), r, LifeSim.createRng(2), D);
  assert.ok(res.mods.some(m => m.label === '과학기술원 출신' && m.value === 3));
  // 전문연구요원
  const en = D.events.find(e => e.id === 'mil_enlist');
  r.flags.rotcAsked = true; r.age = 22;
  const ra = LifeSim.visibleChoices(en, r).find(v => v.choice.label.includes('전문연구요원'));
  assert.ok(ra);
  const after = LifeSim.applyChoice(r, en, ra.index, D, LifeSim.createRng(3)).state;
  assert.ok(after.flags.served && !after.flags.inService);
});
