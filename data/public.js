// 공직 루트: 장교·부사관·경찰·공무원 (기획서 7-3-2, v0.9)
// s.job = { kind: 'public', branch, rank, yearsInRank, years, rankTries, term? }
// 보수: 갈래마다 data/stats.js 의 봉급표(payTable, 2026, 기본급) × 12. pay 는 그 봉급표의 열 이름이다 (v0.11).
//       공무원 civilPay, 장교·부사관 militaryPay, 경찰 policePay. 장군은 준장 열.
// 진급 연차·목표치·심사 횟수는 모두 게임 값이다.
// post: 그 계급이 보통 맡는 자리 (v0.63, 게임 단순화 — 실제 보직은 사람마다 다르다). 3급은 고위공무원단 입구로 보고 국장.
// maxTries: 그 계급에서 다음 계급 심사를 볼 수 있는 횟수, forcedOut: 다 떨어지면 계급 정년으로 전역
window.GAME_DATA.public = {
  branches: {
    officer: { name: '육군 장교', icon: '🎖️', payTable: 'militaryPay', promoWord: '진급 심사', ranks: [
      { id: 'lt2', name: '소위', post: '소대장', pay: '소위', years: 1, promoBase: 5 },
      { id: 'lt1', name: '중위', post: '소대장', pay: '중위', years: 2, promoBase: 7 },
      { id: 'cpt', name: '대위', post: '중대장', pay: '대위', years: 5, promoBase: 12, maxTries: 2, forcedOut: true },
      { id: 'maj', name: '소령', post: '대대 참모', pay: '소령', years: 6, promoBase: 15, maxTries: 2, forcedOut: true },
      { id: 'ltc', name: '중령', post: '대대장', office: true, plate: '대대장 중령', badge: { kind: 'flower', n: 2 }, pay: '중령', years: 6, promoBase: 18, maxTries: 2, forcedOut: true },
      { id: 'col', name: '대령', post: '연대장', office: true, plate: '연대장 대령', badge: { kind: 'flower', n: 3 }, pay: '대령', years: 6, promoBase: 23, maxTries: 2, forcedOut: true },
      { id: 'gen', name: '장군', post: '여단장', office: true, plate: '여단장 준장', badge: { kind: 'star', n: 1 }, pay: '준장' }
    ] },
    nco: { name: '육군 부사관', icon: '🪖', payTable: 'militaryPay', promoWord: '진급 심사', ranks: [
      { id: 'ssg', name: '하사', post: '분대장', pay: '하사', years: 3, promoBase: 7 },
      { id: 'sfc', name: '중사', post: '부소대장', pay: '중사', years: 6, promoBase: 11 },
      { id: 'msg', name: '상사', post: '행정보급관', pay: '상사', years: 8, promoBase: 15, maxTries: 2, forcedOut: true },
      { id: 'sgm', name: '원사', post: '주임원사', office: true, plate: '주임원사', badge: { kind: 'chevron', n: 1 }, pay: '원사' }
    ] },
    police: { name: '경찰', icon: '👮', payTable: 'policePay', promoWord: '승진 심사', ranks: [
      { id: 'insp', name: '경위', post: '순찰팀장', pay: '경위', years: 6, promoBase: 10 },
      { id: 'sinsp', name: '경감', post: '지구대장', pay: '경감', years: 6, promoBase: 14, maxTries: 3 },
      { id: 'supt', name: '경정', post: '경찰서 과장', pay: '경정', years: 7, promoBase: 18, maxTries: 2 },
      { id: 'ssupt', name: '총경', post: '경찰서장', office: true, plate: '경찰서장 총경', badge: { kind: 'police', n: 4 }, pay: '총경', years: 7, promoBase: 23, maxTries: 2 },
      { id: 'cmdr', name: '경무관', post: '시·도경찰청 부장', office: true, plate: '부장 경무관', badge: { kind: 'police5', n: 1 }, pay: '경무관' }
    ] },
    civil: { name: '공무원', icon: '🏛️', payTable: 'civilPay', promoWord: '승진 심사', ranks: [
      { id: 'g9', name: '9급', post: '주무관', pay: '9급', years: 4, promoBase: 6 },
      { id: 'g8', name: '8급', post: '주무관', pay: '8급', years: 4, promoBase: 8 },
      { id: 'g7', name: '7급', post: '주무관', pay: '7급', years: 6, promoBase: 11 },
      { id: 'g6', name: '6급', post: '주무관', pay: '6급', years: 8, promoBase: 14 },
      { id: 'g5', name: '5급', post: '사무관', pay: '5급', years: 8, promoBase: 18, maxTries: 2 },
      { id: 'g4', name: '4급', post: '과장', pay: '4급', years: 8, promoBase: 22, maxTries: 2 },
      { id: 'g3', name: '3급', post: '국장', office: true, plate: '국장', pay: '3급' }
    ] },
    // v1.08 초등교사: 교대 → 임용시험. 호봉은 4년제 졸업 교사의 흔한 첫 호봉(9호봉)부터. 교감·교장은 승진 심사 (햇수·목표치 게임 값)
    // 교원 정년은 62세 (교육공무원법 제47조) — 퇴임은 events_teacher.js tc_retire
    teacher: { name: '초등학교', icon: '🍎', payTable: 'teacherPay', promoWord: '승진 심사', hobongStart: 9, ranks: [
      { id: 'tch', name: '교사', post: '담임', pay: '교원', years: 22, promoBase: 23, maxTries: 2 },
      { id: 'vp', name: '교감', post: '교무 총괄', pay: '교원', years: 5, promoBase: 21, maxTries: 2 },
      { id: 'prin', name: '교장', post: '학교장', office: true, plate: '교장', pay: '교원' }
    ] },
    // v1.09 중·고등 교사: 사범대 → 중등 임용시험. 계급·봉급은 초등교사와 같다
    teacherSec: { name: '중·고등학교', icon: '📐', payTable: 'teacherPay', promoWord: '승진 심사', hobongStart: 9, ranks: [
      { id: 'tch', name: '교사', post: '담임·교과', pay: '교원', years: 22, promoBase: 23, maxTries: 2 },
      { id: 'vp', name: '교감', post: '교무 총괄', pay: '교원', years: 5, promoBase: 21, maxTries: 2 },
      { id: 'prin', name: '교장', post: '학교장', office: true, plate: '교장', pay: '교원' }
    ] }
  },
  // 사범대 (v1.09): 4년제(전문대·교대·과기원 제외)에서 교육과를 고르면. 졸업하면 중등 임용시험
  sabeomTiers: ['top', 'mid', 'low', 'national', 'regional'],
  // 교대 (v1.08): 수능 서울 중위권 단계 이상이면 열린다 (게임 값)
  kyodaeTiers: ['top', 'mid'],
  militaryHobong: 1,     // 병역을 마친 남성의 호봉 가산: 복무 18개월 → 1호봉 (v1.11, 남는 개월은 게임 단순화로 버림)
  minStudyAcademy: 90,   // 사관학교·경찰대 (문·이과 모두)
  // v0.58: 수능 단계도 넘어야 한다 (게임 값). 경찰대는 서울 중위권 이상, 사관학교는 서울 하위권 이상
  academyTiers: { police: ['top', 'mid'], officer: ['top', 'mid', 'low'] },
  academyYears: 4,
  // 직역연금 (v0.59): 연금(월) = 재직 중 평균 월 봉급 × 보정 × 재직 햇수(상한) × 지급률
  pension: {
    military: ['officer', 'nco'],          // 군인연금 (나머지 경찰·공무원은 공무원연금)
    rate: { civil: 0.017, military: 0.019 },  // 법정 지급률 (공무원연금은 2035년까지 1.7%로 내려가는 중 — 게임은 1.7%)
    maxYears: { civil: 36, military: 33 },    // 재직 기간 상한 (법)
    minYears: { civil: 10, military: 20 },    // 연금을 받는 최소 재직 햇수 (군인 실제 19년 6개월, 게임 20년)
    adj: 1.43,       // 게임 값: 게임 봉급엔 수당이 빠져 있어, 30년 근무한 공무원이 통계 평균(월 280만원) 근처가 되게 맞춤 (무작위 4,000판: 25년 이상 공무원 평균 월 봉급 384만원 → 1.43)
    lumpRate: 1.0    // 게임 값: 최소 햇수 전에 그만두면 퇴직일시금 = 평균 월 봉급 × 보정 × 햇수 × 이 값
  },
  minStudyExam5: 70,     // 5급 공채(고시) 준비를 시작할 수 있는 학업
  exam5Rank: 4,          // 5급 공채 합격자는 5급부터
  rotcTerm: 2,           // ROTC 의무 복무 (게임 값, 실제 약 2년 4개월)
  text: {
    commissioned: '{branch} {rank} 임관',
    passed: '{branch} {rank} 합격',
    teacherPassed: '{branch} {rank} 임용',
    promoted: '{rank} 진급',
    discharged: '전역',
    payNote: '봉급(기본급)만, 수당 제외. 호봉 = 1 + 근무 햇수(병역 +2), 표의 마지막 호봉에서 멈추고 승진 때 호봉 재획정은 생략(게임 단순화).',
    hobong: '{n}호봉',
    rotc: 'ROTC 후보생 선발',
    nco: '부사관 지원 합격'
  }
};
