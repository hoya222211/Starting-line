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
        coach:   { name: '코치', icon: '📋', pay: 5000, grow: true },
        manager: { name: '감독', icon: '🧑‍💼', pay: 10000, grow: true },
        academy: { name: '입시 체육학원 원장', icon: '🏫', pay: 4500, grow: true },
        caster:  { name: '해설위원', icon: '🎙️', pay: 6000, grow: true }
      },
      athleteStages: ['rookie', 'regular', 'star']
    },
    art: {
      name: '미술', starFlag: 'artStar',
      stages: {
        emerging:    { name: '신진 작가', icon: '🖌️', pay: 1200, grow: true },
        artist:      { name: '전업 작가', icon: '🎨', pay: 3000, grow: true },
        star:        { name: '주목받는 작가', icon: '🖼️', pay: 12000, star: true, grow: true },
        illustrator: { name: '일러스트레이터', icon: '✏️', pay: 3200, grow: true },
        designer:    { name: '디자이너', icon: '📐', pay: 3800, grow: true },
        teacher:     { name: '미술 학원 강사', icon: '🖍️', pay: 3000, grow: true },
        webtoon:     { name: '웹툰 작가', icon: '📱', pay: 5000, grow: true }
      },
      athleteStages: ['emerging', 'artist', 'star']
    },
    esports: {
      name: '게임', starFlag: 'esportsStar', retireAge: 26,
      stages: {
        semi:     { name: '준프로 (2군)', icon: '🕹️', pay: 1500 },
        pro:      { name: '프로게이머', icon: '🎮', pay: 6000 },
        star:     { name: '우승 스타', icon: '🏆', pay: 30000, star: true },
        coach:    { name: '코치', icon: '📋', pay: 4500, grow: true },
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
  promoGap: 2,      // 승격 심사에 떨어지면 몇 년 뒤 다시
  starGap: 3,       // 주전이 되고 몇 년 뒤 스타 판정
  text: {
    start: '{field} 루트: {stage}',
    stage: '{stage}',
    pivot: '{stage}(으)로 새 길을 시작했다',
    end: '현역에서 완전히 내려왔다',
    payNote: '선수·작가·프로게이머 수입은 게임 값.'
  }
};
