// 생애 시기 그림 (v0.52): 모든 시기에 그림과 화면 읽기용 설명이 있다
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

test('시기마다 그림(svg)과 설명(alt)이 있다', () => {
  const { LifeSim, GAME_DATA } = load();
  for (const p of LifeSim.PERIODS) {
    const a = GAME_DATA.art.periods[p.id];
    assert.ok(a && a.svg.startsWith('<svg') && a.svg.endsWith('</svg>'), p.id);
    assert.ok(a.alt.length > 5, p.id);
  }
});

test('인생 창 장면: 나이 단계는 나이 순서이고, 시기 끝 나이까지 덮는다', () => {
  const { LifeSim, GAME_DATA } = load();
  for (const [id, sc] of Object.entries(GAME_DATA.art.scenes)) {
    const p = LifeSim.PERIODS.find(x => x.id === id);
    assert.ok(p, id);
    const stages = sc.stages || [{ to: p.to, ...sc }];
    stages.forEach((st, i) => {
      assert.ok(st.svg.startsWith('<svg') && st.alt, `${id} ${i}`);
      if (i) assert.ok(st.to > stages[i - 1].to, `${id} 순서`);
    });
    assert.strictEqual(stages[stages.length - 1].to, p.to, `${id} 끝 나이`);
  }
});

test('하는 일별 인생 창 (v0.68): 일마다 장면이 있고, 회사원·무직은 시기 장면', () => {
  const { GAME_DATA: D } = load();
  const A = D.art;
  const of = (job, flags) => A.jobOf({ job, flags: flags || {} });
  const cases = [
    [{ kind: 'public', branch: 'police' }, 'police'], [{ kind: 'public', branch: 'officer' }, 'military'], [{ kind: 'public', branch: 'nco' }, 'military'],
    [{ kind: 'public', branch: 'civil' }, 'civil'], [{ kind: 'medical' }, 'medical'], [{ kind: 'medical', profession: 'doctor' }, 'medical'],
    [{ kind: 'medical', profession: 'dentist' }, 'med_dentist'], [{ kind: 'medical', profession: 'kdoctor' }, 'med_kdoctor'],
    [{ kind: 'medical', profession: 'pharmacist' }, 'med_pharmacy'], [{ kind: 'medical', profession: 'vet' }, 'med_vet'], [{ kind: 'music' }, 'music'],
    [{ kind: 'pro', field: 'sports' }, 'sports_soccer'], [{ kind: 'pro', field: 'art' }, 'art'], [{ kind: 'pro', field: 'esports' }, 'esports'],
    [{ kind: 'business' }, 'biz_shop'], [{ kind: 'survival' }, 'sv_store']
  ];
  for (const [job, id] of cases) {
    assert.strictEqual(of(job), id);
    assert.match(A.jobScenes[id].svg, /^<svg[\s\S]*<\/svg>$/);
    assert.ok(A.jobScenes[id].alt);
  }
  assert.strictEqual(of({ kind: 'company', company: '중소기업' }), 'co_small', 'v1.30: 회사원도 일터 그림');
  assert.strictEqual(of(null), null);
  assert.strictEqual(of(null, { inService: true }), 'military', '복무 중이면 부대');
});

test('대학생·시험 준비생 (v1.34): 직업이 없어도 캠퍼스·고시원', () => {
  const { GAME_DATA: D } = load();
  const A = D.art;
  const of = (age, flags, job) => A.jobOf({ age, job: job || null, flags });
  assert.strictEqual(of(21, { university: true, gradAge: 24 }), 'campus');
  assert.strictEqual(of(25, { university: true, gradAge: 24 }), null, '졸업 뒤 직업이 없으면 시기 그림');
  assert.strictEqual(of(26, { university: true, gradAge: 24, examTrack: 'g9' }), 'gosiwon', '공무원 시험 준비');
  assert.strictEqual(of(20, { retaking: 'self' }), 'gosiwon', '재수');
  assert.strictEqual(of(23, { university: true, gradAge: 26, teacherTrack: true }), 'campus', '교대 재학');
  assert.strictEqual(of(27, { university: true, gradAge: 26, teacherTrack: true }), 'gosiwon', '임용 준비');
  assert.strictEqual(of(21, { academy: 'police', academyGrad: 23 }), 'campus');
  assert.strictEqual(of(21, { academy: 'officer', academyGrad: 23 }), 'military');
  assert.strictEqual(of(26, { examTrack: 'g9' }, { kind: 'survival' }), 'sv_store', '일하면서 준비하면 일터');
  for (const id of ['campus', 'gosiwon']) assert.match(A.jobScenes[id].svg, /^<svg[\s\S]*<\/svg>$/);
});

