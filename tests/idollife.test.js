// 연습생·아이돌 생활 이벤트, 그룹 이름 자리 표시, 맡은 자리 조건 (v1.60)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const ev = (D, id) => D.events.find(e => e.id === id);
function singer(LifeSim, D, stage, age, talents = []) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents, rare: null }, 3, D);
  s.age = age;
  LifeSim.startJob(s, { kind: 'music', stage: 'trainee' }, D);
  if (stage !== 'trainee') { LifeSim.setMusicStage(s, 'debut', D); s.job.stage = stage; }
  s.stats.money = 1000;
  return s;
}

test('연습생과 아이돌의 전용 이벤트가 20개 이상이다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  assert.strictEqual(new Set(D.events.map(e => e.id)).size, D.events.length, '겹치는 id');
  for (const st of ['trainee', 'debut', 'mid', 'hot', 'star']) {
    const n = D.events.filter(({ condition: c = {} }) => (c.musicStage || []).includes(st) && !c.idolPos).length;
    assert.ok(n >= 20, `${st} ${n}`);
  }
  const checks = new Set(D.checks.map(c => c.id));
  for (const c of D.events.filter(e => /^(tr|id)_/.test(e.id)).flatMap(e => e.choices)) {
    if (c.check) assert.ok(checks.has(c.check.id) && c.check.onSuccess.result && c.check.onFail.result, c.label);
    else assert.ok(c.result, c.label);
  }
});

test('그룹 안에서 맡은 자리마다 다른 장면이 두 개씩 나온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const G = D.music.group;
  for (const [talents, pos] of [[['pitch'], G.positions[0][1]], [['dance'], G.positions[1][1]], [['looks'], G.positions[2][1]], [[], G.noTalent]]) {
    const s = singer(LifeSim, D, 'mid', 25, talents);
    assert.strictEqual(s.job.group.pos, pos);
    const open = D.events.filter(e => e.condition && e.condition.idolPos && LifeSim.isEligible(e, s));
    assert.ok(open.length === 2 && open.every(e => e.condition.idolPos.includes(pos)), pos);
  }
  assert.ok(!LifeSim.matchesCondition({ idolPos: [G.noTalent] }, singer(LifeSim, D, 'trainee', 18)), '연습생은 아직 자리가 없다');
});

test('{group}·{fandom} 은 이번 판의 이름으로 바뀐다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = singer(LifeSim, D, 'mid', 25), t = LifeSim.eventText(ev(D, 'id_home'), s);
  assert.ok(t.includes(s.job.group.name) && !t.includes('{'));
  delete s.job.group;
  assert.strictEqual(LifeSim.landWords('{group}·{fandom}', s, D), '우리 그룹·팬');
});

test('돌아오는 이야기는 음악을 떠난 뒤에도 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [id, stage, age, years] of [['tr_leave', 'trainee', 18, 7], ['id_kid', 'debut', 22, 9]]) {
    const start = singer(LifeSim, D, stage, age), after = ev(D, id + '_after');
    const s = LifeSim.applyChoice(start, ev(D, id), 0, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(after, s), id);
    for (const x of [s, start]) { x.age += years; x.job = null; x.route = 'survival'; }
    assert.ok(LifeSim.isEligible(after, s) && !LifeSim.isEligible(after, start), id);
  }
});
