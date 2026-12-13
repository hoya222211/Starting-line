// 음악 루트 이벤트 (기획서 7-4, v0.8): 오디션 → 연습생 → 데뷔 평가 → 활동(컴백·히트) → 나이 압박 → 전향
// startMusic: 연습생이 된다, musicStage: 음악 일의 단계가 바뀐다, setFlagAge: { 플래그: n } → 지금 나이 + n
(function (E) {
  // 성인 오디션 (20~26세, 아직 직장이 없을 때)
  E.push({ id: 'mu_audition_adult', title: '오디션 공고', ageMin: 20, ageMax: 26, route: [], weight: 5, once: true,
    condition: { jobKind: ['none', 'survival'], sense: { min: 35 }, flags: { not: ['musicTrainee', 'musicPivot'] } },
    text: '알바가 끝나고 버스 정류장에서 기획사 오디션 공고를 봤다. 나이 제한은 아슬아슬하게 맞았다.',
    choices: [
      { label: '오디션을 본다', check: { id: 'check_music_audition',
          onSuccess: { startMusic: true, effects: { fame: 5 } },
          onFail: { effects: { mental: -4 } } } },
      { label: '노래는 취미로 남긴다', effects: { mental: 1 }, result: '그날 밤 노래방에서 혼자 두 시간을 불렀다.' }
    ] });

  // '음악 활동' 계획을 고른 청년에게는 오디션 기회가 반드시 한 번 온다
  E.push({ id: 'mu_audition_plan', title: '공개 오디션', ageMin: 21, ageMax: 27, route: [], forced: true, weight: 1, once: true,
    condition: { plan: ['yo_music'], jobKind: ['none', 'survival'], flags: { not: ['musicTrainee', 'musicPivot', 'inService', 'retaking'] } },
    text: '합주실 사장님이 전단지 한 장을 건넸다. "이번 공개 오디션, 너 나가 봐."',
    choices: [
      { label: '오디션을 본다', check: { id: 'check_music_audition',
          onSuccess: { startMusic: true, effects: { fame: 5 } },
          onFail: { effects: { mental: -4 } } } },
      { label: '아직 준비가 덜 됐다', effects: { sense: 1 }, result: '전단지를 합주실 벽에 붙여 두었다.' }
    ] });

  // ── 아이돌로 가는 길 (v0.42) ──
  const NOT_YET = { not: ['musicTrainee', 'musicPivot', 'proField'] };
  // 길거리 캐스팅: 외모 재능이 있으면 (드러나지 않았어도) 14~22세에 가끔
  E.push({ id: 'mu_street_cast', title: '길거리 캐스팅', ageMin: 14, ageMax: 22, route: [], weight: 4, once: true,
    condition: { hiddenTalent: ['looks'], jobKind: ['none', 'survival'], flags: NOT_YET },
    text: '학원 앞 횡단보도에서 누군가 명함을 내밀었다. "기획사에서 나왔어요. 혹시 연예 쪽에 관심 있어요?"',
    choices: [
      { label: '연습생 테스트를 받아 본다', revealTalent: 'looks', check: { id: 'check_cast_test',
          onSuccess: { startMusic: true, effects: { fame: 5, mental: 3 } },
          onFail: { effects: { mental: -2 }, result: '테스트는 떨어졌지만, 그날 받은 명함은 오래 지갑에 있었다.' } } },
      { label: '명함만 받고 지나간다', revealTalent: 'looks', effects: { mental: 2, social: 1 },
        result: '집에 와서 거울을 한 번 더 봤다.' }
    ] });
  // 초등학생 엔터사 오디션: 외모 재능이 있는 아이에게 (v0.43: 외모만 있어도. 춤·음감이 있으면 판정 가점)
  E.push({ id: 'mu_kid_audition', title: '어린이 오디션', ageMin: 9, ageMax: 13, route: [], weight: 4, once: true,
    condition: { hiddenTalent: ['looks'], flags: NOT_YET },
    text: '학교 장기자랑 사진이 동네 단톡방에 돌았다. 며칠 뒤, 엔터테인먼트 회사에서 부모님께 연락이 왔다.',
    choices: [
      { label: '오디션을 본다', revealTalent: ['looks', 'dance', 'pitch'], check: { id: 'check_kid_audition',
          onSuccess: { startMusic: true, effects: { fame: 3, mental: 2 } },
          onFail: { effects: { mental: -2 } } } },
      { label: '부모님이 "아직 어리다"며 거절한다', revealTalent: ['looks', 'dance', 'pitch'], effects: { bond: 2 },
        result: '그날 저녁, 거실 거울 앞에서 장기자랑을 혼자 다시 해 봤다.' }
    ] });
  // 외모 재능이 드러나는 어린 시절 장면
  E.push({ id: 'mu_photo_studio', title: '사진관 진열장', ageMin: 5, ageMax: 12, route: [], weight: 3, once: true,
    condition: { hiddenTalent: ['looks'] },
    text: '가족사진을 찍은 동네 사진관 사장님이 진열장에 사진을 걸어도 되겠냐고 물었다.',
    choices: [
      { label: '걸어도 된다고 한다', revealTalent: 'looks', effects: { social: 2, mental: 1 }, result: '등굣길마다 진열장 앞을 일부러 지나갔다.' },
      { label: '부끄러워서 싫다고 한다', revealTalent: 'looks', effects: { mental: 1 }, result: '사장님은 웃으며 사진을 봉투에 넣어 주었다.' }
    ] });

  // 데뷔 평가 (연습생, 평가 나이가 되면 반드시)
  E.push({ id: 'mu_debut', title: '데뷔 평가', ageMin: 16, ageMax: 40, route: [], forced: true, weight: 1, once: false,
    condition: { musicStage: ['trainee'], ageReached: 'debutAt', counters: { debutTries: { max: 2 } }, flags: { not: ['pivotNow', 'inService'] } },
    text: ['월말 평가 날. 연습실 거울 앞에 선 동기들의 얼굴이 하얗게 질려 있었다.',
      '다시 평가 날. 지난번에 지적받은 부분만 수백 번 연습했다.',
      '평가실 문 앞에서 이름이 불리기를 기다렸다. 함께 들어온 동기 몇은 이미 회사를 떠났다.'],
    choices: [
      { label: '평가 무대에 선다', incFlag: { debutTries: 1 }, check: { id: 'check_music_debut',
          onSuccess: { musicStage: 'debut', setFlagAge: { comebackAt: 2, contractAt: 7, viralFrom: 3 }, effects: { fame: 15, mental: 5 } },
          onFail: { setFlagAge: { debutAt: 2 }, effects: { mental: -5 } } } },
      { label: '연습생을 그만둔다', setFlag: { pivotNow: true }, next: 'mu_pivot', effects: { mental: -2 },
        result: '숙소 짐을 싸는 데 한 시간도 걸리지 않았다.' }
    ] });

  // 컴백 (데뷔한 아이돌, 2년마다)
  E.push({ id: 'mu_comeback', title: '컴백', ageMin: 17, ageMax: 50, route: [], forced: true, weight: 1, once: false,
    condition: { musicStage: ['debut', 'mid', 'hot'], ageReached: 'comebackAt', flags: { not: ['pivotNow', 'inService'] } },
    // 컴백 뒤 활동기: 그해의 한 장면이 이어진다 (v0.82)
    then: ['mu_festival', 'mu_local_event', 'mu_settlement', 'mu_variety', 'mu_fansign', 'mu_first_win', 'mu_rumor', 'mu_world_tour', 'mu_award', 'mu_cf', 'mu_fan_letter', 'mu_viral', 'mu_after_service'],
    text: ['새 앨범 녹음이 끝났다. 회사는 타이틀곡을 두고 회의를 세 번 했다.',
      '컴백 티저가 올라갔다. 댓글 창을 새로고침하는 손이 멈추지 않았다.',
      '이번 곡은 직접 가사를 썼다. 녹음실에서 몇 번이나 다시 불렀다.',
      '안무 연습실 거울 앞에서 새벽 세 시를 넘겼다. 컴백이 일주일 남았다.',
      '오랜만의 앨범이었다. 쇼케이스 대기실에서 물만 몇 병을 비웠다.'],
    choices: [
      { label: '내가 쓴 곡으로 승부를 건다', setFlagAge: { comebackAt: 2 }, check: { id: 'check_music_hit',
          onSuccess: { musicUp: true, effects: { fame: 15, mental: 5 } },
          onFail: { effects: { fame: 2, mental: -3 } } } },
      { label: '회사가 고른 안전한 곡으로 간다', setFlagAge: { comebackAt: 2 }, effects: { fame: 3 },
        result: '음원 차트 중간쯤에서 조용히 내려왔다.' }
    ] });

  // 나이 압박 (30세가 넘도록 히트가 없을 때, 한 번)
  E.push({ id: 'mu_age_pressure', title: '서른의 무대', ageMin: 30, ageMax: 45, route: [], forced: true, weight: 1, once: true,
    condition: { musicStage: ['debut', 'mid'], flags: { not: ['nextAt'] } },   // v0.83: 예전 저장본만 (지금은 '그룹 다음')
    text: '음악 방송 대기실에서 신인 그룹이 깍듯하게 인사했다. 그 아이들은 나보다 열 살이 어렸다.',
    choices: [
      { label: '그래도 계속 노래한다', effects: { mental: -3, sense: 2 }, result: '작은 공연장의 객석이 반쯤 찼다. 그래도 노래했다.' },
      { label: '다른 길을 찾는다', setFlag: { pivotNow: true }, next: 'mu_pivot', result: '마지막 공연이 끝나고 무대 바닥을 한참 내려다봤다.' }
    ] });

  // 전향 (데뷔 평가 3번 탈락, 또는 스스로 그만둘 때)
  const PIVOT = { pivotNow: false, musicPivot: true };
  E.push({ id: 'mu_pivot', title: '음악 다음의 길', ageMin: 19, ageMax: 60, route: [], forced: true, weight: 1, once: true,
    condition: { jobKind: ['music'], musicStage: ['trainee', 'trainer', 'teacher', 'composer', 'creator'], anyOf: [{ musicStage: ['trainee'], counters: { debutTries: { min: 3 } } }, { flags: { has: ['pivotNow'] } }] },   // v0.79: 세 번째 평가에 붙으면 전향이 아니다
    text: '노래로 먹고사는 일은 생각보다 여러 모양이었다. 무엇을 할까?',
    choices: [
      { label: '보컬 트레이너가 된다', musicStage: 'trainer', setFlag: PIVOT, effects: { social: 2 },
        result: '첫 수강생이 고음에서 음이탈을 냈다. 예전의 내가 보였다.' },
      { label: '작곡가에 도전한다', setFlag: PIVOT, check: { id: 'check_composer',
          onSuccess: { musicStage: 'composer', effects: { fame: 5 } },
          onFail: { musicStage: 'teacher', result: '작곡 의뢰는 드물었다. 대신 학원에서 아이들을 가르쳤다.' } } },
      { label: '음악 학원 강사가 된다', musicStage: 'teacher', setFlag: PIVOT, effects: { mental: 2 },
        result: '아이들 발표회 날, 객석에서 누구보다 크게 박수를 쳤다.' },
      { label: '버스킹·영상으로 내 음악을 한다', setFlag: PIVOT, check: { id: 'check_creator',
          onSuccess: { musicStage: 'creator', effects: { fame: 10 } },
          onFail: { musicStage: 'teacher', result: '조회수는 오르지 않았다. 주중엔 학원 강의를 맡았다.' } } },
      { label: '음악을 내려놓고 일을 찾는다', changeRoute: 'survival', setFlag: PIVOT, effects: { mental: -3 },
        result: '이어폰으로 듣는 노래가 한동안 아팠다.' }
    ] });

  // ── 아이돌 활동 (v0.82): 데뷔한 아이돌의 생활. 판정 목표치·금액은 게임 값 ──
  const IDOL = ['debut', 'mid', 'hot', 'star'];
  const ON = { not: ['pivotNow', 'inService'] };
  const CONTRACT = window.GAME_DATA.stats.society.idolContract;
  E.push({ id: 'mu_festival', title: '대학 축제', ageMin: 19, ageMax: 40, route: [], weight: 16, once: true,
    condition: { musicStage: ['debut', 'mid'], flags: ON },
    text: '5월의 대학 축제. 무대 뒤 천막에서 순서를 기다리는데, 앞 무대의 함성이 땅을 울렸다.',
    choices: [
      { label: '떼창을 유도하는 곡으로 연다', effects: { fame: 3, social: 1, mental: 2 }, result: '후렴이 시작되자 운동장이 한목소리가 됐다. 그날 영상이 꽤 돌았다.' },
      { label: '앵콜 곡까지 준비해 간다', effects: { fame: 2, sense: 1, health: -1 }, result: '앵콜이 두 번 나왔다. 돌아오는 차에서 다들 곯아떨어졌다.' }
    ] });
  E.push({ id: 'mu_local_event', title: '지역 행사', ageMin: 19, ageMax: 40, route: [], weight: 12, once: true,
    condition: { musicStage: ['debut'], flags: ON },
    text: '군민 체육대회 무대. 객석 맨 앞줄은 경로당 어르신들이었고, 무대 옆에서는 경품 추첨이 한창이었다.',
    choices: [
      { label: '트로트 한 소절을 준비해 간다', effects: { social: 2, fame: 1, mental: 2 }, result: '어르신들이 박수를 치며 따라 불렀다. 경품으로 받은 쌀 한 포대를 숙소까지 들고 왔다.' },
      { label: '우리 곡으로 정면 승부한다', effects: { sense: 1, fame: 1 }, result: '반응은 조용했지만, 맨 뒤에서 응원봉 하나가 끝까지 흔들렸다.' }
    ] });
  E.push({ id: 'mu_settlement', title: '첫 정산서', ageMin: 19, ageMax: 40, route: [], weight: 18, once: true,
    condition: { musicStage: ['debut'], flags: ON },
    text: '데뷔하고 처음 받은 정산서. 맨 아래 금액은 0원이었다. 연습생 시절의 레슨비와 숙소비가 아직 남아 있다고 했다.',
    choices: [
      { label: '회사에 비용 내역을 보여 달라고 한다', check: { id: 'check_idol_settle',
          onSuccess: { effects: { money: 500, mental: 2 } }, onFail: { effects: { mental: -3 } } } },
      { label: '언젠가는 끝난다고 믿고 버틴다', effects: { mental: -2, bond: 1 }, result: '멤버들과 편의점 도시락을 나눠 먹으며 웃었다. 웃을 수밖에 없었다.' }
    ] });
  E.push({ id: 'mu_variety', title: '예능 출연', ageMin: 19, ageMax: 45, route: [], weight: 14, once: true,
    condition: { musicStage: IDOL, flags: ON },
    text: '처음으로 잡힌 예능 녹화. 작가는 "편하게, 하고 싶은 대로 하시면 돼요"라고 했다. 그 말이 제일 어려웠다.',
    choices: [
      { label: '몸을 던져 웃긴다', check: { id: 'check_idol_variety',
          onSuccess: { effects: { fame: 8, mental: 3 } }, onFail: { effects: { mental: -2 } } } },
      { label: '조용히 리액션만 한다', effects: { fame: 1 }, result: '방송에는 고개를 끄덕이는 내 모습이 몇 번 나왔다.' }
    ] });
  E.push({ id: 'mu_fansign', title: '팬사인회', ageMin: 19, ageMax: 50, route: [], weight: 14, once: true,
    condition: { musicStage: IDOL, flags: ON },
    text: '팬사인회. 한 팬이 데뷔 첫 주 음악 방송 사진을 코팅해 와서 내밀었다.',
    choices: [
      { label: '이름을 물어 하나하나 적어 준다', effects: { bond: 3, mental: 3 }, result: '세 시간 동안 이름 백 개를 외웠다. 손목은 아팠는데 이상하게 기운이 났다.' },
      { label: '그 사진 이야기를 한참 나눈다', effects: { bond: 2, mental: 4 }, result: '"그때 그 무대 진짜 좋았어요." 그 말을 오래 기억했다.' }
    ] });
  E.push({ id: 'mu_hiatus', title: '공백기', ageMin: 19, ageMax: 40, route: [], weight: 10, once: true,
    condition: { musicStage: ['debut', 'mid'], flags: ON },
    text: '회사 사정으로 다음 앨범이 기약 없이 미뤄졌다. 연습실 예약표에 우리 그룹 이름이 비어 있었다.',
    choices: [
      { label: '멤버들과 개인 연습을 계속한다', effects: { sense: 2, mental: -2 }, result: '아무도 시키지 않았지만 매일 아침 같은 시간에 연습실 불을 켰다.' },
      { label: '개인 계정에 커버 영상을 올린다', check: { id: 'check_creator',
          onSuccess: { effects: { fame: 5 } }, onFail: { effects: { mental: -1 } } } },
      { label: '잠시 고향 집에 내려간다', effects: { bond: 4, mental: 3 }, result: '엄마가 차려 준 밥을 먹고 열두 시간을 잤다.' }
    ] });
  E.push({ id: 'mu_first_win', title: '1위 후보', ageMin: 19, ageMax: 45, route: [], weight: 12, once: true,
    condition: { musicStage: ['mid', 'hot'], flags: ON },
    text: '음악 방송 1위 후보에 그룹 이름이 올랐다. 대기실의 공기가 이상하게 가벼웠다가 무거워졌다.',
    choices: [
      { label: '앵콜 무대를 미리 연습해 둔다', check: { id: 'check_idol_win',
          onSuccess: { musicUp: true, effects: { fame: 10, mental: 5 } }, onFail: { effects: { mental: 1 } } } },
      { label: '결과는 생각하지 않고 무대만 본다', effects: { sense: 1, mental: 2, fame: 2 }, result: '1위는 다른 그룹이었다. 무대만큼은 오늘이 제일 좋았다.' }
    ] });
  // 역주행: 몇 년 전 수록곡이 짧은 영상으로 갑자기 퍼진다 (드물게)
  E.push({ id: 'mu_viral', title: '역주행', ageMin: 21, ageMax: 40, route: [], weight: 8, once: true,
    condition: { musicStage: ['debut', 'mid'], ageReached: 'viralFrom', flags: ON },
    text: ['새벽에 매니저에게서 전화가 왔다. 3년 전 앨범의 수록곡이 짧은 영상으로 퍼져 차트에 다시 올라오고 있다고 했다.',
      '누군가 우리 옛 무대 영상에 춤을 따라 추는 영상을 올렸고, 그게 하룻밤 사이에 번졌다.'],
    choices: [
      { label: '그 곡으로 다시 음악 방송에 선다', check: { id: 'check_idol_win',
          onSuccess: { musicStage: 'hot', setFlag: { viralHit: true }, effects: { fame: 20, mental: 6 } }, onFail: { effects: { fame: 6, mental: 2 } } } },
      { label: '반짝 관심이라 여기고 새 곡에 집중한다', effects: { fame: 4, sense: 1 }, result: '관심은 한 달쯤 머물다 지나갔다. 새 곡의 첫 주 성적이 조금 나아졌다.' }
    ] });
  // 군백기 뒤: 멤버들이 복무를 마치고 다시 모인 그룹 (남성)
  E.push({ id: 'mu_after_service', title: '다시 모인 무대', ageMin: 23, ageMax: 40, route: [], weight: 30, once: true,
    condition: { gender: 'm', musicStage: ['debut', 'mid'], flags: { has: ['served'], not: ['pivotNow', 'inService'] } },
    text: '멤버 모두가 전역하고 다시 모인 첫 공연. 입대 전 마지막 곡의 전주가 나오자 객석이 먼저 노래를 시작했다.',
    choices: [
      { label: '그동안 쓴 곡들로 새 앨범을 낸다', check: { id: 'check_idol_win',
          onSuccess: { musicStage: 'hot', setFlag: { viralHit: true }, effects: { fame: 18, mental: 6, bond: 2 } }, onFail: { effects: { fame: 5, bond: 2 } } } },
      { label: '작은 공연장부터 차근차근 돈다', effects: { fame: 4, bond: 3, mental: 3 }, result: '공연장마다 기다려 준 얼굴들이 있었다. 객석은 조금씩 넓어졌다.' }
    ] });
  E.push({ id: 'mu_member_leave', title: '멤버의 탈퇴', ageMin: 20, ageMax: 40, route: [], weight: 3, once: true,
    condition: { musicStage: IDOL, flags: ON },
    text: '한 멤버가 건강 문제로 팀을 떠나기로 했다. 마지막 단체 연습이 끝나고 아무도 먼저 일어나지 못했다.',
    choices: [
      { label: '남은 멤버끼리 동선을 다시 짠다', groupLeave: true, effects: { mental: -3, sense: 1 }, result: '빈자리를 메우느라 안무를 처음부터 다시 외웠다.' },
      { label: '팬들에게 손편지를 함께 쓴다', groupLeave: true, effects: { bond: 3, mental: -1 }, result: '떠나는 멤버의 이름도 편지 맨 아래에 함께 적었다.' }
    ] });
  E.push({ id: 'mu_rumor', title: '악성 댓글', ageMin: 19, ageMax: 50, route: [], weight: 10, once: true,
    condition: { musicStage: IDOL, flags: ON },
    text: '근거 없는 소문이 퍼지면서 댓글 창이 험해졌다. 회사는 "대응을 검토 중"이라고만 했다.',
    choices: [
      { label: '회사와 함께 법적으로 대응한다', effects: { mental: 2, money: -300 }, result: '고소장이 접수됐다는 공지가 올라가고, 댓글 창이 조금 조용해졌다.' },
      { label: '휴대폰을 내려놓고 잠시 쉰다', effects: { mental: 4, fame: -2 }, result: '한 달 동안 앱을 지웠다. 산책길의 나무가 그렇게 많은 줄 몰랐다.' }
    ] });
  E.push({ id: 'mu_world_tour', title: '해외 투어', ageMin: 20, ageMax: 50, route: [], weight: 12, once: true,
    condition: { musicStage: ['hot', 'star'], flags: ON },
    text: '첫 해외 투어가 잡혔다. 열두 도시, 두 달. 공항마다 우리 팬덤 이름이 적힌 플래카드가 있었다.',
    choices: [
      { label: '도시마다 그 나라 말로 인사를 준비한다', effects: { money: 2000, fame: 5, health: -3, social: 2 }, result: '서툰 인사말에 객석이 웃고 환호했다.' },
      { label: '체력을 아끼며 무대에만 집중한다', effects: { money: 2000, fame: 4, health: -1 }, result: '마지막 공연까지 한 번도 무대를 거르지 않았다.' }
    ] });
  E.push({ id: 'mu_award', title: '연말 시상식', ageMin: 20, ageMax: 50, route: [], weight: 10, once: true,
    condition: { musicStage: ['hot', 'star'], flags: ON },
    text: '연말 시상식 대기실. 몇 년 전 객석에서 다른 그룹을 보며 박수만 치던 자리였다.',
    choices: [
      { label: '무대를 직접 기획해 올린다', check: { id: 'check_idol_award',
          onSuccess: { musicUp: true, effects: { fame: 10, mental: 5 } }, onFail: { effects: { mental: 1, fame: 2 } } } },
      { label: '회사가 준비한 무대를 따른다', effects: { fame: 3 }, result: '무난한 무대였다. 시상식은 자정을 넘겨 끝났다.' }
    ] });
  E.push({ id: 'mu_cf', title: '광고 촬영', ageMin: 20, ageMax: 50, route: [], weight: 12, once: true,
    condition: { musicStage: ['hot', 'star'], flags: ON },
    text: '음료 광고 모델 제안이 왔다. 촬영장에서 같은 캔을 마흔 번쯤 땄다.',
    choices: [
      { label: '받은 돈으로 부모님께 선물을 한다', effects: { money: 2000, bond: 4 }, result: '부모님이 동네 마트에 붙은 내 광고 사진을 찍어 보냈다.' },
      { label: '모아 둔다', effects: { money: 3000 }, result: '통장에 찍힌 숫자를 몇 번이나 다시 봤다.' }
    ] });
  // 7년 재계약 (표준전속계약서의 계약기간 상한)
  E.push({ id: 'mu_contract', title: '7년, 재계약', ageMin: 22, ageMax: 50, route: [], forced: true, weight: 1, once: true,
    condition: { musicStage: IDOL, ageReached: 'contractAt', flags: ON },
    text: '데뷔 7년. 첫 전속계약이 끝나 간다. 회의실 탁자 위에 재계약서와 멤버 수만큼의 펜이 놓였다. (표준전속계약서의 계약기간은 ' + CONTRACT.years + '년을 넘을 수 없다 — ' + CONTRACT.source + ')',
    choices: [
      { label: '멤버 모두 함께 재계약한다', setFlag: { stayTogether: true }, effects: { money: 1000, bond: 3, mental: 2 }, result: '사인을 마치고 멤버들과 회사 앞 고깃집에 갔다. 7년 전 데뷔 날 갔던 그 집이었다.' },
      { label: '회사를 옮기되 그룹 이름은 지킨다', check: { id: 'check_idol_move',
          onSuccess: { effects: { fame: 3, mental: 3 } }, onFail: { effects: { fame: -5, mental: -3 } } } },
      { label: '그룹 활동을 마무리하고 다른 길을 찾는다', setFlag: { pivotNow: true }, next: 'mu_next', effects: { bond: 2 },
        result: '마지막 단체 공연. 앵콜이 끝나도 아무도 무대에서 먼저 내려가지 않았다.' }
    ] });

  // ── 그룹 다음 (v0.83): 30세(데뷔가 늦으면 데뷔 + 5년) 또는 7년 재계약에서 마무리를 고르면. 인지도에 따라 열리는 길이 다르다 ──
  const NEXT_DONE = { pivotNow: false, musicPivot: true };
  const SMALL = ['debut', 'mid'];
  E.push({ id: 'mu_next', title: '그룹 다음', ageMin: 22, ageMax: 60, route: [], forced: true, weight: 1, once: false,
    condition: { musicStage: IDOL, flags: { not: ['inService'] }, anyOf: [{ ageReached: 'nextAt' }, { flags: { has: ['pivotNow'] } }] },
    text: ['서른 즈음, 멤버들이 하나둘 각자의 다음을 이야기하기 시작했다. 나는 무엇을 할까?',
      '다시 다음을 생각할 때가 왔다. 무대는 여전히 좋았지만, 몸도 사람들도 조금씩 변해 있었다.'],
    choices: [
      { label: '그룹으로 계속 간다', lockedIf: { musicStage: SMALL }, lockedReason: '그룹을 계속 이어 갈 만큼 회사의 지원이 남아 있지 않았다',
        setFlag: { pivotNow: false }, setFlagAge: { nextAt: 5 }, effects: { bond: 2, health: -1 },
        result: '멤버 전원이 다시 사인했다. 팬들은 "앞으로도 오래"라는 말을 줄줄이 남겼다.' },
      { label: '솔로 가수로 선다', lockedIf: { musicStage: SMALL }, lockedReason: '솔로로 설 만큼 이름이 알려지지 않았다',
        setFlag: NEXT_DONE, check: { id: 'check_solo',
          onSuccess: { musicStage: 'solo', setFlag: { secondAct: true }, effects: { fame: 5 } },
          onFail: { musicStage: 'trainer' } } },
      { label: '배우에 도전한다', lockedIf: { musicStage: ['debut'] }, lockedReason: '연기 오디션 기회가 신인에게는 잘 오지 않았다',
        setFlag: NEXT_DONE, check: { id: 'check_actor',
          onSuccess: { musicStage: 'actor', setFlag: { secondAct: true }, effects: { fame: 5 } },
          onFail: { musicStage: 'broadcaster', setFlag: { secondAct: true } } } },
      { label: '예능으로 방송인이 된다', lockedIf: { musicStage: ['debut'] }, lockedReason: '예능에서 찾는 얼굴이 아직 아니었다',
        setFlag: NEXT_DONE, check: { id: 'check_idol_variety',
          onSuccess: { musicStage: 'broadcaster', setFlag: { secondAct: true }, effects: { fame: 3 } },
          onFail: { musicStage: 'creator' } } },
      { label: '프로듀서·작곡가가 된다', setFlag: NEXT_DONE, check: { id: 'check_composer',
          onSuccess: { musicStage: 'composer', effects: { fame: 3 } },
          onFail: { musicStage: 'trainer', result: '의뢰는 드물었다. 후배 그룹의 보컬 디렉팅을 맡으며 버텼다.' } } },
      { label: '보컬 트레이너가 된다', musicStage: 'trainer', setFlag: NEXT_DONE, effects: { social: 2 },
        result: '연습생들이 처음 만난 날 내 무대 영상을 봤다고 했다. 조금 쑥스러웠다.' },
      { label: '실용음악 입시학원을 연다', musicStage: 'academy', setFlag: NEXT_DONE, effects: { money: -2000, mental: 2 },
        result: '간판에 그룹 이름은 넣지 않았다. 첫 입시생이 합격 문자를 보냈다.' },
      { label: '영상으로 내 음악을 한다', setFlag: NEXT_DONE, check: { id: 'check_creator',
          onSuccess: { musicStage: 'creator', effects: { fame: 5 } },
          onFail: { musicStage: 'teacher', result: '조회수는 오르지 않았다. 주중엔 학원 강의를 맡았다.' } } },
      { label: '무대를 내려와 다른 일을 찾는다', changeRoute: 'survival', setFlag: NEXT_DONE, effects: { mental: -2 },
        result: '가끔 길에서 알아보는 사람이 있었다. 그럴 때마다 웃으며 인사했다.' }
    ] });

  // 활동 중 이야기
  E.push({ id: 'mu_fan_letter', title: '팬레터', ageMin: 20, ageMax: 60, route: ['music'], weight: 6, once: true,
    condition: { musicStage: ['debut', 'mid', 'hot', 'star', 'creator'] },
    text: '"힘든 날마다 당신 노래를 들었어요." 삐뚤빼뚤한 글씨였다.',
    choices: [
      { label: '답장을 쓴다', effects: { bond: 3, mental: 4 }, result: '답장을 쓰는 데 밤을 새웠다.' },
      { label: '대기실 거울에 붙여 둔다', effects: { mental: 3 }, result: '무대에 오르기 전마다 그 편지를 봤다.' }
    ] });
  E.push({ id: 'mu_hard_times', title: '연습생의 겨울', ageMin: 19, ageMax: 30, route: ['music'], weight: 6, once: true,
    condition: { musicStage: ['trainee'] },
    text: '숙소 냉장고에는 닭가슴살과 물만 있었다. 집에서 걸려 온 전화를 받지 못했다.',
    choices: [
      { label: '주말 알바를 몰래 한다', effects: { money: 200, health: -2 }, result: '모자를 깊이 눌러쓰고 계산대에 섰다.' },
      { label: '부모님께 전화를 건다', effects: { bond: 4, mental: 2 }, result: '"밥은 먹고 다니니"라는 말에 목이 메었다.' }
    ] });
  E.push({ id: 'mu_teach_kid', title: '재능 있는 아이', ageMin: 28, ageMax: 70, route: ['music'], weight: 6, once: true,
    condition: { musicStage: ['trainer', 'teacher'] },
    text: '레슨비를 몇 달째 못 낸 아이가 연습실 앞에서 머뭇거렸다. 음정이 놀랄 만큼 정확한 아이였다.',
    choices: [
      { label: '레슨비 없이 가르친다', effects: { money: -150, bond: 5, mental: 4 }, result: '몇 년 뒤, 그 아이가 오디션에 붙었다는 문자가 왔다.' },
      { label: '장학 프로그램을 알아봐 준다', effects: { social: 2, bond: 3 }, result: '서류를 같이 쓰느라 저녁이 늦어졌다.' }
    ] });
})(window.GAME_DATA.events);
