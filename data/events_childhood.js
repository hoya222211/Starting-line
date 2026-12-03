// 유년기(0~7)·초등(8~13)·중등(14~16) 이벤트
(function (E) {
  // ── 유년기 ──
  E.push({ id: 'ch_first_steps', title: '첫걸음', ageMin: 1, ageMax: 2, route: [], condition: {}, weight: 10, once: true,
    text: '거실 소파를 붙잡고 서 있던 당신이 손을 놓았다. 어른들이 일제히 숨을 멈췄다.',
    choices: [
      { label: '엄마 쪽으로 걷는다', effects: { bond: 3 }, result: '세 걸음 만에 엄마 품에 안겼다.' },
      { label: '장난감 쪽으로 걷는다', effects: { health: 2, mental: 1 }, result: '목표가 분명한 아기였다.' }
    ] });
  E.push({ id: 'ch_kindergarten', title: '유치원 고르기', ageMin: 4, ageMax: 5, route: [], condition: {}, weight: 10, once: true,
    text: '부모님이 동네 유치원 전단지를 식탁에 펼쳐 놓았다. 영어유치원 전단지는 유난히 종이가 두꺼웠다.',
    choices: [
      { label: '영어유치원', lockedIf: { wealth: ['poor', 'normal'] }, lockedReason: '한 달 원비가 부모님 월급의 절반이었다',
        effects: { study: 3, money: -600 }, result: '집에 오면 가끔 영어로 잠꼬대를 했다.' },
      { label: '동네 유치원', effects: { social: 3 }, result: '단짝 친구가 생겼다.' },
      { label: '할머니 댁에서 지낸다', effects: { bond: 3 }, result: '할머니 옆에서 화투 점수 계산을 먼저 배웠다.' }
    ] });
  E.push({ id: 'ch_night_fever', title: '밤중의 열', ageMin: 2, ageMax: 6, route: [], condition: {}, weight: 6, once: true,
    text: '새벽에 열이 39도까지 올랐다. 부모님 중 한 분은 다음 날 아침 일찍 출근해야 했다.',
    choices: [
      { label: '응급실에 간다', effects: { health: 2, money: -30, bond: 2 }, result: '해열 주사를 맞고 아침에야 잠들었다.' },
      { label: '물수건으로 밤을 새운다', effects: { bond: 4, mental: -1 }, result: '눈을 떴을 때 이마 위 수건이 아직 차가웠다.' }
    ] });

  // ── 초등 ──
  E.push({ id: 'el_birthday_party', title: '친구 생일 파티', ageMin: 8, ageMax: 11, route: [], condition: {}, weight: 8, once: true,
    text: '반 친구가 키즈카페에서 생일 파티를 한다며 초대장을 줬다.',
    choices: [
      { label: '비싼 선물을 사 간다', lockedIf: { wealth: ['poor'] }, lockedReason: '선물값을 달라고 말할 수 없었다',
        effects: { social: 3, money: -5 }, result: '친구가 선물을 제일 먼저 뜯었다.' },
      { label: '직접 만든 카드를 들고 간다', effects: { social: 1, sense: 2 }, result: '카드를 받은 친구가 오래 웃었다.' },
      { label: '아프다고 하고 안 간다', effects: { social: -2, mental: -1 }, result: '그날 오후 내내 창밖만 봤다.' }
    ] });
  E.push({ id: 'el_talent_show', title: '학교 장기자랑', ageMin: 9, ageMax: 12, route: [], condition: {}, weight: 8, once: true,
    text: '담임 선생님이 장기자랑에 나갈 사람을 찾았다. 아무도 손을 들지 않았다.',
    choices: [
      { label: '노래를 부르겠다고 손을 든다', effects: { sense: 2, social: 2 }, revealTalent: 'pitch', result: '노래가 끝나자 교실이 잠깐 조용했다.' },
      { label: '친구를 추천한다', effects: { social: 1 }, result: '친구가 당신을 째려봤다.' },
      { label: '고개를 숙인다', result: '다행히 눈이 마주치지 않았다.' }
    ] });
  E.push({ id: 'el_dictation', title: '받아쓰기 시험', ageMin: 8, ageMax: 9, route: [], condition: {}, weight: 6, once: true,
    text: '받아쓰기 시험지가 돌아왔다. 빨간 비 표시가 생각보다 많았다.',
    choices: [
      { label: '틀린 단어를 열 번씩 쓴다', effects: { study: 3, mental: -1 }, revealTalent: 'language', result: '다음 시험은 100점이었다.' },
      { label: '시험지를 가방 깊숙이 넣는다', effects: { mental: 1 }, result: '엄마는 일주일 뒤에야 그걸 발견했다.' }
    ] });
  E.push({ id: 'el_parents_late', title: '늦게 오는 부모님', ageMin: 8, ageMax: 13, route: [], condition: { wealth: ['poor', 'normal'], parentsAlive: true }, weight: 6, once: true,
    text: '오늘도 부모님은 밤 늦게 들어온다. 냉장고에는 데워 먹으라는 쪽지와 반찬통이 있었다.',
    choices: [
      { label: '동생 밥까지 차려 준다', effects: { bond: 3, mental: -1, social: 1 }, result: '일찍 철이 들었다는 말을 들었다.' },
      { label: '지역아동센터에 간다', effects: { study: 2, social: 2 }, result: '센터 선생님이 숙제를 봐 주었다.' },
      { label: 'TV를 켜 놓고 잠든다', effects: { mental: -1 }, result: '깨어 보니 이불이 덮여 있었다.' }
    ] });

  // ── 중등 ──
  E.push({ id: 'mid_sports_day', title: '체육대회', ageMin: 14, ageMax: 16, route: [], condition: {}, weight: 8, once: true,
    text: '반 대항 계주 마지막 주자가 다리를 다쳤다. 반장이 당신을 쳐다봤다.',
    choices: [
      { label: '대신 뛴다', effects: { health: 2, social: 2 }, revealTalent: 'athletic', result: '바통을 받는 순간 세상이 조용해졌다.' },
      { label: '못 뛴다고 한다', effects: { mental: -1 }, result: '응원석에서 목이 쉬도록 소리를 질렀다.' }
    ] });
  E.push({ id: 'mid_math_contest', title: '수학 경시대회', ageMin: 14, ageMax: 16, route: [], condition: { study: { min: 30 } }, weight: 7, once: true,
    text: '수학 선생님이 경시대회 신청서를 건넸다. "한번 나가 볼래?"',
    choices: [
      { label: '나간다', effects: { study: 3, mental: -1 }, revealTalent: 'math', result: '시험장에서 마지막 문제를 붙잡고 끝까지 버텼다.' },
      { label: '학원 시간이랑 겹친다고 한다', effects: {}, result: '선생님은 아쉬운 얼굴로 신청서를 거둬 갔다.' }
    ] });
  E.push({ id: 'mid_field_trip', title: '수학여행', ageMin: 15, ageMax: 16, route: [], condition: {}, weight: 7, once: true,
    text: '수학여행 날짜가 나왔다. 친구들은 벌써 무슨 옷을 입을지 이야기 중이다.',
    choices: [
      { label: '새 옷과 용돈을 넉넉히 챙긴다', lockedIf: { wealth: ['poor'] }, lockedReason: '여행비 고지서만으로도 부모님 얼굴이 어두워졌다',
        effects: { social: 3, bond: 1, money: -30 }, result: '사진 속 당신은 내내 웃고 있었다.' },
      { label: '있는 옷으로 간다', effects: { social: 2 }, result: '밤새 이야기하느라 옷은 아무도 기억하지 못했다.' },
      { label: '몸이 안 좋다고 하고 빠진다', effects: { social: -2, mental: -2 }, result: '텅 빈 교실에서 자습을 했다.' }
    ] });
  E.push({ id: 'mid_counsel', title: '진로 상담', ageMin: 15, ageMax: 16, route: [], condition: {}, weight: 6, once: true,
    text: '담임 선생님이 물었다. "너는 나중에 뭐가 되고 싶니?"',
    choices: [
      { label: '돈 많이 버는 사람이요', effects: { social: 1 }, result: '선생님이 웃으며 "솔직해서 좋다"고 했다.' },
      { label: '아직 모르겠어요', effects: { mental: 1 }, result: '선생님은 "모르는 게 정상"이라고 했다.' },
      { label: '좋아하는 걸 하고 싶어요', effects: { sense: 1, mental: 1 }, result: '그 말을 하고 나니 조금 용기가 났다.' }
    ] });
  E.push({ id: 'mid_karaoke', title: '코인노래방', ageMin: 14, ageMax: 16, route: [], condition: {}, weight: 6, once: true,
    text: '친구들과 코인노래방에 갔다. 마이크가 당신 차례로 넘어왔다.',
    choices: [
      { label: '제대로 불러 본다', effects: { sense: 2, social: 1 }, revealTalent: 'pitch', result: '친구들이 박수를 치다 말고 서로 쳐다봤다.' },
      { label: '랩으로 웃긴다', effects: { social: 2 }, revealTalent: 'speech', result: '다들 배를 잡고 웃었다.' }
    ] });
})(window.GAME_DATA.events);
