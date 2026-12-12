// 음악 루트 (기획서 7-4, v0.8). v0.42: 가수 → 아이돌 (외모·춤·음감 재능이 판정 가점). 수입은 모두 게임 값이다 (통계 아님).
// s.job = { kind: 'music', stage, years }
window.GAME_DATA.music = {
  stages: {
    trainee:  { name: '연습생',           icon: '🎧', pay: 0 },
    debut:    { name: '신인 아이돌',      icon: '🎤', pay: 1500 },
    mid:      { name: '중견 아이돌',      icon: '🎤', pay: 4000 },    // v0.81: 인지도 단계
    hot:      { name: '대세 아이돌',      icon: '🔥', pay: 10000 },
    star:     { name: '톱스타',           icon: '🌟', pay: 20000 },
    trainer:  { name: '보컬 트레이너',    icon: '🎙️', pay: 3000, grow: true },
    composer: { name: '작곡가',           icon: '🎼', pay: 4500, grow: true },
    teacher:  { name: '음악 학원 강사',   icon: '🎹', pay: 3000, grow: true },
    creator:  { name: '버스킹·크리에이터', icon: '📹', pay: 2500, grow: true },
    // v0.83: 아이돌 다음의 길 (30대 갈림길)
    solo:     { name: '솔로 가수',        icon: '🎙️', pay: 8000, grow: true },
    actor:    { name: '배우',             icon: '🎬', pay: 9000, grow: true },
    broadcaster: { name: '방송인',        icon: '📺', pay: 7000, grow: true },
    academy:  { name: '실용음악 입시학원 원장', icon: '🏫', pay: 4500, grow: true }
  },
  firstDebutAge: 19,   // 데뷔 평가를 처음 받을 수 있는 나이
  youngDebutAge: 16,   // 15세 전에 연습생이 되면 이 나이부터 데뷔 평가 (v0.42)
  youngBefore: 15,
  debutGap: 2,         // 데뷔 평가에 떨어지면 몇 년 뒤 다시
  debutMaxTries: 3,    // 데뷔 평가 횟수 (넘으면 전향)
  comebackGap: 2,      // 컴백 간격
  agePressure: 30,     // 이 나이까지 히트가 없으면 나이 압박 이벤트
  // v0.81: 아이돌 인지도 단계 (신인 → 중견 → 대세 → 톱스타). 컴백이 히트하면 한 단계 오르고, 신인은 활동 3년이면 저절로 중견
  idolStages: ['debut', 'mid', 'hot', 'star'],
  midAfter: 3,
  nextAge: 30,         // v0.83: 이 나이(데뷔가 늦으면 데뷔 + 5년)에 '그룹 다음' 갈림길
  nextAfter: 5,
  extraStops: 3,       // v0.82: 활동 중인 아이돌은 한 시기 멈춤이 이만큼 더 (게임 값)
  // 데뷔하면 그룹이 생긴다. 이름은 모두 지어낸 것 (실제 그룹과 겹치지 않게 고른 말)
  group: {
    // v0.84: 보이그룹·걸그룹 따로. 실제 그룹을 흉내 내지 않은 지어낸 이름 (14장 규칙 5)
    names: {
      m: ['블레이즈온', '노스포인트', '하이로드', '테라나인', '볼트원', '오버드라이브', '크로노스케이프', '원더러스', '제로그래비티', '엑스칼리브', '리버스엔진', '블랙웨이브'],
      f: ['루비엣', '라일락스', '미라쥬', '프리즘하트', '셀레스트', '로즈쿼츠', '루나벨', '페퍼민트', '체리문', '스파클링데이', '하이틴크러시', '벨벳리본']
    },
    fandoms: ['별꽃', '파랑새', '등대', '반딧불', '나침반', '은하수', '해바라기', '솜사탕', '종이학', '새벽달'],
    size: [4, 7],
    // 포지션: 재능 순서대로 (드러나지 않은 재능이어도 무대에서는 보인다)
    positions: [['pitch', '메인보컬'], ['dance', '메인댄서'], ['looks', '비주얼']],
    noTalent: '래퍼'
  },
  text: {
    trainee: '기획사 연습생 계약',
    debut: '데뷔',
    groupDebut: '{group}({size}인조) {pos}(으)로 데뷔. 팬덤 이름은 "{fandom}"',
    mid: '{group}, 이름이 조금씩 알려졌다',
    hot: '{group}, 대세 아이돌이 되었다',
    star: '히트곡으로 이름을 알렸다',
    jobLine: '{group} {pos}',
    pivot: '{stage}(으)로 새 길을 시작했다',
    musicEnd: '무대에서 내려왔다',
    payNote: '음악 수입은 게임 값.'
  }
};
