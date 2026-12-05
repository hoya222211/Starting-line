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
  E.push({ id: 'ad_burnout', title: '번아웃', ageMin: 28, ageMax: 60, route: [], condition: { mental: { max: 20 } }, weight: 9, once: true,
    text: '아침에 눈을 떴는데 몸이 침대에서 떨어지지 않았다.',
    choices: [
      { label: '상담을 받는다', effects: { mental: 15, money: -100 }, result: '처음으로 "힘들다"는 말을 소리 내어 했다.' },
      { label: '휴가를 낸다', effects: { mental: 10 }, result: '일주일 동안 휴대폰을 꺼 두었다.' },
      { label: '그냥 버틴다', effects: { mental: 2, health: -3 }, result: '커피가 하루 세 잔에서 다섯 잔이 되었다.' }
    ] });
  E.push({ id: 'ad_job_offer', title: '이직 제안', ageMin: 30, ageMax: 50, route: ['company'], condition: {}, weight: 6, once: true,
    text: '헤드헌터에게서 연락이 왔다. 연봉은 조금 더, 안정성은 조금 덜.',
    choices: [
      { label: '옮긴다', effects: { money: 1500, mental: -2, social: 2 }, result: '새 명함이 어색했다.' },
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
  E.push({ id: 'ad_checkup', title: '건강검진', ageMin: 40, ageMax: 65, route: [], condition: {}, weight: 6, once: true,
    text: '건강검진 결과지에 "추적 관찰 필요"라는 글자가 보였다.',
    choices: [
      { label: '운동을 시작한다', effects: { health: 6, mental: 1 }, result: '동네 헬스장 연간 회원권을 끊었다.' },
      { label: '괜찮겠지 한다', effects: { health: -3 }, result: '결과지는 서랍 속으로 들어갔다.' }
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
  E.push({ id: 'co_promotion', title: '승진 심사', ageMin: 20, ageMax: 59, route: [], forced: true,
    condition: { promoDue: true }, weight: 1, once: false,
    text: '인사 시즌이 돌아왔다. 메신저 상태 메시지들이 하나같이 조용해졌다.',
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
  E.push({ id: 'sn_tidy', title: '정리', ageMin: 70, ageMax: 95, route: [], condition: {}, weight: 5, once: true,
    text: '서랍을 정리하다 오래된 사진 한 장을 발견했다. 사진 속 당신은 스무 살이었다.',
    choices: [
      { label: '사진을 액자에 넣는다', effects: { mental: 3, bond: 2 }, result: '그 시절의 자신에게 고생했다고 말해 주었다.' },
      { label: '다시 서랍에 넣는다', effects: { mental: 1 }, result: '어떤 기억은 서랍 속이 더 편안했다.' }
    ] });
})(window.GAME_DATA.events);
