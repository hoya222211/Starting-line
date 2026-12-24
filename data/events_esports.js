// 게임(e스포츠) 루트 이벤트 (기획서 7-4-2, v0.10): 아카데미 → 준프로 → 프로(1군) → 우승 스타 → 은퇴(26세 전후) → 코치·감독·스트리머·해설
(function (E) {
  const ATH = window.GAME_DATA.pro.fields.esports.athleteStages;

  // 아카데미 (게임 랭크·랭커 도전 계획이고 반응이 좋으면 15~17세에 반드시 한 번)
  // 아카데미는 돈이 든다: 빠듯하면 잠기지만 혼자 랭크를 올리는 길은 열려 있다 (테스트 보너스가 없다)
  E.push({ id: 'es_academy', title: '프로게이머 아카데미', ageMin: 15, ageMax: 17, route: [], forced: true, weight: 1, once: true,
    condition: { plan: ['mid_game', 'hi_game'], reflex: { min: 35 }, flags: { not: ['esTried', 'proField'] } },
    text: '랭킹 상위권에 오르자 프로게이머 아카데미에서 쪽지가 왔다. "테스트 준비반, 들어오실래요?"',
    choices: [
      { label: '아카데미에 들어간다', lockedIf: { wealth: ['poor'] }, lockedReason: '아카데미 수강료를 낼 형편이 아니었다',
        setFlag: { esTried: 'academy' }, setFlagAge: { tryoutAt: 1 }, effects: { reflex: 3, study: -2 },
        result: '방과 후마다 아카데미 연습실로 갔다. 코치가 내 플레이를 한 판씩 짚어 주었다.' },
      { label: '혼자 랭크를 올린다', setFlag: { esTried: 'solo' }, setFlagAge: { tryoutAt: 1 }, effects: { reflex: 2, health: -1 },
        result: '프로 경기 영상을 보며 혼자 따라 했다.' },
      { label: '게임은 취미로 남긴다', setFlag: { esTried: 'no' }, effects: { study: 1 }, result: '로그아웃 버튼을 누르는 손이 잠깐 머뭇거렸다.' }
    ] });
  // v0.12: PC방에서 눈에 띈다 (반응이 높거나 반응속도 재능). 받아들이면 '게임 랭크 올리기' 계획으로 → 아카데미 쪽지
  E.push({ id: 'es_scout', title: 'PC방의 소문', ageMin: 14, ageMax: 15, route: [], weight: 9, once: true,
    condition: { plan: ['mid_academy', 'mid_sports', 'mid_default'], flags: { not: ['esTried', 'proField'] },
      anyOf: [{ reflex: { min: 50 } }, { hiddenTalent: ['reflex'] }] },
    text: '친구들과 간 PC방에서 옆자리 형이 내 화면을 보더니 물었다. "너 랭크 몇이야? 손이 엄청 빠르네."',
    choices: [
      { label: '랭크를 제대로 올려 본다', setPlan: 'mid_game', revealTalent: 'reflex', effects: { reflex: 3, study: -1 },
        result: '그날 밤 처음으로 랭크 게임 버튼을 눌렀다.' },
      { label: '그냥 친구들이랑 노는 걸로', effects: { social: 1, bond: 1 }, result: '컵라면을 나눠 먹으며 한 판 더 했다.' }
    ] });

  // 준프로 입단 테스트 (아카데미·혼자 연습 다음 해, 2번까지, 18세까지)
  const TRY = { onSuccess: { startPro: { field: 'esports', stage: 'semi' }, effects: { mental: 5, fame: 2 } },
    onFail: { setFlagAge: { tryoutAt: 1 }, effects: { mental: -3 } } };
  // v0.97: 이적 제안 (다른 팀으로 옮기면 원팀 기록은 처음부터)
  E.push({ id: 'es_offer', title: '이적 제안', ageMin: 18, ageMax: 27, route: ['esports'], weight: 10, once: true,
    condition: { pro: { field: 'esports', stage: ['pro', 'star'] } },
    text: '스토브리그가 열리자 다른 팀 단장에게서 메시지가 왔다. "연봉 두 배, 주전 보장."',
    choices: [
      { label: '새 팀으로 옮긴다', teamMove: true, effects: { money: 2000, bond: -2 }, result: '새 팀 숙소의 모니터는 더 컸다. 첫 연습 경기에서 옛 동료들과 마주쳤다.' },
      { label: '지금 팀과 재계약한다', effects: { bond: 3, mental: 2 }, result: '팬들이 "끝까지 함께"라는 응원 문구를 경기장에 걸었다.' }
    ] });
  E.push({ id: 'es_tryout', title: '입단 테스트', ageMin: 16, ageMax: 18, route: [], forced: true, weight: 1, once: false,
    condition: { ageReached: 'tryoutAt', counters: { tryoutTries: { max: 1 } }, flags: { not: ['proField'] },
      anyOf: [{ flagIs: { esTried: 'academy' } }, { flagIs: { esTried: 'solo' } }] },
    text: ['프로팀 연습실. 처음 보는 고급 의자에 앉았는데 다리가 떨렸다.',
      '다시 입단 테스트. 이번엔 손목 보호대를 두 겹 감았다.'],
    choices: [
      { label: '테스트를 본다', showIf: { flagIs: { esTried: 'academy' } }, incFlag: { tryoutTries: 1 },
        check: Object.assign({ id: 'check_es_tryout', bonus: [{ label: '아카데미', value: 2 }] }, TRY) },
      { label: '테스트를 본다', showIf: { flagIs: { esTried: 'solo' } }, incFlag: { tryoutTries: 1 },
        check: Object.assign({ id: 'check_es_tryout' }, TRY) },
      { label: '공부로 돌아간다', setFlag: { esTried: 'no' }, effects: { study: 2 }, result: '키보드를 상자에 넣어 침대 밑에 밀어 두었다.' }
    ] });

  // 준프로 → 1군 (2년마다, 3번까지). 다 떨어지면 계약 해지
  E.push({ id: 'es_debut', title: '1군 콜업', ageMin: 17, ageMax: 35, route: ['esports'], forced: true, weight: 1, once: false,
    condition: { pro: { field: 'esports', stage: ['semi'] }, ageReached: 'proNext', counters: { proTries: { max: 2 } }, flags: { not: ['inService', 'proPivotNow'] } },
    text: ['1군 주전 한 명이 손목 부상으로 빠졌다. 감독이 2군 연습실 문을 열었다.',
      '1군이 연패에 빠졌다. 감독이 다시 2군 경기 기록을 넘겨 보기 시작했다.',
      '새 시즌 로스터 회의. 이번에도 내 이름이 후보 명단에 올랐다.'],
    choices: [
      { label: '기회를 잡는다', incFlag: { proTries: 1 }, check: { id: 'check_es_pro',
          onSuccess: { proStage: 'pro', effects: { fame: 8, mental: 4 } },
          onFail: { setFlagAge: { proNext: 2 }, effects: { mental: -4 } } } }
    ] });
  E.push({ id: 'es_cut', title: '계약 해지', ageMin: 18, ageMax: 35, route: ['esports'], forced: true, weight: 1, once: true,
    condition: { pro: { field: 'esports', stage: ['semi'] }, counters: { proTries: { min: 3 } } },
    text: '시즌이 끝나고 팀에서 연락이 왔다. 재계약은 없다고 했다. 숙소 짐은 상자 두 개였다.',
    choices: [
      { label: '다음 길을 찾는다', setFlag: { proPivotNow: true }, next: 'es_pivot', effects: { mental: -4 }, result: '마지막으로 연습실 의자를 한 번 쓸어 보았다.' }
    ] });
  // 1군 → 우승 스타 (3년 뒤, 2번까지)
  E.push({ id: 'es_star', title: '결승 무대', ageMin: 18, ageMax: 35, route: ['esports'], forced: true, weight: 1, once: false,
    condition: { pro: { field: 'esports', stage: ['pro'] }, ageReached: 'starAt', counters: { starTries: { max: 1 } }, flags: { not: ['inService'] } },
    text: ['리그 결승. 무대 조명이 켜지자 관중석이 응원봉 불빛으로 가득 찼다.',
      '다시 결승 무대. 이번엔 관중석의 함성이 조금 덜 낯설었다.'],
    choices: [
      { label: '마지막 세트에 나선다', incFlag: { starTries: 1 }, setFlagAge: { starAt: 2 }, check: { id: 'check_es_star',
          onSuccess: { proStage: 'star', effects: { fame: 30, mental: 6 } },
          onFail: { effects: { mental: -3 } } } }
    ] });

  // 선수 생활 이야기
  E.push({ id: 'es_comments', title: '악플', ageMin: 17, ageMax: 35, route: ['esports'], weight: 10, once: true,
    condition: { pro: { field: 'esports', stage: ATH } },
    text: '진 경기 다음 날, 내 이름이 검색어에 올라 있었다. 좋은 이유는 아니었다.',
    choices: [
      { label: '휴대폰을 끄고 연습한다', effects: { mental: -2, reflex: 2 }, result: '다음 경기 MVP 인터뷰에서 짧게 웃었다.' },
      { label: '심리 상담을 받는다', effects: { mental: 5 }, result: '"화면 밖의 나도 나"라는 말을 공책에 적었다.' }
    ] });
  E.push({ id: 'es_world', title: '국제 대회', ageMin: 18, ageMax: 35, route: ['esports'], weight: 10, once: true,
    condition: { pro: { field: 'esports', stage: ['pro', 'star'] } },
    text: '해외 대회 출국 날, 공항에 팬들이 플래카드를 들고 나와 있었다.',
    choices: [
      { label: '전력을 다한다', effects: { fame: 6, health: -2 }, result: '낯선 도시의 경기장에서 우리 팀 이름이 울려 퍼졌다.' },
      { label: '팀원들을 다독인다', effects: { social: 3, bond: 2 }, result: '시차 때문에 잠 못 드는 막내와 새벽까지 이야기했다.' }
    ] });
  E.push({ id: 'es_wrist', title: '손목 통증', ageMin: 18, ageMax: 35, route: ['esports'], weight: 8, once: true,
    condition: { pro: { field: 'esports', stage: ATH } },
    text: '마우스를 쥘 때마다 손목이 시큰거렸다. 의사는 쉬라고 했다.',
    choices: [
      { label: '한 시즌 쉰다', effects: { health: 3, fame: -2 }, result: '쉬는 동안 다른 선수들의 경기를 분석했다.' },
      { label: '테이핑하고 계속 뛴다', setFlagAge: { retireAt: 1 }, effects: { health: -4, fame: 3 }, result: '은퇴가 한 해 앞당겨졌다.' }
    ] });

  // 은퇴 (26세 전후)
  E.push({ id: 'es_retire', title: '은퇴', ageMin: 18, ageMax: 40, route: ['esports'], forced: true, weight: 1, once: false,
    condition: { pro: { field: 'esports', stage: ATH }, ageReached: 'retireAt', flags: { not: ['proPivotNow', 'inService'] } },
    text: ['반응 속도 측정 수치가 처음으로 떨어졌다. 열일곱 살 신인이 내 기록을 넘었다.',
      '한 시즌을 더 버텼다. 연습이 끝나면 손목에 얼음찜질을 하는 시간이 길어졌다.'],
    choices: [
      { label: '은퇴를 발표한다', setFlag: { proPivotNow: true }, next: ['pg_last_seat', 'es_pivot'], effects: { mental: 2 },
        result: '은퇴 방송에서 팬들의 채팅이 끝없이 올라갔다.' },
      { label: '1년만 더 한다', showIf: { counters: { retireDelay: { max: 0 } } }, incFlag: { retireDelay: 1 }, setFlagAge: { retireAt: 1 },
        effects: { mental: -2 }, result: '마지막 시즌, 경기 하나하나를 녹화해 두었다.' }
    ] });
  const DONE = { proPivotNow: false };
  E.push({ id: 'es_pivot', title: '은퇴 이후', ageMin: 18, ageMax: 45, route: ['esports'], forced: true, weight: 1, once: false,   // v1.64: 복귀했다가 다시 은퇴할 수 있다
    condition: { pro: { field: 'esports', stage: ATH }, flags: { has: ['proPivotNow'] } },
    text: '게임만 하고 살아온 시간이었다. 이제 무엇을 할까?',
    choices: [
      { label: '코치로 남는다', proStage: 'coach', setFlag: DONE, setFlagAge: { managerAt: 4 }, effects: { social: 2 },
        result: '어린 선수들의 실수를 보며 예전의 나를 봤다.' },
      { label: '스트리머가 된다', setFlag: DONE, check: { id: 'check_stream',
          onSuccess: { proStage: 'streamer', effects: { fame: 8 } },
          onFail: { proStage: 'coach', setFlagAge: { managerAt: 4 }, result: '방송 시청자는 스무 명 남짓이었다. 결국 팀 코치 제안을 받아들였다.' } } },
      { label: '해설에 도전한다', setFlag: DONE, check: { id: 'check_caster',
          onSuccess: { proStage: 'caster', effects: { fame: 5 } },
          onFail: { proStage: 'coach', setFlagAge: { managerAt: 4 }, result: '해설 대신 아마추어 팀 코치를 맡았다.' } } },
      { label: '게임을 내려놓고 일을 찾는다', changeRoute: 'survival', setFlag: Object.assign({ proPivot: 'esports' }, DONE), effects: { mental: -3 },
        result: '고졸 경력란에 "프로게이머"라고 쓰고 한참 바라봤다.' }
    ] });
  E.push({ id: 'es_manager', title: '감독 제의', ageMin: 24, ageMax: 60, route: ['esports'], forced: true, weight: 1, once: false,
    // v1.48: 예전엔 평생 한 번. 4년마다 다시, 세 번까지 (게임 값)
    condition: { pro: { field: 'esports', stage: ['coach'] }, ageReached: 'managerAt', counters: { managerTries: { max: 2 } }, flags: { not: ['inService', 'unknown'] } },
    text: ['구단에서 새 시즌 감독을 맡아 달라고 했다. 그동안 모신 감독님들의 얼굴이 떠올랐다.',
      '감독 자리가 다시 비었다. 구단 사무실의 의자에 앉자 지난번 면접 때의 긴장이 되살아났다.',
      '또 한 번 감독 이야기가 나왔다. 이번에는 선수들이 먼저 내 이름을 적어 냈다고 했다.'],
    choices: [
      { label: '감독을 맡는다', incFlag: { managerTries: 1 }, setFlagAge: { managerAt: 4 }, check: { id: 'check_manager',
          onSuccess: { proStage: 'manager', effects: { fame: 8, mental: 3 } },
          onFail: { effects: { mental: -2 } } } },
      { label: '코치 자리가 좋다', incFlag: { managerTries: 1 }, setFlagAge: { managerAt: 4 }, effects: { mental: 2 }, result: '선수들 곁에서 같이 리플레이를 보는 게 좋았다.' }
    ] });
})(window.GAME_DATA.events);
