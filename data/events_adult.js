// 30대 이후 공통 이벤트와 노년 이벤트
(function (E) {
  E.push({ id: 'ad_reunion', title: '동창회', ageMin: 30, ageMax: 45, route: [], condition: {}, weight: 6, once: true,
    text: '고등학교 동창회 단톡방이 오랜만에 시끄러웠다.',
    choices: [
      { label: '나간다', effects: { social: 3, bond: 3, money: -10 }, result: '다들 조금씩 늙었고, 많이 그대로였다.' },
      { label: '바쁘다고 한다', effects: { mental: 1 }, result: '단톡방 사진만 넘겨 봤다.' }
    ] });
  E.push({ id: 'ad_parents_hospital', title: '부모님 병원비', ageMin: 35, ageMax: 55, route: [], condition: { parentsAlive: true }, weight: 7, once: true,
    text: '아버지가 쓰러지셨다는 전화를 받았다. 수술은 잘 끝났지만 병원비 고지서가 남았다.',
    choices: [
      { label: '내가 전부 부담한다', effects: { money: -2000, bond: 5, mental: -3 }, result: '적금 하나를 깼다.' },
      { label: '형제들과 나눈다', effects: { money: -700, bond: 2 }, result: '단톡방에서 계좌번호가 오갔다.' },
      { label: '간병을 맡는다', effects: { bond: 6, health: -3, mental: -4 }, result: '보호자 침대에서 쪽잠을 자는 날이 이어졌다.' }
    ] });
  // 번아웃: 멘탈 20 이하이면 몇 년마다 다시 온다 (v0.9, burnoutNext 로 간격)
  E.push({ id: 'ad_burnout', title: '번아웃', ageMin: 22, ageMax: 80, route: [], weight: 12, once: false,
    condition: { mental: { max: 20 }, anyOf: [{ flags: { not: ['burnoutNext'] } }, { ageReached: 'burnoutNext' }] },
    text: ['아침에 눈을 떴는데 몸이 침대에서 떨어지지 않았다.',
      '좋아하던 노래를 틀었는데 아무 느낌이 없었다.',
      '퇴근길 지하철에서 내려야 할 역을 세 정거장이나 지나쳤다.',
      '주말 내내 잤는데도 월요일 아침이 버거웠다.',
      '답장해야 할 메시지가 쌓여 가는데 손가락이 움직이지 않았다.'],
    choices: [
      { label: '상담을 받는다', setFlagAge: { burnoutNext: 4 }, effects: { mental: 15, money: -100 }, result: '처음으로 "힘들다"는 말을 소리 내어 했다.' },
      { label: '휴가를 낸다', setFlagAge: { burnoutNext: 4 }, effects: { mental: 10 }, result: '일주일 동안 휴대폰을 꺼 두었다.' },
      { label: '그냥 버틴다', setFlagAge: { burnoutNext: 4 }, effects: { mental: 2, health: -3 }, result: '커피가 하루 세 잔에서 다섯 잔이 되었다.' }
    ] });
  // 이직 (v0.8): 중소기업 → 대기업 경력직 판정, 대기업 → 다른 대기업
  E.push({ id: 'ad_job_offer', title: '이직 제안', ageMin: 28, ageMax: 50, route: ['company'], condition: { jobKind: ['company'] }, weight: 7, once: true,
    text: '헤드헌터에게서 연락이 왔다. 연봉은 조금 더, 안정성은 조금 덜.',
    choices: [
      { label: '대기업 경력직에 지원한다', showIf: { flagIs: { company: 'small' } }, effects: { mental: -2 },
        check: { id: 'check_job_move',
          onSuccess: { changeJob: { size: 'large' }, effects: { mental: 4, social: 2 }, result: '새 사원증의 회사 로고가 낯설었다.' },
          onFail: { effects: { mental: -2 }, result: '다음 날도 같은 자리로 출근했다.' } } },
      { label: '조건이 더 좋은 곳으로 옮긴다', showIf: { flagIs: { company: 'large' } },
        changeJob: { size: 'large' }, effects: { money: 500, mental: -2, social: 2 }, result: '새 명함이 어색했다. 이직 축하금이 들어왔다.' },
      { label: '남는다', effects: { bond: 1, mental: 1 }, result: '익숙한 자리가 주는 편안함이 있었다.' }
    ] });
  E.push({ id: 'ad_house', title: '내 집 마련', ageMin: 33, ageMax: 50, route: [], condition: {}, weight: 6, once: true,
    text: '전세 계약 만기가 다가왔다. 집주인은 보증금을 크게 올리겠다고 했다.',
    choices: [
      { label: '대출을 받아 집을 산다', showIf: { money: { min: 5000 } }, effects: { money: -8000, mental: -3, bond: 2 },
        result: '30년 만기 대출 서류에 이름을 스무 번 넘게 썼다.' },
      { label: '외곽으로 이사한다', effects: { health: -1, money: 500 }, result: '출퇴근길이 40분 늘었다.' },
      { label: '월세로 옮긴다', effects: { money: -500, mental: -2 }, result: '매달 25일이 조금 무서워졌다.' }
    ] });
  // ── 전세 보증금 (v0.45): 계약할 때 확인하느냐에 따라 위험이 달라지고, 사고가 나도 결과는 판정으로 갈린다 ──
  const SO = window.GAME_DATA.stats.society;
  E.push({ id: 'so_jeonse_contract', title: '전세 계약서', ageMin: 22, ageMax: 50, route: [], weight: 9, once: true,
    condition: { housing: ['jeonse'] },
    text: '부동산에서 전세 계약서를 내밀었다. 집값과 보증금이 거의 같았다. 중개사는 "요즘 다 이래요"라고 했다.',
    choices: [
      { label: '전세보증보험부터 든다', effects: { money: -60, mental: 1 }, setFlag: { jeonseSafe: true },
        result: '보험 가입 확인 문자가 왔다. 그제야 계약서에 도장을 찍었다.' },
      { label: '등기부등본을 떼어 꼼꼼히 본다', check: { id: 'check_registry',
          onSuccess: { setFlag: { jeonseSafe: true }, effects: { mental: 2 }, result: '그 집은 계약하지 않았다. 다른 집을 찾는 데 한 달이 더 걸렸다.' },
          onFail: { setFlag: { jeonseRisk: true } } } },
      { label: '그냥 계약한다', setFlag: { jeonseRisk: true }, result: '이삿날, 새 집 열쇠가 손에 차가웠다.' }
    ] });
  E.push({ id: 'so_jeonse_lost', title: '돌아오지 않는 보증금', ageMin: 24, ageMax: 55, route: [], weight: 5, once: true,
    condition: { housing: ['jeonse'], flags: { has: ['jeonseRisk'], not: ['jeonseSafe'] } },
    text: `계약 만기 한 달 전, 집주인의 전화가 꺼져 있었다. 우편함에 법원 경매 안내문이 꽂혀 있었다. (전세사기 피해자 ${SO.jeonseFraud.victims} — ${SO.jeonseFraud.source})`,
    choices: [
      { label: '피해자 지원을 신청하고 끝까지 다툰다', effects: { mental: -3 }, check: { id: 'check_deposit_claim',
          onSuccess: { effects: { money: -1500, mental: 2 } },
          onFail: { effects: { money: -5000, mental: -6 } } } },
      { label: '일부를 포기하고 빨리 합의한다', effects: { money: -3000, mental: -2 },
        result: '돌려받은 돈으로 작은 월세방을 구했다. 다시 처음부터였다.' }
    ] });
  E.push({ id: 'ad_checkup', title: '건강검진', ageMin: 40, ageMax: 65, route: [], condition: {}, weight: 6, once: true,
    text: '건강검진 결과지에 "추적 관찰 필요"라는 글자가 보였다.',
    choices: [
      { label: '운동을 시작한다', effects: { health: 6, mental: 1 }, result: '동네 헬스장 연간 회원권을 끊었다.' },
      { label: '정밀 검사를 받는다 · 50만원', medical: true, setFlag: { healthCheck: true }, effects: { money: -50, mental: 1 },
        result: '큰 이상은 없었다. 다음 검진 날짜를 달력에 적었다. (나중에 큰 병을 일찍 찾는 데 도움이 된다)' },
      { label: '괜찮겠지 한다', effects: { health: -3 }, result: '결과지는 서랍 속으로 들어갔다.' }
    ] });

  // ── 남성 병역 (기획서 7-7, v0.8) ──
  // 진로가 정해진 뒤(진학·취업·연습생) 또는 수능을 보지 않은 경우, 20~25세에 반드시 한 번
  E.push({ id: 'mil_enlist', title: '입영 통지서', ageMin: 20, ageMax: 25, route: [], forced: true, weight: 1, once: true,
    // v0.9: 사관학교·경찰대·ROTC 는 따로 입대하지 않는다. 4년제 대학생은 ROTC 모집(uni_rotc)을 본 뒤에 입대한다.
    condition: { gender: 'm', flags: { not: ['served', 'inService', 'retaking', 'academy', 'rotcPending', 'publicCareer', 'sportsPro'] },
      anyOf: [
        { flags: { has: ['uniDecided'], not: ['university'] } },          // 바로 일을 시작
        { flags: { has: ['university', 'rotcAsked'] } },                  // ROTC 모집을 이미 봄
        { flags: { has: ['university', 'medical'] } },                    // 의치한약수 (ROTC 없음)
        { flags: { has: ['university'] }, flagIs: { uniTier: 'college' } },
        { flags: { has: ['musicTrainee'] } },
        { flags: { has: ['proField'] } },                                  // 프로게이머·작가 (체육 선수는 mil_sangmu)
        { flags: { not: ['suneungDone'] } },
        { ageMin: 23, flags: { has: ['uniDecided'] } }                     // 그래도 남은 경우
      ] },
    text: '우편함에 입영 통지서가 들어 있었다. 날짜는 생각보다 가까웠다.',
    choices: [
      { label: '덤덤하게 입대한다', enlist: true, effects: { mental: -2 }, result: '훈련소 앞에서 머리를 짧게 자르고 손을 흔들었다.' },
      { label: '가족과 마지막 저녁을 먹고 간다', enlist: true, effects: { bond: 3, mental: -1 }, result: '엄마는 훈련소 정문이 닫힐 때까지 그 자리에 서 있었다.' },
      // v1.07 전문연구요원 (실제 병역 제도): 과학기술원 학생은 대학원과 연구실 근무로 복무를 대신할 수 있다 (게임 단순화: 졸업 나이 그대로)
      { label: '전문연구요원으로 대학원에 남는다', showIf: { flags: { has: ['sciInst'] } },
        setFlag: { served: true, researchAgent: true }, effects: { study: 3, mental: -2 },
        milestone: { icon: '🧪', text: '전문연구요원 편입' }, result: '입영 통지서 대신 연구실 출입증을 받았다. 실험은 주말에도 돌아갔다.' }
    ] });
  E.push({ id: 'mil_life', title: '복무 중', ageMin: 20, ageMax: 28, route: [], weight: 12, once: true,
    condition: { flags: { has: ['inService'] } },
    text: '일과가 끝난 생활관. 누군가는 편지를 쓰고, 누군가는 문제집을 폈다.',
    choices: [
      { label: '체력 단련에 매달린다', effects: { health: 5, mental: 1 }, result: '전역할 때쯤엔 턱걸이를 스무 개 했다.' },
      { label: '자격증 공부를 한다', effects: { study: 3, mental: -1 }, result: '불침번 사이사이 문제집을 넘겼다.' },
      { label: '동기들과 잘 지낸다', effects: { social: 3, bond: 2 }, result: '전역 뒤에도 단톡방이 오래 이어졌다.' }
    ] });
  E.push({ id: 'mil_return', title: '복학·복직', ageMin: 21, ageMax: 30, route: [], forced: true, weight: 1, once: true,
    condition: { flags: { has: ['served'] }, ageReached: 'serviceEnd' },
    text: '2년 만에 돌아온 자리. 모르는 얼굴이 많았고, 다들 조금씩 앞서 있는 것 같았다.',
    choices: [
      { label: '처음부터 다시 적응한다', effects: { study: 2, mental: -2 }, result: '첫 주에는 존댓말과 반말 사이에서 자주 헷갈렸다.' },
      { label: '군대에서 배운 끈기로 밀어붙인다', effects: { health: 1, social: 1, mental: 1 }, result: '아침 6시에 눈이 떠지는 습관만은 남았다.' }
    ] });

  // ── 경력 위기: 출산 후 복직 (기획서 7-7, v0.8). 정해진 실패가 아니다. ──
  // 여성은 아이가 생긴 뒤 반드시, 남성은 가끔 이 갈림길에 선다 (격차는 '얼마나 자주'로).
  const SHARE = { label: '배우자와 육아를 나눈다', check: { id: 'check_share_care',
      onSuccess: { effects: { bond: 4, mental: 3 } },
      onFail: { delayPromo: 1, effects: { mental: -4, bond: -2 } } } };
  E.push({ id: 'cr_return', title: '복직을 앞두고', ageMin: 24, ageMax: 46, route: [], forced: true, weight: 1, once: true,
    condition: { gender: 'f', jobKind: ['company'], counters: { childCount: { min: 1 } } },
    text: '출산휴가가 끝나 갈 무렵, 복직하면 팀이 바뀐다는 연락을 받았다. 전화를 끊고 아기 얼굴을 한참 내려다봤다.',
    choices: [
      { label: '육아휴직을 끝까지 쓰고 복직한다', delayPromo: 2, effects: { bond: 6, mental: 1 },
        result: '아이의 첫걸음을 직접 봤다. 복직한 자리에는 후배가 팀장으로 앉아 있었다.' },
      SHARE,
      { label: '이직 준비를 시작한다', check: { id: 'check_job_move',
          onSuccess: { changeJob: {}, effects: { mental: 3 }, result: '유연근무가 되는 회사로 옮겼다.' },
          onFail: { effects: { mental: -3 }, result: '면접 일정과 어린이집 하원 시간이 자꾸 겹쳤다.' } } },
      { label: '이참에 오래 생각한 일을 시작한다', retire: 'ownPath', changeRoute: 'business', check: { id: 'check_small_shop',
          onSuccess: { effects: { money: 2000, mental: 5 }, result: '아이를 업고 가게 문을 열었다.' },
          onFail: { bizMult: -0.3, effects: { money: -2000, mental: -4 }, result: '첫 해는 버티는 것만으로 벅찼다.' } } }
    ] });
  E.push({ id: 'cr_leave_m', title: '육아휴직', parentWords: false, ageMin: 24, ageMax: 46, route: ['company'], weight: 4, once: true,
    condition: { gender: 'm', jobKind: ['company'], counters: { childCount: { min: 1 } } },
    text: '육아휴직 신청서를 출력해 책상 서랍에 일주일째 넣어 두었다. 팀장은 "남자가?"라는 표정을 숨기지 않았다.',
    choices: [
      { label: '육아휴직을 쓴다', delayPromo: 1, effects: { bond: 7, mental: 2 }, result: '놀이터 벤치의 다른 아빠들과 금방 친해졌다.' },
      SHARE,
      { label: '일에 집중한다', effects: { bond: -3, mental: -1 }, result: '퇴근하면 아이는 늘 자고 있었다.' }
    ] });

  // ── 회사 생활: 승진 심사와 정년 (기획서 7-3) ──
  // 대리~부장 심사와 임원 심사는 판정이 다르다 (성별 불리함은 임원 심사에만)
  const promoChoices = (checkId, ranks) => [
    { label: '실적으로 승부한다', showIf: { nextRank: ranks }, check: { id: checkId,
        onSuccess: { promote: true, effects: { mental: 3 } },
        onFail: { promoteFail: true, effects: { mental: -3 } } } },
    { label: '심사 전까지 야근으로 밀어붙인다', showIf: { nextRank: ranks }, effects: { health: -2, mental: -2 },
      check: { id: checkId, bonus: [{ label: '야근', value: 2 }],
        onSuccess: { promote: true },
        onFail: { promoteFail: true, effects: { mental: -3 } } } }
  ];
  // 제목의 {nextRank} 는 다음 직급 이름으로 바뀐다 (예: "과장 승진 심사")
  E.push({ id: 'co_promotion', title: '{nextRank} 승진 심사', ageMin: 20, ageMax: 59, route: [], forced: true,
    condition: { promoDue: true, jobKind: ['company'] }, weight: 1, once: false,
    text: ['인사 시즌이 돌아왔다. 메신저 상태 메시지들이 하나같이 조용해졌다.',
      '인사 발표를 앞둔 사무실. 다들 평소보다 일찍 출근했다.',
      '평가 면담이 끝나고 팀장이 "이번엔 기대해도 될 것 같다"고 했다. 지난번에도 들은 말이었다.',
      '심사 명단이 돌았다. 점심 메뉴를 고르는 대화마저 짧아졌다.',
      '인사 시즌. 회식 자리에서 누군가 "올해는 몇 명이나 될까" 하고 중얼거렸다.'],
    choices: promoChoices('check_promotion', ['assoc', 'manager', 'deputy', 'director'])
      .concat(promoChoices('check_promotion_exec', ['exec'])) });
  E.push({ id: 'co_retire', title: '정년퇴직', ageMin: 60, ageMax: 70, route: [], forced: true,
    condition: { jobKind: ['company'] }, weight: 1, once: true,
    text: '마지막 출근 날, 책상 서랍에서 입사 때 받은 사원증이 나왔다. 사진 속 얼굴이 한참 어렸다.',
    choices: [
      { label: '퇴직금을 받고 쉰다', retire: true, effects: { mental: 4, bond: 2 },
        result: '다음 날 아침, 알람 없이 눈을 떴다.' },
      { label: '경비·계약직으로 다시 일한다', retire: true, changeRoute: 'survival', effects: { mental: -1 },
        result: '새 근무지의 출입 카드는 이름 대신 번호가 적혀 있었다.' },
      { label: '퇴직금으로 작은 가게를 연다', retire: true, check: { id: 'check_small_shop',
          onSuccess: { changeRoute: 'business', effects: { money: 3000, mental: 5 } },
          onFail: { effects: { money: -2000, mental: -5 } } } }
    ] });
  // ── 회사 생활 더하기 (v0.8): 성과급 시즌, 계열사 발령, 구조조정 ──
  // salaryBonus: 지금 연봉 × 비율이 들어온다 (게임 값)
  E.push({ id: 'co_bonus_season', title: '성과급 시즌', ageMin: 25, ageMax: 59, route: ['company'], weight: 6, once: true,
    condition: { jobKind: ['company'], flagIs: { company: 'large' } },
    text: '성과급 공지가 올라오자 사내 게시판이 하루 종일 시끄러웠다. 올해는 꽤 나왔다.',
    choices: [
      { label: '전부 저축한다', salaryBonus: 0.15, effects: { mental: 1 }, result: '통장 이름을 "언젠가 2"로 바꿨다.' },
      { label: '가족과 여행을 간다', salaryBonus: 0.15, effects: { money: -400, bond: 4, mental: 3 }, result: '바닷가 숙소에서 오랜만에 늦잠을 잤다.' },
      { label: '부모님께 일부를 드린다', salaryBonus: 0.15, effects: { money: -200, bond: 5 }, result: '전화기 너머 목소리가 한참 동안 밝았다.' }
    ] });
  E.push({ id: 'co_transfer', title: '계열사 발령', ageMin: 30, ageMax: 55, route: ['company'], weight: 5, once: true,
    condition: { jobKind: ['company'], flagIs: { company: 'large' } },
    text: '인사팀 면담에서 계열사로 옮겨 달라는 이야기가 나왔다. "길게 보면 좋은 기회"라고 했다.',
    choices: [
      { label: '받아들인다', changeJob: { size: 'large' }, effects: { mental: -3, social: 2 }, result: '새 사무실 창밖 풍경이 낯설었다.' },
      { label: '정중히 거절한다', delayPromo: 1, effects: { mental: -1 }, result: '그해 인사 고과 면담은 유난히 짧았다.' }
    ] });
  E.push({ id: 'co_restructure', title: '구조조정', ageMin: 40, ageMax: 58, route: ['company'], weight: 7, once: true,
    condition: { jobKind: ['company'] },
    text: '희망퇴직 신청을 받는다는 공지가 떴다. 점심시간 엘리베이터 안이 조용했다.',
    choices: [
      { label: '희망퇴직을 신청한다', retire: 'layoff', salaryBonus: 1, next: 'co_after_layoff', effects: { mental: -2 },
        result: '위로금이 든 봉투가 생각보다 가벼웠다.' },
      { label: '버틴다', check: { id: 'check_restructure',
          onSuccess: { effects: { mental: 2 } },
          onFail: { delayPromo: 2, effects: { mental: -5 } } } }
    ] });
  E.push({ id: 'co_after_layoff', title: '회사 밖에서', ageMin: 40, ageMax: 60, route: [], chainOnly: true, weight: 1, once: true,
    condition: {},
    text: '평일 낮의 동네는 처음 보는 풍경 같았다. 이제 뭘 하지?',
    choices: [
      { label: '중소기업에 다시 들어간다', check: { id: 'check_job_small',
          onSuccess: { getJob: { kind: 'company', size: 'small', role: 'fromFlag' }, result: '명함의 회사 이름이 짧아졌다.' },
          onFail: { changeRoute: 'survival', result: '결국 계약직 일을 찾았다.' } } },
      { label: '위로금으로 작은 가게를 연다', check: { id: 'check_small_shop',
          onSuccess: { changeRoute: 'business', effects: { money: 2000, mental: 4 }, result: '개업 첫날, 전 직장 동료들이 화분을 보냈다.' },
          onFail: { effects: { money: -3000, mental: -5 }, result: '가게는 일 년을 넘기지 못했다.' } } },
      { label: '경비·계약직으로 일한다', changeRoute: 'survival', effects: { mental: -1 }, result: '출입 카드에 이름 대신 번호가 적혀 있었다.' }
    ] });

  // ── 전문직 (v0.8) ──
  E.push({ id: 'md_night_duty', title: '당직', ageMin: 26, ageMax: 50, route: ['medical'], weight: 6, once: true,
    condition: { anyOf: ['doctor', 'vet'].map(p => ({ medical: { profession: p } })) },   // v1.56: 치과·한의원·약국에는 새벽 호출이 없다
    text: '새벽 세 시, 응급 호출이 연달아 울렸다.',
    choices: [
      { label: '끝까지 자리를 지킨다', effects: { health: -3, fame: 2, mental: -2 }, result: '아침에 환자 보호자가 고개를 깊이 숙였다.' },
      { label: '동료와 나눠서 본다', effects: { social: 2, mental: 1 }, result: '라면 하나를 둘이 나눠 먹었다.' }
    ] });
  E.push({ id: 'md_patient', title: '오래된 환자', ageMin: 30, ageMax: 70, route: ['medical'], weight: 5, once: true,
    condition: { jobYears: { min: 10 }, anyOf: ['doctor', 'dentist', 'kdoctor', 'pharmacist'].map(p => ({ medical: { profession: p } })) },
    text: '십 년째 오는 환자가 손으로 쓴 편지를 놓고 갔다.',
    choices: [
      { label: '진료실 서랍에 넣어 둔다', effects: { mental: 4, bond: 2 }, result: '힘든 날이면 그 편지를 다시 꺼내 읽었다.' },
      { label: '답장을 쓴다', effects: { mental: 2, bond: 3, social: 1 }, result: '다음 진료 날, 환자가 활짝 웃었다.' }
    ] });
  E.push({ id: 'md_open_clinic', title: '개원', ageMin: 33, ageMax: 55, route: ['medical'], weight: 6, once: true,
    condition: { jobKind: ['medical'], flags: { not: ['ownClinic'] }, anyOf: ['doctor', 'dentist', 'kdoctor', 'vet'].map(p => ({ medical: { profession: p } })) },   // v1.27: 약사는 ph_crossroads(약국)
    text: '선배가 좋은 자리가 났다며 개원을 권했다. 인테리어 견적서만 봐도 숨이 막혔다.',
    choices: [
      { label: '대출을 받아 개원한다', effects: { money: -5000 }, check: { id: 'check_clinic',
          onSuccess: { ownClinic: true, effects: { fame: 5, mental: 3 }, milestone: { icon: '🏥', text: '내 이름을 건 병원을 열었다' } },
          onFail: { effects: { money: -5000, mental: -6 }, result: '2년 만에 다시 봉직의로 돌아갔다.' } } },
      { label: '지금 자리에 남는다', effects: { mental: 1 }, result: '월급날이 정해진 삶도 나쁘지 않았다.' }
    ] });

  E.push({ id: 'md_retire', title: '진료실 정리', ageMin: 65, ageMax: 75, route: [], forced: true,
    condition: { jobKind: ['medical'] }, weight: 1, once: true,
    text: '오래 다닌 환자가 "선생님 그만두시면 저는 어디 가요" 하고 물었다.',
    choices: [
      { label: '은퇴한다', retire: true, effects: { mental: 3, bond: 2 }, result: '가운을 마지막으로 옷걸이에 걸었다.' },
      { label: '몇 년 더 일한다', effects: { health: -2 }, setFlag: { lateWork: true },
        result: '진료 시간을 오전으로만 줄였다.' }
    ] });

  // ── 노년 ──
  E.push({ id: 'sn_grandkid', title: '어린 손님', ageMin: 60, ageMax: 85, route: [], condition: {}, weight: 6, once: true,
    text: '조카네 아이가 놀러 와서 당신 무릎에 앉았다. "옛날 얘기 해 주세요."',
    choices: [
      { label: '젊은 시절 이야기를 해 준다', effects: { bond: 5, mental: 3 }, result: '아이는 이야기가 끝나기 전에 잠들었다.' },
      { label: '같이 그림을 그린다', effects: { bond: 3, sense: 2 }, result: '냉장고에 그림 한 장이 붙었다.' }
    ] });
  E.push({ id: 'sn_old_call', title: '오랜 친구의 전화', ageMin: 65, ageMax: 90, route: [], condition: {}, weight: 6, once: true,
    text: '휴대폰에 오래된 이름이 떴다. 받기 전에 잠깐 망설였다.',
    choices: [
      { label: '받는다', effects: { bond: 6, mental: 3 }, result: '목소리는 그대로였다. 둘 다 한참을 웃었다.' },
      { label: '나중에 걸겠다고 생각한다', effects: { mental: -1 }, result: '그 "나중"은 생각보다 빨리 지나갔다.' }
    ] });
  // ── 청약 당첨 (v0.11): 청약 통장 추첨은 js/shop.js, 당첨되면 subWin 플래그 → 이 이벤트 ──
  E.push({ id: 'sub_win', title: '청약 당첨', ageMin: 20, ageMax: 100, route: [], forced: true, weight: 1, once: false,
    condition: { flags: { has: ['subWin'] } },
    text: '"축하합니다. 청약에 당첨되셨습니다." 문자를 두 번 읽고 나서야 손이 떨렸다. 계약금은 분양가의 10%, 나머지는 중도금·잔금 대출이다.',
    choices: [
      { label: '계약한다', lockedIf: { cantAfford: 'sub' }, lockedReason: '통장 잔액과 내 돈을 합쳐도 계약금이 모자랐다',
        buyHome: 'sub', setFlag: { subWin: false }, effects: { mental: 6 },
        result: '모델하우스에서 받아 온 평면도를 냉장고에 붙였다.' },
      { label: '포기한다', subForfeit: true, setFlag: { subWin: false }, effects: { mental: -2 },
        result: '대출 이자를 계산기로 몇 번이고 두드려 보다가 결국 내려놓았다.' }
    ] });
  E.push({ id: 'sn_tidy', title: '정리', ageMin: 70, ageMax: 95, route: [], condition: {}, weight: 5, once: true,
    text: '서랍을 정리하다 오래된 사진 한 장을 발견했다. 사진 속 당신은 스무 살이었다.',
    choices: [
      { label: '사진을 액자에 넣는다', effects: { mental: 3, bond: 2 }, result: '그 시절의 자신에게 고생했다고 말해 주었다.' },
      { label: '다시 서랍에 넣는다', effects: { mental: 1 }, result: '어떤 기억은 서랍 속이 더 편안했다.' }
    ] });
})(window.GAME_DATA.events);
