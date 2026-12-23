// 🛍️ 상점: 물건·경험·집·반려동물, 그리고 청약 통장 (기획서 3-6, 3-8, v0.11)
// 금액 단위: 만원. 값·효과·수명·확률은 모두 게임 밸런스 값이다 (실제 시세·통계가 아니다).
window.GAME_DATA.shop = {
  fromAge: 20,

  // cat: car(차, v1.12: 실제 모델 이름 — 기획자 결정. 값·효과는 게임 값. 나이로 사라지지 않고 사고·고장 이벤트(events_car.js)로만 바뀐다)
  //      body 는 저녁 집 그림의 차 모양(mini·sedan·suv·van·sport), imported 는 수입차
  //      goods(오래 쓰는 물건: 가지고 있는 동안 매년 yearly, upkeep 은 매년 유지비, life 년 쯤 뒤 수명이 다함 — 살 때 ±20% 흔들림)
  //      exp(한 번의 경험: 그 자리에서 effects, 해마다 한 번)
  // group: 같은 group 은 하나만 가진다 (새로 사면 바꾼다). needs: 이벤트 조건과 같은 형식
  items: [
    { id: 'car_morning', cat: 'car', group: 'car', icon: '🚗', name: '기아 모닝', price: 1400, upkeep: 120, body: 'mini', color: '#e8b04a', yearly: { mental: 1 }, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 멘탈 +1, 유지비 120' },
    { id: 'car_casper', cat: 'car', group: 'car', icon: '🚗', name: '현대 캐스퍼', price: 1600, upkeep: 130, body: 'mini', color: '#7fae6a', yearly: { mental: 1 }, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 멘탈 +1, 유지비 130' },
    { id: 'car_avante', cat: 'car', group: 'car', icon: '🚗', name: '현대 아반떼', price: 2300, upkeep: 170, body: 'sedan', color: '#c9ccd1', yearly: { mental: 1 }, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 멘탈 +1, 유지비 170' },
    { id: 'car_sonata', cat: 'car', group: 'car', icon: '🚗', name: '현대 쏘나타', price: 3000, upkeep: 220, body: 'sedan', color: '#3f5a7a', yearly: { mental: 1, social: 1 }, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 멘탈 +1·사회성 +1, 유지비 220' },
    { id: 'car_grandeur', cat: 'car', group: 'car', icon: '🚗', name: '현대 그랜저', price: 4200, upkeep: 280, body: 'sedan', color: '#2b2f36', yearly: { mental: 1, social: 2 }, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 멘탈 +1·사회성 +2, 유지비 280' },
    { id: 'car_tucson', cat: 'car', group: 'car', icon: '🚗', name: '현대 투싼', price: 3000, upkeep: 220, body: 'suv', color: '#8a9aa8', yearly: { mental: 1, bond: 1 }, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 멘탈 +1·관계 +1, 유지비 220' },
    { id: 'car_santafe', cat: 'car', group: 'car', icon: '🚗', name: '현대 싼타페', price: 3800, upkeep: 260, body: 'suv', color: '#5a6a5a', yearly: { mental: 1, bond: 1, health: 1 }, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 멘탈 +1·관계 +1·체력 +1, 유지비 260' },
    { id: 'car_palisade', cat: 'car', group: 'car', icon: '🚗', name: '현대 팰리세이드', price: 4800, upkeep: 320, body: 'suv', color: '#e6e2da', yearly: { mental: 1, bond: 2 }, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 멘탈 +1·관계 +2, 유지비 320' },
    { id: 'car_carnival', cat: 'car', group: 'car', icon: '🚗', name: '기아 카니발', price: 4100, upkeep: 300, body: 'van', color: '#4a4f58', yearly: { bond: 2, mental: 1 }, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 관계 +2·멘탈 +1, 유지비 300' },
    { id: 'car_ioniq5', cat: 'car', group: 'car', icon: '🚗', name: '현대 아이오닉 5', price: 5000, upkeep: 110, body: 'suv', color: '#b9c4b0', yearly: { mental: 1 }, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 멘탈 +1, 유지비 110' },
    { id: 'car_g80', cat: 'car', group: 'car', icon: '🚗', name: '제네시스 G80', price: 6000, upkeep: 380, body: 'sedan', color: '#1f2a3a', yearly: { mental: 1, social: 2 }, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 멘탈 +1·사회성 +2, 유지비 380' },
    { id: 'car_modely', cat: 'car', group: 'car', icon: '🚗', name: '테슬라 모델 Y', price: 5300, upkeep: 130, body: 'suv', color: '#d8dbe0', yearly: { mental: 2 }, imported: true, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 멘탈 +2, 유지비 130 · 수입차 (수리비가 비싸다)' },
    { id: 'car_bmw5', cat: 'car', group: 'car', icon: '🚗', name: 'BMW 5시리즈', price: 7300, upkeep: 450, body: 'sedan', color: '#2f4f7a', yearly: { mental: 2, social: 2 }, imported: true, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 멘탈 +2·사회성 +2, 유지비 450 · 수입차 (수리비가 비싸다)' },
    { id: 'car_eclass', cat: 'car', group: 'car', icon: '🚗', name: '벤츠 E-클래스', price: 7800, upkeep: 480, body: 'sedan', color: '#9aa0a6', yearly: { mental: 2, social: 2 }, imported: true, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 멘탈 +2·사회성 +2, 유지비 480 · 수입차 (수리비가 비싸다)' },
    { id: 'car_911', cat: 'car', group: 'car', icon: '🚗', name: '포르쉐 911', price: 17000, upkeep: 900, body: 'sport', color: '#b8322a', yearly: { mental: 3, social: 1 }, imported: true, needs: { flags: { not: ['licenseReturned'] } }, lockedReason: '운전면허를 반납했다', desc: '매년 멘탈 +3·사회성 +1, 유지비 900 · 수입차 (수리비가 비싸다)' },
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
    // v1.14 새 물건
    { id: 'robot', cat: 'goods', icon: '🤖', name: '로봇청소기', price: 80, life: 6,
      yearly: { mental: 1 }, desc: '매년 멘탈 +1 (바닥이 늘 깨끗하다)' },
    { id: 'dishwasher', cat: 'goods', icon: '🍽️', name: '식기세척기', price: 150, life: 10, needs: { flags: { has: ['married'] } },
      lockedReason: '설거지를 두고 다툴 식구가 없다', yearly: { bond: 1 }, desc: '매년 관계 +1 (설거지 당번 다툼이 사라진다)' },
    { id: 'bike', cat: 'goods', icon: '🚲', name: '자전거', price: 60, life: 8,
      yearly: { health: 1 }, desc: '매년 체력 +1' },
    { id: 'camping', cat: 'goods', icon: '⛺', name: '캠핑 장비', price: 300, life: 12,
      yearly: { bond: 1, mental: 1 }, desc: '매년 관계·멘탈 +1' },
    { id: 'tablet', cat: 'goods', icon: '📱', name: '태블릿', price: 100, life: 5,
      yearly: { study: 1 }, desc: '매년 학업 +1 (인강·전자책)' },
    { id: 'glasses', cat: 'goods', icon: '👓', name: '돋보기안경', price: 10, life: 4, needs: { ageMin: 50 },
      lockedReason: '아직은 글씨가 잘 보인다', yearly: { study: 1 }, desc: '매년 학업 +1 (신문 글씨가 다시 보인다)' },
    { id: 'hearing', cat: 'goods', icon: '🦻', name: '보청기', price: 300, life: 6, needs: { ageMin: 60 },
      lockedReason: '60세부터', yearly: { social: 2 }, desc: '매년 사회성 +2 (대화를 놓치지 않는다)' },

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
      effects: { mental: 3, social: 2 }, desc: '멘탈 +3, 사회성 +2' },
    // v1.14 새 경험
    { id: 'local_trip', cat: 'exp', icon: '🚞', name: '국내여행', price: 80, needs: { flags: { not: ['inService'] } },
      lockedReason: '복무 중에는 갈 수 없다', effects: { mental: 3, bond: 1 }, desc: '멘탈 +3, 관계 +1' },
    { id: 'concert', cat: 'exp', icon: '🎤', name: '콘서트', price: 20, needs: { flags: { not: ['inService'] } },
      lockedReason: '복무 중에는 갈 수 없다', effects: { mental: 2, sense: 2 }, desc: '멘탈·감성 +2' },
    { id: 'photo', cat: 'exp', icon: '📸', name: '가족사진 촬영', price: 40, needs: { anyOf: [{ flags: { has: ['married'] } }, { parentsAlive: true }] },
      lockedReason: '함께 찍을 가족이 없다', effects: { bond: 3 }, desc: '관계 +3' },
    { id: 'cruise', cat: 'exp', icon: '🛳️', name: '크루즈 여행', price: 800, needs: { ageMin: 60 },
      lockedReason: '60세부터', effects: { mental: 6, bond: 3, health: -1 }, desc: '멘탈 +6, 관계 +3 (배멀미 체력 -1)' },
    // 아이 학원·과외: 8~18세 아이마다 한 해가 쌓이고, 아이가 19세에 대학을 정할 때 가점 (data/family.js kids.academyBonus)
    { id: 'academy', cat: 'exp', icon: '📚', name: '아이 학원·과외', price: 600, needs: { kidAge: [8, 18] }, kidAcademy: true,
      lockedReason: '학원에 다닐 나이의 아이가 없다', effects: { bond: -1, mental: -1 }, desc: '아이 대학 판정 가점 (2년마다 +1, 최대 +3) · 관계·멘탈 -1' }
  ],

  // 집: 계약금(downRatio)을 내고 나머지는 주택담보대출. 대출은 loanYears 년 동안 원금을 나눠 갚고, 남은 원금에 이자(rate)
  // v1.15: 집 종류 5개. grow 는 해마다 집값이 오르는 평균, swing 은 해마다 흔들리는 폭 (모두 게임 값 — 실제 시세·전망이 아니다).
  // 서울 핵심지는 오르고 지방·빌라는 제자리인 지역 격차를 단순하게 보여 준다
  homes: [
    { id: 'villa', icon: '🏘️', name: '빌라', price: 15000, grow: -0.005, swing: 0.02 },
    { id: 'officetel', icon: '🏢', name: '오피스텔', price: 20000, grow: -0.005, swing: 0.02 },
    { id: 'apt_local', icon: '🏠', name: '지방 아파트', price: 30000, grow: 0, swing: 0.025 },
    { id: 'apt_capital', icon: '🏙️', name: '수도권 아파트', price: 70000, grow: 0.01, swing: 0.035 },
    { id: 'apt_seoul', icon: '🌆', name: '서울 핵심지 아파트', price: 150000, grow: 0.02, swing: 0.045 }
  ],
  // 청약으로 받은 새 아파트의 집값 움직임 (태어난 지역 기준, 게임 단순화)
  subGrow: { capital_school: 'apt_capital', capital: 'apt_capital', metro: 'apt_local', rural: 'apt_local' },
  // 집을 팔 때 드는 비용 (중개수수료·세금을 합친 게임 값)
  sellFee: 0.015,
  // 청약은 계약금 10%(실제 분양 계약금과 비슷), 나머지는 중도금·잔금 대출로 본다 (게임 단순화)
  // 차 값 (v1.12): 해마다 15%씩 떨어지고 15% 아래로는 안 내려간다. 폐차는 찻값과 상관없이 scrap 만원 (게임 값)
  carValue: { yearly: 0.85, floor: 0.15, scrap: 30 },
  // 예전 저장본의 차 (경차·중형차) → 비슷한 급의 새 모델
  carRename: { car_small: 'car_casper', car_mid: 'car_sonata' },
  // 물건 수명 흔들림 (v1.12): 같은 해에 산 물건이 같은 해에 한꺼번에 끝나지 않게
  lifeJitter: 0.2,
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
    sameHome: '지금 사는 집이다',
    swapDesc: '갈아타기 · 계약금 {down} (지금 집 판 돈 {net} 먼저 씀)',
    sellName: '지금 집 팔기 → 월세로',
    sellDesc: '시세 {price} − 남은 대출 {loan} − 비용 {fee}',
    homeSold: '🏷️ {name} 매도 (시세 {price} · 산 값 {paid} · 대출 상환 {loan} · 비용 {fee} → {net})',
    homeSoldMilestone: '집을 팔았다 ({name})',
    homeValue: '{icon} {name} 시세 {price} (산 값 {paid})',
    maxPets: '반려동물은 {n}마리까지',
    bought: '🛍️ {icon} {name} 구입 (-{price})',
    did: '🛍️ {icon} {name} (-{price})',
    replaced: '타던 {name}는 중고로 넘겼다 (+{price})',
    adopted: '{icon} 새 가족 — {kind} "{name}" ({how}, -{price})',
    adoptedMilestone: '{kind} "{name}" 입양',
    petGone: '🕯️ {icon} {name}, {years}년을 함께한 가족이 곁을 떠났다. 한동안 산책 시간이면 현관을 바라보았다.',
    petMilestone: '반려동물 "{name}" 떠남',
    itemGone: '{icon} 오래 쓴 {name}, 이제 보내 줄 때가 됐다.',
    itemsGone: '📦 오래 쓴 물건들을 정리했다 — {list}.',
    carLeft: '남은 수명 약 {n}년',
    homeBought: '🏠 {name} 계약 (집값 {price} · 계약금 {down} · 대출 {loan})',
    homeMilestone: '내 집 마련 ({name})',
    loanDone: '🎉 주택담보대출을 다 갚았다.',
    sections: { car: '차 (하나만 · 바꾸면 타던 차는 중고로)', goods: '오래 쓰는 물건', exp: '경험 (해마다 한 번)', home: '집 (계약금 30% + 대출 · 집값은 해마다 움직인다)', pets: '반려동물' },
    // 상점 칸 (v1.18): 항목이 많아져서 한 번에 한 칸만 보여 준다. 숫자는 지금 살 수 있는 개수
    tabs: { exp: '🎟️ 경험', goods: '📦 물건', car: '🚗 차', home: '🏠 집', pets: '🐾 반려동물' },
    // 경험을 매년 자동으로 하기 (v1.57)
    yearlyOn: '🔁 매년 하는 중',
    yearlyOff: '매년 하기',
    yearlyHint: '켜 두면 해마다 자동으로 합니다. 돈이 모자란 해는 건너뜁니다.',
    yearlyNoMoney: '{icon} {name}: 돈이 모자라 쉬었다',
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
