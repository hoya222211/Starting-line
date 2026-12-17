// 학과와 직무 가점 (기획서 7-2). 학과 추가 = 이 목록에 한 줄 추가.
// jobBonus 는 직무 판정 가점(게임 값), minStudy 는 의치한약수 학업 기준(게임 값). v0.18: 98~92 는 거의 아무도 닿지 못해서(0%) 82~76 으로 낮춤, v1.22: 실제 입결 순서(의 > 치 > 한 > 약 > 수)대로 86~78 로 조금 벌림
window.GAME_DATA.majors = {
  // 계열 (17세 문·이과 선택)
  tracks: {
    liberal: { name: '문과', icon: '📖' },
    science: { name: '이과', icon: '🔬' }
  },
  // 수업 연한: 4년제·전문대, 의치한약수는 학과의 years 를 쓴다
  yearsByTier: { top: 4, mid: 4, low: 4, national: 4, regional: 4, college: 2, kyodae: 4 },
  // v1.05: 단계마다 패러디 학교 여러 개 (14장 규칙 5). 한 판에서는 시드로 하나씩 정해진다.
  // v1.06: 서울은 기획자가 고른 이름, 지방 거점 국립대·사립대는 학교 이름 없이 (학교마다 차이가 커서)
  universities: {
    top: ['한국대', '욘세대', '고구려대'],
    mid: ['명륜관대', '서약대', '두양대'],
    low: ['궁민대', '순실대', '충녕대'],
    national: ['지방 거점 국립대'],
    regional: ['지방 사립대'],
    college: ['전문대'],
    kyodae: ['교대'],
    // v1.07 과학기술원 (이과만). 서울 상위권 단계에서 열린다. 한국대급 두 곳은 패러디, 나머지 셋은 실제 이름 그대로 (기획자 결정)
    sci_top: ['가이스트', '보스텍'],
    sci_mid: ['유니스트', '지스트', '디지스트']
  },
  // 과학기술원 (v1.07): 학업 기준과 공채 직무 가점 (게임 값). 출신 학교 보정은 서울 상위권과 같은 0
  sciInst: {
    top: { minStudy: 80, label: '과학기술원 출신', jobBonus: { research: 3, dev: 2, production: 1 } },
    mid: { minStudy: 0, label: '과학기술원 출신', jobBonus: { research: 2, dev: 1, production: 1 } }
  },
  militaryYears: 2,   // 남성 병역 (졸업 나이에 더함)
  list: [
    // ── 문과 ──
    { id: 'business',   name: '경영학과',     icon: '📊', track: 'liberal', jobBonus: { marketing: 2, hr: 2, finance: 2 },
      result: '첫 조별 과제에서 발표를 맡았다.' },
    { id: 'economics',  name: '경제학과',     icon: '📈', track: 'liberal', jobBonus: { finance: 3, planning: 1 },
      result: '첫 수업부터 그래프가 쏟아졌다.' },
    { id: 'korean',     name: '국어국문학과', icon: '✒️', track: 'liberal', jobBonus: { marketing: 1, pr: 2 },
      result: '과방 책장에 시집이 빼곡했다.' },
    { id: 'history',    name: '사학과',       icon: '🏛️', track: 'liberal', jobBonus: { hr: 1, planning: 1, exam: 1 },
      result: '답사 일정표에 절 이름이 줄줄이 적혀 있었다.' },
    { id: 'philosophy', name: '철학과',       icon: '🤔', track: 'liberal', jobBonus: { hr: 1, planning: 1, exam: 1 },
      result: '"그래서 철학 하면 뭐 먹고 사냐"는 질문을 처음 들었다.' },
    // ── 사범대 (v1.09): 졸업하면 중등 임용시험. 공채에 지원해도 되지만 가점은 작다 ──
    { id: 'edu_korean',  name: '국어교육과', icon: '📖', track: 'liberal', edu: true, jobBonus: { pr: 1, hr: 1 },
      result: '첫 전공 수업에서 교수님이 "여러분은 가르칠 사람입니다"라고 말했다.' },
    { id: 'edu_english', name: '영어교육과', icon: '🔤', track: 'liberal', edu: true, jobBonus: { marketing: 1, sales: 1 },
      result: '원어민 교수의 첫 수업은 출석 부르기부터 영어였다.' },
    { id: 'edu_social',  name: '사회교육과', icon: '🗺️', track: 'liberal', edu: true, jobBonus: { hr: 1, planning: 1 },
      result: '첫 답사 버스에서 지도책을 펴 든 동기가 있었다.' },
    // ── 이과 ──
    { id: 'edu_math',    name: '수학교육과', icon: '📐', track: 'science', edu: true, jobBonus: { finance: 1, dev: 1 },
      result: '증명 문제 하나를 칠판 세 개에 걸쳐 풀었다.' },
    { id: 'edu_science', name: '과학교육과', icon: '🔭', track: 'science', edu: true, jobBonus: { research: 1, production: 1 },
      result: '실험실 열쇠 당번표에 내 이름이 먼저 올라갔다.' },
    { id: 'cs',         name: '컴퓨터공학과', icon: '💻', track: 'science', jobBonus: { dev: 3, planning: 1 },
      result: '첫 과제에서 세미콜론 하나 때문에 밤을 새웠다.' },
    { id: 'chem',       name: '화학공학과',   icon: '⚗️', track: 'science', jobBonus: { production: 3, research: 2 },
      result: '실험복 소매에 얼룩이 하나둘 늘었다.' },
    { id: 'mech',       name: '기계공학과',   icon: '⚙️', track: 'science', jobBonus: { production: 2, research: 2 },
      result: '설계 과제로 기숙사 불이 꺼질 줄 몰랐다.' },
    { id: 'ee',         name: '전자공학과',   icon: '🔌', track: 'science', jobBonus: { dev: 2, research: 2 },
      result: '회로 기판 위 납땜 연기가 익숙해졌다.' },
    { id: 'science',    name: '자연과학부',   icon: '🧪', track: 'science', jobBonus: { research: 3 },
      result: '실험 결과가 교과서와 다르게 나와 하루 종일 붙잡고 있었다.' },
    { id: 'elem_edu', name: '초등교육과', icon: '🍎', track: null, hidden: true, jobBonus: {},   // v1.08 교대 (학과 선택에는 안 나온다)
      result: '교생 실습 첫날, 아이들이 "선생님!" 하고 부르는 소리에 두 번 돌아봤다.' },
    // ── 미대 (v0.40): 문·이과 상관없이, 고등학교 '입시 미술' 계획을 했거나 미술 선생님 권유를 받아들였으면 열린다 ──
    // 미술 판정 가점은 data/checks.js majorBonus. 디자인과는 회사 공채 디자인 직무 +3·마케팅 +1 (게임 값, v0.41)
    { id: 'painting',   name: '회화과',       icon: '🖼️', track: 'any', art: true, jobBonus: {},
      result: '첫 실기 수업, 교수가 내 캔버스 앞에서 말없이 고개를 끄덕였다.' },
    { id: 'design',     name: '디자인과',     icon: '📐', track: 'any', art: true, jobBonus: { design: 3, marketing: 1 },
      result: '첫 과제 마감 전날, 과실 불이 새벽까지 꺼지지 않았다.' },
    // ── 의치한약수: 이과 + 수능 '서울' 단계 + 학업 기준 ──
    { id: 'medicine',   name: '의대',   icon: '🩺', track: 'science', medical: true, minStudy: 86, years: 6, profession: 'doctor',
      result: '해부학 실습 첫날, 다들 말이 없었다.' },
    { id: 'dentistry',  name: '치대',   icon: '🦷', track: 'science', medical: true, minStudy: 84, years: 6, profession: 'dentist',
      result: '석고 모형을 손에 쥐고 밤늦게까지 깎았다.' },
    { id: 'kmedicine',  name: '한의대', icon: '🌿', track: 'science', medical: true, minStudy: 82, years: 6, profession: 'kdoctor',
      result: '본초학 책 냄새가 방 안에 배었다.' },
    { id: 'pharmacy',   name: '약대',   icon: '💊', track: 'science', medical: true, minStudy: 81, years: 6, profession: 'pharmacist',
      result: '외울 약 이름이 끝도 없이 이어졌다.' },
    { id: 'vet',        name: '수의대', icon: '🐾', track: 'science', medical: true, minStudy: 78, years: 6, profession: 'vet',
      result: '실습 농장에서 송아지가 손바닥을 핥았다.' }
  ]
};
