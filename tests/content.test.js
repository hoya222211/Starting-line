const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

// 실존 대학·기업 이름이 콘텐츠에 들어가지 않았는지 확인할 금지어 (일부)
const BANNED = ['삼성', '현대', 'LG', 'SK', '카카오', '네이버', '쿠팡', '서울대', '연세대', '고려대', '카이스트'];

function allTexts(GAME_DATA) {
  const out = [];
  const walk = (v) => {
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(GAME_DATA.events); walk(GAME_DATA.endings); walk(GAME_DATA.plans); walk(GAME_DATA.checks);
  return out;
}

test('이벤트 id 유일, 판정·계획 참조가 모두 존재', () => {
  const { GAME_DATA } = load();
  const ids = GAME_DATA.events.map(e => e.id);
  assert.strictEqual(new Set(ids).size, ids.length);
  const checkIds = new Set(GAME_DATA.checks.map(c => c.id));
  const planIds = new Set(GAME_DATA.plans.map(p => p.id));
  for (const e of GAME_DATA.events) {
    assert.ok(e.title && e.text && e.choices.length, e.id);
    for (const c of e.choices) {
      assert.ok(c.label, e.id);
      if (c.check) assert.ok(checkIds.has(c.check.id), `${e.id} → ${c.check.id}`);
      if (c.setPlan) assert.ok(planIds.has(c.setPlan), e.id);
      if (c.lockedIf) assert.ok(c.lockedReason, `${e.id} 잠금 이유`);
      // 결과 문장이 비지 않도록: result 가 있거나 판정이 있어야 한다
      assert.ok(c.result || c.check, `${e.id}/${c.label} 결과 없음`);
    }
  }
});

test('형편이 드러나는 잠긴 선택지 이벤트가 4개 이상', () => {
  const { GAME_DATA } = load();
  const n = GAME_DATA.events.filter(e => e.choices.some(c => c.lockedIf && c.lockedIf.wealth)).length;
  assert.ok(n >= 4, `${n}`);
});

test('실존 대학·기업 이름이 없다', () => {
  const { GAME_DATA } = load();
  for (const t of allTexts(GAME_DATA)) for (const w of BANNED) assert.ok(!t.includes(w), `"${w}" in "${t}"`);
});

test('모든 이벤트에 잠기지 않은 선택지가 최소 하나 있다 (모든 형편)', () => {
  const { LifeSim, GAME_DATA } = load();
  for (const wealth of ['rich', 'normal', 'poor']) {
    const s = LifeSim.createCharacter({ gender: 'm', region: 'rural', wealth, debt: true, parent: 'busy',
      talents: ['math', 'pitch'], rare: null }, 1, GAME_DATA);
    s.stats.money = -99999;
    // 승진 심사처럼 직장이 있어야 보이는 선택지도 검사한다 (사원 → 대리 심사)
    LifeSim.startJob(s, { kind: 'company', size: 'large', role: 'hr' }, GAME_DATA);
    for (const e of GAME_DATA.events) {
      s.flags = { canRetry_check_suneung: true, retaking: 'self', academy: 'officer', examTrack: 'g9' };   // 재수 중·생도·수험생일 때만 보이는 선택지도 검사
      const open = LifeSim.visibleChoices(e, s).filter(c => !c.locked);
      assert.ok(open.length >= 1, `${wealth} ${e.id}`);
    }
  }
});

test('시드 200개 자동 플레이: 모두 엔딩 도달, 평균 멈춤 15~45회 (v0.16: 중년·노년 멈춤을 늘림)', () => {
  const { LifeSim, GAME_DATA } = load();
  let totalStops = 0;
  const N = 200;
  for (let seed = 1; seed <= N; seed++) {
    let s = LifeSim.newGame(seed, GAME_DATA);
    const rng = LifeSim.createRng(seed * 13);
    let stops = 0;
    for (let guard = 0; guard < 400 && s.alive; guard++) {
      const r = LifeSim.advanceYear(s, GAME_DATA, rng);
      s = r.state;
      if (r.needPlan) {
        const open = LifeSim.getPlans(s, GAME_DATA).filter(p => !p.locked);
        s = LifeSim.setPlan(s, open[0].plan.id, GAME_DATA, { isChange: false });
        continue;
      }
      if (r.event) {
        stops++;
        const c = LifeSim.visibleChoices(r.event, s).find(x => !x.locked);
        s = LifeSim.applyChoice(s, r.event, c.index, GAME_DATA, rng).state;
      }
    }
    assert.strictEqual(s.alive, false, `seed ${seed} 끝나지 않음`);
    const ending = LifeSim.judgeEnding(s, GAME_DATA.endings);
    assert.ok(ending && ending.title);
    if (s.age >= 20) totalStops += stops; else totalStops += 22; // 일찍 끝난 판은 평균에서 중립값
  }
  const avg = totalStops / N;
  assert.ok(avg >= 15 && avg <= 45, `avg ${avg}`);
});

test('늦게 핀 꽃(lateSuccess) 플래그는 50세 이후에만 얻는다', () => {
  const { GAME_DATA } = load();
  const sets = (o) => o && o.setFlag && o.setFlag.lateSuccess;
  for (const e of GAME_DATA.events) for (const c of e.choices) {
    if (sets(c) || (c.check && (sets(c.check.onSuccess) || sets(c.check.onFail)))) assert.ok(e.ageMin >= 50, e.id);
  }
});

// v1.67: 2020년 이후 이모지(13~)는 윈도우 10 글꼴에 없어 네모로 깨진다
test('윈도우 10에서 깨지는 새 이모지를 쓰지 않는다', () => {
  const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
  const okay = new Set([...'🩰🩱🩲🩳🩸🩹🩺🪀🪁🪂🪐🪑🪒🪓🪔🪕']);   // 이 구간에서 12 이하인 것
  const late = new Set([...'🛖🛗🛜🛝🛞🛟🛻🛼🟰🤌🥲🥷🥸🥹🦣🦤🦫🦬🦭🧋🧌']);
  const bad = [];
  for (const dir of ['data', 'js', '.']) for (const f of fs.readdirSync(path.join(root, dir)).filter(x => /\.(js|html)$/.test(x))) {
    for (const c of fs.readFileSync(path.join(root, dir, f), 'utf8')) if (late.has(c) || (/[\u{1FA70}-\u{1FAFF}]/u.test(c) && !okay.has(c))) bad.push(`${dir}/${f} ${c}`);
  }
  assert.strictEqual(bad.join(), '');
});
