// 장사·창업 루트 (기획서 7-5, v0.9)
// s.job = { kind: 'business', stage, years, mult }
//   한 해 이익 = 단계 이익 × mult(이벤트로 오르내림) × 그해 운(luckMin~luckMax)
// 이익·배율·운의 폭은 모두 게임 값이다 (실제 자영업 통계가 아니다).
window.GAME_DATA.business = {
  stages: {
    stall:     { name: '노점', icon: '🍢', profit: 1800 },   // v1.62: 푸드트럭·장터 자리. 2년 뒤부터 가게를 얻을 수 있다
    shop:      { name: '작은 가게', icon: '🏪', profit: 3000 },
    shop2:     { name: '가게 2호점', icon: '🏬', profit: 5100 },
    franchise: { name: '프랜차이즈 본사', icon: '🏢', profit: 9000 },
    startup:   { name: '스타트업 (초기)', icon: '🚀', profit: -1500 },   // 투자 전에는 돈을 쓴다
    growth:    { name: '스타트업 (성장)', icon: '📈', profit: 4000 },
    listed:    { name: '상장사 대표', icon: '🔔', profit: 15000 }
  },
  extraStops: 3,         // 한 시기 멈춤을 더한다 (확장·투자·상장이 자리를 다 써서 가게 생활이 안 보였다, v1.62)
  luckMin: 0.6, luckMax: 1.4,
  multMin: 0.2, multMax: 2.5,
  crisisMult: 0.5,       // 배율이 이 아래로 떨어지면 폐업 위기
  sellAge: 58,           // 가게 매각 이야기가 나오는 나이
  endAge: 70,            // 이 나이가 되면 가게를 접는다
  sellYears: 3,          // 매각 대금 = 올해 이익 × 3 (게임 값)
  text: {
    opened: '{name} 개업',
    stage: '{name}',
    closed: '폐업',
    sold: '가게 매각',
    ended: '가게 문을 닫고 쉬기로 했다',
    profitLine: '올해 이익',
    goodYear: '(장사가 잘된 해)',
    badYear: '(손님이 뜸한 해)',
    note: '가게·회사 이익은 게임 값이다.'
  }
};
