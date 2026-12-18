// 생계 루트 이벤트 (route: survival). 역전 이벤트를 반드시 둔다.
(function (E) {
  E.push({ id: 'sv_night_shift', title: '편의점 야간', ageMin: 19, ageMax: 35, route: ['survival'], condition: {}, weight: 8, once: true,
    text: '새벽 3시, 편의점 계산대. 술 취한 손님이 카드를 던지듯 내밀었다.',
    choices: [
      { label: '웃으며 계산한다', setFlag: { svWork: 'store' }, effects: { mental: -3, money: 100 }, result: '퇴근길 하늘이 파랗게 밝아 왔다.' },
      { label: '정중히 다시 달라고 한다', setFlag: { svWork: 'store' }, effects: { mental: 1, social: 1 }, result: '손님이 머쓱하게 다시 카드를 건넸다.' }
    ] });
  E.push({ id: 'sv_delivery', title: '배달 시작', ageMin: 21, ageMax: 45, route: ['survival'], condition: {}, weight: 7, once: true,
    text: '중고 오토바이를 샀다. 비 오는 날은 콜이 두 배였다.',
    choices: [
      { label: '비 오는 날에도 나간다', setFlag: { svWork: 'delivery' }, effects: { money: 400, health: -3 }, result: '헬멧 안으로 빗물이 스며들었다.' },
      { label: '안전이 먼저다', setFlag: { svWork: 'delivery' }, effects: { money: 150 }, result: '덜 벌었지만 무사히 집에 들어왔다.' }
    ] });
  E.push({ id: 'sv_contract', title: '계약 만료', ageMin: 25, ageMax: 55, route: ['survival'], condition: {}, weight: 6, once: true,
    text: '2년 계약이 끝났다. 팀장은 "다음에 좋은 자리 나면 꼭 연락하겠다"고 했다.',
    choices: [
      { label: '바로 다른 곳을 알아본다', effects: { mental: -3, money: 200 }, result: '일주일 만에 새 계약서에 사인했다.' },
      { label: '실업급여를 받으며 잠깐 쉰다', effects: { mental: 4, health: 2 }, result: '오랜만에 늦잠을 잤다.' }
    ] });
  E.push({ id: 'sv_certificate', title: '늦깎이 자격증', ageMin: 30, ageMax: 55, route: ['survival'], condition: {}, weight: 7, once: true,
    text: '퇴근길 지하철 광고판에 국비 지원 자격증 과정 안내가 붙어 있었다.',
    choices: [
      { label: '등록한다', effects: { study: 4, mental: -2, money: 800 }, setFlag: { certified: true },
        result: '쉰 명 중 가장 나이 많은 수강생이었지만, 합격자 명단에 이름이 있었다.' },
      { label: '지금은 여유가 없다', effects: {}, result: '광고판 사진만 찍어 두었다.' }
    ] });
  E.push({ id: 'sv_small_shop', title: '작은 가게', ageMin: 50, ageMax: 62, route: ['survival'], condition: { money: { min: -2000 } }, weight: 14, once: true,
    text: (C => `오랫동안 모아 둔 돈과 손맛을 믿고, 골목 끝 작은 가게 자리를 보러 갔다. 전에 있던 가게도 일 년을 못 버텼다고 했다. (${C.year}년 폐업 사업자 ${C.count} — ${C.source})`)(window.GAME_DATA.stats.society.closures),
    choices: [
      { label: '분식집을 연다', check: { id: 'check_small_shop',
          onSuccess: { changeRoute: 'business', setFlag: { lateSuccess: true }, effects: { money: 6000, fame: 15, mental: 5 } },
          onFail: { effects: { money: -1500, mental: -5 } } } },
      { label: '지금 일을 계속한다', effects: { mental: 1 }, result: '가게 자리는 일주일 뒤 다른 사람이 계약했다.' }
    ] });
  E.push({ id: 'sv_old_friend', title: '오래된 친구의 연락', ageMin: 30, ageMax: 70, route: ['survival'], condition: {}, weight: 6, once: true,
    text: '십 년 넘게 연락이 끊겼던 중학교 친구에게서 메시지가 왔다. "잘 지내?"',
    choices: [
      { label: '만나서 소주 한잔 한다', effects: { bond: 8, mental: 4, money: -10 }, result: '새벽까지 이야기가 끊이지 않았다.' },
      { label: '"응, 잘 지내" 라고만 답한다', effects: { mental: -1 }, result: '대화는 거기서 끝났다.' }
    ] });

  // ── v0.44: 생계 루트 보강. 통계는 data/stats.js labor (출처·연도 표시). 결과는 선택과 판정으로 갈린다 ──
  const L = window.GAME_DATA.stats.labor;
  E.push({ id: 'sv_wage_theft', title: '밀린 월급', ageMin: 20, ageMax: 65, route: ['survival'], condition: {}, weight: 7, once: true,
    text: `석 달째 월급날이 그냥 지나갔다. 사장은 "다음 달엔 꼭"이라고만 했다. (${L.wageTheft.year}년 임금체불 ${L.wageTheft.amount}, 피해 노동자 ${L.wageTheft.workers} — ${L.wageTheft.source})`,
    choices: [
      { label: '고용노동부에 진정을 낸다', check: { id: 'check_wage_claim',
          onSuccess: { effects: { money: 600, mental: 3 } },
          onFail: { effects: { money: 300, mental: -3 } } } },
      { label: '한 달만 더 기다려 본다', effects: { mental: -4, money: -200 }, result: '다음 달에도 월급날은 조용히 지나갔다. 결국 다른 일을 찾았다.' },
      { label: '그만두고 바로 다른 일을 찾는다', effects: { mental: -2 }, result: '받지 못한 돈은 마음 한쪽에 오래 남았다.' }
    ] });
  E.push({ id: 'sv_site_safety', title: '안전모 없는 현장', ageMin: 22, ageMax: 65, route: ['survival'], condition: {}, weight: 6, once: true,
    text: `일용직으로 나간 현장. 반장은 "오늘만 그냥 하자"며 안전대 없이 올라가라고 했다. (${L.accident.year}년 재해조사 대상 사고사망자 ${L.accident.deaths}명 — ${L.accident.source})`,
    choices: [
      { label: '안전 장비부터 달라고 한다', check: { id: 'check_safety_voice',
          onSuccess: { effects: { mental: 2, social: 1 } },
          onFail: { effects: { money: -50, mental: -3 }, result: '그날 일당은 받지 못했다. 그래도 내려와서 다행이라고 생각했다.' } } },
      { label: '시키는 대로 올라간다', check: { id: 'check_site_work',
          onSuccess: { effects: { money: 30, mental: -2 }, result: '해가 질 때까지 무사히 일을 마쳤다. 내려와서야 다리가 떨렸다.' },
          onFail: { effects: { health: -10, mental: -5, money: -300 }, result: '발을 헛디뎌 떨어졌다. 다행히 크게 다치진 않았지만 몇 달을 쉬어야 했다.' } } },
      { label: '그날 일을 접고 돌아간다', effects: { money: -15, mental: 1 }, result: '인력사무소 소장이 다음엔 부르지 않겠다고 했다.' }
    ] });
  E.push({ id: 'sv_platform', title: '배차 알고리즘', ageMin: 21, ageMax: 55, route: ['survival'], condition: {}, weight: 7, once: true,
    text: `배달 앱이 "수락률이 낮으면 배차가 줄어든다"는 알림을 보냈다. (플랫폼 종사자 ${L.platform.workers}, 플랫폼으로 버는 월평균 수입 ${L.platform.monthly} — ${L.platform.source})`,
    choices: [
      { label: '들어오는 콜은 다 잡는다', effects: { money: 450, health: -3, mental: -2 }, result: '신호가 바뀌기 전에 늘 엑셀을 먼저 당겼다.' },
      { label: '하루 일할 시간을 정해 둔다', effects: { money: 180, mental: 2 }, result: '배차는 줄었지만, 저녁은 집에서 먹었다.' },
      { label: '라이더 모임에 나가 본다', effects: { social: 3, bond: 2, money: 120 }, result: '같은 처지의 사람들이 생각보다 많았다.' }
    ] });
  E.push({ id: 'sv_warehouse', title: '물류센터 야간', ageMin: 20, ageMax: 60, route: ['survival'], condition: {}, weight: 6, once: true,
    text: '밤 아홉 시, 물류센터 컨베이어가 돌기 시작했다. 휴게 시간은 한 번, 15분이었다.',
    choices: [
      { label: '야간 고정으로 일한다', setFlag: { svWork: 'warehouse' }, effects: { money: 400, health: -4, mental: -2 }, result: '해 뜰 무렵 퇴근하는 버스에서 늘 잠들었다.' },
      { label: '주간 단기로 바꾼다', setFlag: { svWork: 'warehouse' }, effects: { money: 150, health: -1 }, result: '돈은 덜 됐지만, 밤에 잘 수 있었다.' }
    ] });
  E.push({ id: 'sv_regular', title: '정규직 전환', ageMin: 23, ageMax: 50, route: ['survival'], condition: { social: { min: 30 } }, weight: 6, once: true,
    text: '같이 일하던 계약직 몇 명에게 정규직 전환 심사 공고가 붙었다. 자리는 둘이었다.',
    choices: [
      { label: '지원한다', check: { id: 'check_regular',
          onSuccess: { changeRoute: 'company', getJob: { kind: 'company', size: 'small', role: 'production' }, effects: { mental: 6 } },
          onFail: { effects: { mental: -3 } } } },
      { label: '지금 자리를 지킨다', effects: { mental: 1 }, result: '전환된 동료에게 축하한다고 말했다. 진심이었다.' }
    ] });
  E.push({ id: 'sv_care_cert', title: '요양보호사 교육', ageMin: 38, ageMax: 62, route: ['survival'], condition: {}, weight: 6, once: true,
    text: '동네 주민센터 게시판에 요양보호사 교육 과정 안내가 붙어 있었다. 저녁반도 있었다.',
    choices: [
      { label: '저녁반에 등록한다', effects: { study: 2, bond: 3, mental: 2, money: -50 }, setFlag: { careWorker: true },
        result: '첫 실습에서 어르신이 손을 꼭 잡고 "고마워요"라고 했다.' },
      { label: '지금 일도 버겁다', effects: { mental: -1 }, result: '안내문 사진만 휴대폰에 남았다.' }
    ] });
  E.push({ id: 'sv_rent_up', title: '월세 인상', ageMin: 22, ageMax: 65, route: ['survival'], condition: {}, weight: 6, once: true,
    text: '집주인이 다음 달부터 월세를 10만원 올리겠다는 문자를 보냈다.',
    choices: [
      { label: '더 작은 방으로 옮긴다', effects: { money: 120, mental: -3 }, result: '창문이 작아졌다. 대신 한숨 돌렸다.' },
      { label: '그대로 산다', effects: { money: -120, mental: 1 }, result: '가계부에서 다른 칸을 줄였다.' },
      { label: '집주인과 이야기해 본다', check: { id: 'check_negotiate',
          onSuccess: { effects: { mental: 2 }, result: '5만원만 올리기로 했다. 문자 끝에 웃음 표시가 붙어 있었다.' },
          onFail: { effects: { money: -120, mental: -2 }, result: '"싫으면 나가셔도 된다"는 답이 왔다.' } } }
    ] });
  E.push({ id: 'sv_coworker', title: '다친 동료', ageMin: 22, ageMax: 65, route: ['survival'], condition: {}, weight: 5, once: true,
    text: '같은 조에서 일하던 동료가 손목을 다쳐 한 달을 쉬게 됐다. 산재 신청을 망설이고 있었다.',
    choices: [
      { label: '산재 신청을 함께 알아봐 준다', effects: { bond: 5, social: 2, mental: 1 }, result: '서류를 같이 채우며 처음으로 서로 사는 이야기를 했다.' },
      { label: '그 사람 몫까지 일한다', effects: { money: 200, health: -3, bond: 2 }, result: '퇴근할 때 어깨가 돌처럼 굳어 있었다.' },
      { label: '내 일만 한다', effects: { mental: -1 }, result: '빈자리는 금방 다른 사람으로 채워졌다.' }
    ] });
  E.push({ id: 'sv_guard', title: '경비실의 겨울', ageMin: 55, ageMax: 70, route: ['survival'], condition: {}, weight: 7, once: true,
    text: '아파트 경비실. 난방기는 발밑에 작은 것 하나뿐이었다. 어느 날 한 주민이 따뜻한 두유를 놓고 갔다.',
    choices: [
      { label: '고맙다는 쪽지를 남긴다', effects: { bond: 4, mental: 4 }, result: '다음 날, 쪽지 밑에 답장이 붙어 있었다.' },
      { label: '다른 경비원들과 나눠 마신다', effects: { social: 3, bond: 2, mental: 2 }, result: '교대 시간, 경비실에 웃음소리가 났다.' }
    ] });
  E.push({ id: 'sv_study_again', title: '다시 공부', ageMin: 24, ageMax: 55, route: ['survival'], condition: { flags: { not: ['university', 'academy'] } },   // v1.25: 대학을 나왔으면 빼고 weight: 5, once: true,
    text: '야간 근무를 마치고 돌아오는 길, 원격대학 신입생 모집 광고를 봤다. 등록금은 생각보다 적었다.',
    choices: [
      { label: '입학 원서를 낸다', effects: { study: 5, mental: -2, money: -150 }, setFlag: { lateStudy: true },
        result: '첫 학기 성적표에 A가 두 개 있었다. 누구에게 자랑할지 한참 고민했다.' },
      { label: '몸이 먼저다', effects: { health: 2 }, result: '그날은 일찍 잤다.' }
    ] });
})(window.GAME_DATA.events);
