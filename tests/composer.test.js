// 작곡가가 되는 길과 작곡가 이벤트 (v1.46)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const ev = (D, id) => D.events.find(e => e.id === id);
function person(LifeSim, D, over) {
  const s = LifeSim.createCharacter(Object.assign({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: ['pitch'], rare: null }, over), 3, D);
  s.age = 25; s.stats.social = 60; s.stats.sense = 65; s.job = null; s.route = 'study';
  return s;
}
function composer(LifeSim, D, age, flags, years = 0) {
  const s = person(LifeSim, D);
  LifeSim.setMusicStage(s, 'composer', D);
  s.age = age; s.job.stageYears = years; Object.assign(s.flags, flags);
  return s;
}
function roll(LifeSim, D, s, id, pick, want = true) {
  for (let i = 1; i < 300; i++) {
    const r = LifeSim.applyChoice(s, ev(D, id), pick, D, LifeSim.createRng(i));
    if (r.check.success === want) return r.state;
  }
  throw new Error(id);
}

test('작곡가 전용 이벤트가 20개 이상이고, 선택지가 하나로 고정되지 않는다', () => {
  const { GAME_DATA: D } = load();
  const own = D.events.filter(e => (e.condition.musicStage || []).join() === 'composer');
  assert.ok(own.length >= 30, String(own.length));
  const checks = new Set(D.checks.map(c => c.id));
  for (const e of D.events.filter(x => x.id.startsWith('sg_'))) {
    assert.ok(e.choices.length >= 2, e.id);
    for (const c of e.choices) {
      if (!c.check) { assert.ok(c.result, e.id); continue; }
      assert.ok(checks.has(c.check.id), c.check.id);
      assert.ok(c.check.onSuccess.result && c.check.onFail.result, e.id);
    }
  }
});

test('연습생이 아니어도 데모곡·밴드로 시작하고, 남성은 병역을 마친 뒤다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const f = person(LifeSim, D), m = person(LifeSim, D, { gender: 'm' });
  for (const id of ['sg_demo', 'sg_band']) {
    assert.ok(LifeSim.isEligible(ev(D, id), f), id);
    assert.ok(!LifeSim.isEligible(ev(D, id), m), id + ' 병역 전');
    m.flags.served = true;
    assert.ok(LifeSim.isEligible(ev(D, id), m), id + ' 병역 뒤');
    m.flags.served = false;
  }
  assert.ok(!LifeSim.isEligible(ev(D, 'sg_plan'), f));
  f.plan = 'yo_music';
  assert.ok(ev(D, 'sg_plan').forced && LifeSim.isEligible(ev(D, 'sg_plan'), f));
  assert.strictEqual(roll(LifeSim, D, f, 'sg_plan', 0).flags.cpFrom, 'demo');
  assert.strictEqual(roll(LifeSim, D, f, 'sg_plan', 1).flags.cpFrom, 'band');
  f.flags.examTrack = true;
  assert.ok(!LifeSim.isEligible(ev(D, 'sg_plan'), f));
});

test('무명 작곡가는 첫 타이틀곡으로 벗어나고, 떨어지면 3년 뒤 다시', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const S = D.music.stages.composer;
  const s = roll(LifeSim, D, person(LifeSim, D), 'sg_demo', 0);
  assert.strictEqual(LifeSim.salaryOf(s, D).gross, S.unknown.pay);
  assert.ok(s.milestones.some(m => m.text.includes(S.unknown.name)));
  assert.ok(!LifeSim.isEligible(ev(D, 'sg_break'), s));
  assert.ok(!LifeSim.isEligible(ev(D, 'sg_store'), s), '무명에게는 편의점의 내 노래가 없다');
  s.age += 3;
  assert.ok(LifeSim.isEligible(ev(D, 'sg_break'), s));
  const lose = roll(LifeSim, D, s, 'sg_break', 0, false);
  assert.ok(!LifeSim.isEligible(ev(D, 'sg_break'), lose));
  lose.age += 3;
  assert.ok(LifeSim.isEligible(ev(D, 'sg_break'), lose));
  const ok = roll(LifeSim, D, s, 'sg_break', 0);
  assert.ok(LifeSim.salaryOf(ok, D).gross >= S.pay);
  assert.ok(LifeSim.isEligible(ev(D, 'sg_store'), ok));
  assert.strictEqual(LifeSim.applyChoice(s, ev(D, 'sg_break'), 2, D, LifeSim.createRng(1)).state.job.kind, 'survival');
});

test('출신별 이벤트는 그 출신에게만 나온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const FROM = { sg_dm_: { cpFrom: 'demo' }, sg_bd_: { cpFrom: 'band' }, sg_tr_: { musicTrainee: true } };
  for (const [mine, flags] of Object.entries(FROM)) {
    const open = D.events.filter(e => LifeSim.isEligible(e, composer(LifeSim, D, 35, flags)));
    for (const p of Object.keys(FROM)) assert.strictEqual(open.some(e => e.id.startsWith(p)), p === mine, `${mine} ← ${p}`);
  }
});

test('넘긴 곡·빠진 이름은 몇 년 뒤 돌아오고, 20년 전 곡은 20년 일한 뒤에만, 마지막 곡은 69세에 반드시', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [id, pick, after, years] of [['sg_buyout', 0, 'sg_buyout_after', 5], ['sg_credit', 2, 'sg_credit_again', 3]]) {
    const s = LifeSim.applyChoice(composer(LifeSim, D, 35), ev(D, id), pick, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(ev(D, after), s), after);
    s.age += years;
    assert.ok(LifeSim.isEligible(ev(D, after), s), after);
  }
  assert.ok(!LifeSim.isEligible(ev(D, 'sg_remake'), composer(LifeSim, D, 50, {}, 19)));
  assert.ok(LifeSim.isEligible(ev(D, 'sg_remake'), composer(LifeSim, D, 50, {}, 20)));
  const last = ev(D, 'sg_last_song');
  assert.ok(last.forced && LifeSim.isEligible(last, composer(LifeSim, D, 69)));
  assert.ok(!LifeSim.isEligible(last, composer(LifeSim, D, 68)));
});
