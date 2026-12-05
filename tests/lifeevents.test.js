// 남성 병역, 경력 위기(출산 후 복직), 아동 보호 (기획서 7-7, v0.8)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function person(LifeSim, D, o = {}) {
  const s = LifeSim.createCharacter({ gender: o.gender || 'm', region: 'metro', wealth: o.wealth || 'normal', debt: false, parent: 'warm',
    talents: ['language', 'speech'], rare: null }, 7, D);
  s.age = o.age || 20; s.periodId = LifeSim.periodOf(s.age).id; s.stats.social = 60; s.stats.bond = 60;
  return s;
}
const ev = (D, id) => D.events.find(e => e.id === id);
const pick = (LifeSim, e, s, text) => LifeSim.visibleChoices(e, s).find(v => v.choice.label.includes(text));
const play = (LifeSim, D, s, id, text, seed = 1) => LifeSim.applyChoice(s, ev(D, id), pick(LifeSim, ev(D, id), s, text).index, D, LifeSim.createRng(seed));

test('입영: 남성만, 진로가 정해진 뒤에, 복무 중엔 수입·생활비가 없고 2년 뒤 전역', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const m = person(LifeSim, D, { age: 20 });
  m.flags.suneungDone = true;
  assert.ok(!LifeSim.isEligible(ev(D, 'mil_enlist'), m), '진로 결정 전에는 안 나온다');
  m.flags.uniDecided = true;
  assert.ok(LifeSim.isEligible(ev(D, 'mil_enlist'), m));
  assert.ok(!LifeSim.isEligible(ev(D, 'mil_enlist'), Object.assign(person(LifeSim, D, { gender: 'f' }), { flags: { uniDecided: true } })));
  LifeSim.startJob(m, { kind: 'company', size: 'small', role: 'production' }, D);
  let s = play(LifeSim, D, m, 'mil_enlist', '덤덤하게').state;
  assert.ok(s.flags.inService);
  assert.strictEqual(s.flags.serviceEnd, 22);
  assert.match(LifeSim.jobSummary(s, D), /복무/);
  s.plan = 'yo_default';
  s = LifeSim.advanceYear(s, D, LifeSim.createRng(3)).state;   // 21세: 복무 중
  assert.strictEqual(s.job.years, 0, '복무 중엔 연차가 쌓이지 않는다');
  assert.strictEqual(s.lastFlow.flow.living, 0);
  assert.strictEqual(s.lastFlow.flow.income, 0);
  s = LifeSim.advanceYear(s, D, LifeSim.createRng(4)).state;   // 22세: 전역
  assert.ok(!s.flags.inService);
  assert.ok(s.flags.served);
  assert.strictEqual(s.job.years, 1, '전역한 해부터 다시 일한다');
  assert.ok(LifeSim.isEligible(ev(D, 'mil_return'), s));
});

test('경력 위기: 아이가 생긴 회사원 여성에게 반드시, 남성은 가끔. 결과는 고정되지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const f = person(LifeSim, D, { gender: 'f', age: 33 });
  LifeSim.startJob(f, { kind: 'company', size: 'large', role: 'hr' }, D);
  assert.ok(!LifeSim.isEligible(ev(D, 'cr_return'), f), '아이가 없으면 안 나온다');
  f.flags.childCount = 1;
  const e = ev(D, 'cr_return');
  assert.ok(e.forced && LifeSim.isEligible(e, f));
  const m = person(LifeSim, D, { gender: 'm', age: 33 });
  LifeSim.startJob(m, { kind: 'company', size: 'large', role: 'hr' }, D);
  m.flags.childCount = 1;
  assert.ok(!LifeSim.isEligible(e, m));
  assert.ok(!ev(D, 'cr_leave_m').forced && LifeSim.isEligible(ev(D, 'cr_leave_m'), m));
  // 육아휴직을 끝까지 → 승진 연차가 2년 밀린다
  f.job.yearsInRank = 3;
  assert.strictEqual(play(LifeSim, D, f, 'cr_return', '끝까지').state.job.yearsInRank, 1);
  // 판정이 있는 선택지가 둘 이상
  assert.ok(LifeSim.visibleChoices(e, f).filter(v => v.choice.check).length >= 2);
  // 내 일을 시작하면 회사를 나와 장사 루트로 (v0.9: 작은 가게가 열린다)
  const own = play(LifeSim, D, f, 'cr_return', '오래 생각한').state;
  assert.strictEqual(own.job.kind, 'business');
  assert.strictEqual(own.route, 'business');
});

test('아동 보호: 형편과 무관하게, 통계와 112 안내를 보여주고, 5년 뒤 소식이 결과에 따라 다르다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const id of ['cp_neighbor', 'cp_classmate', 'cp_later']) {
    const c = JSON.stringify(ev(D, id).condition);
    assert.ok(!/wealth/.test(c), `${id} 는 형편 조건이 없어야 한다`);
  }
  const s = person(LifeSim, D, { age: 35, wealth: 'poor' });
  assert.ok(LifeSim.isEligible(ev(D, 'cp_neighbor'), s));
  assert.ok(!LifeSim.isEligible(ev(D, 'cp_classmate'), s));
  const r = play(LifeSim, D, s, 'cp_neighbor', '112');
  assert.match(r.resultText, /38명/);
  assert.match(r.resultText, /112/);
  assert.match(r.resultText, /보건복지부/);
  assert.strictEqual(r.state.flags.cpFollowAt, 40);
  assert.ok(['helped', 'late'].includes(r.state.flags.cpOutcome));
  const later = ev(D, 'cp_later');
  const t = r.state; t.age = 40;
  assert.ok(LifeSim.isEligible(later, t));
  assert.strictEqual(LifeSim.visibleChoices(later, t).length, 1, '내 결과에 맞는 소식 하나만');
  const ig = play(LifeSim, D, s, 'cp_neighbor', '내 일이 아니');
  assert.strictEqual(ig.state.flags.cpOutcome, 'ignored');
  ig.state.age = 40;
  assert.match(LifeSim.visibleChoices(later, ig.state)[0].choice.label, /뉴스/);
  // 신고 결과는 판정으로 갈린다 (하나로 고정되지 않는다)
  const outs = new Set();
  for (let seed = 1; seed < 60; seed++) outs.add(play(LifeSim, D, s, 'cp_neighbor', '112', seed).state.flags.cpOutcome);
  assert.strictEqual(outs.size, 2);
});
