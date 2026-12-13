const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function student(LifeSim, GAME_DATA, wealth) {
  const s = LifeSim.createCharacter({ gender: 'm', region: 'metro', wealth, debt: false, parent: 'warm',
    talents: ['language', 'pitch'], rare: null }, 2, GAME_DATA);
  s.age = 19; s.periodId = 'high'; s.plan = 'hi_self'; s.stats.study = 45;
  return s;
}
const tierOf = (m) => m >= 8 ? 'top' : m >= 4 ? 'mid' : m >= 0 ? 'low' : m >= -2 ? 'national' : m >= -4 ? 'regional' : m >= -8 ? 'college' : 'none';

test('판정에 선택지 보너스를 더할 수 있다', () => {
  const { LifeSim, GAME_DATA } = load();
  const check = GAME_DATA.checks.find(c => c.id === 'check_suneung');
  const s = student(LifeSim, GAME_DATA, 'rich');
  const a = LifeSim.resolveCheck(check, s, LifeSim.createRng(4), GAME_DATA);
  const b = LifeSim.resolveCheck(check, s, LifeSim.createRng(4), GAME_DATA, [{ label: '재수 학원', value: 2 }]);
  assert.strictEqual(b.total, a.total + 2);
  assert.ok(b.mods.some(m => m.label === '재수 학원'));
});

test('수능 결과는 점수 차이로 단계가 나뉜다 (서울 4년제·지방·전문대·진학 어려움)', () => {
  const { LifeSim, GAME_DATA } = load();
  const ev = GAME_DATA.events.find(e => e.id === 'hi_suneung');
  const seen = new Set();
  for (let seed = 1; seed <= 300; seed++) {
    const s = student(LifeSim, GAME_DATA, ['rich', 'normal', 'poor'][seed % 3]);
    s.stats.study = 75;   // 서울 상위권 실력 기준(70)을 넘긴 학생
    const r = LifeSim.applyChoice(s, ev, 0, GAME_DATA, LifeSim.createRng(seed));
    const margin = r.check.total - r.check.target;
    assert.strictEqual(r.state.flags.suneungTier, tierOf(margin), `margin ${margin}`);
    assert.strictEqual(r.state.flags.suneungTries, 1);
    seen.add(r.state.flags.suneungTier);
  }
  assert.ok(seen.size >= 5, [...seen].join(','));
});

test('진로 결정: 결과에 맞는 학교만 보이고, 빠듯한 집은 학원 재수가 잠기고 독학 재수는 열린다', () => {
  const { LifeSim, GAME_DATA } = load();
  const ev = GAME_DATA.events.find(e => e.id === 'hi_decision');
  const s = student(LifeSim, GAME_DATA, 'poor');
  s.age = 20; s.flags.suneungDone = true; s.flags.suneungTier = 'regional'; s.flags.suneungTries = 1;
  assert.ok(LifeSim.isEligible(ev, s));
  const vis = LifeSim.visibleChoices(ev, s);
  const labels = vis.map(v => v.choice.label);
  assert.ok(labels.some(l => l.includes('지방')));
  assert.ok(!labels.some(l => l.includes('서울')) && !labels.some(l => l.includes('전문대')));
  const academy = vis.find(v => v.choice.label.includes('학원 재수'));
  assert.ok(academy.locked);
  assert.strictEqual(academy.reason, '재수 학원비를 낼 형편이 아니었다');
  assert.ok(!vis.find(v => v.choice.label.includes('독학 재수')).locked);
  // 지방 대학 진학 → 대학생, 공부 루트
  const go = vis.find(v => v.choice.label.includes('지방'));
  const r = LifeSim.applyChoice(s, ev, go.index, GAME_DATA, LifeSim.createRng(1)).state;
  assert.ok(r.flags.university);
  assert.strictEqual(r.flags.uniTier, 'regional');
  assert.strictEqual(r.route, 'study');
  assert.ok(!LifeSim.isEligible(ev, r), '결정 뒤에는 다시 나오지 않는다');
});