test('생계 일터 (v1.33): 나이·겪은 일·자격에 따라 그림이 바뀐다', () => {
  const { GAME_DATA: D } = load();
  const A = D.art;
  const of = (age, flags) => A.jobOf({ age, job: { kind: 'survival' }, flags: flags || {} });
  assert.strictEqual(of(22), 'sv_store');
  assert.strictEqual(of(35), 'sv_delivery');
  assert.strictEqual(of(50), 'sv_warehouse');
  assert.strictEqual(of(60), 'sv_guard', '58세부터 경비실');
  assert.strictEqual(of(40, { svWork: 'store' }), 'sv_store', '마지막으로 겪은 일이 먼저');
  assert.strictEqual(of(25, { svWork: 'warehouse' }), 'sv_warehouse');
  assert.strictEqual(of(62, { careWorker: true }), 'sv_care', '요양보호사 자격이 가장 먼저');
  for (const id of ['sv_store', 'sv_delivery', 'sv_warehouse', 'sv_guard', 'sv_care']) assert.match(A.jobScenes[id].svg, /^<svg[\s\S]*<\/svg>$/);
  assert.strictEqual(A.jobScenes.survival, A.jobScenes.sv_store, '옛 키(엔딩 그림)');
  // 일하는 이벤트의 선택지가 지금 하는 일을 남긴다
  for (const [id, w] of [['sv_night_shift', 'store'], ['sv_delivery', 'delivery'], ['sv_warehouse', 'warehouse']])
    for (const c of D.events.find(e => e.id === id).choices) assert.strictEqual(c.setFlag.svWork, w, id);
});

test('미술·게임 일터 (v1.32): 전향 직업마다 그림이 다르다', () => {
  const { GAME_DATA: D } = load();
  const A = D.art;
  const of = (field, stage) => A.jobOf({ job: { kind: 'pro', field, stage }, flags: {} });
  const want = {
    art: { emerging: 'art', artist: 'art', star: 'art_gallery', illustrator: 'art_illust', designer: 'art_design', teacher: 'art_teacher', webtoon: 'art_webtoon' },
    esports: { semi: 'esports', pro: 'esports', star: 'esports', coach: 'esports_coach', manager: 'esports_coach', streamer: 'esports_stream', caster: 'esports_caster' }
  };
  for (const field of ['art', 'esports']) {
    // pro.js 의 단계가 하나도 빠지지 않게
    assert.deepStrictEqual(Object.keys(D.pro.fields[field].stages).sort(), Object.keys(want[field]).sort());
    for (const [stage, id] of Object.entries(want[field])) {
      assert.strictEqual(of(field, stage), id, field + ' ' + stage);
      assert.match(A.jobScenes[id].svg, /^<svg[\s\S]*<\/svg>$/);
      assert.ok(A.jobScenes[id].alt);
    }
  }
});

test('가게·창업 일터 (v1.31): 단계마다 그림이 다르다', () => {
  const { GAME_DATA: D } = load();
  const A = D.art;
  const seen = new Set();
  for (const stage of Object.keys(D.business.stages)) {
    const id = A.jobOf({ job: { kind: 'business', stage }, flags: {} });
    assert.strictEqual(id, 'biz_' + stage);
    assert.match(A.jobScenes[id].svg, /^<svg[\s\S]*<\/svg>$/);
    assert.ok(A.jobScenes[id].alt);
    seen.add(A.jobScenes[id].svg);
  }
  assert.strictEqual(seen.size, Object.keys(D.business.stages).length, '단계마다 다른 그림');
  assert.strictEqual(A.jobScenes.business, A.jobScenes.biz_shop, '옛 키는 작은 가게');
});

