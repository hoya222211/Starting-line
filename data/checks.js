// 주사위 판정 정의 (기획서 6장). 목표치·보정은 게임 밸런스 값.

// 멘탈이 낮으면 모든 판정에서 내 점수가 깎인다 (기획서 7-3-3, v0.9, 게임 값).
// 위에서부터 처음 맞는 단계 하나만 쓴다. 판정에 noMental: true 가 있으면 빼지 않는다.
// 실력 기준 (v0.15, 게임 값): 판정에 minStat 이 있으면 그 스탯이 모자랄 때 주사위로도 넘지 못한다.
// 입시·선발·실력 승부에만 둔다 (결혼·승진·신고 같은 생활 판정에는 두지 않는다).
// 수능처럼 단계가 있는 판정은 단계마다 minStat (data/events_study.js SUNEUNG_TIERS).
window.GAME_DATA.minStatText = '{label} {need} 이상이어야 노려볼 수 있는 자리였다. (지금 {have})';

window.GAME_DATA.mentalPenalty = {
  checks: [
    { max: 10, add: 4, reason: '몸도 마음도 바닥이었다' },
    { max: 20, add: 2, reason: '지쳐서 집중이 되지 않았다' }
  ],
  growthMax: 20,                     // 이 이하면 계획 성장(멘탈 제외)이 절반
  growthNote: '(지쳐서 성장이 더뎠다)'
};