test('넉넉한 집은 학원 재수가 열리고, 재수는 최대 2번', () => {
  const { LifeSim, GAME_DATA } = load();
  const ev = GAME_DATA.events.find(e => e.id === 'hi_decision');
  const s = student(LifeSim, GAME_DATA, 'rich');
  s.age = 20; s.flags.suneungDone = true; s.flags.suneungTier = 'none'; s.flags.suneungTries = 1;
  assert.ok(!LifeSim.visibleChoices(ev, s).find(v => v.choice.label.includes('학원 재수')).locked);
  const idx = LifeSim.visibleChoices(ev, s).find(v => v.choice.label.includes('학원 재수')).index;
  const r = LifeSim.applyChoice(s, ev, idx, GAME_DATA, LifeSim.createRng(3));
  // 재수를 고르면 그해에는 공부만 하고, 수능은 다음 해에 본다
  assert.strictEqual(r.check, null);
  assert.strictEqual(r.state.flags.retaking, 'academy');
  assert.strictEqual(r.state.retriesLeft, 1);
  assert.ok(!LifeSim.isEligible(ev, Object.assign({}, r.state, { age: 21 })), '재수 중에는 진로 결정이 다시 나오지 않는다');
  const again = GAME_DATA.events.find(e => e.id === 'hi_resuneung');
  const next = Object.assign(JSON.parse(JSON.stringify(r.state)), { age: 21 });
  assert.ok(LifeSim.isEligible(again, next));
  const vis = LifeSim.visibleChoices(again, next);
  assert.strictEqual(vis.length, 1);
  const x = LifeSim.applyChoice(next, again, vis[0].index, GAME_DATA, LifeSim.createRng(3));
  assert.ok(x.check.mods.some(m => m.label === '재수 학원'));
  assert.strictEqual(x.state.flags.suneungTries, 2);
  assert.ok(!x.state.flags.retaking);
  assert.ok(LifeSim.isEligible(ev, Object.assign(JSON.parse(JSON.stringify(x.state)), { age: 22 })), '재수 수능 다음 해에 다시 진로 결정');
  const t = student(LifeSim, GAME_DATA, 'rich');
  t.age = 22; t.flags.suneungDone = true; t.flags.suneungTier = 'none'; t.flags.suneungTries = 3;
  const labels = LifeSim.visibleChoices(ev, t).map(v => v.choice.label);
  assert.ok(!labels.some(l => l.includes('재수')));
  assert.ok(labels.some(l => l.includes('일을 시작')));
});

test('출신 대학은 대기업 공채 판정에 보정으로 남는다', () => {
  const { LifeSim, GAME_DATA } = load();
  const check = GAME_DATA.checks.find(c => c.id === 'check_job_large');
  const s = student(LifeSim, GAME_DATA, 'rich');
  s.age = 24;
  s.flags.uniTier = 'regional';
  assert.ok(LifeSim.resolveCheck(check, s, LifeSim.createRng(1), GAME_DATA).targetMods.some(m => m.value === 3));
  s.flags.uniTier = 'college';
  assert.ok(LifeSim.resolveCheck(check, s, LifeSim.createRng(1), GAME_DATA).targetMods.some(m => m.value === 4));
  s.flags.uniTier = 'top';
  assert.ok(!LifeSim.resolveCheck(check, s, LifeSim.createRng(1), GAME_DATA).targetMods.some(m => m.type === 'extra'));
});

// 주사위가 늘 20 이 나오는 난수
const lucky = (LifeSim) => Object.assign(LifeSim.createRng(1), { int: (a, b) => b });

test('실력 기준: 학업 37 이면 주사위 20 이 나와도 서울 4년제는 못 가고 지방 4년제까지 (v0.15)', () => {
  const { LifeSim, GAME_DATA } = load();
  const ev = GAME_DATA.events.find(e => e.id === 'hi_suneung');
  const s = student(LifeSim, GAME_DATA, 'rich'); s.stats.study = 37;
  const r = LifeSim.applyChoice(s, ev, 0, GAME_DATA, lucky(LifeSim));
  assert.ok(r.check.total >= r.check.target, '점수로는 서울 4년제');
  assert.strictEqual(r.state.flags.suneungTier, 'regional');
  assert.strictEqual(r.check.short.need, 42);   // v1.05: 바로 위 단계는 지방 거점 국립대
  assert.strictEqual(r.check.short.have, 37);
  const def = GAME_DATA.checks.find(c => c.id === 'check_suneung');
  assert.ok(def.failText.includes(r.check.text), '단계가 내려가면 실패 쪽 문장');
  s.stats.study = 10;
  assert.strictEqual(LifeSim.applyChoice(s, ev, 0, GAME_DATA, lucky(LifeSim)).state.flags.suneungTier, 'none');
  s.stats.study = 70;
  const ok = LifeSim.applyChoice(s, ev, 0, GAME_DATA, lucky(LifeSim));
  assert.strictEqual(ok.state.flags.suneungTier, 'top');
  assert.strictEqual(ok.check.short, null);
});

