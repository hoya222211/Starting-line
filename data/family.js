// 가족 (기획서 4-5). 금액·확률은 게임 밸런스 값.
window.GAME_DATA.family = {
  who: { father: '아버지', mother: '어머니' },
  // v1.03: 다문화 가정
  multi: { birthRow: '어머니가 {country}에서 오셨다', record: '어머니의 나라: {country}' },
  // v0.98: 한부모 가정. 나이·배율은 게임 값
  single: {
    ageMin: 3, ageMax: 10,          // 부모님이 따로 살게 되는 나이
    money: 0.6, moneyAid: 0.8,      // 용돈·독립 지원 배율 (한 사람 벌이 / 양육비 지원·할머니 도움을 받으면)
    casual: { father: '아빠', mother: '엄마' },
    milestone: '부모님이 따로 살게 되었다',
    record: '부모님이 따로 살게 됨 ({with}와 함께)',
    apartTag: '따로 삶',
    apartDied: '따로 살던 '
  },
  parentHealth: 72,           // 부모님 사망 확률 계산에 쓰는 체력값 (deathChance). v0.28 공식이 바뀌어도 예전(50)과 같은 확률이 되게 맞춤
  // 부모님 두 분이 모두 돌아가셨을 때 지금 형편에 따른 상속 (만원)
  inheritance: { rich: 15000, normal: 3000, poor: 0 },
  inheritText: '남겨 주신 것을 정리했다. 상속 +{n}',

  // 부모님이 돌아가신 해의 기록 ({who})
  parentDeath: {
    // v0.98: 따로 살던 부모님
    apart: [
      '🕯️ 따로 살던 {who}께서 돌아가셨다는 연락을 받았다. 마지막으로 만난 게 언제였는지 한참을 생각했다.',
      '🕯️ 따로 살던 {who}의 장례식에 갔다. 처음 보는 사람들이 나를 알아보고 고개를 숙였다.',
      '🕯️ 따로 살던 {who}께서 돌아가셨다. 휴대폰 속 마지막 문자를 오래 내려다봤다.'
    ],
    close: [
      '🕯️ {who}께서 돌아가셨다. 장례식장에서 처음 보는 젊은 시절 사진 앞에 오래 서 있었다.',
      '🕯️ {who}께서 돌아가셨다. 마지막 통화에서 "밥은 먹었니"라고 물으셨다.',
      '🕯️ {who}께서 돌아가셨다. 빈 방에 아직 {who}의 냄새가 남아 있었다.'
    ],
    distant: [
      '🕯️ {who}께서 돌아가셨다는 연락을 받았다. 마지막으로 만난 게 언제였는지 한참을 생각했다.',
      '🕯️ {who}께서 돌아가셨다. 하지 못한 말들이 장례식 내내 목에 걸려 있었다.'
    ],
    child: [
      '🕯️ {who}께서 돌아가셨다. 너무 어려서 장례식이 무엇인지 잘 몰랐다.',
      '🕯️ {who}께서 돌아가셨다. 그날 이후 집이 유난히 조용해졌다.'
    ]
  },
  closeBond: 50,              // 관계가 이 값 이상이면 close 문장

  // v1.04: 자녀의 학교·직장·용돈. 모든 수치는 게임 값 (통계 아님)
  kids: {
    order: ['첫째', '둘째', '셋째', '넷째'],
    schoolAge: 19,
    // 주사위(1~20) + 우리 집 형편(순자산) + 관계 + 내 학업 → 점수가 min 이상인 첫 단계
    wealthBonus: [{ min: 30000, add: 5 }, { min: 5000, add: 2 }, { min: 0, add: 0 }, { min: -1e12, add: -2 }],
    bondBonus: { min: 60, add: 2 },
    studyBonus: { min: 70, add: 1 },
    // 상점의 '아이 학원·과외' (v1.14): 2년마다 +1, 최대 +3 (게임 값)
    academyBonus: { per: 2, max: 3 },
    // 학교 이름은 나와 같은 목록(data/majors.js universities)에서 하나 (v1.05)
    schools: [
      { id: 'top', min: 25, years: 4, jobAdd: 5 },
      { id: 'mid', min: 22, years: 4, jobAdd: 4 },
      { id: 'low', min: 19, years: 4, jobAdd: 3 },
      { id: 'national', min: 15, years: 4, jobAdd: 3 },
      { id: 'regional', min: 12, years: 4, jobAdd: 2 },
      { id: 'college', min: 8, years: 2, jobAdd: 1 },
      { id: 'none', min: -99, years: 0, jobAdd: 0 }
    ],
    // 졸업하고 1~3년 뒤 첫 직장. 주사위 + 학교 가점 → min 이상인 첫 자리 (pro 는 한국대만)
    jobs: [
      { id: 'pro', min: 24, onlyTop: true, names: ['의사', '약사', '변호사'], allowance: 600 },
      { id: 'large', min: 19, allowance: 360 },
      { id: 'public', min: 15, name: '공무원', allowance: 240 },
      { id: 'small', min: 9, name: '중소기업', allowance: 180 },
      { id: 'free', min: 6, name: '프리랜서', allowance: 120, joinText: '💻 {who}가 프리랜서로 일을 시작했다.' },
      { id: 'seek', min: -99, name: '구직 중', allowance: 0, hard: true }
    ],
    hardChance: 0.03,     // 해마다 일이 힘들어질 확률 (실직·폐업 등)
    recoverChance: 0.35,  // 힘든 시기에서 벗어날 확률
    // 용돈: 내가 60세 이상이고 직장 수입이 없을 때. 관계에 따라 배율
    allowanceAge: 60,
    allowanceBond: [{ min: 60, mult: 1 }, { min: 30, mult: 0.7 }, { min: -1, mult: 0.3 }],
    text: {
      school: '🎓 {who}가 {school}에 들어갔다.',
      noSchool: '🧰 {who}는 대학 대신 바로 일을 배우기로 했다.',
      job: '💼 {who}가 {job}에 취직했다.',
      pro: '🩺 {who}가 {job} 면허를 땄다.',
      seek: '📮 {who}가 졸업했다. 아직 일자리를 찾고 있다.',
      hard: '🌧️ {who}가 일을 그만두고 힘든 시기를 보내고 있다. 용돈은 됐다고 했다.',
      recover: '🌤️ {who}가 다시 일을 시작했다. ({job})',
      allowance: '👨‍👩‍👧 자녀 용돈 +{n}',
      allowanceStop: '👨‍👩‍👧 자녀가 힘들어 올해는 용돈이 없다',
      milestoneSchool: '{who} {school} 입학',
      milestoneJob: '{who} {job} 취직',
      tag: { hard: '힘든 시기' }
    }
  },
  childLineChance: 0.15,      // 자녀가 있을 때 그 해 가족 이야기가 나올 확률
  childLines: [
    { min: 0, max: 0, lines: ['아이가 태어났다. 손가락 열 개, 발가락 열 개를 몇 번이고 세었다.'] },
    { min: 1, max: 6, lines: ['아이가 처음으로 "아빠", "엄마"를 불렀다.', '아이 어린이집 가방을 챙기는 게 아침의 시작이 되었다.', '아이가 열이 나서 밤새 이마를 짚었다.'] },
    { min: 7, max: 13, lines: ['아이가 처음으로 학교에 갔다. 가방이 몸보다 컸다.', '아이 학원비 고지서를 보며 한숨을 쉬었다.', '아이가 받아쓰기 100점을 받아 왔다.'] },
    { min: 14, max: 19, lines: ['아이가 사춘기라 방문을 닫고 말을 안 한다.', '아이의 진로 상담에 다녀왔다. 내가 그 나이 때 생각이 났다.', '아이가 수능을 봤다. 시험장 앞에서 한참을 서 있었다.'] },
    { min: 20, max: 120, lines: ['다 큰 아이가 독립했다. 방이 하나 비었다.', '아이에게서 "잘 지내?" 문자가 왔다.', '아이가 첫 월급으로 내복을 사 왔다.'] }
  ],

  // 결혼·출산 마일스톤 문장
  marryText: '결혼했다.',
  childText: '아이가 태어났다.'
};
