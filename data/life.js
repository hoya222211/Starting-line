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
    // v0.49: 65세에 저절로 해지되어 모인 돈이 내 돈으로 들어온다 (게임 값)
    { key: 'subscription', label: '🏡 청약 통장 (매달)', fromAge: 20, toAge: 65, toAgeReason: '{n}세에 해지했다', options: [
      { id: 'none', label: '안 넣음' }, { id: 'm10', label: '10만' }, { id: 'm25', label: '25만' }, { id: 'm50', label: '50만' }] },
    { key: 'spending', label: '🛒 소비', fromAge: 20, options: [
      { id: 'frugal', label: '아껴 쓰기' }, { id: 'normal', label: '보통' }, { id: 'enjoy', label: '즐기며 쓰기' }] },
    { key: 'housing', label: '🏠 사는 곳', fromAge: 20, options: [
      { id: 'parents', label: '부모님 집' }, { id: 'monthly', label: '월세' },
      { id: 'jeonse', label: '전세', minMoney: 10000, lockedReason: '전세 보증금이 없다' },
      { id: 'own', label: '내 집', needsHome: true, lockedReason: '아직 내 집이 없다' }] },
    { key: 'donate', label: '🎁 기부 (수입의 1%)', fromAge: 20, toggle: true },
    // v0.29: 실손보험 — 보험료를 내면 치료비의 일부를 돌려받는다
    { key: 'insurance', label: '🩺 실손보험', fromAge: 20, toggle: true }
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
  // 실손보험 (v0.29, 게임 값 — 실제 보험 상품 정보가 아니다): 나이에 따라 오르는 연 보험료(만원), 치료비 중 돌려받는 비율
  insurance: { premium: [{ from: 60, cost: 120 }, { from: 40, cost: 60 }, { from: 20, cost: 30 }], cover: 0.7, backText: '🩺 실손보험' },

  // 관계는 챙기지 않으면 조금씩 멀어진다 (20세부터 매년, 게임 값). 배우자·자녀가 있으면 덜 멀어진다.
  bondFade: { alone: 2, family: 1 },

  // 올해 돈의 흐름 한 줄
  flowText: { income: '수입', living: '생활비', invest: '돈 굴리기', donate: '기부', insurance: '보험료', nothingToInvest: '굴릴 돈이 없었다' }
};

// 병 (v0.29, 게임 값). 암 발생의 기본 확률은 통계(data/stats.js cancer)이고 여기 있는 것은 보정뿐이다.
window.GAME_DATA.health = {
  // 체력에 따른 암 발생 보정 (체력 ≤ max 인 첫 줄)
  cancerHealth: [{ max: 30, mult: 1.3 }, { max: 70, mult: 1 }, { max: 100, mult: 0.8 }],
  // 치료가 듣지 않은 뒤 해마다 생을 마칠 확률
  cancerEndChance: 0.6,
  // 치매 (v0.65, 게임 값): 65세부터 해마다 h0 × e^(k × (나이 − 65)). 살아 있는 사람 중 70~74세 약 5%, 85세 이상 약 20%가 되게 맞춘 값
  // (통계: data/stats.js elder.dementia). 관계·계획 배율은 방향만 연구(사회적 고립·신체 활동이 위험 요인)를 따른 게임 값.
  dementia: { fromAge: 65, h0: 0.0064, k: 0.03, bondHigh: { min: 60, mult: 0.8 }, bondLow: { max: 19, mult: 1.3 },
    planMult: { sn_walk: 0.85, sn_hobby: 0.85, tw_memory: 0.85, tw_body: 0.9 },
    // 치매가 있으면 해마다 (검사·치료를 받았으면 2년에 한 번)
    yearly: { mental: -1, social: -1 } }
};
