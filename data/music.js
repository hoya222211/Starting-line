// 음악 루트 (기획서 7-4, v0.8). v0.42: 가수 → 아이돌 (외모·춤·음감 재능이 판정 가점). 수입은 모두 게임 값이다 (통계 아님).
// s.job = { kind: 'music', stage, years }
window.GAME_DATA.music = {
  stages: {
    trainee:  { name: '연습생',           icon: '🎧', pay: 0 },
    debut:    { name: '아이돌',           icon: '🎤', pay: 2000 },
    star:     { name: '스타',             icon: '🌟', pay: 20000 },
    trainer:  { name: '보컬 트레이너',    icon: '🎙️', pay: 3000, grow: true },
    composer: { name: '작곡가',           icon: '🎼', pay: 4500, grow: true },
    teacher:  { name: '음악 학원 강사',   icon: '🎹', pay: 3000, grow: true },
    creator:  { name: '버스킹·크리에이터', icon: '📹', pay: 2500, grow: true }
  },
  firstDebutAge: 19,   // 데뷔 평가를 처음 받을 수 있는 나이
  youngDebutAge: 16,   // 15세 전에 연습생이 되면 이 나이부터 데뷔 평가 (v0.42)
  youngBefore: 15,
  debutGap: 2,         // 데뷔 평가에 떨어지면 몇 년 뒤 다시
  debutMaxTries: 3,    // 데뷔 평가 횟수 (넘으면 전향)
  comebackGap: 2,      // 컴백 간격
  agePressure: 30,     // 이 나이까지 히트가 없으면 나이 압박 이벤트
  text: {
    trainee: '기획사 연습생 계약',
    debut: '데뷔',
    star: '히트곡으로 이름을 알렸다',
    pivot: '{stage}(으)로 새 길을 시작했다',
    musicEnd: '무대에서 내려왔다',
    payNote: '음악 수입은 게임 값.'
  }
};
