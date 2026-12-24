const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

function dead(LifeSim, GAME_DATA, over = {}) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: over.wealth || 'normal', debt: false,
    parent: 'warm', talents: ['math', 'pitch'], rare: null }, 1, GAME_DATA);
  s.age = over.age != null ? over.age : 80;
  s.alive = false;
  Object.assign(s.stats, { fame: 10, money: 50000, bond: 50 }, over.stats || {});
  Object.assign(s.flags, over.flags || {});
  if (over.route) s.route = over.route;
  return s;
}

test('엔딩 데이터는 28종, 장면 3문장', () => {
  const { GAME_DATA } = load();
  assert.strictEqual(GAME_DATA.endings.length, 28);
  for (const e of GAME_DATA.endings) assert.strictEqual(e.scene.length, 3, e.id);
});

test('20세 미만 사망은 다른 조건보다 먼저 early_end', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = dead(LifeSim, GAME_DATA, { age: 5, wealth: 'poor', stats: { fame: 95, bond: 90 } });
  const e = LifeSim.judgeEnding(s, GAME_DATA.endings);
  assert.strictEqual(e.id, 'early_end');
  assert.strictEqual(e.quiet, true);
});

test('엔딩 우선순위', () => {
  const { LifeSim, GAME_DATA } = load();
  const j = (o) => LifeSim.judgeEnding(dead(LifeSim, GAME_DATA, o), GAME_DATA.endings).id;
  assert.strictEqual(j({ wealth: 'poor', stats: { fame: 75, bond: 20 } }), 'dragon');
  assert.strictEqual(j({ flags: { ipo: true }, stats: { money: -100 } }), 'blaze');
  assert.strictEqual(j({ flags: { examTries: 10 } }), 'endless_exam');
  assert.strictEqual(j({ stats: { money: 10000, bond: 80 } }), 'ordinary_happy');
  assert.strictEqual(j({ stats: { fame: 75, bond: 20 } }), 'lonely_success');
  // v0.65: 어느 길이든 50세 넘어 혼자, 관계 9 이하 (dead() 의 기본 나이는 50세 이상이어야 한다)
  assert.strictEqual(j({ route: 'survival', stats: { bond: 5 } }), 'unknown_end');
  assert.strictEqual(j({ stats: { money: 20000 } }), 'default');
  // v0.8 직업·가족 엔딩
  assert.strictEqual(j({ flags: { star: true, musicPivot: true } }), 'stage_star');
  assert.strictEqual(j({ flags: { executive: true, licensed: true } }), 'exec_room');
  assert.strictEqual(j({ flags: { licensed: true } }), 'white_coat');
  assert.strictEqual(j({ flags: { musicPivot: true } }), 'song_goes_on');
  assert.strictEqual(j({ flags: { childCount: 2 }, stats: { bond: 65, money: 40000 } }), 'warm_family');
  assert.strictEqual(j({ route: 'survival', stats: { bond: 40, money: 20000 } }), 'endured');
  assert.strictEqual(j({ stats: { money: 90000 } }), 'quiet_wealth');
});

test('출발선 기록 3줄과 숫자', () => {
  const { LifeSim, GAME_DATA } = load();
  const s = dead(LifeSim, GAME_DATA, { wealth: 'poor' });
  s.record.lockedPlanCount = 4;
  s.record.wealthPenaltyTotal = 15;
  const r = LifeSim.buildStartRecord(s, GAME_DATA);
  assert.strictEqual(r.lines.length, 3);
  assert.match(r.lines[0], /빠듯한 집/);
  assert.match(r.lines[0], /지방 광역시/);
  assert.match(r.lines[1], /4/);
  assert.match(r.lines[2], /\+15/);
});

// v1.66: 가장 오래 한 일
const WORK = { credits: ['music', null, 'actor', 'screen'], on_air: ['pro', 'esports', 'streamer', 'voice'], bench: ['pro', 'sports', 'coach', 'bench'],
  pencil: ['pro', 'art', 'webtoon', 'draw'], song_goes_on: ['music', null, 'composer', 'music'], shutter: ['business', null, 'shop', 'shop'] };

test('오래 한 일마다 엔딩과 그 일터 그림이 나온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [id, [kind, field, stage, group]] of Object.entries(WORK)) {
    const s = dead(LifeSim, D, { stats: { money: 20000 }, flags: { sport: 'soccer' } });
    s.job = { kind, field, stage, stageYears: 1, years: 1 };
    LifeSim.countLifeWork(s, D);
    assert.strictEqual(LifeSim.judgeEnding(s, D.endings).id, 'default', '한 해만으로는 아니다: ' + id);
    for (let i = 0; i < 15; i++) LifeSim.countLifeWork(s, D);
    assert.strictEqual(s.flags.lifeWork, group);
    const scene = D.art.jobScenes[D.art.jobOf(s)];
    s.job = null;   // 은퇴한 뒤에도
    assert.strictEqual(LifeSim.judgeEnding(s, D.endings).id, id);
    assert.strictEqual(D.art.endingScene(id, s).svg, (scene.stages ? scene.stages[scene.stages.length - 1] : scene).svg, id);
  }
});

test('회사를 오래 다녔으면 목에 걸던 이름, 재산이 많거나 임원이면 원래 엔딩', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = dead(LifeSim, D, { stats: { money: 20000 }, route: 'survival' });
  s.job = { kind: 'company', size: 'small', role: 'sales', years: 20 };
  LifeSim.countLifeWork(s, D);   // 예전 저장본: 세지 않던 햇수도 이어받는다
  assert.strictEqual(s.flags.w_company, 20);
  assert.strictEqual(LifeSim.judgeEnding(s, D.endings).id, 'name_tag');
  s.stats.money = 90000;
  assert.strictEqual(LifeSim.judgeEnding(s, D.endings).id, 'quiet_wealth');
  s.flags.executive = true;
  assert.strictEqual(LifeSim.judgeEnding(s, D.endings).id, 'exec_room');
});

test('두 가지 일을 했으면 더 오래 한 쪽, 분야 목록은 실제 단계만', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const s = dead(LifeSim, D);
  for (let i = 0; i < 20; i++) { s.job = { kind: 'music', stage: i < 8 ? 'actor' : 'composer', stageYears: 1 }; LifeSim.countLifeWork(s, D); }
  assert.strictEqual([s.flags.lifeWork, s.flags.w_screen, s.flags.w_music].join(), 'music,8,12');
  for (const name of Object.values(D.lifeWork).flat()) {
    const [a, b] = name.split('.');
    assert.ok(a === 'company' || (a === 'music' ? D.music : a === 'business' ? D.business : D.pro.fields[a]).stages[b], name);
  }
});

test('엔딩마다 도감 힌트가 있고 Firebase 규칙이 받아 준다', () => {
  const { GAME_DATA: D } = load();
  const rules = require('fs').readFileSync(require('path').join(__dirname, '..', 'database.rules.json'), 'utf8');
  const ids = rules.match(/\^\((early_end[^)]*)\)/)[1].split('|');
  for (const e of D.endings) assert.ok(ids.includes(e.id) && (e.quiet || D.endingHints[e.id]), e.id);
});
