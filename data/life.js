// 생활 설정 (기획서 3-6). 모든 금액·비율은 게임 밸런스 값이며 실제 투자·생활비 정보가 아니다.
// 금액 단위: 만원/년
window.GAME_DATA.life = {
  groups: [
    { key: 'exercise', label: '🏃 운동', fromAge: 8, options: [
      { id: 'none', label: '안 함' }, { id: 'some', label: '틈틈이' }, { id: 'often', label: '자주' }] },
    { key: 'lateSnack', label: '🌙 야식', fromAge: 8, toggle: true },
    { key: 'invest', label: '💰 돈 굴리기', fromAge: 20, options: [
      { id: 'deposit', label: '예금' }, { id: 'savings', label: '적금' }, { id: 'stock', label: '주식' }] },
    // v0.11: 청약은 돈 굴리기에서 빼서 매달 넣는 통장으로 (당첨 추첨은 js/shop.js)
    { key: 'subscription', label: '🏡 청약 통장 (매달)', fromAge: 20, options: [
      { id: 'none', label: '안 넣음' }, { id: 'm10', label: '10만' }, { id: 'm25', label: '25만' }, { id: 'm50', label: '50만' }] },
    { key: 'spending', label: '🛒 소비', fromAge: 20, options: [
      { id: 'frugal', label: '아껴 쓰기' }, { id: 'normal', label: '보통' }, { id: 'enjoy', label: '즐기며 쓰기' }] },
    { key: 'housing', label: '🏠 사는 곳', fromAge: 20, options: [
      { id: 'parents', label: '부모님 집' }, { id: 'monthly', label: '월세' },
      { id: 'jeonse', label: '전세', minMoney: 10000, lockedReason: '전세 보증금이 없다' },
      { id: 'own', label: '내 집', needsHome: true, lockedReason: '아직 내 집이 없다' }] },
    { key: 'donate', label: '🎁 기부 (수입의 1%)', fromAge: 20, toggle: true }
  ],
  lockedAgeReason: '{n}세부터 정할 수 있다',

  exerciseHealth: { none: 0, some: 1, often: 2 },
  // 나이 들며 해마다 빠지는 체력 (게임 값, v0.28: 예전 30세 −1·50세 −2 는 59세에 대부분 체력 0 이 되어서 늦춤). 큰 나이부터 적는다.
  aging: {
    steps: [{ from: 70, loss: 2 }, { from: 45, loss: 1 }],
    lowHealth: 20,
    lowHealthLine: '⚠️ 계단 몇 층에도 숨이 찼다. 몸을 챙길 때가 된 것 같다. (생활 설정의 🏃 운동)'
  },
  lateSnack: { mental: 1, health: -1 },

  baseLiving: 600,
  housing: {
    parents: { cost: 0, effects: { bond: 1, mental: -1 } },
    monthly: { cost: 500, effects: {} },
    jeonse: { cost: 150, effects: { mental: 1 } },
    own: { cost: 100, effects: { mental: 2 } }      // 관리비·세금 (대출 상환은 js/shop.js)
  },
  spending: {
    frugal: { mult: 0.7, effects: { mental: -1 } },
    normal: { mult: 1, effects: {} },
    enjoy: { mult: 1.4, effects: { mental: 2 } }
  },
  // 게임 안에는 물가 상승이 없어서, 수익률도 물가를 뺀 것처럼 낮게 잡는다 (게임 값)
  returns: {
    deposit: { rate: 0.005 },
    savings: { rate: 0.01 },
    stock: { min: -0.2, max: 0.23 }
  },
  subscriptionMonthly: { none: 0, m10: 10, m25: 25, m50: 50 },   // 청약 통장에 매달 넣는 돈 (만원)
  donate: { rate: 0.01, fameAfterYears: 5 },

  // 관계는 챙기지 않으면 조금씩 멀어진다 (20세부터 매년, 게임 값). 배우자·자녀가 있으면 덜 멀어진다.
  bondFade: { alone: 2, family: 1 },

  // 올해 돈의 흐름 한 줄
  flowText: { income: '수입', living: '생활비', invest: '돈 굴리기', donate: '기부', nothingToInvest: '굴릴 돈이 없었다' }
};
