// 🛍️ 상점: 물건·경험·집·반려동물, 그리고 청약 통장 (기획서 3-6, 3-8, v0.11)
// 금액 단위: 만원. 값·효과·수명·확률은 모두 게임 밸런스 값이다 (실제 시세·통계가 아니다).
window.GAME_DATA.shop = {
  fromAge: 20,

  // cat: goods(오래 쓰는 물건: 가지고 있는 동안 매년 yearly, upkeep 은 매년 유지비, life 년 뒤 수명이 다함)
  //      exp(한 번의 경험: 그 자리에서 effects, 해마다 한 번)
  // group: 같은 group 은 하나만 가진다 (새로 사면 바꾼다). needs: 이벤트 조건과 같은 형식
  items: [
    { id: 'car_small', cat: 'goods', group: 'car', icon: '🚗', name: '경차', price: 1500, upkeep: 150, life: 12,
      yearly: { mental: 1 }, desc: '매년 멘탈 +1, 유지비 150' },
    { id: 'car_mid', cat: 'goods', group: 'car', icon: '🚙', name: '중형차', price: 3500, upkeep: 250, life: 14,
      yearly: { mental: 1, social: 1 }, desc: '매년 멘탈·사회성 +1, 유지비 250' },
    { id: 'piano', cat: 'goods', icon: '🎹', name: '디지털 피아노', price: 300, life: 20,
      yearly: { sense: 1 }, desc: '매년 감성 +1' },
    { id: 'pc', cat: 'goods', icon: '💻', name: '게이밍 컴퓨터', price: 250, life: 6,
      yearly: { reflex: 1, mental: 1 }, desc: '매년 반응·멘탈 +1' },
    { id: 'gym', cat: 'goods', icon: '🏋️', name: '홈트 기구', price: 200, life: 10,
      yearly: { health: 1 }, desc: '매년 체력 +1' },
    { id: 'books', cat: 'goods', icon: '📚', name: '책장 가득 책', price: 150, life: 25,
      yearly: { study: 1 }, desc: '매년 학업 +1' },
    { id: 'massage', cat: 'goods', icon: '💺', name: '안마의자', price: 400, life: 10,
      yearly: { health: 1, mental: 1 }, desc: '매년 체력·멘탈 +1' },

    { id: 'dinner', cat: 'exp', icon: '🍽️', name: '가족·친구와 외식', price: 50,
      effects: { bond: 2, mental: 1 }, desc: '관계 +2, 멘탈 +1' },
    { id: 'class', cat: 'exp', icon: '🎨', name: '취미 클래스', price: 120,
      effects: { sense: 2, social: 1 }, desc: '감성 +2, 사회성 +1' },
    { id: 'spa', cat: 'exp', icon: '🧖', name: '호캉스', price: 150,
      effects: { mental: 4, health: 1 }, desc: '멘탈 +4, 체력 +1' },
    { id: 'trip', cat: 'exp', icon: '✈️', name: '해외여행', price: 300, needs: { flags: { not: ['inService'] } },
      lockedReason: '복무 중에는 갈 수 없다', effects: { mental: 6, bond: 2 }, desc: '멘탈 +6, 관계 +2' },
    { id: 'parents_trip', cat: 'exp', icon: '🧳', name: '부모님 효도 여행', price: 500, needs: { parentsAlive: true },
      lockedReason: '함께 갈 부모님이 계시지 않는다', effects: { bond: 6, mental: 2 }, desc: '관계 +6, 멘탈 +2' },
    { id: 'luxury', cat: 'exp', icon: '👜', name: '명품 가방', price: 800,
      effects: { mental: 3, social: 2 }, desc: '멘탈 +3, 사회성 +2' }
  ],

  // 집: 계약금(downRatio)을 내고 나머지는 주택담보대출. 대출은 loanYears 년 동안 원금을 나눠 갚고, 남은 원금에 이자(rate)
  homes: [
    { id: 'apt_local', icon: '🏠', name: '지방 아파트', price: 30000 },
    { id: 'apt_capital', icon: '🏙️', name: '수도권 아파트', price: 70000 }
  ],
  // 청약은 계약금 10%(실제 분양 계약금과 비슷), 나머지는 중도금·잔금 대출로 본다 (게임 단순화)
  loan: { downRatio: 0.3, subDownRatio: 0.1, years: 25, rate: 0.03 },

  // 반려동물: 입양 방법별 값, 매년 돌봄비·효과, 수명(년)
  maxPets: 2,
  pets: [
    { id: 'dog', icon: '🐶', name: '강아지', upkeep: 150, yearly: { mental: 2, bond: 1, health: 1 }, life: [12, 16],
      names: ['콩이', '보리', '초코', '두부', '해피', '몽이', '누룽지'], desc: '매년 멘탈 +2, 관계·체력 +1 (산책), 돌봄비 150' },
    { id: 'cat', icon: '🐱', name: '고양이', upkeep: 100, yearly: { mental: 2, bond: 1 }, life: [13, 18],
      names: ['나비', '치즈', '까미', '루루', '모모', '호두', '양말'], desc: '매년 멘탈 +2, 관계 +1, 돌봄비 100' }
  ],
  adopt: [
    { id: 'shelter', label: '보호소에서 입양', price: { dog: 30, cat: 20 } },
    { id: 'breeder', label: '분양받기', price: { dog: 150, cat: 100 } }
  ],

  // 청약 통장: 매달 넣는 돈(만원). 2년 넘게 넣으면 해마다 당첨 추첨 (확률은 게임 값)
  subscription: {
    minMonths: 24,
    // v0.12: 꾸준히 넣는 사람의 40% 안팎이 평생 한 번 당첨되도록 낮춤 (게임 값)
    chance: { base: 0.005, perYear: 0.0012, maxYears: 0.018, married: 0.008, perChild: 0.006, maxChild: 0.012 },
    // 분양가: 수도권에서 태어났으면 수도권, 아니면 지방 (게임 단순화)
    price: { capital_school: 50000, capital: 50000, metro: 28000, rural: 25000 },
    names: { capital_school: '수도권 새 아파트', capital: '수도권 새 아파트', metro: '지방 새 아파트', rural: '지방 새 아파트' }
  },

  text: {
    tab: '🛍️ 상점',
    title: '🛍️ 상점',
    note: '값·효과는 게임 값입니다.',
    lockedAge: '{n}세부터 직접 살 수 있다',
    noMoney: '돈이 모자란다',
    noDown: '계약금 {n}이 모자란다',
    owned: '가지고 있다',
    usedThisYear: '올해는 이미 했다',
    hasHome: '이미 내 집이 있다',
    maxPets: '반려동물은 {n}마리까지',
    bought: '🛍️ {icon} {name} 구입 (-{price})',
    did: '🛍️ {icon} {name} (-{price})',
    replaced: '타던 차는 중고로 넘겼다',
    adopted: '{icon} 새 가족 — {kind} "{name}" ({how}, -{price})',
    adoptedMilestone: '{kind} "{name}" 입양',
    petGone: '🕯️ {icon} {name}, {years}년을 함께한 가족이 곁을 떠났다. 한동안 산책 시간이면 현관을 바라보았다.',
    petMilestone: '반려동물 "{name}" 떠남',
    itemGone: '{icon} 오래 쓴 {name}, 이제 보내 줄 때가 됐다.',
    homeBought: '🏠 {name} 계약 (집값 {price} · 계약금 {down} · 대출 {loan})',
    homeMilestone: '내 집 마련 ({name})',
    loanDone: '🎉 주택담보대출을 다 갚았다.',
    sections: { goods: '오래 쓰는 물건', exp: '경험 (해마다 한 번)', home: '집 (계약금 30% + 대출)', pets: '반려동물' },
    ownedTitle: '가진 것',
    nothingOwned: '아직 산 것이 없다.',
    flowUpkeep: '유지비·돌봄비',
    flowLoan: '대출 상환',
    flowSub: '청약',
    subWinLine: '📩 청약 당첨 문자가 왔다!',
    subNoMoney: '청약에 넣을 돈이 없었다',
    subClosed: '🏡 {age}세, 청약 통장을 해지했다. 모아 둔 {n}이 내 돈으로 들어왔다.',
    subForfeit: '청약 당첨을 포기했다. 통장 가입 기간이 처음부터 다시 시작된다.',
    subStatus: '청약 통장 {n} · {m}개월째'
  }
};