test('회사 일터 (v1.30): 대기업은 간판이 있는 사무실, 연구는 연구소, 생산은 업종별 공장', () => {
  const { GAME_DATA: D } = load();
  const A = D.art;
  const of = (company, role) => A.jobOf({ job: { kind: 'company', company, role }, flags: {} });
  const cases = [
    ['샘송전자', 'marketing', 'co_office:샘송전자'], ['샘송전자', 'research', 'co_lab:샘송전자'], ['샘송전자', 'production', 'co_clean:샘송전자'],
    ['SC로우닉스', 'production', 'co_clean:SC로우닉스'], ['근대자동차', 'production', 'co_car:근대자동차'], ['럭키화학', 'production', 'co_factory:럭키화학'],
    ['중소기업', 'hr', 'co_small'], ['중소기업', 'research', 'co_lab'], ['중소기업', 'production', 'co_factory']
  ];
  for (const [co, role, id] of cases) {
    assert.strictEqual(of(co, role), id);
    assert.match(A.jobScenes[id].svg, /^<svg[\s\S]*<\/svg>$/);
    assert.ok(A.jobScenes[id].alt);
  }
  // 대기업 사무실 벽에 다니는 회사 이름, 중소기업에는 이름 없이
  for (const c of D.career.companies) assert.ok(A.jobScenes['co_office:' + c.name].svg.includes(c.name), c.name);
  assert.ok(!A.jobScenes.co_small.svg.includes('샘송'));
  // 조립 라인의 차는 장면 안에 그려진다 (집 그림 자리로 옮겨지지 않게)
  assert.ok(!A.jobScenes.co_car.svg.includes('translate(294'));
});

test('체육 일터 (v1.29): 종목마다 경기장, 코치·감독은 벤치, 해설은 중계석, 학원은 체육관', () => {
  const { GAME_DATA: D } = load();
  const A = D.art;
  const of = (sport, stage) => A.jobOf({ job: { kind: 'pro', field: 'sports', stage }, flags: { sport } });
  for (const sp of D.pro.sports.map(x => x.id)) {
    for (const [stage, id] of [['rookie', 'sports_' + sp], ['regular', 'sports_' + sp], ['star', 'sports_' + sp], ['coach', 'sports_' + sp + '_coach'],
      ['manager', 'sports_' + sp + '_coach'], ['caster', 'sports_' + sp + '_caster'], ['academy', 'sports_academy']]) {
      assert.strictEqual(of(sp, stage), id);
      assert.match(A.jobScenes[id].svg, /^<svg[\s\S]*<\/svg>$/);
      assert.ok(A.jobScenes[id].alt);
    }
  }
  // 종목마다 그림이 다르다
  assert.strictEqual(new Set(['soccer', 'baseball', 'basketball', 'volleyball'].map(sp => A.jobScenes['sports_' + sp].svg)).size, 4);
  assert.strictEqual(of(undefined, 'regular'), 'sports_soccer', '종목을 모르면 축구장');
  // 함성 속의 이름 엔딩도 그 종목 경기장
  assert.strictEqual(A.endingScene('arena_name', { flags: { sport: 'baseball' } }).svg, A.jobScenes.sports_baseball.svg);
});

test('개인실 (v0.69): 높은 직급은 명패가 놓인 방', () => {
  const { GAME_DATA: D } = load();
  const svg = D.art.office('police', '경찰서장 총경');
  assert.match(svg, /경찰서장 총경/);
  const office = [...D.public.branches ? Object.values(D.public.branches).flatMap(b => b.ranks) : [], ...D.career.ranks].filter(r => r.office);
  assert.ok(office.length >= 8 && office.every(r => r.plate), '개인실 직급에는 명패 글자');
});

test('태극기 (v0.71): 개인실·연병장에 정확한 태극기 (빨강·파랑, 괘 네 개)', () => {
  const { GAME_DATA: D } = load();
  for (const svg of [D.art.office('public', '국장'), D.art.office('police', '경찰서장 총경'), D.art.jobScenes.military.svg]) {
    assert.match(svg, /#CD2E3A/);
    assert.match(svg, /#0047A0/);
  }
  // 괘 효 조각: 건 3 + 곤 6 + 감 5 + 이 4 = 18개의 사각형
  const bars = D.art.office('public', '국장').match(/<path d="([^"]*)" fill="#000"\/>/)[1];
  assert.strictEqual((bars.match(/M/g) || []).length, 18);
});
