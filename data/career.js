// 회사 생활·전문직·생계 수입 (기획서 7-3, 8장). 연봉 통계는 data/stats.js.
// 여기 있는 배율·연차·비율은 모두 게임 값이다 (통계라고 부르지 않는다).
window.GAME_DATA.career = {
  // 대기업: 실제 회사 이름을 살짝 비튼 패러디 (14장 규칙 5, v0.86). 중소기업은 이름 없이 "중소기업".
  companies: [
    { name: '샘송전자', group: '샘송그룹', industry: '반도체·전자' },
    { name: 'SC로우닉스', industry: '반도체·전자' },
    { name: '근대자동차', industry: '자동차' },
    { name: '키위자동차', industry: '자동차' },
    { name: '코코아', industry: '플랫폼·IT' },
    { name: '네이웃', industry: '플랫폼·IT' },
    { name: '로켓팡', industry: '플랫폼·IT' },
    { name: '럭키화학', industry: '화학·정유' },
    { name: '로또마트', industry: '유통' },
    { name: '구한은행', industry: '금융' }
  ],
  smallCompanyName: '중소기업',

  // 직무 (학과 가점 키와 같다: data/majors.js jobBonus)
  roles: [
    { id: 'marketing',  name: '마케팅',    icon: '📣', pick: '자소서 첫 줄에 "트렌드"라는 단어를 세 번 썼다가 지웠다.' },
    { id: 'hr',         name: '인사',      icon: '🗂️', pick: '"사람을 좋아한다"는 문장을 어떻게 증명할지 고민했다.' },
    { id: 'finance',    name: '재무',      icon: '🧾', pick: '엑셀 단축키 목록을 모니터 옆에 붙였다.' },
    { id: 'sales',      name: '영업',      icon: '🤝', pick: '면접 연습을 거울 앞에서 웃으며 했다.' },
    { id: 'planning',   name: '기획',      icon: '🧭', pick: '"기획은 결국 설득"이라는 말을 노트 첫 장에 적었다.' },
    { id: 'dev',        name: '개발',      icon: '💻', pick: '코딩 테스트 문제를 밤새 풀었다.' },
    { id: 'research',   name: '연구',      icon: '🔬', pick: '졸업 논문 요약을 한 장으로 줄이느라 애먹었다.' },
    { id: 'production', name: '생산·공정', icon: '🏭', pick: '공장 견학 사진을 포트폴리오 맨 앞에 넣었다.' },
    // v0.41: 제품·UX·브랜드 디자이너. 디자인과 가점이 붙는다
    { id: 'design',     name: '디자인',    icon: '🎨', pick: '포트폴리오 첫 장을 몇 번이나 바꿔 끼웠다.' }
  ],

  // 직급: mult = 연봉 배율(게임 값), years = 다음 승진 심사까지 연차(게임 값)
  // maxTries = 다음 직급 심사를 볼 수 있는 횟수, promoBase = 다음 직급 심사 목표치 (게임 값)
  ranks: [
    { id: 'staff',    name: '사원', mult: 0.85, years: 4, promoBase: 9 },
    { id: 'assoc',    name: '대리', mult: 0.95, years: 4, promoBase: 12 },
    { id: 'manager',  name: '과장', mult: 1.05, years: 5, promoBase: 14, maxTries: 3 },
    { id: 'deputy',   name: '차장', mult: 1.15, years: 5, promoBase: 17, maxTries: 3 },
    { id: 'director', name: '부장', mult: 1.25, years: 6, promoBase: 24, maxTries: 2 },
    { id: 'exec',     name: '임원', mult: 2.0, office: true, plate: '상무이사' }   // office: 개인실 인생 창 (v0.69), plate: 명패
  ],
  promoRetryYears: 2,   // 승진에 떨어지면 몇 년 뒤 다시
  retireAge: 60,        // 정년
  survivalUntil: 70,    // 생계 루트 일은 이 나이까지 (그 뒤로는 수입 없음)

  // 취직하면 이 계획들은 그 시기의 직장 계획으로 바뀐다 (v0.8)
  replaceOnHire: ['yo_study', 'yo_work', 'yo_default', 'th_default', 'th_selfdev', 'md_default'],
  workPlans: { youth: 'yo_job', thirties: 'th_career', midlife: 'md_work' },

  // 노후 수입 (v0.8). 연금 금액은 data/stats.js pension (통계). 아래 두 값은 게임 단순화 값.
  pensionAge: 65,                 // 국민연금·기초연금을 받기 시작하는 나이
  basicPensionAssetLimit: 20000,  // 기초연금: 자산이 이보다 적으면 받는다 (실제는 소득인정액 기준)

  takeHome: 0.85,      // 실수령 비율 (세금·4대보험, 게임 값)
  // 수입이 늘면 씀씀이도 는다: 실수령의 일부가 생활비에 더해진다 (게임 값).
  // v1.26: 한 비율(60%)이면 2억을 버는 사람이 1억 넘게 썼다 → 세금처럼 구간마다 비율을 낮춘다 (upTo 만원까지 rate)
  incomeSpend: [{ upTo: 5000, rate: 0.6 }, { upTo: 10000, rate: 0.4 }, { upTo: Infinity, rate: 0.25 }],

  // 전문직 (의치한약수). paySource: 'stats' 면 data/stats.js medicalPay, 아니면 pay(게임 값)
  professions: {
    doctor:     { name: '의사',     icon: '🩺', trainingYears: 5, trainingName: '전공의', paySource: 'stats', doneName: '전문의',
                  trainingNames: ['인턴', '레지던트 1년차', '레지던트 2년차', '레지던트 3년차', '레지던트 4년차'] },
    dentist:    { name: '치과의사', icon: '🦷', trainingYears: 0, paySource: 'stats' },
    kdoctor:    { name: '한의사',   icon: '🌿', trainingYears: 0, paySource: 'stats' },
    pharmacist: { name: '약사',     icon: '💊', trainingYears: 0, paySource: 'stats' },
    vet:        { name: '수의사',   icon: '🐾', trainingYears: 0, pay: 7000 }
  },
  // 의사 전공 과 (v0.34). 보수 비율·지원율은 실제 통계(data/stats.js specialty).
  // acute: 밤에도 응급 환자를 받는 과. 당직 단계 = 지원율(인원이 모자랄수록) + acute (게임 규칙, 아래 duty)
  specialties: [
    { id: 'er',    name: '응급의학과',     icon: '🚑', acute: true },
    { id: 'obgy',  name: '산부인과',       icon: '🤰', acute: true },
    { id: 'cs',    name: '흉부외과',       icon: '🫀', acute: true },
    { id: 'peds',  name: '소아청소년과',   icon: '🧸', acute: true },
    { id: 'gs',    name: '외과',           icon: '🔪', acute: true },
    { id: 'ns',    name: '신경외과',       icon: '🧠', acute: true },
    { id: 'rehab', name: '재활의학과',     icon: '🦽' },
    { id: 'derm',  name: '피부과',         icon: '✨' },
    { id: 'eye',   name: '안과',           icon: '👁️' }
  ],
  // 당직 (게임 값): 지원율 50% 미만 2단계, 100% 미만 1단계, 그 이상 0단계 + acute 1단계 (최대 3).
  // 50세부터 한 단계 줄고(후배가 맡음), 개원하면 없다. 단계마다 해마다 깎이는 체력·멘탈
  duty: {
    applySteps: [{ under: 50, level: 2 }, { under: 100, level: 1 }],
    lighterAt: 50,
    levels: [null, { health: -1, mental: -1 }, { health: -2, mental: -2 }, { health: -3, mental: -4 }],
    // 지원율이 100% 를 넘는 과는 자리 경쟁 판정: 25%p 마다 −1 (게임 값)
    competeStep: 25,
    // 당직 적은 병원으로 옮기면: 당직 2단계 줄고 보수 0.85배 (게임 값)
    relief: { levels: 2, pay: 0.85 }
  },
  trainingPay: [4500, 5000, 5300, 5600, 5900],   // 수련 보수: 인턴, 레지던트 1~4년차 (게임 값, v0.33)
  // 면허 뒤 보수 (v0.33): 통계 평균 × 연차 배율. 첫해 0.7 → 해마다 +0.03 → 15년 차 1.15 에서 멈춘다 (게임 값, 한평생 평균이 통계 평균 근처)
  medicalExp: { start: 0.7, rate: 0.03, max: 1.15 },
  // 재능 루트·음악의 grow 자리 (코치·해설·강사 등): 같은 자리 1년마다 +3%, 15년까지 (게임 값, v0.33)
  expGrowth: { rate: 0.03, maxYears: 15 },
  clinicMult: 1.3,      // 개원에 성공하면 보수 배율 (게임 값)

  // 남성 병역 (기획서 7-7, v0.8). 약 18개월을 게임에서는 달력 해 2년으로 본다 (게임 단순화).
  // 복무 중엔 직장 수입·연차가 멈추고 생활비가 들지 않는다.
  military: {
    years: 2,
    enlisted: '입대',
    exempt: '병역 특례 (예술·체육요원)',
    exemptEarly: '병역 특례로 조기 전역 (예술·체육요원)',
    discharged: '전역',
    serving: '🎖️ 군 복무 중',
    dischargeLine: '🎖️ 전역했다. 위병소를 나서며 뒤를 한 번 돌아봤다.'
  },

  // 화면 문구
  text: {
    survivalJob: '아르바이트·계약직',
    salaryLine: '연봉',
    workBonus: '일에 몰두한 성과급 +{n}',
    sourceNote: '연봉 기준: {source} ({year}). 직급 배율·실수령 비율은 게임 값.',
    computedNote: '20대 대기업·중소기업 값은 계산값',
    gameValue: '게임 값',
    hired: '{company} {role} 사원으로 입사',
    promoted: '{rank} 승진',
    licensed: '{name} 면허 취득',
    trainingDone: '{name} 수련을 마쳤다',
    nthYear: '{name} {n}년차',
    // 당직 단계 1~3 의 한 해 문장 (v0.34)
    dutyLines: ['🌙 한 달에 몇 번 당직을 섰다.', '🌙 당직이 이어졌다. 집보다 당직실에서 잔 날이 많았다.', '🌙 사람이 모자라 당직이 끝없이 돌아왔다. 연속 근무 뒤 네 시간쯤 잤다.'],
    specialtyChosen: '{name} 전공',
    medExpNote: '연차에 따라 조정한 값은 게임 값.',
    retired: '정년퇴직',
    severance: '퇴직금',
    retiredOther: '은퇴',
    survivalEnd: '일을 그만두었다',
    moved: '{company}(으)로 이직',
    layoff: '희망퇴직',
    ownPath: '회사를 나와 내 일을 시작',
    dischargedAge: '정년 전역',          // 군인의 정년 (v1.52)
    discharged: '전역',                 // 공직 (ROTC 의무 복무 끝, 계급 정년)
    examPath: '시험 준비를 위해 일을 그만둠',
    bonusPay: '성과급',
    consolation: '위로금',
    nationalPension: '국민연금',
    basicPension: '기초연금',
    civilPension: '공무원연금',
    militaryPension: '군인연금',
    publicPensionSet: '{kind} 수급권이 생겼다 (월 {n}, {from})',
    publicPensionNow: '전역 다음 해부터',
    publicPensionAge: '{n}세부터',
    publicLump: '퇴직일시금 +{n}',
    publicPensionSource: '{kind}: 재직 중 평균 봉급 × 재직 햇수 × 지급률(법정 계산식), 수당이 빠진 봉급을 {source} ({year}, 월 {avg}) 근처가 되게 보정한 게임 값.',
    pensionLine: '🧓 연금이 들어오기 시작했다 ({list})',
    pensionEach: '{kind} 월 {n}',
    pensionPin: '{list} 수령 시작',
    // 돈의 흐름 아래 연금 칸 (v1.51)
    pensionTitle: '🧓 연금',
    pensionNow: '{kind} 월 {n} 받는 중 (1년 {y})',
    pensionExpect: '{kind} 월 {n} 예상 — 지금까지 {y}년, {from}',
    pensionWait: '{kind} 월 {n} — {from}',
    pensionShort: '{kind} {y}년 — {left}년 더 일하면 65세부터 월 {n}',
    pensionShortPublic: '{kind} {y}년 — {left}년 더 근무하면 연금, 지금 그만두면 퇴직일시금 {n}',
    pensionNone: '{kind} 없음 — 일한 햇수 {y}년 (10년부터 받는다)',
    pensionSource: '연금 기준: {source} ({year}). 받는 나이·기초연금 자산 기준은 게임 단순화 값.',
    jobless: '무직'
  }
};
