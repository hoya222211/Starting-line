// 재능 루트: 체육·미술·게임 (기획서 7-4-2, v0.10)
// s.job = { kind: 'pro', field: 'sports'|'art'|'esports', stage, years }
// 수입(pay, 만원/년)·은퇴 나이·목표치는 모두 게임 값이다 (리그 평균 연봉 같은 통계가 아니다).
// stage.star: 이 단계가 되면 field.starFlag 를 세운다 (엔딩용)
// 이벤트 흐름에 쓰는 플래그: proNext(다음 승격 심사 나이), proTries, starAt, starTries, retireAt, proPivotNow
window.GAME_DATA.pro = {
  fields: {
    sports: {
      name: '체육', starFlag: 'sportsStar', retireAge: 34,
      stages: {
        rookie:  { name: '신인 (2군)', icon: '🧢', pay: 3000 },
        regular: { name: '1군 주전', icon: '🏟️', pay: 12000 },
        star:    { name: '스타·국가대표', icon: '🌟', pay: 40000, star: true },
        coach:   { name: '코치', icon: '📋', pay: 5000, grow: true, unknown: { name: '유소년 보조 코치', pay: 2200 } },
        manager: { name: '감독', icon: '🧑‍💼', pay: 10000, grow: true },
        academy: { name: '입시 체육학원 원장', icon: '🏫', pay: 4500, grow: true, unknown: { name: '입시 체육학원 강사', pay: 2200 } },
        caster:  { name: '해설위원', icon: '🎙️', pay: 6000, grow: true, unknown: { name: '인터넷 중계 해설', pay: 1800 } }   // v1.47: 무명(플래그 unknown)이면 이름과 수입이 이것으로
      },
      athleteStages: ['rookie', 'regular', 'star']
    },
    art: {
      name: '미술', starFlag: 'artStar',
      stages: {
        emerging:    { name: '신진 작가', icon: '🖌️', pay: 1200, grow: true },
        artist:      { name: '전업 작가', icon: '🎨', pay: 3000, grow: true },
        star:        { name: '주목받는 작가', icon: '🖼️', pay: 12000, star: true, grow: true },
        illustrator: { name: '일러스트레이터', icon: '✏️', pay: 3200, grow: true, unknown: { name: '외주 그림 작가', pay: 1500 } },
        designer:    { name: '디자이너', icon: '📐', pay: 3800, grow: true, unknown: { name: '수습 디자이너', pay: 2400 } },
        teacher:     { name: '미술 학원 강사', icon: '🖍️', pay: 3000, grow: true, unknown: { name: '미술 학원 보조 강사', pay: 1800 } },
        webtoon:     { name: '웹툰 작가', icon: '📱', pay: 5000, grow: true, unknown: { name: '아마추어 웹툰 작가', pay: 1000 } }
      },
      athleteStages: ['emerging', 'artist', 'star']
    },
    esports: {
      name: '게임', starFlag: 'esportsStar', retireAge: 26,
      stages: {
        semi:     { name: '준프로 (2군)', icon: '🕹️', pay: 1500 },
        pro:      { name: '프로게이머', icon: '🎮', pay: 6000 },
        star:     { name: '우승 스타', icon: '🏆', pay: 30000, star: true },
        coach:    { name: '코치', icon: '📋', pay: 4500, grow: true, unknown: { name: '전력 분석관', pay: 2200 } },
        manager:  { name: '감독', icon: '🧑‍💼', pay: 8000, grow: true },
        streamer: { name: '스트리머·크리에이터', icon: '📹', pay: 3500, grow: true },
        caster:   { name: '해설', icon: '🎙️', pay: 5000, grow: true }
      },
      athleteStages: ['semi', 'pro', 'star']
    }
  },
  // 체육 종목 (중학교 운동부에서 고른다)
  sports: [
    { id: 'soccer', name: '축구', icon: '⚽' },
    { id: 'baseball', name: '야구', icon: '⚾' },
    { id: 'basketball', name: '농구', icon: '🏀' },
    { id: 'volleyball', name: '배구', icon: '🏐' }
  ],
  // 선수·작가·프로게이머가 되면 청년기 계획을 분야 계획으로 바꾼다 (data/plans.js)
  workPlans: {
    sports: { youth: 'yo_train' },
    art: { youth: 'yo_art' },
    esports: { youth: 'yo_scrim' }
  },
  // v0.90: 입단하는 팀. 실제 구단 이름을 살짝 비튼 패러디 (14장 규칙 5). 코치·감독도 같은 팀에 남는다.
  teams: {
    baseball: ['키위 타이거즈', '샘송 라이온즈', '럭키 트윈스', '세산 베어스', '쓰윽 랜더스', '로또 자이언츠', '두화 이글스', 'MC 다이노스', 'KTX 위즈', '자람 히어로즈'],
    soccer: ['울산 4K', '전북 근대 모터스', '포항 아이언스', 'FC 한양', '수원 샘송 블루윙즈', '달구벌 FC', '인천 투게더', '관동 FC'],
    basketball: ['서울 에스크 데이즈', '울산 근대모비스 피버스', '원주 DC 프로미', '창원 럭키 세이커스', '안양 홍삼 레드부스터즈', '부산 CCK 이지스', '수원 KTX 소닉붐', '고양 노소 스카이거너즈'],
    volleyball: ['민국항공 점보스', '근대캐피탈 스카이워커즈', '샘송화재 블루팡스', '흥부생명 핑크스파이더즈', '대한도로공사 하이패스', 'GX칼텍스 킥스', 'IBS기업은행 알토즈'],
    esports: ['T2', '밀레니얼', '두화생명 e스포츠', 'KTX 롤스터', '디마이너스 키위', 'DRY', '어심 레드포스', '부울경 피어엑스', 'NO저축은행 브리온', '광서 프릭스']
  },
  teamStages: ['rookie', 'regular', 'star', 'coach', 'manager', 'semi', 'pro'],   // 직업 줄에 팀 이름을 붙이는 단계
  oneClub: { years: 10, numberYears: 12, esportsYears: 6 },   // v0.96: 한 구단 10년이면 원클럽맨, 스타로 12년이면 은퇴 때 영구결번 (게임 값)
  extraStops: 3,    // v0.94: 현역 선수는 한 시기 멈춤이 이만큼 더 (게임 값)
  promoGap: 2,      // 승격 심사에 떨어지면 몇 년 뒤 다시
  starGap: 3,       // 주전이 되고 몇 년 뒤 스타 판정
  text: {
    start: '{field} 루트: {stage}',
    team: '{team} 입단',
    moved: '{team}(으)로 이적',
    jersey: '{team} 등번호 영구결번',
    stage: '{stage}',
    pivot: '{stage}(으)로 새 길을 시작했다',
    end: '현역에서 완전히 내려왔다',
    payNote: '선수·작가·프로게이머 수입은 게임 값.'
  }
};
