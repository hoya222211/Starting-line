const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');
// 컨디션 '평범', 흔들림 0 으로 고정 (성장 수치를 정확히 검사할 때)
const FLAT = { mood: 'normal', jitter: 0 };

function makeState(LifeSim, GAME_DATA, over = {}) {
  const birth = { gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm',
    talents: ['math', 'language'], rare: null, ...(over.birth || {}) };
  const s = LifeSim.createCharacter(birth, 3, GAME_DATA);
  s.periodId = over.periodId || 'middle';
  if (over.stats) Object.assign(s.stats, over.stats);
  return s;
}

test('빠듯한 집 중학생에게 음악 레슨은 잠겨 있다', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = makeState(LifeSim, GAME_DATA, { birth: { wealth: 'poor' } });
  const lesson = LifeSim.getPlans(s, GAME_DATA).find(p => p.plan.id === 'music_lesson');
  assert.ok(lesson.locked);
  assert.strictEqual(lesson.lockedReason, '레슨비를 낼 형편이 아니었다');
});

test('모든 형편·성별·빚 조합에서 시기마다 잠기지 않은 계획이 있다', () => {
  const { LifeSim, GAME_DATA } = load();
  for (const wealth of ['rich', 'normal', 'poor'])
    for (const gender of ['m', 'f'])
      for (const debt of [true, false])
        for (const periodId of ['elementary', 'middle', 'high', 'youth', 'thirties', 'midlife', 'senior', 'twilight']) {
          const s = makeState(LifeSim, GAME_DATA, { birth: { wealth, gender, debt }, periodId });
          const open = LifeSim.getPlans(s, GAME_DATA).filter(p => !p.locked);
          assert.ok(open.length >= 1, `${wealth}/${gender}/${debt}/${periodId}`);
        }
});

test('계획 변경: 처음 고르면 변화 없음, 한 시기에 한 번은 무료, 그다음부터 멘탈 -1 (v0.60)', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = makeState(LifeSim, GAME_DATA, { stats: { mental: 50 } });
  const a = LifeSim.setPlan(s, 'mid_sports', GAME_DATA, { isChange: false });
  assert.strictEqual(a.stats.mental, 50);
  assert.strictEqual(a.plan, 'mid_sports');
  const b = LifeSim.setPlan(a, 'mid_default', GAME_DATA, { isChange: true });
  assert.strictEqual(b.stats.mental, 50);
  const c = LifeSim.setPlan(b, 'mid_sports', GAME_DATA, { isChange: true });
  assert.strictEqual(c.stats.mental, 49);
  // 다음 시기엔 다시 한 번 무료
  const d = LifeSim.setPlan(Object.assign(LifeSim.clone(c), { periodId: 'high' }), 'mid_default', GAME_DATA, { isChange: true });
  assert.strictEqual(d.stats.mental, 49);
});

test('재능 분야 성장은 1.5배 반올림, 비용만큼 돈이 줄고, 100을 넘지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  // 음감(pitch) 재능 → sense 스탯. 음악 레슨 growth sense 4 → 6
  let s = makeState(LifeSim, GAME_DATA, { birth: { talents: ['pitch', 'math'] }, stats: { sense: 10, money: 1000 } });
  s.age = 25;   // 성인은 계획 비용을 스스로 낸다
  s = LifeSim.setPlan(s, 'music_lesson', GAME_DATA, { isChange: false });
  const r = LifeSim.applyPlanGrowth(s, GAME_DATA, LifeSim.createRng(1), FLAT);
  assert.strictEqual(r.state.stats.sense, 16);
  assert.strictEqual(r.state.stats.money, 700);
  assert.match(r.line, /감성 \+6/);

  let t = makeState(LifeSim, GAME_DATA, { stats: { health: 99 } });
  t = LifeSim.setPlan(t, 'mid_sports', GAME_DATA, { isChange: false });
  assert.strictEqual(LifeSim.applyPlanGrowth(t, GAME_DATA, LifeSim.createRng(1), FLAT).state.stats.health, 100);
});

test('재능 힌트 확률이 1이면 숨겨진 재능이 공개되고, 재능이 없으면 공개되지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  const data = JSON.parse(JSON.stringify(GAME_DATA));
  data.plans.find(p => p.id === 'music_lesson').talentHint.chance = 1;
  let s = makeState(LifeSim, data, { birth: { talents: ['pitch', 'math'] } });
  s = LifeSim.setPlan(s, 'music_lesson', data, { isChange: false });
  const r = LifeSim.applyPlanGrowth(s, data, LifeSim.createRng(1), FLAT);
  assert.strictEqual(r.revealedTalent, 'pitch');
  assert.ok(r.state.talentsKnown.includes('pitch'));

  let u = makeState(LifeSim, data, { birth: { talents: ['math', 'language'] } });
  u = LifeSim.setPlan(u, 'music_lesson', data, { isChange: false });
  assert.strictEqual(LifeSim.applyPlanGrowth(u, data, LifeSim.createRng(1), FLAT).revealedTalent, null);
});

