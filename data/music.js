// 음악 루트 (기획서 7-4, v0.8). v0.42: 가수 → 아이돌 (외모·춤·음감 재능이 판정 가점). 수입은 모두 게임 값이다 (통계 아님).
// s.job = { kind: 'music', stage, years }
window.GAME_DATA.music = {
  stages: {
    trainee:  { name: '연습생',           icon: '🎧', pay: 0 },
    debut:    { name: '신인 아이돌',      icon: '🎤', pay: 1500 },
    mid:      { name: '중견 아이돌',      icon: '🎤', pay: 4000 },    // v0.81: 인지도 단계
    hot:      { name: '대세 아이돌',      icon: '🔥', pay: 10000 },
    star:     { name: '톱스타',           icon: '🌟', pay: 20000 },
    trainer:  { name: '보컬 트레이너',    icon: '🎙️', pay: 3000, grow: true, unknown: { name: '보컬 학원 보조 강사', pay: 1800 } },
    composer: { name: '작곡가',           icon: '🎼', pay: 4500, grow: true, unknown: { name: '무명 작곡가', pay: 1000 } },   // v1.46
    teacher:  { name: '음악 학원 강사',   icon: '🎹', pay: 3000, grow: true, unknown: { name: '음악 학원 보조 강사', pay: 1800 } },
    creator:  { name: '버스킹·크리에이터', icon: '📹', pay: 2500, grow: true, unknown: { name: '거리의 무명 가수', pay: 1000 } },
    // v0.83: 아이돌 다음의 길 (30대 갈림길)
    solo:     { name: '솔로 가수',        icon: '🎙️', pay: 8000, grow: true, unknown: { name: '무명 가수', pay: 1500 } },
    actor:    { name: '배우',             icon: '🎬', pay: 9000, grow: true, unknown: { name: '무명 배우', pay: 1200 } },     // v1.45: 무명(플래그 unknown)이면 이름과 수입이 이것으로
    broadcaster: { name: '방송인',        icon: '📺', pay: 7000, grow: true, unknown: { name: '신인 개그맨', pay: 1500 } },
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
  longYears: 10,       // v0.97: 이만큼 활동하면 장수 그룹 (게임 값)
  extraStops: 3,       // v0.82: 활동 중인 아이돌은 한 시기 멈춤이 이만큼 더 (게임 값)
  // 데뷔하면 그룹이 생긴다. 실제 그룹과 똑같은 이름은 쓰지 않는다
  group: {
    // v0.85: 보이그룹·걸그룹 따로. 실제 그룹 이름을 살짝 비튼 패러디 (14장 규칙 5, 놀리는 말장난은 쓰지 않는다)
    names: {
      m: ['방패소년단', '일레븐틴', '스트레이보이즈', '비티즈', '투데이바이투게더', '엔대시', '제로베이스투', '데이세븐', '빅붐', '글로시', '엔도', '보이넥스트룸', '투어즈'],
      f: ['블랙퍼플', '쓰리스', '블루벨벳', '에스프레소', '아이포', '르케루빔', '뉴데님', '있잖아', '반도릿', '베이비드래곤', '키스오브러브', '소녀시절']
    },
    // v0.88: 그룹마다 팬덤 이름도 실제 팬덤을 살짝 비튼 패러디
    fandoms: {
      방패소년단: '아머', 일레븐틴: '다이아', 스트레이보이즈: '스테이지', 비티즈: '비티니', 투데이바이투게더: '모아요', 엔대시: '엔진',
      제로베이스투: '제로즈', 데이세븐: '마이위크', 빅붐: 'VVIP', 글로시: '광택', 엔도: '엔도엘', 보이넥스트룸: '원룸', 투어즈: '사이사이',
      블랙퍼플: '윙크', 쓰리스: '원모어', 블루벨벳: '블루벨럽', 에스프레소: '마이샷', 아이포: '다이빙', 르케루빔: '노피어',
      뉴데님: '토끼즈', 있잖아: '믿어', 반도릿: '글리터', 베이비드래곤: '드래곤즈', 키스오브러브: '허그', 소녀시절: '소망'
    },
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
