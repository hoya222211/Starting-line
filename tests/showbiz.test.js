// 방송인·배우가 되는 길과 출신별 이벤트 (v1.45)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function person(LifeSim, D, over) {
  const s = LifeSim.createCharacter(Object.assign({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: ['looks', 'speech'], rare: null }, over), 3, D);
  s.age = 25; s.stats.social = 60; s.stats.sense = 60; s.job = null; s.route = 'study';
  return s;
}
const ev = (D, id) => D.events.find(e => e.id === id);
// 판정에 붙는 시드를 찾아 선택을 적용한다
function win(LifeSim, D, s, id, pick, want = true) {
  for (let i = 1; i < 300; i++) {
    const r = LifeSim.applyChoice(s, ev(D, id), pick, D, LifeSim.createRng(i));
    if (r.check.success === want) return r.state;
  }
  throw new Error(id);
}

test('아이돌이 아니어도 개그 공채·극단·단역으로 시작할 수 있고, 남성은 병역을 마친 뒤다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const f = person(LifeSim, D), m = person(LifeSim, D, { gender: 'm' });
  for (const id of ['sb_comic_test', 'sb_troupe', 'sb_extra']) {
    assert.ok(LifeSim.isEligible(ev(D, id), f), id);
    assert.ok(!LifeSim.isEligible(ev(D, id), m), id + ' 병역 전');
    m.flags.served = true;
    assert.ok(LifeSim.isEligible(ev(D, id), m), id + ' 병역 뒤');
    m.flags.served = false;
  }
  f.flags.examTrack = true;
  assert.ok(!LifeSim.isEligible(ev(D, 'sb_troupe'), f));
});

test('무명은 수입이 적고, 이름을 알리면 벗어난다. 떨어지면 3년 뒤 다시', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [id, brk, stage] of [['sb_comic_test', 'bc_break', 'broadcaster'], ['sb_troupe', 'act_break', 'actor']]) {
    const s = win(LifeSim, D, person(LifeSim, D), id, 0);
    const S = D.music.stages[stage];
    assert.strictEqual(s.job.stage, stage);
    assert.strictEqual(LifeSim.salaryOf(s, D).gross, S.unknown.pay);
    assert.ok(s.milestones.some(m => m.text.includes(S.unknown.name)));
    assert.ok(!LifeSim.isEligible(ev(D, brk), s));
    s.age += 3;
    assert.ok(LifeSim.isEligible(ev(D, brk), s));
    const lose = win(LifeSim, D, s, brk, 0, false);
    assert.ok(!LifeSim.isEligible(ev(D, brk), lose));
    lose.age += 3;
    assert.ok(LifeSim.isEligible(ev(D, brk), lose));
    const ok = win(LifeSim, D, s, brk, 0);
    assert.ok(LifeSim.salaryOf(ok, D).gross >= S.pay);
    const quit = LifeSim.applyChoice(s, ev(D, brk), 2, D, LifeSim.createRng(1)).state;
    assert.strictEqual(quit.job.kind, 'survival');
  }
});

test('출신별 이벤트는 그 출신에게만, 멤버·그룹 이야기는 아이돌에게만', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const make = (stage, flags) => { const s = person(LifeSim, D); LifeSim.setMusicStage(s, stage, D); s.age = 35; Object.assign(s.flags, flags); return s; };
  const groups = { broadcaster: [['comic', 'bc_co_'], ['streamer', 'bc_st_'], ['athlete', 'bc_at_']], actor: [['theater', 'act_th_'], ['extra', 'act_ex_']] };
  const key = { broadcaster: 'bcFrom', actor: 'acFrom' };
  for (const stage of Object.keys(groups)) {
    const lives = groups[stage].map(([from]) => [from, make(stage, { [key[stage]]: from })]).concat([['idol', make(stage, { idolDebut: true })]]);
    for (const [from, s] of lives) {
      const open = D.events.filter(e => LifeSim.isEligible(e, s));
      for (const [g, prefix] of groups[stage]) assert.strictEqual(open.some(e => e.id.startsWith(prefix)), g === from, `${from} ← ${prefix}`);
      for (const id of stage === 'actor' ? ['act_label', 'act_coffee_truck'] : ['bc_expose', 'bc_member_show']) assert.strictEqual(open.some(e => e.id === id), from === 'idol', `${from} ← ${id}`);
      // 아이돌이 아니면 방송·배우 이벤트의 문장과 보이는 선택지에 그룹 이야기가 없다
      if (from !== 'idol') for (const e of open.filter(x => (x.condition.musicStage || []).includes(stage))) {
        const seen = LifeSim.visibleChoices(e, s);
        assert.ok(seen.length >= 2, e.id);
        assert.ok(!/멤버|그룹|아이돌/.test(JSON.stringify([e.text, seen.map(c => c.choice)])), `${from}: ${e.id}`);
      }
    }
  }
});

test('스트리머는 섭외로, 국가대표는 은퇴 뒤 방송인이 된다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D); s.age = 32;
  LifeSim.startJob(s, { kind: 'pro', field: 'esports', stage: 'streamer' }, D);
  assert.ok(LifeSim.isEligible(ev(D, 'sb_streamer_call'), s));
  const a = win(LifeSim, D, s, 'sb_streamer_call', 0);
  assert.strictEqual(a.job.stage, 'broadcaster');
  assert.strictEqual(a.flags.bcFrom, 'streamer');

  const piv = ev(D, 'sp_pivot'), at = piv.choices.findIndex(c => c.label.includes('방송인'));
  const p = person(LifeSim, D); p.age = 34; p.flags.sport = 'soccer';
  LifeSim.startJob(p, { kind: 'pro', field: 'sports', stage: 'regular' }, D);
  p.flags.proPivotNow = true;
  assert.ok(LifeSim.visibleChoices(piv, p).find(c => c.index === at).locked);
  p.job.stage = 'star';
  assert.ok(!LifeSim.visibleChoices(piv, p).find(c => c.index === at).locked);
  const b = win(LifeSim, D, p, 'sp_pivot', at);
  assert.strictEqual(b.flags.bcFrom, 'athlete');
  assert.ok(!b.flags.unknown);
});

test('연기·코미디 연습 계획을 고르면 극단·개그 공채 기회가 반드시 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = person(LifeSim, D, { talents: [] });
  const e = ev(D, 'sb_plan');
  assert.ok(e.forced && !LifeSim.isEligible(e, s));
  s.plan = 'yo_stage';
  assert.ok(LifeSim.isEligible(e, s));
  assert.strictEqual(win(LifeSim, D, s, 'sb_plan', 0).flags.acFrom, 'theater');
  assert.strictEqual(win(LifeSim, D, s, 'sb_plan', 1).flags.bcFrom, 'comic');
});