test('20세 미만 계획 비용은 부모님이 내므로 본인 자산이 줄지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  let s = makeState(LifeSim, GAME_DATA, { stats: { money: 1000 } });
  s.age = 15;
  s = LifeSim.setPlan(s, 'mid_academy', GAME_DATA, { isChange: false });
  const r = LifeSim.applyPlanGrowth(s, GAME_DATA, LifeSim.createRng(1), FLAT);
  assert.strictEqual(r.state.stats.money, 1000);
  assert.doesNotMatch(r.line, /자산/);
});

test('스탯이 70 이상이면 성장이 절반(올림)으로 줄어든다', () => {
  const { LifeSim, GAME_DATA } = load();
  let s = makeState(LifeSim, GAME_DATA, { stats: { health: 80 } });
  s = LifeSim.setPlan(s, 'mid_sports', GAME_DATA, { isChange: false });   // health +4
  assert.strictEqual(LifeSim.applyPlanGrowth(s, GAME_DATA, LifeSim.createRng(1), FLAT).state.stats.health, 82);
});


test('컨디션 분포가 설정 확률과 ±5%p', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = makeState(LifeSim, GAME_DATA, { birth: { parent: 'busy' }, stats: { mental: 60 } });
  const rng = LifeSim.createRng(77);
  const n = { good: 0, normal: 0, idle: 0, slump: 0 };
  for (let i = 0; i < 4000; i++) n[LifeSim.rollMood(s, GAME_DATA, rng)]++;
  const w = GAME_DATA.moods.weights;
  for (const k of Object.keys(n)) assert.ok(Math.abs(n[k] / 4000 - w[k] / 100) <= 0.05, `${k} ${n[k] / 4000}`);
});

test('멘탈이 낮으면 슬럼프가 더 잦다', () => {
  const { LifeSim, GAME_DATA } = load();
  const count = (mental) => {
    const s = makeState(LifeSim, GAME_DATA, { birth: { parent: 'busy' }, stats: { mental } });
    const rng = LifeSim.createRng(5); let k = 0;
    for (let i = 0; i < 4000; i++) if (LifeSim.rollMood(s, GAME_DATA, rng) === 'slump') k++;
    return k;
  };
  assert.ok(count(10) > count(80) * 1.5);
});

test('의욕은 1.5배, 딴짓은 1/3, 슬럼프는 주 스탯 -1', () => {
  const { LifeSim, GAME_DATA } = load();
  const run = (mood) => {
    let s = makeState(LifeSim, GAME_DATA, { birth: { talents: ['math', 'language'] }, stats: { health: 20 } });
    s = LifeSim.setPlan(s, 'mid_sports', GAME_DATA, { isChange: false });   // health +4, social +1
    return LifeSim.applyPlanGrowth(s, GAME_DATA, LifeSim.createRng(1), { mood, jitter: 0 });
  };
  assert.strictEqual(run('good').state.stats.health, 26);
  assert.strictEqual(run('idle').state.stats.health, 21);
  const slump = run('slump');
  assert.strictEqual(slump.state.stats.health, 19);
  assert.strictEqual(slump.mood, 'slump');
  assert.match(slump.line, /^😞/);
});

test('같은 계획을 20년 해도 5년 안에 같은 문장이 반복되지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  let s = makeState(LifeSim, GAME_DATA, { periodId: 'midlife' });
  s = LifeSim.setPlan(s, 'md_default', GAME_DATA, { isChange: false });
  const rng = LifeSim.createRng(9);
  const texts = [];
  for (let i = 0; i < 20; i++) {
    const r = LifeSim.applyPlanGrowth(s, GAME_DATA, rng);
    s = r.state;
    texts.push(r.text);
  }
  for (let i = 0; i < texts.length; i++)
    for (let j = i + 1; j < Math.min(texts.length, i + 5); j++) assert.notStrictEqual(texts[i], texts[j], `${i},${j}: ${texts[i]}`);
});

