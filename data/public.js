// 공직 루트: 장교·부사관·경찰·공무원 (기획서 7-3-2, v0.9)
// s.job = { kind: 'public', branch, rank, yearsInRank, years, rankTries, term? }
// 보수: 공무원(civil)은 data/stats.js civilPay 봉급표(2026, 기본급) × 12. grade 가 봉급표의 직급이다.
//       장교·부사관·경찰은 봉급표를 아직 넣지 않아 전체 근로자 나이대별 월평균 소득(data/stats.js salary.allWorkers) × 계급 배율(mult, 게임 값).
// 계급 배율·진급 연차·목표치·심사 횟수는 모두 게임 값이다.
// maxTries: 그 계급에서 다음 계급 심사를 볼 수 있는 횟수, forcedOut: 다 떨어지면 계급 정년으로 전역
window.GAME_DATA.public = {
  branches: {
    officer: { name: '육군 장교', icon: '🎖️', promoWord: '진급 심사', ranks: [
      { id: 'lt2', name: '소위', mult: 0.8, years: 1, promoBase: 5 },
      { id: 'lt1', name: '중위', mult: 0.85, years: 2, promoBase: 7 },
      { id: 'cpt', name: '대위', mult: 0.95, years: 5, promoBase: 12, maxTries: 2, forcedOut: true },
      { id: 'maj', name: '소령', mult: 1.15, years: 6, promoBase: 15, maxTries: 2, forcedOut: true },
      { id: 'ltc', name: '중령', mult: 1.35, years: 6, promoBase: 18, maxTries: 2, forcedOut: true },
      { id: 'col', name: '대령', mult: 1.6, years: 6, promoBase: 23, maxTries: 2, forcedOut: true },
      { id: 'gen', name: '장군', mult: 2.2 }
    ] },
    nco: { name: '육군 부사관', icon: '🪖', promoWord: '진급 심사', ranks: [
      { id: 'ssg', name: '하사', mult: 0.75, years: 3, promoBase: 7 },
      { id: 'sfc', name: '중사', mult: 0.85, years: 6, promoBase: 11 },
      { id: 'msg', name: '상사', mult: 1.0, years: 8, promoBase: 15, maxTries: 2, forcedOut: true },
      { id: 'sgm', name: '원사', mult: 1.15 }
    ] },
    police: { name: '경찰', icon: '👮', promoWord: '승진 심사', ranks: [
      { id: 'insp', name: '경위', mult: 0.95, years: 6, promoBase: 10 },
      { id: 'sinsp', name: '경감', mult: 1.1, years: 6, promoBase: 14, maxTries: 3 },
      { id: 'supt', name: '경정', mult: 1.3, years: 7, promoBase: 18, maxTries: 2 },
      { id: 'ssupt', name: '총경', mult: 1.6, years: 7, promoBase: 23, maxTries: 2 },
      { id: 'cmdr', name: '경무관', mult: 2.0 }
    ] },
    civil: { name: '공무원', icon: '🏛️', promoWord: '승진 심사', ranks: [
      { id: 'g9', name: '9급', grade: 9, years: 4, promoBase: 6 },
      { id: 'g8', name: '8급', grade: 8, years: 4, promoBase: 8 },
      { id: 'g7', name: '7급', grade: 7, years: 6, promoBase: 11 },
      { id: 'g6', name: '6급', grade: 6, years: 8, promoBase: 14 },
      { id: 'g5', name: '5급', grade: 5, years: 8, promoBase: 18, maxTries: 2 },
      { id: 'g4', name: '4급', grade: 4, years: 8, promoBase: 22, maxTries: 2 },
      { id: 'g3', name: '3급', grade: 3 }
    ] }
  },
  militaryHobong: 2,     // 병역을 마친 남성의 호봉 가산 (게임 단순화)
  minStudyAcademy: 90,   // 사관학교·경찰대 (문·이과 모두)
  academyYears: 4,
  minStudyExam5: 70,     // 5급 공채(고시) 준비를 시작할 수 있는 학업
  exam5Rank: 4,          // 5급 공채 합격자는 5급부터
  rotcTerm: 2,           // ROTC 의무 복무 (게임 값, 실제 약 2년 4개월)
  text: {
    commissioned: '{branch} {rank} 임관',
    passed: '{branch} {rank} 합격',
    promoted: '{rank} 진급',
    discharged: '전역',
    payNote: '군·경찰 보수는 봉급표가 아니라 전체 근로자 나이대별 평균 × 계급 배율(게임 값)로 계산.',
    civilNote: '봉급(기본급)만, 수당 제외. 호봉 = 1 + 근무 햇수(병역 +2), 승진 때 호봉 재획정은 생략(게임 단순화).',
    hobong: '{n}호봉',
    rotc: 'ROTC 후보생 선발',
    nco: '부사관 지원 합격'
  }
};
