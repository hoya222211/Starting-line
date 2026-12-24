// 체육 루트 이벤트 (기획서 7-4-2, v0.10): 운동부 → 종목 선택 → 선수 생활 → 입단 → 1군 → 스타 → 은퇴 → 지도자·학원·해설
// startPro: 선수가 된다, proStage: 단계가 바뀐다 (data/pro.js)
(function (E) {
  const PR = window.GAME_DATA.pro;
  const ATH = PR.fields.sports.athleteStages;

  // 종목 고르기 선택지 (야구는 장비값이 많이 들어 빠듯한 집이면 잠긴다. 다른 종목은 열려 있다)
  const pickSport = (extra, joined, result) => PR.sports.map(sp => Object.assign(
    { label: `${sp.icon} ${sp.name}`, effects: { health: 2 }, milestone: { icon: sp.icon, text: sp.name + joined }, result: result(sp.name) },
    extra, { setFlag: Object.assign({ sport: sp.id }, extra.setFlag) },
    sp.id === 'baseball' ? { lockedIf: { wealth: ['poor'] }, lockedReason: '글러브와 배트, 장비값을 감당할 형편이 아니었다' } : {}));

  // 중학교 운동부에서 종목을 고른다 (운동부 계획이면 반드시 한 번)
  E.push({ id: 'sp_pick', title: '종목 선택', ageMin: 14, ageMax: 16, route: [], forced: true, weight: 1, once: true,
    condition: { plan: ['mid_sports'], flags: { not: ['sport'] } },
    text: '운동부 감독이 체육관에 아이들을 모았다. "이제 한 종목에 집중할 때다."',
    choices: pickSport({}, '부 입단', name => `${name}공을 처음 받은 날, 손바닥이 얼얼했다.`).concat([{ label: '운동은 취미로 남긴다', effects: { social: 1 }, result: '주말 조기축구가 평생 취미가 되었다.' }]) });

  // v1.49: 고등학교에서 뒤늦게 시작한다 ('운동부에 늦게 들어간다' 계획이면 반드시). 드래프트 점수 -2 (data/checks.js, lateSport)
  // 중학교 때 이미 운동부였는데 종목을 못 고른 사람(sportsKid)은 늦은 것이 아니다
  E.push({ id: 'sp_pick_late', title: '늦은 입부', ageMin: 17, ageMax: 18, route: [], forced: true, weight: 1, once: true,
    condition: { plan: ['hi_sports'], flags: { not: ['sport', 'proField'] } },
    text: '고등학교 운동부 감독이 나를 위아래로 보았다. "이제 시작하겠다고? 다들 몇 년씩 하고 온 애들이야." 그러고는 공을 하나 던져 주었다.',
    choices: [true, false].flatMap(kid => pickSport(
      { setFlag: kid ? { athleteTrack: true } : { athleteTrack: true, lateSport: true }, setPlan: 'hi_athlete', effects: { health: 3, study: -2 },
        showIf: { flags: kid ? { has: ['sportsKid'] } : { not: ['sportsKid'] } } },
      '부에 늦게 입단', name => `${name}부의 막내가 되었다. 나보다 어린 선배에게 기본자세부터 배웠다.`))
      .concat([{ label: '구경만 하고 온다', effects: { mental: 1 }, result: '공은 돌려주고 왔다. 손바닥에 감촉이 한참 남았다.' }]) });

  // 고등학교 선수 생활 중 입단 테스트·드래프트 (18세, 반드시. 19세는 수능과 겹쳐 한 해에 하나만 나오므로 피한다)
  E.push({ id: 'sp_draft', title: '드래프트', ageMin: 18, ageMax: 18, route: [], forced: true, priority: 1, weight: 2, once: true,
    condition: { flags: { has: ['sport'], not: ['proField'] }, anyOf: [{ plan: ['hi_athlete'] }, { flags: { has: ['athleteTrack'] } }] },
    text: '드래프트 전날 밤, 그동안 받은 메달을 하나씩 닦았다.',
    choices: [
      { label: '드래프트에 나간다', check: { id: 'check_sp_draft',
          onSuccess: { startPro: { field: 'sports', stage: 'rookie' }, setFlag: { sportsPro: true }, effects: { mental: 5, fame: 3 } },
          onFail: { effects: { mental: -5 }, result: '유니폼을 개어 장롱 맨 아래 칸에 넣었다. 남은 몇 달은 수능 공부를 했다.' } } },
      { label: '대학 진학으로 방향을 튼다', effects: { study: 2, mental: -1 }, result: '감독님은 아쉬워했지만 등을 두드려 주었다.' }
    ] });

  // ── v0.12: 선수가 되는 길을 더 연다 (실제로도 대학 리그·실업팀을 거쳐 프로가 되는 선수가 많다) ──
  // 중학교 체육 선생님의 권유 (기획서 3-4 예시). 몸이 좋거나 운동신경 재능이 있으면 가끔
  E.push({ id: 'sp_scout_mid', title: '체육 선생님의 권유', ageMin: 14, ageMax: 15, route: [], weight: 10, once: true,
    condition: { plan: ['mid_academy', 'mid_game', 'mid_default'], flags: { not: ['sport'] },
      anyOf: [{ health: { min: 55 } }, { hiddenTalent: ['athletic'] }] },
    text: '체육 시간이 끝나자 선생님이 불러 세웠다. "너, 운동부 해 볼 생각 없니?"',
    choices: [
      { label: '해 본다', setPlan: 'mid_sports', setFlag: { sportsKid: true }, revealTalent: 'athletic', effects: { health: 2, study: -1 },
        result: '다음 날부터 방과 후 운동장에 남았다.' },
      { label: '공부에 집중한다', effects: { study: 1 }, result: '선생님은 "생각 바뀌면 와라"며 웃었다.' }
    ] });
  // 중학교 마지막 해: 운동부였던 아이에게 고등학교 감독이 선수반을 권한다 (받아들이면 계획과 상관없이 18세 드래프트에 나갈 수 있다)
  E.push({ id: 'sp_scout_high', title: '감독의 전화', ageMin: 16, ageMax: 17, route: [], forced: true, weight: 1, once: true,
    condition: { flags: { has: ['sport'], not: ['proField', 'athleteTrack'] } },
    text: '고등학교 운동부 감독에게서 전화가 왔다. "선수반 자리가 하나 남았다. 올래?"',
    choices: [
      { label: '선수반에 들어간다', setFlag: { athleteTrack: true }, effects: { health: 2, study: -2 },
        result: '운동화 끈을 다시 바짝 묶었다. 고등학교에서도 공을 놓지 않기로 했다.' },
      { label: '운동은 여기까지', effects: { study: 1 }, result: '전화를 끊고 한참 운동장을 내려다보았다.' }
    ] });
  const DRAFTED = { startPro: { field: 'sports', stage: 'rookie' }, setFlag: { sportsPro: true }, effects: { mental: 5, fame: 3 } };
  // 대학 리그 → 대졸 드래프트
  E.push({ id: 'sp_college_draft', title: '대학 리그 드래프트', ageMin: 21, ageMax: 25, route: [], forced: true, weight: 1, once: true,
    condition: { flags: { has: ['sport', 'university'], not: ['proField', 'inService'] } },
    text: '대학 리그 결승이 끝나고 프로 구단 스카우트가 명함을 내밀었다. 드래프트 신청 마감이 다음 주였다.',
    choices: [
      { label: '드래프트에 나간다', check: { id: 'check_sp_draft', bonus: [{ label: '대학 리그 경험', value: 1 }],
          onSuccess: DRAFTED,
          onFail: { effects: { mental: -4 }, result: '이름은 끝내 불리지 않았다. 졸업 준비를 시작했다.' } } },
      { label: '졸업하고 취업한다', effects: { study: 1 }, result: '운동은 동호회에서 이어 갔다.' }
    ] });
  // v1.49: 어른이 되어 처음 시작한다. 그 뒤 대학 리그 드래프트나 실업팀 테스트로 이어진다
  E.push({ id: 'sp_club', title: '동호회의 새 얼굴', ageMin: 20, ageMax: 22, route: [], weight: 14, once: true,
    condition: { flags: { not: ['sport', 'proField', 'inService', 'academy', 'musicTrainee'] }, jobKind: ['none', 'survival', 'company'],
      anyOf: [{ hiddenTalent: ['athletic'] }, { health: { min: 60 } }] },
    text: '머릿수를 채우러 나간 동호회 경기에서 혼자 펄펄 날았다. 상대 팀 코치가 물었다. "학교 때 어디서 뛰었어요?" 뛴 적이 없다고 했다. 코치가 다시 물었다. "진짜요?"',
    choices: pickSport({ setFlag: { lateSport: true, clubSport: true }, revealTalent: 'athletic', effects: { health: 4, mental: 2 } },
      ' 동호회에서 뒤늦게 운동 시작', name => `${name}을 새벽마다 배웠다. 코치가 선수 테스트 이야기를 꺼낼 때마다 못 들은 척했지만 다 듣고 있었다.`)
      .concat([{ label: '주말 취미로 즐긴다', effects: { health: 2, social: 2 }, result: '일요일 아침마다 이겼다. 그거면 충분히 좋았다.' }]) });
  // 대학에 가지 않았다면: 실업팀·독립 구단 테스트
  E.push({ id: 'sp_tryout_adult', title: '실업팀 테스트', ageMin: 19, ageMax: 24, route: [], weight: 14, once: true,
    condition: { flags: { has: ['sport'], not: ['proField', 'university', 'inService'] }, jobKind: ['none', 'survival', 'company'], health: { min: 45 } },
    text: '실업팀 공개 테스트 공고를 봤다. 몸은 아직 기억하고 있을까.',
    choices: [
      { label: '테스트를 본다', check: { id: 'check_sp_draft',
          onSuccess: Object.assign({ retire: 'ownPath' }, DRAFTED),
          onFail: { effects: { mental: -3 }, result: '숨이 턱까지 찼다. 그래도 끝까지 뛰었다.' } } },
      { label: '지금 일에 집중한다', effects: { mental: 1 }, result: '공고 사진을 지우지는 않았다.' }
    ] });

  // 신인 → 1군 승격 (2년마다, 3번까지). 다 떨어지면 방출
  E.push({ id: 'sp_regular', title: '1군 승격 심사', ageMin: 19, ageMax: 40, route: ['sports'], forced: true, weight: 1, once: false,
    condition: { pro: { field: 'sports', stage: ['rookie'] }, ageReached: 'proNext', counters: { proTries: { max: 2 } }, flags: { not: ['inService', 'proPivotNow'] } },
    text: ['시즌 전 연습 경기. 1군 코치가 관중석 맨 위에서 수첩을 펴 들었다.',
      '1군에 부상자가 나왔다. 2군 감독이 "준비하고 있어라"라고만 했다.',
      '다시 시즌 전 연습 경기. 지난번보다 수첩이 빨리 덮이지 않기를 바랐다.'],
    choices: [
      { label: '내 플레이를 보여 준다', incFlag: { proTries: 1 }, check: { id: 'check_sp_regular',
          onSuccess: { proStage: 'regular', effects: { mental: 5, fame: 8 } },
          onFail: { setFlagAge: { proNext: 2 }, effects: { mental: -4 } } } },
      { label: '무리해서라도 눈에 띈다', incFlag: { proTries: 1 }, effects: { health: -3 },
        check: { id: 'check_sp_regular', bonus: [{ label: '투지', value: 2 }],
          onSuccess: { proStage: 'regular', effects: { fame: 8 } },
          onFail: { setFlagAge: { proNext: 2 }, effects: { mental: -4 } } } }
    ] });
  E.push({ id: 'sp_released', title: '방출 통보', ageMin: 20, ageMax: 40, route: ['sports'], forced: true, weight: 1, once: true,
    condition: { pro: { field: 'sports', stage: ['rookie'] }, counters: { proTries: { min: 3 } } },
    text: '구단 사무실에서 짧은 통보를 받았다. 라커룸 이름표를 떼는 손이 생각보다 담담했다.',
    choices: [
      { label: '다음 길을 찾는다', setFlag: { proPivotNow: true }, next: 'sp_pivot', effects: { mental: -4 }, result: '마지막으로 텅 빈 경기장을 한 바퀴 돌았다.' }
    ] });

  // 주전 → 스타·국가대표 (주전이 되고 3년 뒤, 2번까지)
  E.push({ id: 'sp_star', title: '국가대표 발표', ageMin: 21, ageMax: 40, route: ['sports'], forced: true, weight: 1, once: false,
    condition: { pro: { field: 'sports', stage: ['regular'] }, ageReached: 'starAt', counters: { starTries: { max: 1 } }, flags: { not: ['inService'] } },
    text: ['대표팀 명단 발표 날. 휴대폰 알림이 울릴 때마다 심장이 내려앉았다.',
      '다시 대표팀 명단 발표 날. 이번엔 휴대폰을 엎어 두고 훈련장에 나갔다.'],
    choices: [
      { label: '결과를 기다린다', incFlag: { starTries: 1 }, setFlagAge: { starAt: 2 }, check: { id: 'check_sp_star',
          onSuccess: { proStage: 'star', effects: { fame: 30, mental: 6 } },
          onFail: { effects: { mental: -2 } } } }
    ] });

  // ── 병역: 상무 (v0.11) ──
  // 남성 체육 선수는 일반 입영 대신 24세 전후에 이 이벤트로 입대한다 (메달로 면제되면 나오지 않는다)
  const NORMAL = { enlist: true, incFlag: { proNext: 2, starAt: 2, retireAt: -1 }, effects: { mental: -2 } };
  E.push({ id: 'mil_sangmu', title: '입영 통지서', ageMin: 24, ageMax: 27, route: [], forced: true, priority: 1, weight: 1, once: true,
    condition: { gender: 'm', flags: { has: ['sportsPro'], not: ['served', 'inService'] } },
    text: '시즌이 끝나자 입영 통지서가 나왔다. 국군체육부대(상무) 모집 공고도 함께 떠 있었다.',
    choices: [
      { label: '상무에 지원한다', showIf: { pro: { field: 'sports', stage: ATH } }, check: { id: 'check_sangmu',
          onSuccess: { enlist: true, setFlag: { sangmu: true }, effects: { health: 3, fame: 2 },
            milestone: { icon: '🏋️', text: '국군체육부대(상무) 입대' }, result: '군복을 입고도 매일 공을 만졌다. 경기 감각은 끊기지 않았다.' },
          onFail: Object.assign({ result: '상무 명단에 이름이 없었다. 일반 부대로 입대했다. 2년 동안 공 대신 총을 잡았다.' }, NORMAL) } },
      Object.assign({ label: '일반 부대로 입대한다', result: '훈련소 앞에서 머리를 짧게 자르며, 2년 뒤의 몸을 걱정했다.' }, NORMAL)
    ] });

  // ── 아시안게임·올림픽 (v0.11): 메달 → 명성·포상금, 아시안게임 금·올림픽 메달이면 병역 특례 ──
  // milExempt: 아직 복무하지 않은 남성은 예술·체육요원으로 병역 면제 (복무 중이면 조기 전역)
  const GAMES_COND = { pro: { field: 'sports', stage: ['regular', 'star'] },
    anyOf: [{ flags: { not: ['inService'] } }, { flags: { has: ['sangmu'] } }] };
  E.push({ id: 'sp_asiad', title: '아시안게임', ageMin: 20, ageMax: 32, route: ['sports'], weight: 9, once: true,
    condition: GAMES_COND,
    text: '아시안게임 대표팀에 뽑혔다. 선수촌 방에 태극기가 걸려 있었다.',
    choices: [
      { label: '금메달을 노린다', check: { id: 'check_sp_medal', tiers: [
          { minMargin: 4, milExempt: true, effects: { fame: 12, money: 3000, mental: 6 },
            milestone: { icon: '🥇', text: '아시안게임 금메달' }, result: '시상대 맨 위에서 애국가를 들었다.' },
          { minMargin: 0, effects: { fame: 6, money: 1000, mental: 2 },
            milestone: { icon: '🥈', text: '아시안게임 메달' }, result: '목에 건 메달이 생각보다 무거웠다. 한 계단이 아쉬웠다.' },
          { minMargin: -99, effects: { mental: -3 }, result: '메달 없이 돌아오는 비행기, 창밖만 오래 봤다.' }
        ] } },
      { label: '팀을 위해 뛴다', effects: { social: 2, fame: 3 }, result: '빛나진 않았지만 동료들이 내 이름을 먼저 불렀다.' }
    ] });
  E.push({ id: 'sp_olympics', title: '올림픽', ageMin: 21, ageMax: 32, route: ['sports'], weight: 7, once: true,
    condition: GAMES_COND,
    text: '올림픽 개막식. 수만 명의 함성 속에 입장하며 어릴 적 동네 운동장을 떠올렸다.',
    choices: [
      { label: '모든 것을 건다', check: { id: 'check_sp_olympic', tiers: [
          { minMargin: 0, milExempt: true, effects: { fame: 18, money: 5000, mental: 8 },
            milestone: { icon: '🏅', text: '올림픽 메달' }, result: '시상대에서 가족이 있는 관중석 쪽을 향해 손을 흔들었다.' },
          { minMargin: -99, effects: { mental: -4, fame: 2 }, result: '4위. 기록지에 메달과 나 사이의 거리가 숫자로 적혀 있었다.' }
        ] } }
    ] });

  // 선수 생활 이야기
  E.push({ id: 'sp_injury', title: '부상', ageMin: 20, ageMax: 40, route: ['sports'], weight: 12, once: true,
    condition: { pro: { field: 'sports', stage: ATH } },
    text: '착지하는 순간 무릎에서 소리가 났다. 들것에 실려 나가며 관중석 함성을 들었다.',
    choices: [
      { label: '재활에 전념한다', effects: { mental: -3 }, check: { id: 'check_rehab',
          onSuccess: { effects: { health: 2 }, result: '1년 만에 복귀했다.' },
          onFail: { setFlagAge: { retireAt: 1 }, effects: { health: -5 }, result: '은퇴 시기가 앞당겨졌다.' } } },
      { label: '진통제를 맞고 시즌을 마친다', effects: { health: -8, fame: 3 }, setFlagAge: { retireAt: 2 },
        result: '팀은 이겼다. 그 무릎은 다시는 예전 같지 않았다.' }
    ] });
  E.push({ id: 'sp_fa', title: 'FA 계약', ageMin: 26, ageMax: 38, route: ['sports'], weight: 10, once: true,
    condition: { pro: { field: 'sports', stage: ['regular', 'star'] } },
    text: '에이전트가 계약서 두 장을 내밀었다. 하나는 고향 팀, 하나는 돈을 더 주는 팀이었다.',
    choices: [
      { label: '돈을 더 주는 팀으로 간다', teamMove: true, effects: { money: 8000, bond: -3 }, result: '새 유니폼은 어색했지만 통장은 든든했다.' },
      { label: '고향 팀에 남는다', effects: { money: 3000, bond: 4, fame: 3 }, result: '팬들이 경기장에 "의리"라고 쓴 현수막을 걸었다.' }
    ] });
  // ── v0.94: 선수 생활 이벤트 ──
  const PLAY = ['regular', 'star'];
  E.push({ id: 'sp_first_record', title: '첫 기록', ageMin: 18, ageMax: 30, route: ['sports'], weight: 14, once: true,
    condition: { pro: { field: 'sports', stage: ATH } },
    text: '프로 첫 기록이 나온 날, 전광판에 내 이름이 크게 떴다. 공은 구단 직원이 챙겨 주었다.',
    choices: [
      { label: '기념구를 부모님께 보낸다', effects: { bond: 4, mental: 2 }, result: '택배를 받은 엄마가 사진을 찍어 가족 단톡방에 올렸다.' },
      { label: '라커에 걸어 두고 다음 경기를 준비한다', effects: { health: 1, mental: 2 }, result: '그날 밤 하이라이트 영상을 열 번쯤 돌려 봤다.' }
    ] });
  E.push({ id: 'sp_trade', title: '트레이드', ageMin: 21, ageMax: 36, route: ['sports'], weight: 10, once: true,
    condition: { pro: { field: 'sports', stage: ATH } },
    text: '훈련을 마치고 나오는데 단장이 불렀다. "트레이드가 결정됐어. 내일부터 저쪽 팀이야."',
    choices: [
      { label: '새 팀에서 다시 증명한다', teamMove: true, effects: { mental: -2, health: 1 }, result: '짐을 싸며 라커 이름표를 떼었다. 새 팀 동료들이 박수로 맞아 주었다.' },
      { label: '정든 팬들에게 인사 글을 남기고 떠난다', teamMove: true, effects: { bond: 3, mental: -1 }, result: '"고마웠습니다"라는 글에 댓글이 수천 개 달렸다.' }
    ] });
  E.push({ id: 'sp_salary', title: '연봉 협상', ageMin: 21, ageMax: 38, route: ['sports'], weight: 10, once: true,
    condition: { pro: { field: 'sports', stage: PLAY } },
    text: '구단이 내민 연봉 계약서의 숫자는 기대보다 한 자리 작아 보였다.',
    choices: [
      { label: '구단 제시액에 사인한다', effects: { money: 1000, mental: -1 }, result: '협상은 십 분 만에 끝났다. 대신 남은 시즌에 집중하기로 했다.' },
      { label: '연봉 조정을 신청한다', check: { id: 'check_sp_salary',
          onSuccess: { effects: { money: 3000, mental: 3 } }, onFail: { effects: { money: 800, mental: -2 } } } }
    ] });
  E.push({ id: 'sp_allstar', title: '올스타 팬 투표', ageMin: 20, ageMax: 38, route: ['sports'], weight: 8, once: true,
    condition: { pro: { field: 'sports', stage: PLAY } },
    text: '올스타 팬 투표 중간 집계에 내 이름이 포지션 2위로 올라 있었다.',
    choices: [
      { label: 'SNS에 투표를 부탁한다', effects: { fame: 4, social: 2 }, result: '팬들이 만든 투표 독려 영상이 돌았다. 결국 1위로 올스타전에 나갔다.' },
      { label: '경기력으로 보여 준다', effects: { fame: 2, health: 1 }, result: '2위로 끝났지만 감독 추천으로 올스타전 벤치에 앉았다.' }
    ] });
  E.push({ id: 'sp_captain', title: '주장 완장', ageMin: 27, ageMax: 38, route: ['sports'], weight: 8, once: true,
    condition: { pro: { field: 'sports', stage: PLAY } },
    text: '감독이 새 시즌 주장 완장을 내밀었다. "후배들이 너를 보고 있어."',
    choices: [
      { label: '주장을 맡는다', effects: { social: 3, mental: -2, fame: 2 }, result: '경기보다 회의가 더 길어진 날도 있었다. 그래도 팀 분위기는 좋아졌다.' },
      { label: '경기에만 집중하겠다고 고사한다', effects: { health: 1, mental: 1 }, result: '감독은 잠시 웃더니 다른 선수에게 완장을 건넸다.' }
    ] });
  E.push({ id: 'sp_derby', title: '라이벌전', ageMin: 19, ageMax: 38, route: ['sports'], weight: 8, once: true,
    condition: { pro: { field: 'sports', stage: PLAY } },
    text: '시즌 마지막 라이벌전. 경기장이 매진되었고 응원가가 경기 전부터 울렸다.',
    choices: [
      { label: '몸을 아끼지 않는다', effects: { fame: 4, health: -2 }, result: '마지막 순간 결정적인 장면을 만들었다. 다음 날 신문 1면이었다.' },
      { label: '평소처럼 침착하게 간다', effects: { mental: 2, fame: 1 }, result: '큰 실수 없이 경기를 마쳤다. 감독이 어깨를 두드렸다.' }
    ] });
  E.push({ id: 'sp_overseas', title: '해외 진출 제안', ageMin: 23, ageMax: 31, route: ['sports'], weight: 8, once: true,
    condition: { pro: { field: 'sports', stage: ['star'] } },
    text: '해외 리그 스카우트가 경기장을 찾았다는 기사가 났다. 에이전트의 전화가 쉬지 않았다.',
    choices: [
      { label: '해외 리그에 도전한다', check: { id: 'check_sp_overseas',
          onSuccess: { teamMove: '해외 리그 구단', setFlag: { overseas: true }, effects: { fame: 12, money: 10000, bond: -3 } },
          onFail: { effects: { mental: -2, fame: 2 } } } },
      { label: '국내에 남아 팀의 상징이 된다', effects: { fame: 3, bond: 3 }, result: '팬들이 "영원한 우리 선수"라는 걸개를 걸었다.' }
    ] });
  // v0.97: 종목별 기록 경쟁 — 홈런왕·득점왕·트리플더블·블로킹
  E.push({ id: 'sp_record_baseball', title: '홈런 경쟁', ageMin: 21, ageMax: 36, route: ['sports'], weight: 18, once: true,
    condition: { pro: { field: 'sports', stage: ['regular', 'star'] }, flagIs: { sport: 'baseball' } },
    text: '시즌 마지막 열 경기. 홈런 1위와 내 차이는 두 개였다. 기자들이 경기마다 숫자를 세기 시작했다.',
    choices: [
      { label: '마지막까지 큰 스윙을 한다', check: { id: 'check_sp_kingBaseball', onSuccess: { setFlag: { kingBaseball: true }, effects: { fame: 8, mental: 4 } }, onFail: { effects: { fame: 2, health: -1 } } } },
      { label: '팀 승리에 맞춰 짧게 친다', effects: { social: 2, bond: 2 }, result: '경기가 끝나고 동료들이 하나둘 어깨를 쳤다.' }
    ] });
  E.push({ id: 'sp_record_soccer', title: '득점왕 경쟁', ageMin: 21, ageMax: 36, route: ['sports'], weight: 18, once: true,
    condition: { pro: { field: 'sports', stage: ['regular', 'star'] }, flagIs: { sport: 'soccer' } },
    text: '리그 마지막 라운드. 득점 1위와 나는 한 골 차였다. 감독이 페널티킥 키커를 나로 바꿨다.',
    choices: [
      { label: '끝까지 골문을 노린다', check: { id: 'check_sp_kingSoccer', onSuccess: { setFlag: { kingSoccer: true }, effects: { fame: 8, mental: 4 } }, onFail: { effects: { fame: 2, health: -1 } } } },
      { label: '동료에게 더 좋은 기회를 내준다', effects: { social: 2, bond: 2 }, result: '경기가 끝나고 동료들이 하나둘 어깨를 쳤다.' }
    ] });
  E.push({ id: 'sp_record_basketball', title: '트리플더블', ageMin: 21, ageMax: 36, route: ['sports'], weight: 18, once: true,
    condition: { pro: { field: 'sports', stage: ['regular', 'star'] }, flagIs: { sport: 'basketball' } },
    text: '3쿼터가 끝났을 때 득점·리바운드·어시스트가 모두 두 자릿수 바로 앞이었다. 벤치가 술렁였다.',
    choices: [
      { label: '기록을 노리고 4쿼터에 나선다', check: { id: 'check_sp_kingBasketball', onSuccess: { setFlag: { kingBasketball: true }, effects: { fame: 8, mental: 4 } }, onFail: { effects: { fame: 2, health: -1 } } } },
      { label: '승부가 기울었으니 후배에게 시간을 준다', effects: { social: 2, bond: 2 }, result: '경기가 끝나고 동료들이 하나둘 어깨를 쳤다.' }
    ] });
  E.push({ id: 'sp_record_volleyball', title: '블로킹 1위 경쟁', ageMin: 21, ageMax: 36, route: ['sports'], weight: 18, once: true,
    condition: { pro: { field: 'sports', stage: ['regular', 'star'] }, flagIs: { sport: 'volleyball' } },
    text: '정규 리그 막바지, 블로킹 1위와 세트당 0.02개 차이였다. 상대 공격수 영상만 밤새 돌려 봤다.',
    choices: [
      { label: '네트 앞을 끝까지 지킨다', check: { id: 'check_sp_kingVolleyball', onSuccess: { setFlag: { kingVolleyball: true }, effects: { fame: 8, mental: 4 } }, onFail: { effects: { fame: 2, health: -1 } } } },
      { label: '무리하지 않고 팀 수비에 맞춘다', effects: { social: 2, bond: 2 }, result: '경기가 끝나고 동료들이 하나둘 어깨를 쳤다.' }
    ] });
  E.push({ id: 'sp_mvp', title: '시즌 MVP 후보', ageMin: 22, ageMax: 36, route: ['sports'], weight: 8, once: true,
    condition: { pro: { field: 'sports', stage: PLAY } },
    text: '시즌이 끝나고 MVP 후보 세 명이 발표되었다. 그중 하나가 나였다.',
    choices: [
      { label: '시상식에 간다', check: { id: 'check_sp_mvp',
          onSuccess: { setFlag: { seasonMvp: true }, effects: { fame: 10, mental: 4, money: 1000 } },
          onFail: { effects: { fame: 3, mental: 1 } } } }
    ] });
  E.push({ id: 'sp_bench', title: '벤치의 시간', ageMin: 30, ageMax: 38, route: ['sports'], weight: 8, once: true,
    condition: { pro: { field: 'sports', stage: ['regular'] } },
    text: '개막 명단 발표. 내 자리에 스물두 살 신인의 이름이 있었다.',
    choices: [
      { label: '주전 경쟁을 다시 한다', check: { id: 'check_sp_bench',
          onSuccess: { effects: { fame: 3, health: -1, mental: 3 } }, onFail: { effects: { mental: -2 } } } },
      { label: '출전 기회를 찾아 이적한다', teamMove: true, effects: { mental: 1 }, result: '새 팀 감독은 "경험이 필요하다"며 나를 선발로 냈다.' },
      { label: '벤치에서 후배를 돕는다', effects: { social: 3, bond: 2 }, result: '신인이 결승점을 낸 날, 제일 먼저 뛰어나가 안아 준 게 나였다.' }
    ] });
  E.push({ id: 'sp_young_fan', title: '어린 팬의 편지', ageMin: 19, ageMax: 40, route: ['sports'], weight: 6, once: true,
    condition: { pro: { field: 'sports', stage: ATH } },
    text: '구단 사무실로 삐뚤빼뚤한 글씨의 편지가 왔다. "커서 선수님처럼 될 거예요."',
    choices: [
      { label: '사인볼과 답장을 보낸다', effects: { mental: 3, bond: 2 }, result: '몇 주 뒤 그 아이가 사인볼을 들고 관중석에 앉아 있었다.' },
      { label: '편지를 라커에 붙여 둔다', effects: { mental: 2 }, result: '힘든 날마다 그 글씨를 한 번씩 봤다.' }
    ] });

  E.push({ id: 'sp_slump', title: '슬럼프', ageMin: 20, ageMax: 40, route: ['sports'], weight: 8, once: true,
    condition: { pro: { field: 'sports', stage: ATH } },
    text: '열 경기째 기록이 없었다. 기사 댓글창을 여는 손가락이 떨렸다.',
    choices: [
      { label: '심리 상담을 받는다', effects: { mental: 6, money: -200 }, result: '"잘해야 한다"는 말을 내려놓는 법을 배웠다.' },
      { label: '훈련량을 두 배로 늘린다', effects: { health: -3, mental: -2 }, result: '몸은 지쳤지만 감각이 조금씩 돌아왔다.' }
    ] });

  // 은퇴 (34세 전후, 부상이면 더 일찍)
  E.push({ id: 'sp_retire', title: '은퇴', ageMin: 20, ageMax: 45, route: ['sports'], forced: true, weight: 1, once: false,
    condition: { pro: { field: 'sports', stage: ATH }, ageReached: 'retireAt', flags: { not: ['proPivotNow'] } },
    text: ['몸이 예전 같지 않았다. 후배들의 스피드를 따라가기가 점점 벅찼다.',
      '한 시즌을 더 뛰었다. 경기가 끝난 다음 날 아침이 점점 길어졌다.'],
    choices: [
      { label: '은퇴를 받아들인다', setFlag: { proPivotNow: true }, next: ['sp_jersey', 'sp_pivot'], effects: { mental: 2 },
        result: '은퇴식 날, 관중석에서 가족이 손을 흔들었다.' },
      { label: '1년만 더 뛴다', showIf: { counters: { retireDelay: { max: 0 } } }, incFlag: { retireDelay: 1 }, setFlagAge: { retireAt: 1 },
        effects: { health: -3 }, result: '마지막 시즌이라고 생각하니 공 하나하나가 소중했다.' }
    ] });
  // v0.96: 한 구단의 상징 — 은퇴하는 날 영구결번식 (원클럽 스타만)
  E.push({ id: 'sp_jersey', title: '영구결번식', ageMin: 20, ageMax: 50, route: ['sports'], weight: 1, once: true,
    condition: { flags: { has: ['retiredNumberDue', 'proPivotNow'] } },
    text: '은퇴 경기가 끝나고 전광판이 꺼졌다. 다시 불이 켜지자 경기장 가운데에 내 등번호가 걸린 액자가 서 있었다. 구단이 이 번호를 다시는 쓰지 않기로 했다고 했다.',
    choices: [
      { label: '관중석을 한 바퀴 돌며 인사한다', jersey: true, effects: { fame: 8, mental: 5, bond: 3 }, next: 'sp_pivot',
        result: '마지막 바퀴는 걷는 것보다 우는 시간이 더 길었다.' },
      { label: '가족을 그라운드로 부른다', jersey: true, effects: { fame: 6, bond: 6, mental: 4 }, next: 'sp_pivot',
        result: '아이가 액자 속 번호를 손가락으로 따라 그렸다.' }
    ] });
  // 은퇴·방출 뒤의 길
  const DONE = { proPivotNow: false };
  E.push({ id: 'sp_pivot', title: '은퇴 이후', ageMin: 19, ageMax: 50, route: ['sports'], forced: true, weight: 1, once: true,
    condition: { pro: { field: 'sports', stage: ATH }, flags: { has: ['proPivotNow'] } },
    text: '운동만 하고 살아온 시간이었다. 이제 무엇을 할까?',
    choices: [
      { label: '코치로 남는다', proStage: 'coach', setFlag: DONE, setFlagAge: { managerAt: 5 }, effects: { social: 2 },
        result: '후배들에게 "그때 나는 이렇게 했다"는 말을 아끼려 애썼다.' },
      { label: '입시 체육학원을 연다', proStage: 'academy', setFlag: DONE, effects: { money: -2000, social: 2 },
        result: '체대 입시를 준비하는 아이들이 하나둘 찾아왔다.' },
      { label: '해설위원에 도전한다', setFlag: DONE, check: { id: 'check_caster',
          onSuccess: { proStage: 'caster', effects: { fame: 5 } },
          onFail: { proStage: 'coach', setFlagAge: { managerAt: 5 }, result: '마이크 대신 호루라기를 잡았다. 유소년 팀 코치가 되었다.' } } },
      // v1.45: 국가대표였으면 예능에서 부른다
      { label: '예능에 나가 방송인이 된다', lockedIf: { pro: { field: 'sports', stage: ['rookie', 'regular'] } }, lockedReason: '예능에서 찾을 만큼 얼굴이 알려지지 않았다',
        setFlag: DONE, check: { id: 'check_talk',
          onSuccess: { musicStage: 'broadcaster', setFlag: { bcFrom: 'athlete' }, effects: { fame: 5 }, result: '첫 방송에서 은퇴 소감보다 라면 끓이는 장면이 더 길게 나갔다. 다음 주에도 불렀다.' },
          onFail: { proStage: 'coach', setFlagAge: { managerAt: 5 }, result: '두 번째 섭외는 오지 않았다. 유소년 팀 코치가 되었다.' } } },
      { label: '운동을 내려놓고 일을 찾는다', changeRoute: 'survival', setFlag: Object.assign({ proPivot: 'sports' }, DONE), effects: { mental: -3 },
        result: '이력서 경력란에 무엇을 써야 할지 한참 고민했다.' }
    ] });
  // 코치 → 감독
  E.push({ id: 'sp_manager', title: '감독 제의', ageMin: 30, ageMax: 65, route: ['sports'], forced: true, weight: 1, once: false,
    // v1.54: 예전엔 평생 한 번. 4년마다 다시, 세 번까지 (게임 값, 게임 감독과 같은 규칙)
    condition: { pro: { field: 'sports', stage: ['coach'] }, ageReached: 'managerAt', counters: { managerTries: { max: 2 } }, flags: { not: ['inService', 'unknown'] } },
    text: ['구단 단장이 저녁을 먹자고 했다. 감독 자리가 비었다는 소문이 돌고 있었다.',
      '감독 자리가 다시 비었다. 단장이 고른 식당은 지난번과 같은 곳이었다.',
      '또 한 번 감독 이야기가 나왔다. 이번에는 선수들이 먼저 단장을 찾아갔다고 했다.'],
    choices: [
      { label: '감독 면접을 본다', incFlag: { managerTries: 1 }, setFlagAge: { managerAt: 4 }, check: { id: 'check_manager',
          onSuccess: { proStage: 'manager', effects: { fame: 10, mental: 3 } },
          onFail: { effects: { mental: -2 } } } },
      { label: '지금 자리가 좋다', incFlag: { managerTries: 1 }, setFlagAge: { managerAt: 4 }, effects: { mental: 2, bond: 2 }, result: '선수들과 함께 뛰는 코치가 더 좋았다.' }
    ] });
  E.push({ id: 'sp_kid', title: '눈에 띄는 아이', ageMin: 30, ageMax: 70, route: ['sports'], weight: 8, once: true,
    condition: { pro: { field: 'sports', stage: ['coach', 'academy', 'manager'] } },
    text: '훈련이 끝나고도 혼자 남아 연습하는 아이가 있었다. 낡은 운동화 밑창이 벌어져 있었다.',
    choices: [
      { label: '새 운동화를 사 준다', effects: { money: -30, bond: 4, mental: 3 }, result: '몇 년 뒤, 그 아이가 드래프트에서 이름이 불렸다.' },
      { label: '장학 제도를 알아봐 준다', effects: { social: 2, bond: 3 }, result: '서류를 함께 쓰느라 저녁이 늦어졌다.' }
    ] });
})(window.GAME_DATA.events);