(function (C) {
  C.push({
    id: 'check_suneung', name: '수능', base: 14, stat: 'study', talent: 'math',
    planBonus: ['hi_academy', 'hi_self'], planLabel: '수험 생활',
    wealthMod: { rich: 0, normal: 2, poor: 5 },
    wealthReason: { normal: '인강 하나로 버텼다', poor: '학원 대신 알바를 해야 했다' },
    // 학원을 다녔으면 (학원 두 개 계획 또는 학원 재수) 다른 이유 (v0.57)
    wealthReasonIf: [{ if: { plan: ['hi_academy'], flagIs: { retaking: 'academy' } }, normal: '주말 특강과 입시 컨설팅은 엄두를 못 냈다', poor: '학원비를 대느라 주말엔 알바를 했다' }],
    extraMods: [{ if: { region: ['rural'] }, add: 1, reason: '입시 정보가 늘 한 박자 늦게 도착했다' }],
    successText: ['성적표를 받은 날, 엄마가 처음으로 먼저 울었다.', '원하던 대학 합격 문자가 새벽에 도착했다.'],
    failText: ['성적표를 접어 주머니에 넣고 한참을 걸었다.', '합격자 명단에 이름이 없었다. 몇 번을 새로고침해도.']
  });

  C.push({
    id: 'check_job_large', name: '대기업 공채', base: 16, stat: 'study', minStat: 40, talent: 'speech',
    planBonus: ['yo_study'], planLabel: '취업 준비', roleBonus: true,
    wealthMod: { rich: 0, normal: 1, poor: 3 },
    wealthReason: { normal: '스터디 회비도 아껴 써야 했다', poor: '면접 정장을 빌려 입고 갔다' },
    extraMods: [
      { if: { flagIs: { uniTier: 'mid' } }, add: 1, reason: '서류에서 학교 이름이 한 번 더 읽혔다' },
      { if: { flagIs: { uniTier: 'low' } }, add: 2, reason: '학교 이름에서 서류가 한 번 걸러졌다' },
      { if: { flagIs: { uniTier: 'national' } }, add: 2, reason: '지방대라는 이유로 서류에서 한 번 걸러졌다' },
      { if: { flagIs: { uniTier: 'regional' } }, add: 3, reason: '지방대 출신이라 서류 통과가 어려웠다' },
      { if: { flagIs: { uniTier: 'college' } }, add: 4, reason: '전문대 졸업장으로는 공채 문턱이 높았다' }
    ],
    successText: ['최종 합격 메일 제목을 다섯 번 읽었다.', '사원증 사진을 몇 번이나 다시 찍었다.'],
    failText: ['"귀하의 뛰어난 역량에도 불구하고" 로 시작하는 메일이 왔다.', '최종 면접에서 마지막 질문에 말이 막혔다.']
  });

  C.push({
    id: 'check_job_small', name: '중소기업 취업', base: 9, stat: 'social',
    planBonus: ['yo_work', 'yo_study'], planLabel: '구직 활동', roleBonus: true,
    wealthMod: { rich: 0, normal: 0, poor: 1 },
    wealthReason: { poor: '면접 보러 갈 교통비도 계산해야 했다' },
    successText: ['작은 회사였지만 첫 월급이 들어왔다.', '사장님이 직접 전화를 걸어 합격을 알려 주었다.'],
    failText: ['연락을 주겠다던 회사는 끝내 연락이 없었다.', '이력서를 서른 군데 넘게 냈다.']
  });

  // 승진 심사 (대리~부장). 집안 형편은 보지 않는다. 목표치는 게임 값.
  C.push({
    id: 'check_promotion', name: '승진 심사', base: 11, rankBase: true, stat: 'social', talent: 'speech',
    planBonus: ['yo_job', 'th_career', 'md_work'], planLabel: '일에 몰두',
    successText: ['인사 발표 게시판에서 내 이름을 세 번 확인했다.', '팀장이 어깨를 두드리며 "고생했다"고 했다.'],
    failText: ['명단에 동기 이름은 있고 내 이름은 없었다.', '"이번엔 TO가 부족했다"는 말을 들었다.']
  });

  // 임원 심사. 성별 불리함은 이 판정에만 (기획서 6-1 예시, 2장 원칙 1: 정해진 실패가 아니다)
  // v0.9: 여성 −4 는 임원 중 여성 비율이 통계(7.4%, data/stats.js womenExec)에 가깝게 나오도록 시뮬레이션으로 맞춘 게임 값
  C.push({
    id: 'check_promotion_exec', name: '임원 심사', base: 24, rankBase: true, stat: 'social', talent: 'speech',
    planBonus: ['th_career', 'md_work'], planLabel: '일에 몰두',
    extraMods: [{ if: { gender: 'f' }, add: 4, reason: '임원 후보 명단에 여성 이름은 드물었다 — 실제 대기업 임원 중 여성 7.4%' }],
    successText: ['임원실 문패에 내 이름이 걸렸다.', '축하 화분이 사무실 복도를 채웠다.'],
    failText: ['인사 발표 날, 조용히 책상 정리를 시작한 선배들이 보였다.', '"다음에 한 번 더 보자"는 말이 마지막 위로였다.']
  });

  // 경력직 이직 (중소기업 → 대기업, v0.8). 출신 대학 보정이 남는다.
  C.push({
    id: 'check_job_move', name: '경력직 이직', base: 14, stat: 'social', talent: 'speech',
    planBonus: ['yo_job', 'th_career', 'md_work', 'yo_selfdev', 'th_selfdev'], planLabel: '일에 몰두', roleBonus: true,
    extraMods: [
      { if: { flagIs: { uniTier: 'low' } }, add: 1, reason: '경력보다 출신 학교를 먼저 묻는 면접관이 있었다' },
      { if: { flagIs: { uniTier: 'national' } }, add: 1, reason: '경력보다 출신 학교를 먼저 묻는 면접관이 있었다' },
      { if: { flagIs: { uniTier: 'regional' } }, add: 1, reason: '경력보다 출신 학교를 먼저 묻는 면접관이 있었다' },
      { if: { flagIs: { uniTier: 'college' } }, add: 2, reason: '이력서 학력란에서 서류가 멈췄다' }
    ],
    successText: ['경력직 최종 합격 전화가 퇴근길 지하철에서 왔다.', '레퍼런스 체크 전화가 무사히 지나갔다.'],
    failText: ['"좋은 분이지만 이번 포지션과는…"이라는 답이 왔다.', '마지막 면접에서 연봉 이야기가 나오자 분위기가 식었다.']
  });

  // 고졸 대기업 생산직 공채 (v0.8)
  C.push({
    id: 'check_job_hs_large', name: '대기업 생산직 공채', base: 15, stat: 'health',
    planBonus: ['yo_work'], planLabel: '구직 활동',
    wealthMod: { rich: 0, normal: 0, poor: 1 },
    wealthReason: { poor: '자격증 학원비를 아끼느라 준비가 늦었다' },
    successText: ['합격 문자를 받고 공장 정문 사진을 찍었다.', '작업복 치수를 적어 내는 손이 떨렸다.'],
    failText: ['경쟁률이 수십 대 일이었다.', '체력 검사는 통과했지만 면접에서 떨어졌다.']
  });

  // 구조조정 버티기 (v0.8). 형편은 보지 않는다.
  C.push({
    id: 'check_restructure', name: '구조조정 버티기', base: 12, stat: 'social', talent: 'speech',
    planBonus: ['th_career', 'md_work'], planLabel: '일에 몰두',
    successText: ['명단이 발표되던 날, 내 이름은 없었다.', '팀은 반으로 줄었지만 자리는 지켰다.'],
    failText: ['창문 없는 층의 새 부서로 발령이 났다.', '맡던 일이 하나둘 다른 사람에게 넘어갔다.']
  });

  // 개원 (v0.8). 빚이 있으면 더 어렵다.
  C.push({
    id: 'check_clinic', name: '개원', base: 13, stat: 'social', talent: 'business',
    costly: true, debtReason: '이미 진 빚 때문에 대출 한도가 모자랐다',
    wealthMod: { rich: 0, normal: 1, poor: 2 },
    wealthReason: { normal: '부모님 도움 없이 대출로만 시작했다', poor: '보증 서 줄 사람이 없었다' },
    successText: ['개원 석 달 만에 예약이 꽉 찼다.', '동네에 "그 병원 잘 본다"는 소문이 났다.'],
    failText: ['길 건너에 더 큰 병원이 들어섰다.', '대출 이자가 매달 진료 수입을 앞질렀다.']
  });

  // 약국 개업 (v1.27): 개원과 같은 방식, 문장만 약국으로
  C.push({
    id: 'check_pharmacy', name: '약국 개업', base: 13, stat: 'social', talent: 'business',
    costly: true, debtReason: '이미 진 빚 때문에 대출 한도가 모자랐다',
    wealthMod: { rich: 0, normal: 1, poor: 2 },
    wealthReason: { normal: '부모님 도움 없이 대출로만 시작했다', poor: '보증 서 줄 사람이 없었다' },
    successText: ['건너편 병원 처방전이 우리 약국으로 들어오기 시작했다.', '석 달 만에 동네 단골이 생겼다.'],
    failText: ['길 건너에 대형 약국이 들어섰다.', '처방전을 내주던 병원이 다른 동네로 옮겨 갔다.']
  });

  // 의치한약수 면허 시험 (대부분 붙는다, 게임 값)
  C.push({
    id: 'check_license', name: '면허 시험', base: 8, stat: 'study',
    successText: ['합격자 명단을 확인하고 한참 동안 화면을 끄지 못했다.', '면허증 사진 속 얼굴이 낯설게 진지했다.'],
    failText: ['한 과목이 발목을 잡았다. 일 년을 더 버텨야 했다.', '시험장에서 나오는 길, 하늘이 유난히 낮아 보였다.']
  });

  C.push({
    id: 'check_small_shop', name: '작은 가게 열기', base: 13, stat: 'social', talent: 'business',
    costly: true, debtReason: '대출 이자가 매달 발목을 잡았다',
    wealthMod: { rich: 0, normal: 1, poor: 2 },
    wealthReason: { normal: '권리금을 깎느라 자리가 조금 외졌다', poor: '보증금이 부족해 골목 안쪽에 자리를 잡았다' },
    successText: ['점심시간마다 가게 앞에 줄이 생겼다.', '단골손님이 다른 단골손님을 데려왔다.'],
    failText: ['개업 떡을 돌린 지 일 년 만에 임대 문의 종이를 붙였다.', '장사는 생각보다 훨씬 어려웠다.']
  });

  C.push({
    id: 'check_marriage', name: '인연', base: 11, stat: 'social', talent: 'speech',
    wealthMod: { rich: 0, normal: 0, poor: 1 },
    wealthReason: { poor: '데이트 비용을 늘 먼저 계산했다' },
    successText: ['두 번째 만남은 세 번째, 네 번째로 이어졌다.', '헤어질 때마다 다음 약속을 먼저 잡았다.'],
    failText: ['답장이 점점 늦어지더니 끊겼다.', '좋은 사람이었지만, 타이밍이 맞지 않았다.']
  });

  C.push({
    id: 'check_music_audition', name: '기획사 오디션', extraTalents: [{ talent: 'looks', value: 2 }, { talent: 'dance', value: 2 }], base: 15, stat: 'sense', minStat: 40, talent: 'pitch',
    planBonus: ['music_lesson', 'hi_music', 'yo_music'], planLabel: '연습',
    costly: true, debtReason: '빚 독촉 전화가 연습을 끊었다',
    wealthMod: { rich: 0, normal: 2, poor: 5 },
    wealthReason: { normal: '레슨은 주 1회가 한계였다', poor: '레슨을 받을 형편이 아니었다' },
    successText: ['심사위원 한 명이 펜을 내려놓고 박수를 쳤다.', '연습생 계약서를 받아 든 손이 떨렸다.'],
    failText: ['실패. 심사위원은 "가능성은 보인다"고 했다. 그 말을 들은 날 밤에도 편의점 야간 근무가 있었다.',
      '대기실에서 들은 다른 참가자의 노래가 자꾸 귀에 맴돌았다.']
  });

  // 기획사가 먼저 찾아오는 오디션 (v0.43): 실력 기준(minStat)이 없고 외모 재능을 크게 본다 (+4, 게임 값).
  // 외모만으로 연습생이 될 수 있지만, 데뷔 평가에는 여전히 실력 기준이 있다.
  C.push({
    id: 'check_kid_audition', name: '엔터사 어린이 오디션', base: 15, stat: 'sense', talent: 'pitch', extraTalents: [{ talent: 'looks', value: 4 }, { talent: 'dance', value: 2 }], 
    planBonus: ['el_dance'], planLabel: '댄스 학원',
    wealthMod: { rich: 0, normal: 1, poor: 2 },
    wealthReason: { normal: '오디션 영상은 휴대폰으로 찍었다', poor: '오디션장까지 가는 차비를 한참 계산했다' },
    successText: ['캐스팅 팀장이 부모님께 명함을 건넸다.', '"이 친구, 다음 주에 다시 볼 수 있을까요?"'],
    failText: ['"조금 더 크면 다시 와요"라는 말을 들었다.', '대기실에 비슷한 또래가 수백 명이었다.']
  });

  C.push({
    id: 'check_cast_test', name: '캐스팅 테스트', base: 15, stat: 'social', talent: 'pitch', extraTalents: [{ talent: 'looks', value: 4 }, { talent: 'dance', value: 2 }],
    successText: ['카메라 테스트가 끝나자 실장님이 계약서 이야기를 꺼냈다.', '"노래는 들어와서 배우면 돼요."'],
    failText: ['"이번엔 콘셉트가 맞지 않았다"는 문자가 왔다.', '카메라 앞에서 손을 어디 둘지 몰랐다.']
  });

  // 생계 루트 (v0.44, 게임 값)
  C.push({
    id: 'check_wage_claim', name: '체불 임금 진정', base: 11, stat: 'social', talent: 'speech',
    successText: ['근로감독관이 사장에게 출석 요구서를 보냈다. 한 달 뒤 밀린 돈이 들어왔다.', '대지급금 신청이 받아들여졌다. 통장에 찍힌 숫자를 몇 번이나 확인했다.'],
    failText: ['사장은 "줄 돈이 없다"는 말만 되풀이했다. 받은 건 절반이었다.', '서류를 몇 번이나 다시 냈다. 그사이 사장은 가게를 닫았다.']
  });
  C.push({
    id: 'check_safety_voice', name: '안전 요구', base: 12, stat: 'social',
    successText: ['반장이 잠시 말이 없더니 안전 장비를 가져왔다.', '옆에서 듣던 동료들이 하나둘 고개를 끄덕였다.'],
    failText: ['"싫으면 내일부터 안 나와도 된다"는 말이 돌아왔다.', '말은 했지만, 장비는 끝내 오지 않았다.']
  });
  C.push({
    id: 'check_site_work', name: '위험한 작업', base: 9, stat: 'health',
    successText: ['발밑만 보며 한 걸음씩 옮겼다.', '몸이 기억하는 대로 움직였다.'],
    failText: ['순간 발이 미끄러졌다.', '고개를 드는 사이 균형을 잃었다.']
  });
  C.push({
    id: 'check_regular', name: '정규직 전환 심사', base: 13, stat: 'social', talent: 'speech',
    successText: ['인사팀에서 근로계약서를 새로 쓰자고 했다. 계약 기간 칸이 비어 있었다.', '팀장이 "그동안 고생했다"며 어깨를 두드렸다.'],
    failText: ['전환 명단에는 다른 사람의 이름이 있었다.', '"내년에 다시 자리가 날 거예요"라는 말을 들었다.']
  });

  // 어린이집 (v0.48, 게임 값)
  C.push({
    id: 'check_daycare', name: '어린이집 대기', base: 11, stat: 'social',
    successText: ['대기 번호가 생각보다 빨리 줄었다. 집 앞 국공립 어린이집에 자리가 났다.', '동네 엄마·아빠 단톡방에서 빈자리 소식을 먼저 들었다.'],
    failText: ['대기 번호는 반년째 그대로였다. 결국 비싼 민간 어린이집에 보냈다.', '출근 시간과 등원 시간이 맞지 않아 매일 아침 전쟁이었다.']
  });

  // 노년 복지 상담 (v0.46, 게임 값)
  C.push({
    id: 'check_welfare', name: '복지 상담', base: 10, stat: 'social',
    successText: ['상담 공무원이 받을 수 있는 지원을 하나씩 짚어 주었다.', '몰랐던 지원이 세 가지나 있었다.'],
    failText: ['기준선을 조금 넘는다고 했다. 서류를 다시 접어 가방에 넣었다.', '번호표를 뽑고 두 시간을 기다렸지만, 해당되는 건 없었다.']
  });

  // 전세 보증금 (v0.45, 게임 값)
  C.push({
    id: 'check_registry', name: '계약 전 확인', base: 11, stat: 'study',
    successText: ['등기부등본 맨 아래에 근저당이 잔뜩 잡혀 있는 걸 찾아냈다.', '공인중개사가 대답을 머뭇거렸다. 그걸로 충분했다.'],
    failText: ['서류는 깨끗해 보였다. 적어도 그때는.', '무엇을 봐야 하는지 끝내 알 수 없었다.']
  });
  C.push({
    id: 'check_deposit_claim', name: '보증금 되찾기', base: 13, stat: 'social',
    successText: ['피해자 결정이 났다. 경매에서 먼저 돈을 돌려받을 수 있게 됐다.', '같은 건물 세입자들과 함께 낸 소송에서 이겼다.'],
    failText: ['경매 순서는 한참 뒤였다. 돌아온 돈은 일부뿐이었다.', '서류를 몇 번이나 다시 냈다. 그사이 계절이 두 번 바뀌었다.']
  });

  // 육아 분담 (경력 위기, v0.8). 관계가 판정 스탯이다.
  C.push({
    id: 'check_share_care', name: '육아 분담', base: 11, stat: 'bond', talent: 'speech',
    successText: ['냉장고에 붙은 육아 당번표가 생각보다 잘 지켜졌다.', '배우자가 먼저 단축 근무를 신청했다.'],
    failText: ['당번표는 일주일 만에 떨어졌다.', '"이번 달만 좀 봐줘"가 석 달째 이어졌다.']
  });

  // 아동 보호 (v0.8): 신고 뒤 확인이 빨랐는지, 아이가 마음을 열었는지. 형편과 무관하다.
  C.push({
    id: 'check_child_report', name: '신고', base: 9, stat: 'social', noMental: true,
    successText: ['그날 저녁, 경찰과 상담원이 바로 그 집을 찾아갔다.', '상담원이 "알려 주셔서 다행"이라고 했다.'],
    failText: ['확인은 몇 주 뒤에야 이뤄졌다.', '처음엔 "별일 아니다"라는 답이 돌아왔다. 두 번째 신고 뒤에야 움직였다.']
  });
  C.push({
    id: 'check_child_talk', name: '말 걸기', base: 12, stat: 'social', talent: 'speech',
    successText: ['아이가 아주 작게 고개를 끄덕였다.', '아이가 처음으로 눈을 맞추고 이름을 말해 주었다.'],
    failText: ['아이는 대답 없이 뛰어가 버렸다.', '아이는 "괜찮아요"라는 말만 반복했다.']
  });

  // ── 음악 루트 (v0.8). 기획사가 비용을 대므로 형편 보정은 작게. ──
  C.push({
    id: 'check_music_debut', name: '데뷔 평가', extraTalents: [{ talent: 'looks', value: 2 }, { talent: 'dance', value: 2 }], base: 14, stat: 'sense', minStat: 45, talent: 'pitch',
    planBonus: ['yo_music'], planLabel: '연습',
    wealthMod: { rich: 0, normal: 1, poor: 2 },
    wealthReason: { normal: '따로 받는 보컬 레슨은 한 달에 두 번이 한계였다', poor: '숙소 밖 개인 레슨은 꿈도 못 꿨다' },
    successText: ['데뷔조 명단 맨 아래에 내 이름이 있었다.', '대표님이 처음으로 내 이름을 불렀다.'],
    failText: ['"조금만 더 다듬자"는 말을 또 들었다.', '데뷔조 명단에 같은 방 동기의 이름만 있었다.']
  });
  C.push({
    id: 'check_music_hit', name: '음원 차트', extraTalents: [{ talent: 'looks', value: 2 }, { talent: 'dance', value: 2 }], base: 17, stat: 'sense', minStat: 55, talent: 'pitch',
    planBonus: ['yo_music'], planLabel: '연습',
    successText: ['새벽 한 시, 실시간 차트 1위 알림이 떴다.', '거리 카페마다 내 노래가 흘러나왔다.'],
    failText: ['차트 100위 안에 일주일 머물다 사라졌다.', '"노래는 좋은데"로 시작하는 댓글이 많았다.']
  });
  C.push({
    id: 'check_composer', name: '작곡 의뢰', base: 14, stat: 'sense', minStat: 50, talent: 'pitch',
    successText: ['보낸 데모곡에 "이 곡으로 가죠"라는 답장이 왔다.', '크레딧에 처음으로 작곡가로 이름이 올랐다.'],
    failText: ['데모곡 열 곡이 답장 없이 돌아왔다.', '"요즘 트렌드와는 조금…"이라는 답을 들었다.']
  });
  // v0.82 아이돌 활동 판정 (목표치는 게임 값)
  const IDOL_LOOKS = [{ talent: 'looks', value: 2 }, { talent: 'dance', value: 2 }];
  C.push({
    id: 'check_idol_win', name: '음악 방송 1위', base: 15, stat: 'sense', minStat: 45, talent: 'pitch', extraTalents: IDOL_LOOKS,
    planBonus: ['yo_music'], planLabel: '연습',
    successText: ['1위 발표 순간, 멤버들이 한꺼번에 주저앉았다. 수상 소감은 울음에 묻혔다.', '트로피를 들고 팬덤 이름을 몇 번이나 외쳤다.'],
    failText: ['2위. 대기실로 돌아오는 복도가 조용했다.', '점수 차는 생각보다 적었다. 다음이 있다고 서로 말했다.']
  });
  C.push({
    id: 'check_idol_variety', name: '예능 한 장면', base: 13, stat: 'social', talent: 'speech', extraTalents: [{ talent: 'looks', value: 2 }],
    successText: ['방송 다음 날, 내 장면만 따로 편집한 영상이 퍼져 있었다.', '"생각보다 웃긴 멤버"라는 말이 붙었다.'],
    failText: ['편집으로 내 분량은 세 컷이 남았다.', '애써 던진 농담에 스튜디오가 잠깐 조용했다.']
  });
  C.push({
    id: 'check_idol_settle', name: '정산 내역 요구', base: 13, stat: 'social', talent: 'speech',
    successText: ['회사가 비용 내역을 한 줄씩 보여 주었다. 다음 달부터 정산이 시작됐다.'],
    failText: ['"원래 다 그렇게 시작한다"는 말만 돌아왔다.']
  });
  C.push({
    id: 'check_idol_award', name: '연말 시상식', base: 17, stat: 'sense', minStat: 55, talent: 'pitch', extraTalents: IDOL_LOOKS,
    successText: ['본상 수상자로 그룹 이름이 불렸다. 무대 위에서 팬석을 한참 바라봤다.'],
    failText: ['축하 무대만 하고 내려왔다. 그래도 객석의 응원봉은 우리 색이었다.']
  });
  C.push({
    id: 'check_idol_move', name: '그룹 이름 지키기', base: 14, stat: 'social', talent: 'speech',
    successText: ['새 회사와 함께 그룹 이름도 지켜 냈다. 팬들은 "다행이다"라는 글을 줄줄이 남겼다.'],
    failText: ['그룹 이름은 옛 회사에 남았다. 우리는 새 이름으로 다시 시작해야 했다.']
  });

  C.push({
    id: 'check_solo', name: '솔로 데뷔', base: 16, stat: 'sense', minStat: 50, talent: 'pitch', extraTalents: IDOL_LOOKS,
    successText: ['솔로 앨범 첫 주, 그룹 때보다 더 많은 사람이 내 이름을 검색했다.', '혼자 서는 무대가 생각보다 넓지 않았다. 객석이 꽉 차 있었다.'],
    failText: ['솔로 앨범은 조용히 지나갔다. 대신 레슨 문의가 늘었다.']
  });
  C.push({
    id: 'check_actor', name: '배우 오디션', base: 15, stat: 'social', talent: 'looks', extraTalents: [{ talent: 'speech', value: 2 }],
    successText: ['드라마 조연 자리를 따냈다. 대본 리딩 날, 이름표에 그룹 이름 대신 배역 이름이 적혀 있었다.'],
    failText: ['오디션에서 몇 번 떨어지는 사이, 예능 섭외 전화가 먼저 왔다.']
  });

  C.push({
    id: 'check_creator', name: '구독자 모으기', base: 13, stat: 'social', talent: 'speech',
    successText: ['거리 공연 영상이 하룻밤에 수십만 번 재생됐다.', '구독자 수가 매일 아침 조금씩 늘어 있었다.'],
    failText: ['영상 조회수는 가족과 친구 수를 넘지 못했다.', '알고리즘은 끝내 내 편이 아니었다.']
  });

  // ── 스트리머 (v1.41). 목표치는 게임 값. 여러 이벤트가 함께 쓰므로 문장은 상황을 가리지 않는 것만 ──
  C.push({
    id: 'check_stream', name: '시청자 반응', base: 13, stat: 'social', talent: 'speech',
    successText: ['채팅창이 읽을 수 없을 만큼 빨리 올라갔다.', '시청자 수 옆의 숫자가 계속 올랐다.'],
    failText: ['채팅창은 생각보다 조용했다.', '시청자 수가 하나둘 줄어드는 것이 보였다.']
  });
  C.push({
    id: 'check_stream_play', name: '실력 승부', base: 14, stat: 'reflex', talent: 'reflex',
    successText: ['손이 머리보다 먼저 움직였다. 오랜만의 감각이었다.', '"아직 안 죽었네"라는 말이 여기저기서 나왔다.'],
    failText: ['눈으로는 보았는데 손이 반 박자 늦었다.', '마지막 순간에 손이 미끄러졌다.']
  });
  C.push({
    id: 'check_stream_deal', name: '계약 협상', base: 13, stat: 'social', talent: 'business',
    successText: ['준비해 간 자료를 펼치자 상대의 말투가 달라졌다.', '상대가 먼저 "조건을 다시 맞춰 보죠"라고 했다.'],
    failText: ['"원래 다 이렇게 합니다"라는 말에서 이야기가 멈췄다.', '회의는 20분 만에 끝났다.']
  });

  // ── e스포츠 해설 (v1.42). 목표치는 게임 값. 여러 이벤트가 함께 쓰므로 문장은 상황을 가리지 않는 것만 ──
  C.push({
    id: 'check_cast', name: '말의 힘', base: 13, stat: 'social', talent: 'speech',
    successText: ['하고 싶은 말이 하고 싶은 순서대로 나왔다.', '말이 끝날 때까지 아무도 끼어들지 않았다.'],
    failText: ['말이 생각보다 반 박자 늦게 나왔다.', '하려던 말의 절반만 입 밖으로 나왔다.']
  });
  C.push({
    id: 'check_cast_read', name: '분석', base: 13, stat: 'study', talent: 'math',
    successText: ['흩어져 있던 조각들이 한 줄로 이어졌다.', '남들이 지나친 작은 부분이 눈에 들어왔다.'],
    failText: ['알 것 같았는데 마지막 한 조각이 맞지 않았다.', '준비한 만큼 풀리지 않았다.']
  });

  // ── 배우 (v1.43). 목표치는 게임 값. 여러 이벤트가 함께 쓰므로 문장은 상황을 가리지 않는 것만 ──
  C.push({
    id: 'check_act', planBonus: ['yo_stage'], planLabel: '연기·코미디 연습', name: '연기', base: 13, stat: 'sense', talent: 'speech',
    successText: ['준비한 것을 잊고 나니 몸이 알아서 움직였다.', '힘을 빼자 오히려 선명해졌다.'],
    failText: ['머릿속의 장면과 실제 장면이 조금 달랐다.', '잘하려는 힘이 끝까지 빠지지 않았다.']
  });
  C.push({
    id: 'check_act_cast', name: '설득', base: 13, stat: 'social', talent: 'looks', extraTalents: [{ talent: 'speech', value: 2 }],
    successText: ['짧은 침묵 뒤에 고개를 끄덕이는 사람이 보였다.', '내 말이 끝나자 분위기가 조금 바뀌었다.'],
    failText: ['말은 정중하게 흩어졌다.', '아무도 바로 대답하지 않았다.']
  });
  C.push({
    id: 'check_act_award', name: '조연상', base: 16, stat: 'sense', minStat: 50, talent: 'speech',
    successText: ['봉투에서 나온 것은 내 이름이었다.'],
    failText: ['다른 이름이 불렸다.']
  });

  // ── 방송인 (v1.44). 목표치는 게임 값. 여러 이벤트가 함께 쓰므로 문장은 상황을 가리지 않는 것만 ──
  C.push({
    id: 'check_talk', planBonus: ['yo_stage'], planLabel: '연기·코미디 연습', name: '입담', base: 13, stat: 'social', talent: 'speech',
    successText: ['말이 꼭 맞는 때에 나왔다.', '듣는 사람의 몸이 조금 앞으로 기울었다.'],
    failText: ['말이 생각보다 길어졌다.', '하려던 말과 나온 말이 조금 달랐다.']
  });
  C.push({
    id: 'check_live', name: '순발력', base: 13, stat: 'reflex', talent: 'speech',
    successText: ['생각하기 전에 몸이 먼저 움직였다.', '망설일 틈도 없이 다음 수가 떠올랐다.'],
    failText: ['반 박자 늦었다.', '머리가 하얘졌다가 천천히 돌아왔다.']
  });
  C.push({
    id: 'check_talk_award', name: '예능상', base: 16, stat: 'social', minStat: 50, talent: 'speech',
    successText: ['내 이름이 불렸다.'],
    failText: ['옆 원탁에서 환호가 터졌다.']
  });

  // ── 방송인·배우가 되는 길 (v1.45). 목표치는 게임 값. 돈을 벌며 준비해야 하는 만큼 형편이 작용한다 ──
  const LEAN = { wealthMod: { rich: 0, normal: 1, poor: 3 }, wealthReason: { normal: '연습과 아르바이트를 번갈아 했다', poor: '연습할 시간에 일을 해야 했다' } };
  C.push(Object.assign({
    id: 'check_comic', planBonus: ['yo_stage'], planLabel: '연기·코미디 연습', name: '개그 공채', base: 14, stat: 'social', minStat: 45, talent: 'speech',
    successText: ['다섯 명 중 네 명이 웃었다. 남은 한 명은 벽을 보고 있었는데, 어깨가 흔들렸다.'],
    failText: ['3분이 끝나고 "수고하셨습니다"가 나오기까지 아주 조용했다.']
  }, LEAN));
  C.push(Object.assign({
    id: 'check_troupe', name: '극단 오디션', base: 13, stat: 'sense', minStat: 45, talent: 'speech', planBonus: ['yo_stage'], planLabel: '연기·코미디 연습',
    successText: ['대표가 대본을 덮으며 물었다. "계단 청소부터 할 수 있어요?"'],
    failText: ['대사는 끝까지 했는데 아무도 고개를 들지 않았다.']
  }, LEAN));
  C.push({
    id: 'check_first_line', planBonus: ['yo_stage'], planLabel: '연기·코미디 연습', name: '첫 대사', base: 13, stat: 'sense', talent: 'looks', extraTalents: [{ talent: 'speech', value: 2 }],
    successText: ['카메라가 나를 향해 돌아오는 소리가 들렸다.'],
    failText: ['"액션" 소리에 머릿속이 하얘졌다.']
  });

  // ── 작곡가 (v1.46, events_composer.js). 목표치는 게임 값. check_compose 는 여러 이벤트가 함께 쓰므로 상황을 가리지 않는 문장만 ──
  C.push(Object.assign({
    id: 'check_demo', name: '데모곡', base: 14, stat: 'sense', minStat: 50, talent: 'pitch', planBonus: ['yo_music'], planLabel: '음악 활동',
    successText: ['보낸 곡을 누군가 끝까지 들었다.'],
    failText: ['요즘 하루에 도착하는 데모곡이 수백 곡이라고 했다.']
  }, LEAN));
  C.push(Object.assign({
    id: 'check_band', name: '밴드의 첫 노래', base: 13, stat: 'sense', minStat: 45, talent: 'pitch', planBonus: ['yo_music'], planLabel: '음악 활동',
    successText: ['네 명의 소리가 처음으로 하나로 들렸다.'],
    failText: ['네 명이 각자 다른 노래를 하는 것 같았다.']
  }, LEAN));
  C.push({
    id: 'check_compose', name: '곡 쓰기', base: 13, stat: 'sense', talent: 'pitch', extraTalents: [{ talent: 'language', value: 2 }], planBonus: ['yo_music'], planLabel: '음악 활동',
    successText: ['머릿속에서 울리던 소리가 그대로 손으로 내려왔다.', '마지막 음을 누르고 나서야 숨을 쉬었다.'],
    failText: ['머릿속에서는 좋았는데 들어 보면 조금씩 달랐다.', '한 음이 모자란 것 같은데 어느 음인지 알 수 없었다.']
  });
  C.push({
    id: 'check_compose_award', name: '작곡가상', base: 16, stat: 'sense', minStat: 55, talent: 'pitch',
    successText: ['봉투를 연 시상자가 내 이름의 받침까지 또박또박 읽었다.'],
    failText: ['봉투 속의 이름은 다른 사람이었다.']
  });

  // v1.47: 선수였던 적이 없는 사람의 첫 인터넷 중계 (events_sportscast.js). 목표치는 게임 값
  C.push({
    id: 'check_sc_net', name: '첫 인터넷 중계', base: 13, stat: 'social', talent: 'speech', extraTalents: [{ talent: 'math', value: 2 }],
    wealthMod: { rich: 0, normal: 1, poor: 3 }, wealthReason: { normal: '경기장에 자주 갈 수는 없었다', poor: '경기를 볼 시간에 일을 해야 했다' },
    successText: ['할 말과 경기의 속도가 어느 순간 맞아떨어졌다.'],
    failText: ['경기는 빨랐고 말은 느렸다.']
  });

  // v1.48: 게임 전력 분석관·감독 (events_gamecoach.js). 목표치는 게임 값
  C.push({
    id: 'check_gc_analyst', name: '전력 분석관 면접', base: 13, stat: 'study', talent: 'math', extraTalents: [{ talent: 'reflex', value: 2 }],
    wealthMod: { rich: 0, normal: 1, poor: 3 }, wealthReason: { normal: '경기를 볼 시간이 넉넉하지는 않았다', poor: '경기를 볼 시간에 일을 해야 했다' },
    successText: ['본 것을 짧게 말하는 데 성공했다.'],
    failText: ['본 것은 많았고 말할 시간은 짧았다.']
  });
  C.push({
    id: 'check_gc_title', name: '결승 마지막 세트', base: 16, stat: 'social', talent: 'speech', extraTalents: [{ talent: 'math', value: 2 }],
    successText: ['준비한 것이 마지막 순간에 맞아떨어졌다.'],
    failText: ['마지막 한 번의 싸움에서 밀렸다.']
  });

  // ── 체육 루트 (기획서 7-4-2, v0.10). 목표치는 게임 값 ──
  C.push({
    id: 'check_sp_draft', name: '입단 테스트·드래프트', base: 15, stat: 'health', minStat: 40, talent: 'athletic',
    planBonus: ['hi_athlete'], planLabel: '선수 생활',
    wealthMod: { rich: 0, normal: 1, poor: 3 },
    wealthReason: { normal: '개인 트레이닝은 방학 때만 받았다', poor: '전지훈련에 따라갈 형편이 아니었다' },
    extraMods: [{ if: { flagIs: { lateSport: true } }, add: 2, reason: '남들보다 몇 년 늦게 시작했다' }],   // v1.49, 게임 값
    successText: ['드래프트장에서 내 이름이 불렸다. 엄마가 먼저 일어섰다.', '테스트가 끝나고 스카우트가 명함을 건넸다.'],
    failText: ['마지막 라운드까지 이름은 불리지 않았다.', '"조금만 더 컸으면"이라는 말이 돌아왔다.']
  });
  C.push({
    id: 'check_sp_regular', name: '1군 승격', base: 15, stat: 'health', minStat: 45, talent: 'athletic',
    planBonus: ['yo_train', 'th_career'], planLabel: '훈련에 매진',
    successText: ['1군 명단에 내 등번호가 올라갔다.', '데뷔전에서 첫 기록을 남겼다.'],
    failText: ['2군 경기장 관중석은 오늘도 비어 있었다.', '1군 콜업 전화는 다른 선수에게 갔다.']
  });
  C.push({
    id: 'check_sp_star', name: '국가대표 선발', base: 20, stat: 'health', minStat: 55, talent: 'athletic',
    planBonus: ['yo_train', 'th_career'], planLabel: '훈련에 매진',
    successText: ['태극마크가 달린 유니폼을 받았다.', '올스타 투표 1위 기사가 떴다.'],
    failText: ['대표팀 명단 발표, 내 포지션에는 다른 이름이 있었다.', '좋은 시즌이었지만 한 끗이 모자랐다.']
  });
  // v1.03: 다문화 가정 (형편 보정 없음, 목표치는 게임 값)
  C.push({ id: 'check_mc_talk', name: '내 이야기 하기', base: 10, stat: 'social', talent: 'speech',
    successText: ['내 이야기를 끝까지 들어 준 건 그 아이가 처음이었다.'], failText: ['말이 꼬였다.'] });
  C.push({ id: 'check_mc_bilingual', name: '통역 맡기', base: 12, stat: 'study', talent: 'language',
    successText: ['두 언어 사이를 오가는 게 이상하게 편했다.'], failText: ['전문 용어 앞에서 말문이 막혔다.'] });
  // v0.98: 한부모 아동양육비 신청 (형편 보정 없음, 목표치는 게임 값)
  C.push({
    id: 'check_child_aid', name: '아동양육비 신청', base: 9, stat: 'social',
    successText: ['담당 공무원이 빠진 서류를 하나하나 짚어 주었다.'],
    failText: ['소득 기준을 아주 조금 넘었다.']
  });
  // v0.94: 체육 루트 이벤트 판정 (목표치는 게임 값)
  C.push({
    id: 'check_sp_salary', name: '연봉 조정 신청', base: 14, stat: 'social', talent: 'speech',
    successText: ['조정위원회는 내 손을 들어 주었다.', '숫자로 정리한 내 기록이 말을 대신했다.'],
    failText: ['조정위원회는 구단 제시액을 택했다. 라커룸 공기가 조금 어색해졌다.']
  });
  C.push({
    id: 'check_sp_overseas', name: '해외 리그 테스트', base: 19, stat: 'health', minStat: 60, talent: 'athletic',
    planBonus: ['yo_train', 'th_career'], planLabel: '훈련에 매진',
    successText: ['낯선 언어로 된 계약서에 서명했다. 통역이 "축하합니다"를 두 번 말했다.'],
    failText: ['테스트는 좋았다는 말과 함께 계약은 다음으로 미뤄졌다.']
  });
  C.push({
    id: 'check_sp_mvp', name: '시즌 MVP', base: 18, stat: 'health', minStat: 55, talent: 'athletic',
    planBonus: ['yo_train', 'th_career'], planLabel: '훈련에 매진',
    successText: ['시상식에서 내 이름이 불렸다. 소감은 반쯤 잊어버렸다.'],
    failText: ['MVP는 다른 팀 선수에게 갔다. 박수는 진심이었다.']
  });
  C.push({
    id: 'check_sp_bench', name: '주전 경쟁', base: 15, stat: 'health', minStat: 45, talent: 'athletic',
    planBonus: ['yo_train', 'th_career'], planLabel: '훈련에 매진',
    successText: ['개막전 선발 명단 맨 위에 내 이름이 있었다.'],
    failText: ['이번 시즌도 벤치였다. 그래도 몸은 늘 준비해 두었다.']
  });
  // v0.97: 종목별 기록 경쟁 (목표치는 게임 값)
  C.push({ id: 'check_sp_kingBaseball', name: '홈런 경쟁', base: 16, stat: 'health', minStat: 50, talent: 'athletic', planBonus: ['yo_train', 'th_career'], planLabel: '훈련에 매진', successText: ['마지막 경기 9회, 담장을 넘어가는 공을 끝까지 바라봤다. 홈런왕.'], failText: ['한 개 차이로 2위였다. 그래도 팬들은 기립 박수를 쳤다.'] });
  C.push({ id: 'check_sp_kingSoccer', name: '득점왕 경쟁', base: 16, stat: 'health', minStat: 50, talent: 'athletic', planBonus: ['yo_train', 'th_career'], planLabel: '훈련에 매진', successText: ['추가 시간, 골망이 출렁였다. 득점왕 트로피가 내 손에 들렸다.'], failText: ['골대를 두 번 맞혔다. 득점 2위로 시즌을 마쳤다.'] });
  C.push({ id: 'check_sp_kingBasketball', name: '트리플더블', base: 16, stat: 'health', minStat: 50, talent: 'athletic', planBonus: ['yo_train', 'th_career'], planLabel: '훈련에 매진', successText: ['경기 종료 30초 전, 마지막 어시스트가 들어갔다. 시즌 세 번째 트리플더블.'], failText: ['어시스트 하나가 모자랐다. 대신 팀은 20점 차로 이겼다.'] });
  C.push({ id: 'check_sp_kingVolleyball', name: '블로킹 1위 경쟁', base: 16, stat: 'health', minStat: 50, talent: 'athletic', planBonus: ['yo_train', 'th_career'], planLabel: '훈련에 매진', successText: ['마지막 세트 매치포인트를 내 블로킹으로 끝냈다. 블로킹상 수상.'], failText: ['마지막 경기에서 손끝이 조금 모자랐다. 블로킹 2위.'] });
  // v0.11: 상무 지원, 아시안게임·올림픽 메달 (목표치는 게임 값)
  C.push({
    id: 'check_sangmu', name: '상무 선발', base: 15, stat: 'health', minStat: 45, talent: 'athletic',
    planBonus: ['yo_train'], planLabel: '훈련에 매진',
    successText: ['합격자 명단 맨 아래에서 내 이름을 찾았다.', '감독이 "군대에서도 몸 만들어 와라"며 웃었다.'],
    failText: ['자리는 몇 개뿐이었고, 지원자는 많았다.', '지난 시즌 기록이 한 끗 모자랐다.']
  });
  C.push({
    id: 'check_sp_medal', name: '메달 결정전', base: 17, stat: 'health', minStat: 55, talent: 'athletic',
    planBonus: ['yo_train', 'th_career'], planLabel: '훈련에 매진',
    successText: ['마지막 순간, 몸이 먼저 움직였다.', '결승선을 지나고서야 숨을 쉬었다.'],
    failText: ['상대가 한 뼘 더 빨랐다.', '경기 내내 몸이 무거웠다.']
  });
  C.push({
    id: 'check_sp_olympic', name: '올림픽 메달 결정전', base: 19, stat: 'health', minStat: 60, talent: 'athletic',
    planBonus: ['yo_train', 'th_career'], planLabel: '훈련에 매진',
    successText: ['세계 무대에서도 몸이 먼저 움직였다.', '전광판 순위표에 내 이름이 세 번째 안에 있었다.'],
    failText: ['세계의 벽은 한 뼘 더 높았다.', '마지막 순간, 다리가 말을 듣지 않았다.']
  });
  C.push({
    id: 'check_rehab', name: '재활', base: 12, stat: 'health', talent: 'athletic',
    successText: ['재활 센터 계단을 처음으로 뛰어 올라갔다.', '복귀전 첫 플레이에서 관중이 일어섰다.'],
    failText: ['통증은 끝내 완전히 사라지지 않았다.', '의사가 조심스럽게 은퇴 이야기를 꺼냈다.']
  });
  C.push({
    id: 'check_caster', name: '해설 오디션', base: 14, stat: 'social', talent: 'speech',
    successText: ['첫 중계 다음 날, "해설 귀에 쏙쏙 들어온다"는 댓글이 달렸다.', '마이크 앞에서 목소리가 떨리지 않았다.'],
    failText: ['카메라 빨간 불이 켜지자 머리가 하얘졌다.', '"아직은 선수 같은 말투"라는 평을 들었다.']
  });
  C.push({
    id: 'check_manager', name: '감독 선임', base: 16, stat: 'social', talent: 'speech',
    successText: ['구단 사무실에서 감독 계약서에 서명했다.', '선수단 앞에서 첫 인사를 했다. 다들 나를 보고 있었다.'],
    failText: ['감독 자리는 다른 사람에게 돌아갔다.', '"한 시즌만 더 코치로"라는 말을 들었다.']
  });

  // ── 미술 루트 (기획서 7-4-2, v0.10) ──
  C.push({
    id: 'check_art_contest', majorBonus: { painting: 2, design: 1 }, name: '미술 공모전', base: 14, stat: 'sense', minStat: 40, talent: 'aesthetic',
    planBonus: ['yo_art'], planLabel: '작업에 몰두',
    wealthMod: { rich: 0, normal: 1, poor: 2 },
    wealthReason: { normal: '좋은 물감은 아껴 가며 썼다', poor: '재료비를 아끼느라 작은 캔버스만 썼다' },
    successText: ['수상자 명단 맨 위에 내 이름이 있었다.', '심사평에 "자기 언어가 있다"는 한 줄이 적혀 있었다.'],
    failText: ['입선 명단에도 이름은 없었다.', '돌려받은 그림을 버스에 싣는데 모서리가 찌그러졌다.']
  });
  C.push({
    id: 'check_art_solo', majorBonus: { painting: 2, design: 1 }, name: '개인전', base: 15, stat: 'sense', minStat: 50, talent: 'aesthetic',
    planBonus: ['yo_art'], planLabel: '작업에 몰두',
    wealthMod: { rich: 0, normal: 1, poor: 2 },
    wealthReason: { normal: '갤러리 대관료를 반만 낼 수 있었다', poor: '대관료가 없어 카페 벽에 그림을 걸었다' },
    successText: ['전시 마지막 날, 빨간 스티커(판매 완료)가 절반을 넘었다.', '미술 잡지 기자가 인터뷰를 요청했다.'],
    failText: ['방명록에는 가족과 친구 이름뿐이었다.', '그림은 한 점도 팔리지 않았다.']
  });
  C.push({
    id: 'check_art_award', majorBonus: { painting: 2, design: 1 }, name: '큰 미술상', base: 20, stat: 'sense', minStat: 60, talent: 'aesthetic',
    planBonus: ['yo_art'], planLabel: '작업에 몰두',
    successText: ['시상식 무대에서 이름이 불렸다. 손에 아직 물감이 묻어 있었다.', '미술관이 내 그림을 소장하겠다고 연락해 왔다.'],
    failText: ['최종 후보까지 갔다. 거기까지였다.', '"다음엔 꼭"이라는 심사위원의 말이 위로가 되지 않았다.']
  });
  C.push({
    id: 'check_webtoon', majorBonus: { design: 2, painting: 1 }, name: '웹툰 연재', base: 14, stat: 'sense', minStat: 50, talent: 'aesthetic',
    successText: ['첫 화 댓글이 천 개를 넘었다.', '플랫폼 담당자가 정식 연재 계약서를 보냈다.'],
    failText: ['도전 만화 조회수는 좀처럼 오르지 않았다.', '"그림은 좋은데 이야기가…"라는 답을 받았다.']
  });

  // v1.50: 일러스트레이터·디자이너 (events_illust.js). 목표치는 게임 값
  const DRAW = { stat: 'sense', talent: 'aesthetic', planBonus: ['yo_art'], planLabel: '작업에 몰두' };
  C.push(Object.assign({
    id: 'check_dr_first', name: '첫 포트폴리오', base: 13, majorBonus: { design: 2, painting: 2 },
    wealthMod: { rich: 0, normal: 1, poor: 3 }, wealthReason: { normal: '좋은 장비는 조금씩 모아야 했다', poor: '그릴 시간에 일을 해야 했다' },
    successText: ['첫 장을 넘기는 손이 거기서 멈췄다.'],
    failText: ['좋은 장은 있었지만 한 권이 되지는 못했다.']
  }, DRAW));
  C.push(Object.assign({
    id: 'check_draw', name: '그림', base: 13, majorBonus: { painting: 2, design: 1 },
    successText: ['머릿속의 장면이 그대로 손끝으로 내려왔다.', '마지막 선을 긋고 나서 더 손대지 않았다.'],
    failText: ['무언가 빠졌는데 무엇인지 알 수 없었다.', '고칠수록 처음에서 멀어졌다.']
  }, DRAW));
  C.push(Object.assign({
    id: 'check_design', name: '디자인', base: 13, majorBonus: { design: 2, painting: 1 }, extraTalents: [{ talent: 'speech', value: 2 }],
    successText: ['설명을 덧붙이지 않아도 다들 알아보았다.', '더 뺄 것이 없을 때까지 뺐다.'],
    failText: ['설명이 길어지는 순간 알았다.', '내 눈에 보이는 것이 다른 사람에게는 보이지 않았다.']
  }, DRAW));

  // v1.56: 의료직의 일 (events_medlife.js). 목표치는 게임 값
  C.push({
    id: 'check_md_care', name: '전문가의 눈', base: 13, stat: 'study', talent: 'math',
    successText: ['작은 것 하나가 눈에 걸렸다.', '배운 것과 겪은 것이 한자리에서 만났다.'],
    failText: ['책에는 이런 날의 이야기가 없었다.', '아는 만큼 보였고, 보이지 않는 것이 남았다.']
  });
  C.push({
    id: 'check_md_talk', name: '마음을 여는 대화', base: 12, stat: 'social', talent: 'speech',
    successText: ['고개를 끄덕이는 속도가 조금씩 같아졌다.', '묻지 않은 이야기가 먼저 나왔다.'],
    failText: ['맞는 말이었는데 때가 맞지 않았다.', '말은 다 했는데 마음은 문 앞에 서 있었다.']
  });
  C.push({
    id: 'check_md_hand', name: '손끝의 일', base: 13, stat: 'study', talent: 'aesthetic', extraTalents: [{ talent: 'reflex', value: 2 }],
    successText: ['손이 생각보다 먼저 길을 알고 있었다.', '숨을 멈춘 사이에 끝났다.'],
    failText: ['머리로는 아는데 손이 반 박자 늦었다.', '한 뼘도 안 되는 곳이 아주 멀었다.']
  });
  // v1.55: 음악을 가르치는 일, 거리·영상의 노래 (events_musiclife.js). 목표치는 게임 값
  C.push({
    id: 'check_ml_teach', name: '음악을 가르치는 일', base: 12, stat: 'social', talent: 'pitch', extraTalents: [{ talent: 'speech', value: 2 }],
    successText: ['막혀 있던 소리가 어느 순간 지나갔다.', '설명을 멈추자 학생이 스스로 찾아냈다.'],
    failText: ['내게는 쉬운 것이 왜 어려운지 설명하기가 제일 어려웠다.', '고개는 끄덕였지만 소리는 그대로였다.']
  });
  C.push({
    id: 'check_mk_live', name: '사람을 멈춰 세우는 노래', base: 13, stat: 'sense', talent: 'pitch', extraTalents: [{ talent: 'speech', value: 2 }, { talent: 'looks', value: 1 }], planBonus: ['yo_music'], planLabel: '음악 활동',
    successText: ['지나가던 발소리 하나가 멈췄다. 그다음부터는 쉬웠다.', '첫 소절이 끝나기 전에 누군가 이어폰을 뺐다.'],
    failText: ['발소리들은 같은 속도로 지나갔다.', '소리는 나갔는데 어디에도 닿지 않은 것 같았다.']
  });
  // v1.54: 체육 코치·감독, 입시 체육학원 (events_sportslead.js). 목표치는 게임 값
  C.push({
    id: 'check_ct_lead', name: '이끄는 일', base: 12, stat: 'social', talent: 'athletic', extraTalents: [{ talent: 'speech', value: 2 }],
    successText: ['말이 끝나기도 전에 다들 움직이기 시작했다.', '한마디가 몸으로 옮겨 가는 것이 보였다.'],
    failText: ['아는 것을 전하는 일은 하는 것보다 어려웠다.', '다들 고개는 끄덕였지만 몸은 그대로였다.']
  });
  C.push({
    id: 'check_ct_title', name: '우승이 걸린 마지막 작전', base: 16, stat: 'social', talent: 'athletic', extraTalents: [{ talent: 'speech', value: 2 }],
    successText: ['그린 그대로 공이 움직였다.'],
    failText: ['한 뼘이 모자랐다.']
  });
  // v1.53: 미술 학원 강사·웹툰 작가 (events_artlife.js). 목표치는 게임 값
  C.push({
    id: 'check_at_teach', name: '가르치는 일', base: 12, stat: 'social', talent: 'aesthetic', extraTalents: [{ talent: 'speech', value: 2 }], majorBonus: { painting: 1, design: 1 },
    successText: ['아이의 손이 다시 움직이기 시작했다.', '설명을 멈추자 오히려 다들 알아들었다.'],
    failText: ['내가 아는 것과 전해지는 것은 달랐다.', '말이 길어질수록 눈들이 창밖으로 갔다.']
  });
  C.push(Object.assign({}, DRAW, {
    id: 'check_wt_story', name: '이야기', base: 13, extraTalents: [{ talent: 'language', value: 2 }], majorBonus: { korean: 2, painting: 1, design: 1 },
    successText: ['마지막 칸에서 다들 손가락을 멈췄다.', '댓글이 새벽까지 이어졌다.'],
    failText: ['다음 칸이 궁금하지 않았다.', '나만 아는 이야기가 되어 있었다.']
  }));

  // ── 게임(e스포츠) 루트 (기획서 7-4-2, v0.10) ──
  C.push({
    id: 'check_es_tryout', name: '준프로 입단 테스트', base: 14, stat: 'reflex', minStat: 40, talent: 'reflex',
    planBonus: ['mid_game', 'hi_game'], planLabel: '랭크 연습',
    successText: ['테스트 마지막 판, 상대 에이스를 잡아냈다.', '코치가 헤드셋을 벗으며 "내일부터 나와"라고 했다.'],
    failText: ['손이 떨려서 평소 하던 플레이가 나오지 않았다.', '"피지컬은 좋은데 판단이 아직"이라는 평을 들었다.']
  });
  C.push({
    id: 'check_es_pro', name: '1군 데뷔', base: 15, stat: 'reflex', minStat: 45, talent: 'reflex',
    planBonus: ['yo_scrim', 'hi_game'], planLabel: '스크림에 매진',
    successText: ['1군 로스터에 내 닉네임이 올라갔다.', '데뷔전 첫 킬에 중계진이 내 이름을 외쳤다.'],
    failText: ['로스터 발표, 내 자리는 다른 선수에게 갔다.', '2군 리그 우승 트로피는 생각보다 가벼웠다.']
  });
  C.push({
    id: 'check_es_star', name: '리그 우승', base: 20, stat: 'reflex', minStat: 55, talent: 'reflex',
    planBonus: ['yo_scrim'], planLabel: '스크림에 매진',
    successText: ['결승 마지막 세트, 경기장이 함성으로 흔들렸다.', '우승 트로피에 비친 얼굴이 울고 있었다.'],
    failText: ['결승에서 한 세트가 모자랐다.', '4강 탈락 뒤 숙소로 돌아오는 버스가 조용했다.']
  });

  // v1.64: 선수의 경기 (events_progamer.js). 목표치는 게임 값
  C.push({
    id: 'check_pg_play', name: '경기', base: 13, stat: 'reflex', talent: 'reflex', planBonus: ['yo_scrim', 'hi_game'], planLabel: '스크림에 매진',
    successText: ['생각보다 손이 먼저 갔다. 이번에는 손이 맞았다.', '보이지 않던 틈이 딱 한 번 열렸다.'],
    failText: ['반 박자가 늦었다. 반 박자는 아주 길었다.', '알고 있었는데 손이 가지 않았다.']
  });
  C.push({
    id: 'check_pg_asiad', name: '아시안게임 결승', base: 18, stat: 'reflex', minStat: 50, talent: 'reflex', planBonus: ['yo_scrim'], planLabel: '스크림에 매진',
    successText: ['마지막 세트가 끝나자 태극기가 화면에 떴다.'],
    failText: ['마지막 세트에서 한 걸음이 모자랐다.']
  });

  // ── 장사·창업 (기획서 7-5, v0.9). 형편 보정은 작게(최대 +2), 목표치는 게임 값 ──
  C.push({
    id: 'check_marketing', name: '홍보', base: 12, stat: 'social', talent: 'business',
    successText: ['짧은 영상 하나가 동네 커뮤니티에 퍼졌다.', '"인스타 보고 왔어요"라는 손님이 하루에 열 명을 넘었다.'],
    failText: ['광고비만 나가고 손님은 그대로였다.', '공들여 찍은 사진에 좋아요가 세 개 달렸다.']
  });
  C.push({
    id: 'check_negotiate', name: '협상', base: 12, stat: 'social', talent: 'speech',
    successText: ['건물주가 한참 생각하더니 고개를 끄덕였다.', '상대가 먼저 "그럼 이렇게 하죠"라고 했다.'],
    failText: ['"싫으면 나가시든가요"라는 말이 돌아왔다.', '협상은 십 분 만에 끝났다. 내 쪽이 졌다.']
  });
  C.push({
    id: 'check_expand', name: '확장', base: 15, stat: 'social', talent: 'business', costly: true,
    debtReason: '대출 한도가 이미 꽉 차 있었다',
    wealthMod: { rich: 0, normal: 1, poor: 2 },
    wealthReason: { normal: '좋은 자리는 보증금이 모자랐다', poor: '담보로 잡힐 것이 가게 하나뿐이었다' },
    successText: ['새 가게 앞에도 금세 줄이 생겼다.', '두 가게를 오가느라 차 주행거리가 두 배가 되었다.'],
    failText: ['새 자리는 생각보다 사람이 다니지 않았다.', '두 가게 모두 손이 모자라 맛이 흔들렸다.']
  });
  C.push({
    id: 'check_franchise', name: '프랜차이즈', base: 18, stat: 'social', talent: 'business', costly: true,
    debtReason: '가맹 사업 자금을 전부 빚으로 마련했다',
    wealthMod: { rich: 0, normal: 1, poor: 2 },
    wealthReason: { normal: '본사 사무실은 가게 2층 창고였다', poor: '가맹 설명회 대관료도 빠듯했다' },
    successText: ['가맹 문의 전화가 하루 종일 울렸다.', '처음 보는 동네에서 내 가게 간판을 봤다.'],
    failText: ['가맹점 몇 곳이 문을 닫자 소문이 빨랐다.', '가맹점주들과의 회의가 매번 언성으로 끝났다.']
  });
  C.push({
    id: 'check_pitch', name: '투자 유치', base: 15, stat: 'social', talent: 'speech',
    wealthMod: { rich: 0, normal: 1, poor: 2 },
    wealthReason: { normal: '소개해 줄 선배가 한 명뿐이었다', poor: '투자자를 소개해 줄 사람이 없었다' },
    successText: ['심사역이 발표 중간에 펜을 내려놓고 들었다.', '"다음 주에 계약서 보내 드릴게요."'],
    failText: ['"아직은 이르다"는 답이 일곱 번째였다.', '발표 자료 3페이지에서 질문이 끝나지 않았다.']
  });
  C.push({
    id: 'check_ipo', name: '상장 심사', base: 18, stat: 'social', talent: 'business',
    successText: ['상장 첫날, 거래소 전광판에 회사 이름이 떴다.', '공모 청약 경쟁률이 기사 제목이 되었다.'],
    failText: ['심사는 한 번 더 미뤄졌다. 실적이 조금 모자랐다.', '시장이 얼어붙어 상장을 접었다.']
  });

  // ── 공직 루트 (기획서 7-3-2, v0.9). 목표치는 모두 게임 값 ──
  C.push({
    id: 'check_rotc', name: 'ROTC 선발', base: 11, stat: 'health', minStat: 30, talent: 'athletic',
    successText: ['체력 검정 마지막 바퀴에서 숨이 턱까지 찼지만 들어왔다.', '면접관이 "왜 장교가 되려고 하나"를 두 번 물었다.'],
    failText: ['오래달리기 기록이 몇 초 모자랐다.', '선발 명단에 학번은 있는데 내 학번은 없었다.']
  });
  C.push({
    id: 'check_nco', name: '부사관 선발', base: 11, stat: 'health', minStat: 30, talent: 'athletic',
    successText: ['중대장이 추천서에 직접 서명해 주었다.', '선발 통보를 받은 날, 생활관 동기들이 박수를 쳤다.'],
    failText: ['면접에서 "왜 남으려 하나"는 질문에 말이 꼬였다.', '체력 검정 점수가 아슬아슬하게 모자랐다.']
  });
  C.push({
    id: 'check_long_service', name: '장기 복무 선발', base: 12, stat: 'social', talent: 'speech',
    planBonus: ['yo_job', 'th_career'], planLabel: '복무에 집중',
    successText: ['장기 복무 선발 명단에 이름이 올랐다.', '대대장이 "계속 같이 가자"고 했다.'],
    failText: ['장기 복무 정원은 생각보다 적었다.', '평정 점수가 몇 점 모자랐다.']
  });
  // 진급·승진 심사 (장교·부사관·경찰·공무원). 목표치는 지금 계급에 따라 (data/public.js promoBase)
  C.push({
    id: 'check_pub_promotion', name: '진급 심사', base: 10, rankBase: true, stat: 'social', talent: 'speech',
    planBonus: ['yo_job', 'th_career', 'md_work'], planLabel: '일에 몰두',
    successText: ['진급 발표 날, 동기들이 축하 문자를 보내왔다.', '계급장을 새로 다는 손이 조금 떨렸다.'],
    failText: ['명단에 내 이름은 없었다. "다음 기회에"라는 말이 무거웠다.', '평정 순위가 한 자리 차이로 갈렸다.']
  });
  // 교원 (v1.08, 목표치 게임 값)
  C.push({
    id: 'check_teacher_exam', name: '초등 임용시험', base: 16, stat: 'study', minStat: 50, talent: 'language',
    planBonus: ['yo_study'], planLabel: '시험 공부',
    wealthMod: { rich: 0, normal: 1, poor: 2 },
    wealthReason: { normal: '스터디 카페 대신 학교 도서관에서 버텼다', poor: '과외를 하며 공부해야 했다' },
    successText: ['합격자 발표 화면에서 수험번호를 찾고 한참 숨을 참았다.', '발령 문자를 받고 학교 이름을 지도 앱에 검색했다.'],
    failText: ['수업 시연에서 시간 배분이 어긋났다.', '1차는 붙었는데 면접에서 말이 꼬였다.']
  });
  // 중등 임용은 초등보다 훨씬 좁은 문 (목표치·학업 기준 게임 값)
  C.push({
    id: 'check_teacher_sec', name: '중등 임용시험', base: 15, stat: 'study', minStat: 55, talent: 'language',
    planBonus: ['yo_study'], planLabel: '시험 공부',
    wealthMod: { rich: 0, normal: 1, poor: 2 },
    wealthReason: { normal: '노량진 단과 대신 인강으로 버텼다', poor: '과외를 하며 공부해야 했다' },
    successText: ['최종 합격자 명단에서 내 과목 칸에 이름이 하나 있었다. 내 이름이었다.', '교육청 발령 문자에 적힌 학교 이름을 몇 번이나 소리 내 읽었다.'],
    failText: ['우리 과목 선발 인원은 올해도 한 자릿수였다.', '1차 커트라인보다 0.3점이 모자랐다.']
  });
  C.push({
    id: 'check_teacher_talk', name: '학부모 상담', base: 11, stat: 'social', talent: 'speech',
    successText: ['어머니는 고개를 끄덕이며 수첩에 무언가를 적었다.'],
    failText: ['"우리 애는 집에서는 안 그래요." 대화는 거기서 멈췄다.']
  });
  C.push({
    id: 'check_teacher_protect', name: '교권보호위원회', base: 11, stat: 'social',
    successText: ['학교가 함께 나서 주었다. 혼자가 아니라는 게 무엇보다 컸다.'],
    failText: ['절차는 길었고, 결론은 흐릿했다. 그래도 기록은 남았다.']
  });
  // 공무원 역량평가 (v0.63): 과장급(4급)·고위공무원단(3급) 자리로 가는 관문. 목표치는 승진 심사와 같게 지금 계급의 promoBase (게임 값)
  C.push({
    id: 'check_gate_g4', name: '과장급 역량평가', base: 10, rankBase: true, stat: 'social', talent: 'speech',
    planBonus: ['yo_job', 'th_career', 'md_work', 'yo_selfdev', 'th_selfdev'], planLabel: '일에 몰두',
    successText: '"통과"라는 두 글자를 보고서야 숨을 쉬었다.',
    failText: '보고서 과제에서 시간이 모자랐다. 평가위원의 마지막 질문이 오래 맴돌았다.'
  });
  C.push({
    id: 'check_gate_g3', name: '고위공무원단 역량평가', base: 10, rankBase: true, stat: 'social', talent: 'speech',
    planBonus: ['yo_job', 'th_career', 'md_work', 'yo_selfdev', 'th_selfdev'], planLabel: '일에 몰두',
    successText: '평가위원 아홉 명 앞에서 버틴 하루가 한 줄의 통과 통보가 되었다.',
    failText: '역할 연기 과제에서 말이 꼬였다. 다시 볼 수는 있다고 했다.'
  });
  // 노년에 먼저 연락하기 (v0.65, 게임 값)
  C.push({
    id: 'check_reach_out', name: '먼저 건 전화', base: 12, stat: 'social',
    successText: '"어머, 웬일이야!" 수화기 너머 목소리가 반가웠다. 다음 주에 밥을 먹기로 했다.',
    failText: '신호음만 길게 갔다. 번호가 바뀌었다는 안내가 나왔다.'
  });
  // 공무원 시험. 형편 보정은 작게 (게임 값)
  C.push({
    id: 'check_exam9', name: '9급 공무원 시험', base: 15, stat: 'study', minStat: 45, talent: 'language',
    planBonus: ['yo_study'], planLabel: '시험 공부',
    wealthMod: { rich: 0, normal: 1, poor: 2 },
    wealthReason: { normal: '학원 대신 인강과 도서관으로 버텼다', poor: '알바를 하며 공부해야 했다' },
    successText: ['합격자 명단을 캡처해서 부모님께 보냈다.', '수험번호를 몇 번이나 다시 맞춰 봤다.'],
    failText: ['커트라인보다 1.5점이 모자랐다.', '마지막 과목에서 시간이 모자랐다.']
  });
  C.push({
    id: 'check_exam5', name: '5급 공채', base: 21, stat: 'study', minStat: 70, talent: 'language',
    planBonus: ['yo_study'], planLabel: '시험 공부',
    wealthMod: { rich: 0, normal: 2, poor: 4 },
    wealthReason: { normal: '고시원 월세를 아끼느라 독서실을 옮겨 다녔다', poor: '생활비를 버느라 공부 시간이 절반이었다' },
    successText: ['최종 합격자 발표 화면 앞에서 한참을 움직이지 못했다.', '면접장을 나서는데 다리가 풀렸다.'],
    failText: ['2차 시험 답안지를 다 채우지 못했다.', '면접에서 마지막 질문에 답이 꼬였다.']
  });

  // ── 병과 치료 (v0.29) ──
  // 암 치료: 스탯·멘탈과 상관없이 주사위만. 목표치는 5년 상대생존율 통계에 맞춘 값이다
  // (여자 79.4% ≈ 주사위 5 이상 80%, 남자 68.2% ≈ 7 이상 70%). 조기 발견·치료 여건 보정은 게임 값.
  C.push({
    id: 'check_cancer', name: '암 치료', base: 5, noMental: true,
    extraMods: [{ if: { gender: 'm' }, add: 2, reason: '남성 암환자의 5년 생존율은 68.2%, 여성은 79.4%였다' }],
    successText: ['마지막 검사 결과지를 받아 든 손이 한참 떨렸다.', '항암 치료가 끝난 날, 병원 앞 벤치에서 오래 하늘을 봤다.'],
    failText: ['치료를 이어 갔지만, 검사 결과는 나아지지 않았다.', '의사는 한참 말을 고르다가 천천히 입을 열었다.']
  });
  // 의사 전공 과 (v0.34, 게임 값)
  C.push({
    id: 'check_specialty', name: '전공 과 지원', base: 10, stat: 'study',
    successText: ['합격자 명단 맨 아래쪽에서 이름을 찾았다.', '면접에서 받은 질문에 막힘 없이 답했다.'],
    failText: ['정원은 몇 자리뿐이었다. 다른 과를 다시 골라야 했다.', '면접관이 "내년에 다시 보자"고 했다. 기다릴 수는 없었다.']
  });
  C.push({
    id: 'check_duty_call', name: '한밤의 연락', base: 11, stat: 'social',
    successText: ['몇 번의 전화 끝에 받아 줄 곳을 찾았다.', '동료가 군말 없이 달려와 주었다.'],
    failText: ['전화를 열 군데 넘게 돌렸다. 날이 밝아 오고 있었다.', '받아 줄 곳이 없었다. 결국 혼자 버텼다.']
  });
  C.push({
    id: 'check_physio', name: '재활 치료', base: 11, stat: 'health',
    successText: ['계단을 다시 혼자 오를 수 있게 되었다.'], failText: ['통증은 비 오는 날마다 돌아왔다.']
  });
  C.push({
    id: 'check_chronic', name: '생활 습관 관리', base: 12, stat: 'health',
    successText: ['석 달 뒤 수치가 정상 범위로 돌아왔다.'], failText: ['작심삼일이 몇 번 이어졌다.']
  });
  C.push({
    id: 'check_emergency', name: '응급 치료', base: 10, stat: 'health',
    successText: ['골든타임 안에 수술실에 들어갔다.'], failText: ['병원에 도착했을 때는 시간이 조금 늦어 있었다.']
  });
  C.push({
    id: 'check_fall', name: '골절 회복', base: 12, stat: 'health',
    successText: ['보행기 없이 다시 동네를 걸었다.'], failText: ['그 뒤로 바깥 나들이가 부쩍 줄었다.']
  });
})(window.GAME_DATA.checks);
