// v0.98 한부모 가정
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function child(LifeSim, D, single) {
  const birth = { gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'kind', talents: [], rare: null, single };
  const s = LifeSim.createCharacter(birth, 7, D);
  return s;
}

test('한부모로 태어나면 정해진 나이에 따로 살게 된 날 이벤트가 나오고, 그 뒤 문장의 부모가 바뀐다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = child(LifeSim, D, 'mother');
  const F = D.family.single;
  assert.ok(s.flags.singleAt >= F.ageMin && s.flags.singleAt <= F.ageMax);
  const ev = D.events.find(e => e.id === 'fam_single');
  s.age = s.flags.singleAt - 1;
  assert.ok(!LifeSim.isEligible(ev, s));
  s.age = s.flags.singleAt;
  assert.ok(LifeSim.isEligible(ev, s));
  assert.ok(LifeSim.eventText(ev, s).includes('아버지는 내 키에'));   // 따로 사는 쪽
  const r = LifeSim.applyChoice(s, ev, 1, D, LifeSim.createRng(1));
  const t = r.state;
  assert.ok(t.flags.singleParent && t.family.father.apart && !t.family.mother.apart);
  assert.ok(r.resultText.startsWith('어머니는'));
  // 기존 문장: 아버지·아빠 → 어머니·엄마, 부모님 → 어머니 (조사 맞춤), 할아버지는 그대로
  assert.equal(LifeSim.parentWords('아버지가 케이크를 사 왔다. 아빠 최고.', t, D), '어머니가 케이크를 사 왔다. 엄마 최고.');
  assert.equal(LifeSim.parentWords('부모님이 늦게 들어온다. 부모님은 바쁘다. 부모님 중 한 분은 출근했다.', t, D), '어머니가 늦게 들어온다. 어머니는 바쁘다. 어머니는 출근했다.');
  assert.equal(LifeSim.parentWords('할아버지 댁', t, D), '할아버지 댁');
  // 출발선 기록에 한 줄
  assert.ok(LifeSim.buildStartRecord(t, D).lines.some(l => l.includes('따로 살게 됨 (어머니와 함께)')));
  // 따로 사는 분이 살아 계시면 어른이 되어 연락이 올 수 있다
  t.age = 30;
  const call = D.events.find(e => e.id === 'fam_apart_call');
  assert.ok(LifeSim.isEligible(call, t));
  assert.ok(LifeSim.eventText(call, t).includes('아버지에게서'));
  t.family.father.alive = false;
  assert.ok(!LifeSim.isEligible(call, t));
});

test('한부모가 아니면 문장은 그대로', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = child(LifeSim, D, null);
  assert.equal(s.flags.singleAt, undefined);
  assert.equal(LifeSim.parentWords('부모님이 늦게 들어온다.', s, D), '부모님이 늦게 들어온다.');
});

test('지난 판에 본 이벤트는 다음 판에서 덜 나온다 (v0.99)', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const mem = new Map(); const st = { getItem: k => mem.get(k) || null, setItem: (k, v) => mem.set(k, v) };
  LifeSim.recordRecentEvents(['a', 'b'], st);
  LifeSim.recordRecentEvents(['c'], st);
  LifeSim.recordRecentEvents(['d'], st);
  LifeSim.recordRecentEvents(['e'], st);   // 최근 3판만 기억
  assert.deepEqual(LifeSim.loadRecentEvents(st).sort(), ['c', 'd', 'e']);
  // 두 이벤트만 나올 수 있을 때, 본 쪽은 1/6 정도만 뽑힌다
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.age = 15;
  const only = { events: D.events.filter(e => e.id === 'mid_karaoke' || e.id === 'mid_fight'), plans: D.plans };
  s.recentEvents = ['mid_karaoke'];
  let k = 0; const rng = LifeSim.createRng(9);
  for (let i = 0; i < 600; i++) if (LifeSim.pickEvent(s, only, rng).id === 'mid_karaoke') k++;
  assert.ok(k > 50 && k < 160, String(k));
});

test('다문화 가정 (v1.03): 어머니의 나라와 말이 문장에 들어가고, 한부모여도 어머니 이야기는 그대로', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'poor', debt: false, parent: 'warm', talents: [], rare: null, single: 'father', multi: 'vietnam' }, 7, D);
  s.age = 2;
  const lul = D.events.find(e => e.id === 'mc_lullaby');
  assert.ok(LifeSim.isEligible(lul, s));
  assert.ok(LifeSim.eventText(lul, s).includes('베트남어로 된 자장가'));
  assert.ok(LifeSim.buildStartRecord(s, D).lines.includes('어머니의 나라: 베트남'));
  // 따로 살게 된 뒤: 어머니가 함께 있어야 하는 장면은 나오지 않고, 학교 장면은 나온다
  LifeSim.becomeSingle(s, D);
  s.age = 9;
  assert.ok(!LifeSim.isEligible(D.events.find(e => e.id === 'mc_notice'), s));
  const q = D.events.find(e => e.id === 'mc_question');
  assert.ok(LifeSim.isEligible(q, s));
  const r = LifeSim.applyChoice(s, q, 1, D, LifeSim.createRng(1));
  assert.ok(r.resultText.includes('베트남 음식'));
  // 빠듯한 집은 외가 방문이 잠긴다 (영상 통화는 열림)
  const t = LifeSim.createCharacter({ gender: 'm', region: 'metro', wealth: 'poor', debt: false, parent: 'warm', talents: [], rare: null, multi: 'china' }, 8, D);
  t.age = 10;
  const v = LifeSim.visibleChoices(D.events.find(e => e.id === 'mc_motherland'), t);
  assert.ok(v[0].locked && !v[1].locked);
  // 다문화가 아니면 나오지 않는다
  t.birth.multi = null;
  assert.ok(!LifeSim.isEligible(q, t));
});

test('자녀 (v1.04): 19세에 학교, 졸업 뒤 직장, 60세 넘어 일이 없으면 용돈 — 힘든 자녀는 보내지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 4, D);
  s.age = 50; s.stats.bond = 70;
  const c = { age: 19 };
  s.family.children.push(c);
  const rng = LifeSim.createRng(5);
  LifeSim.kidYear(s, c, 0, D, rng);
  assert.ok(c.school && c.jobAt > 19);
  c.age = c.jobAt;
  LifeSim.kidYear(s, c, 0, D, rng);
  assert.ok(c.job && c.jobName);
  // 직업을 정해 놓고 용돈 계산
  c.job = 'large'; c.hard = false;
  assert.equal(LifeSim.kidAllowance(s, D), 0);   // 아직 60세 전
  s.age = 65;
  assert.equal(LifeSim.kidAllowance(s, D), 360);
  s.stats.bond = 20;
  assert.equal(LifeSim.kidAllowance(s, D), Math.round(360 * 0.3));
  c.hard = true;
  assert.equal(LifeSim.kidAllowance(s, D), 0);
  assert.ok(LifeSim.kidInfo(c, D).includes('힘든 시기'));
});