test('실력 기준: 오디션은 감성이 모자라면 주사위 20 이어도 떨어진다 (v0.15)', () => {
  const { LifeSim, GAME_DATA } = load();
  const check = GAME_DATA.checks.find(c => c.id === 'check_music_audition');
  const s = student(LifeSim, GAME_DATA, 'rich'); s.stats.sense = check.minStat - 1;
  const r = LifeSim.resolveCheck(check, s, lucky(LifeSim), GAME_DATA);
  assert.strictEqual(r.success, false);
  assert.ok(r.short);
  s.stats.sense = check.minStat;
  assert.strictEqual(LifeSim.resolveCheck(check, s, lucky(LifeSim), GAME_DATA).success, true);
});

test('서울 4년제 상·중·하 (v0.25): 공채 불리함이 다르고, 서울 안에서 한 단계 내려간 것은 실패가 아니다', () => {
  const { LifeSim, GAME_DATA } = load();
  const check = GAME_DATA.checks.find(c => c.id === 'check_bigcorp') || GAME_DATA.checks.find(c => (c.extraMods || []).some(m => m.if.flagIs && m.if.flagIs.uniTier === 'mid'));
  const s = student(LifeSim, GAME_DATA, 'rich'); s.age = 26;
  const extra = t => { s.flags.uniTier = t; return LifeSim.resolveCheck(check, s, LifeSim.createRng(1), GAME_DATA).targetMods.filter(m => m.type === 'extra').reduce((a, m) => a + m.value, 0); };
  assert.deepStrictEqual(['top', 'mid', 'low', 'regional', 'college'].map(extra), [0, 1, 2, 3, 4]);
  // 학업 65: 주사위 20 이면 상위권 점수지만 실력 기준(70)이 모자라 중위권 — 그래도 합격
  const ev = GAME_DATA.events.find(e => e.id === 'hi_suneung');
  const t = student(LifeSim, GAME_DATA, 'rich'); t.stats.study = 65;
  const r = LifeSim.applyChoice(t, ev, 0, GAME_DATA, lucky(LifeSim));
  assert.strictEqual(r.state.flags.suneungTier, 'mid');
  assert.strictEqual(r.check.success, true);
  assert.strictEqual(r.check.short.need, 70);
});

test('대학 세분화 (v1.05): 단계마다 학교 이름, 지방은 거점 국립대·사립대, 지방에서 자라면 지역인재 전형', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const ev = D.events.find(e => e.id === 'hi_decision');
  const s = student(LifeSim, D, 'normal');
  s.age = 20; s.flags.suneungDone = true; s.flags.suneungTier = 'regional'; s.flags.suneungTries = 1;
  s.birth.region = 'capital';
  const labels = () => LifeSim.visibleChoices(ev, s).map(v => LifeSim.landWords(v.choice.label, s, D));
  assert.ok(!labels().some(l => l.includes('지역인재')), '수도권에서 자랐으면 지역인재 전형이 없다');
  s.birth.region = 'rural';
  const local = LifeSim.visibleChoices(ev, s).find(v => v.choice.label.includes('지역인재'));
  const r = LifeSim.applyChoice(s, ev, local.index, D, LifeSim.createRng(1)).state;
  assert.strictEqual(r.flags.uniTier, 'national');
  assert.ok(D.majors.universities.national.includes(r.flags.uniName));
  assert.ok(r.milestones.some(m => m.text.startsWith(r.flags.uniName)));
  assert.ok(labels().every(l => !l.includes('{')));
  // 공채에서 거점 국립대는 서울 하위권과 같은 −2
  const chk = D.checks.find(c => c.id === 'check_job_large');
  assert.strictEqual(chk.extraMods.find(m => m.if.flagIs.uniTier === 'national').add, 2);
});
