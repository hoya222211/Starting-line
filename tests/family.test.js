const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function kid(LifeSim, data, over = {}) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: over.wealth || 'normal', debt: !!over.debt,
    parent: over.parent || 'warm', talents: ['math', 'pitch'], rare: null }, 7, data);
  return s;
}
function noKidDeath(data) {
  data.stats.childMortality = { infant: { all: 0 }, child: { all: 0 }, teen: { all: 0 }, byWealth: false };
  return data;
}

test('오래 살면 부모님은 결국 돌아가시고, 기록에 🕯️ 한 줄과 타임라인이 남는다', () => {
  const { LifeSim, GAME_DATA } = load();
  const data = noKidDeath(JSON.parse(JSON.stringify(GAME_DATA)));
  data.events = [];
  for (let seed = 1; seed <= 40; seed++) {
    let s = LifeSim.newGame(seed, data);
    const rng = LifeSim.createRng(seed);
    while (s.alive && s.age < 75) {
      const r = LifeSim.advanceYear(s, data, rng);
      s = r.state;
      if (r.needPlan) s = LifeSim.setPlan(s, LifeSim.getPlans(s, data).find(p => p.plan.default).plan.id, data, {});
    }
    if (s.age < 75) continue;
    assert.ok(!s.family.father.alive && !s.family.mother.alive, `seed ${seed}`);
    assert.strictEqual(s.history.filter(h => h.text.includes('🕯️')).length, 2, `seed ${seed}`);
    assert.strictEqual(s.milestones.filter(m => m.icon === '🕯️').length, 2);
  }
});

test('부모님이 모두 돌아가시면 parentsAlive 이벤트는 나오지 않는다', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = kid(LifeSim, GAME_DATA);
  s.age = 15;
  const ev = GAME_DATA.events.find(e => e.id === 'fam_job_loss');
  assert.ok(LifeSim.isEligible(ev, s));
  s.family.father.alive = false;
  assert.ok(LifeSim.isEligible(ev, s), '한 분이라도 계시면 나올 수 있다');
  s.family.mother.alive = false;
  assert.ok(!LifeSim.isEligible(ev, s));
  for (const id of ['ad_parents_hospital', 'hi_part_time_family', 'el_parents_late']) {
    const e = GAME_DATA.events.find(x => x.id === id);
    assert.ok(e.condition.parentsAlive, `${id} 에 parentsAlive 조건`);
  }
});

test('실직 이벤트는 지금 형편을 한 단계 내리고 출발선 기록에 남긴다', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = kid(LifeSim, GAME_DATA);
  s.age = 12;
  const ev = GAME_DATA.events.find(e => e.id === 'fam_job_loss');
  const r = LifeSim.applyChoice(s, ev, 0, GAME_DATA, LifeSim.createRng(1));
  assert.strictEqual(r.state.wealthNow, 'poor');
  assert.ok(LifeSim.buildStartRecord(r.state, GAME_DATA).lines.some(l => l.includes('12세') && l.includes('실직')));
});

test('결혼과 출산이 가족에 반영된다', () => {
  const { LifeSim, GAME_DATA } = load();
  let s = kid(LifeSim, GAME_DATA);
  s.age = 30; s.flags.dating = true;
  s = LifeSim.applyChoice(s, GAME_DATA.events.find(e => e.id === 'fam_marriage'), 0, GAME_DATA, LifeSim.createRng(1)).state;
  assert.ok(s.flags.married);
  assert.ok(s.family.spouse);
  s = LifeSim.applyChoice(s, GAME_DATA.events.find(e => e.id === 'fam_child'), 0, GAME_DATA, LifeSim.createRng(1)).state;
  assert.strictEqual(s.family.children.length, 1);
  assert.strictEqual(s.flags.childCount, 1);
  assert.ok(s.milestones.some(m => m.icon === '💍') && s.milestones.some(m => m.icon === '👶'));
});

test('빚 있는 집의 부모님 빚을 같이 갚으면 빚이 사라진다', () => {
  const { LifeSim, GAME_DATA } = load();
  let s = kid(LifeSim, GAME_DATA, { debt: true });
  s.age = 21;
  const ev = GAME_DATA.events.find(e => e.id === 'fam_parents_debt');
  assert.ok(LifeSim.isEligible(ev, s));
  s = LifeSim.applyChoice(s, ev, 0, GAME_DATA, LifeSim.createRng(1)).state;
  assert.strictEqual(s.debtNow, false);
  assert.strictEqual(s.birth.debt, true, '출발선은 그대로');
});

test('아이를 미루면 3년 뒤에 꼭 다시 묻고, 그만 묻기로 하면 묻지 않는다 (v1.57)', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const ev = id => D.events.find(e => e.id === id);
  const pick = (s, id, n) => LifeSim.applyChoice(s, ev(id), n, D, LifeSim.createRng(1)).state;
  const ids = ['fam_first_child', 'fam_child', 'fam_child_again'];
  const open = s => ids.filter(id => LifeSim.isEligible(ev(id), s)).join();
  let s = LifeSim.newGame(3, D);
  s.age = 30; s.flags.married = true;
  assert.ok(open(s).startsWith('fam_first_child'));
  assert.strictEqual(LifeSim.visibleChoices(ev('fam_first_child'), s).length, 2);
  s = pick(s, 'fam_first_child', 1);
  assert.strictEqual(open(s), '');
  s.age = 33;
  assert.ok(open(s).startsWith('fam_first_child'));
  assert.strictEqual(open(pick(s, 'fam_first_child', 2)), '', '그만 묻기');
  let one = pick(s, 'fam_first_child', 0);
  assert.strictEqual(one.flags.childCount, 1);
  assert.strictEqual(open(one), 'fam_child', '둘째는 가끔');
  assert.ok(LifeSim.isEligible(ev('fam_childcare'), one));
  one.family.children[0].age = 12;
  assert.ok(!LifeSim.isEligible(ev('fam_childcare'), one), '어린이집은 어린아이만');
  one = pick(one, 'fam_child', 1);
  one.age += 3;
  assert.ok(open(one).includes('fam_child_again') && ev('fam_child_again').forced);
  assert.strictEqual(open(pick(one, 'fam_child_again', 0)), '', '둘까지');
  // 예전 저장본: 미룬 기록 없이 이미 거절한 부부에게도 다시 묻는다
  const old = LifeSim.newGame(4, D); old.age = 36; old.flags.married = true; old.seenEvents.push('fam_first_child');
  assert.ok(open(old).startsWith('fam_first_child'));
});