test('나이·상황에 맞는 문장 (v0.27): 복무 중에는 복무 문장, 55세 이상은 노년 문장', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = LifeSim.createCharacter({ gender: 'm', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.age = 21; s.periodId = 'youth'; s.plan = 'yo_study'; s.flags.inService = true;
  for (const mood of ['normal', 'good', 'idle', 'slump']) {
    const r = LifeSim.applyPlanGrowth(s, D, LifeSim.createRng(5), { mood, jitter: 0 });
    assert.ok(D.moods.serviceLines[mood].includes(r.text), `${mood}: ${r.text}`);
  }
  const o = LifeSim.clone(s); o.flags.inService = false; o.age = 70; o.periodId = 'senior';
  o.plan = D.plans.find(p => p.periods.includes('senior') && Object.keys(p.growth)[0] === 'health').id;
  for (const mood of ['good', 'idle', 'slump']) {
    const r = LifeSim.applyPlanGrowth(o, D, LifeSim.createRng(5), { mood, jitter: 0 });
    assert.ok(D.moods.seniorLines[mood].health.includes(r.text), `${mood}: ${r.text}`);
  }
});

test('체력 밸런스 (v0.28): 45세부터 −1, 70세부터 −2, 20 아래로 내려가면 알림, 체력 0 은 3배 위험', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const A = D.life.aging;
  const loss = age => (A.steps.find(t => age >= t.from) || {}).loss || 0;
  assert.deepStrictEqual([30, 44, 45, 69, 70, 90].map(loss), [0, 0, 1, 1, 2, 2]);
  const r0 = LifeSim.deathChance(70, 0), r50 = LifeSim.deathChance(70, 50), r100 = LifeSim.deathChance(70, 100);
  assert.ok(Math.abs(r0 / r100 - 6) < 1e-9);
  assert.ok(Math.abs(r50 / r100 - 3.5) < 1e-9);
  // 체력 20 에서 한 해를 넘기면 알림 한 줄
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.age = 55; s.periodId = LifeSim.periodOf(56).id; s.awaitingPlan = false; s.stats.health = 20;
  s.plan = D.plans.find(p => p.periods.includes(s.periodId) && !p.growth.health).id;
  LifeSim.deathChance = () => 0;
  const r = LifeSim.advanceYear(s, D, LifeSim.createRng(2));
  assert.ok(r.line.includes('계단 몇 층에도'), r.line);
});

test('회사 문장 (v0.32): "상사가 되었다" 같은 문장은 회사·공직·전문직에게만 나온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = LifeSim.createCharacter({ gender: 'm', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 4, D);
  s.age = 45; s.periodId = 'midlife'; s.plan = 'md_work';
  const office = D.plans.find(p => p.id === 'md_work').officeText;
  const seen = job => {
    const t = new Set();
    for (let i = 0; i < 300; i++) {
      const o = LifeSim.clone(s); o.job = job;
      t.add(LifeSim.applyPlanGrowth(o, D, LifeSim.createRng(i), { mood: 'normal', jitter: 0 }).text);
    }
    return office.some(x => t.has(x));
  };
  assert.strictEqual(seen({ kind: 'pro', field: 'sports', stage: 'caster', years: 3 }), false);
  assert.strictEqual(seen({ kind: 'company', size: 'large', rank: 2, years: 3 }), true);
});

test('자녀 문장 (v0.35): 자녀가 없으면 노년 한 해 문장에 손주·자식 이야기가 나오지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 6, D);
  s.age = 65; s.periodId = 'senior'; s.plan = 'sn_family';
  const lines = kids => {
    const t = new Set();
    for (let i = 0; i < 300; i++) for (const mood of ['normal', 'good']) {
      const o = LifeSim.clone(s); o.flags.childCount = kids;
      t.add(LifeSim.applyPlanGrowth(o, D, LifeSim.createRng(i), { mood, jitter: 0 }).text);
    }
    return [...t].join('|');
  };
  assert.ok(!/손주|자식/.test(lines(0)), lines(0));
  assert.ok(/손주|자식/.test(lines(2)));
});

test('계획 개편 (v0.64): 일에 몰두는 승진 가점 +3, 가족 계획은 관계가 멀어지지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = makeState(LifeSim, D, { periodId: 'thirties' });
  s.age = 34; s.plan = 'th_career';
  const check = D.checks.find(c => c.id === 'check_promotion');
  LifeSim.startJob(s, { kind: 'company', size: 'small', role: 'sales' }, D);
  const r = LifeSim.resolveCheck(check, s, LifeSim.createRng(1), D);
  assert.ok(r.mods.some(m => m.label === '일에 몰두' && m.value === 3));
  // 노년 가족 계획: 관계 감소 없음, 그럭저럭은 감소
  const o = makeState(LifeSim, D, { periodId: 'senior', stats: { bond: 50 } }); o.age = 70;
  o.plan = 'sn_family';
  assert.strictEqual(LifeSim.applyLifeYear(o, D, LifeSim.createRng(2), 0).state.stats.bond >= 50, true);
  o.plan = 'sn_default';
  assert.ok(LifeSim.applyLifeYear(o, D, LifeSim.createRng(2), 0).state.stats.bond < 50);
});
