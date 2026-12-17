// 중년(40~59)·노년(60~79) 공통 이벤트 (v0.16)
// 시뮬레이션에서 30~60대에 8년 넘게 아무 일도 없는 구간이 많아서 더했다. 누구나 만날 수 있는 일상의 갈림길.
// 금액(만원)·효과는 게임 값.
(function (E) {
  const KIDS = { counters: { childCount: { min: 1 } } };

  // ── 노인 빈곤 (v0.46): 가진 돈이 적은 66세 이상. 통계는 data/stats.js society.oldPoverty ──
  const OP = window.GAME_DATA.stats.society.oldPoverty;
  E.push({ id: 'old_poverty', title: '연금 들어오는 날까지', ageMin: 66, ageMax: 85, route: [], weight: 18, once: true,
    condition: { money: { max: 15000 } },   // 게임 값: 66세 무렵 하위 약 4분의 1 (게임 안 돈은 소득이 아니라 모은 돈이라 통계 비율과 같지 않다)
    text: `통장 잔고를 확인하고 달력을 봤다. 연금이 들어오는 날까지 열흘이 남았다. (66세 이상 상대적 빈곤율 ${OP.rate}%, 여성 ${OP.women}% · 남성 ${OP.men}% — ${OP.source})`,
    choices: [
      { label: '노인 일자리를 신청한다', effects: { money: 250, social: 2, health: 1 }, result: '아침마다 초등학교 앞 횡단보도에서 깃발을 들었다. 아이들이 먼저 인사했다.' },
      { label: '주민센터에 복지 상담을 받으러 간다', check: { id: 'check_welfare',
          onSuccess: { effects: { money: 300, mental: 3 } },
          onFail: { effects: { mental: -2 } } } },
      { label: '자식에게 사정을 이야기한다', showIf: KIDS, effects: { money: 200, bond: 3, mental: -1 }, result: '전화를 끊고 한참을 앉아 있었다. 다음 날 통장에 돈이 들어와 있었다.' },
      { label: '아껴 쓰며 버틴다', effects: { mental: -2, health: -1 }, result: '보일러 온도를 2도 내렸다.' }
    ] });

  // ── 중년 ──
  E.push({ id: 'mid_club', title: '동네 배드민턴 클럽', ageMin: 40, ageMax: 56, route: [], condition: {}, weight: 6, once: true,
    text: '아파트 게시판에 "초보 환영, 회비 월 3만원" 전단지가 붙어 있었다.',
    choices: [
      { label: '나가 본다', effects: { health: 3, social: 2, money: -40 }, result: '첫날 셔틀콕을 열 번 헛쳤다. 그래도 다음 주에 또 나갔다.' },
      { label: '혼자가 편하다', effects: { mental: 2 }, result: '저녁 산책 코스를 조금 늘렸다.' }
    ] });
  E.push({ id: 'mid_kid_exam', title: '수험생 부모', ageMin: 42, ageMax: 58, route: [], condition: KIDS, weight: 7, once: true,
    text: '아이 방 불이 새벽 두 시까지 켜져 있었다. 식탁에는 학원 상담 안내문이 놓여 있었다.',
    choices: [
      { label: '학원비를 보탠다', effects: { money: -600, bond: 2, mental: -2 }, result: '통장 잔고가 줄어드는 만큼 아이 표정이 조금 밝아졌다.' },
      { label: '아이 뜻을 먼저 묻는다', effects: { bond: 4, mental: 1 }, result: '"그냥 지금처럼 해 볼게." 아이가 처음으로 길게 이야기했다.' },
      { label: '야식만 챙긴다', effects: { bond: 2, health: -1 }, result: '매일 밤 라면 두 개를 끓였다. 하나는 내 몫이었다.' }
    ] });
  E.push({ id: 'mid_friend_loan', title: '친구의 부탁', ageMin: 40, ageMax: 58, route: [], condition: {}, weight: 5, once: true,
    text: '십 년 만에 연락 온 친구가 "딱 석 달만"이라며 돈 이야기를 꺼냈다.',
    choices: [
      { label: '빌려준다', effects: { money: -1000, bond: 2 }, result: '석 달은 일 년이 되었다. 그래도 연락은 끊기지 않았다.' },
      { label: '조금만 보탠다', effects: { money: -200, bond: 1 }, result: '"이건 갚지 마." 그렇게 말하고 나니 마음이 편했다.' },
      { label: '정중히 거절한다', effects: { bond: -2, mental: -1 }, result: '친구는 괜찮다고 했다. 그 뒤로 단체방에서 말이 줄었다.' }
    ] });
  E.push({ id: 'mid_eyes', title: '팔이 짧아졌다', ageMin: 44, ageMax: 54, route: [], condition: {}, weight: 6, once: true,
    text: '휴대폰 글씨를 보려고 팔을 쭉 뻗고 있는 나를 발견했다.',
    choices: [
      { label: '돋보기를 맞춘다', effects: { mental: 1, money: -20 }, result: '안경점 거울 속 내가 아버지를 닮아 있었다.' },
      { label: '글씨 크기를 키운다', effects: { mental: 2 }, result: '단체방 사람들이 "폰 바꿨어?"라고 물었다.' }
    ] });
  E.push({ id: 'mid_reunion30', title: '졸업 30주년', ageMin: 46, ageMax: 52, route: [], condition: {}, weight: 6, once: true,
    text: '"졸업 30주년 모임, 이번엔 꼭 와라." 이름만 기억나는 동창이 단체방을 만들었다.',
    choices: [
      { label: '간다', effects: { social: 3, bond: 2, money: -10 }, result: '다들 머리숱 이야기부터 했다. 웃다 보니 막차를 놓쳤다.' },
      { label: '사진만 받아 본다', effects: { mental: 1 }, result: '사진 속 얼굴들을 한참 확대해 보았다.' }
    ] });
  E.push({ id: 'mid_late_study', title: '늦깎이 공부', ageMin: 40, ageMax: 59, route: [], condition: { flags: { not: ['university', 'academy'] } },   // v1.25: 대학·사관학교·경찰대를 나온 사람에게 원격 대학 권유는 맞지 않다 weight: 5, once: true,
    text: '퇴근길 지하철 광고에 "지금 시작해도 늦지 않습니다"라는 문구가 있었다.',
    choices: [
      { label: '원격 대학에 등록한다', effects: { study: 5, money: -300, mental: -2 }, result: '과제 마감 전날 밤, 스무 살 때보다 더 열심히 했다.' },
      { label: '영상 강의로 조금씩', effects: { study: 2, mental: 1 }, result: '출근길 30분이 공부 시간이 되었다.' },
      { label: '지금은 쉬고 싶다', effects: { mental: 2 }, result: '광고판을 지나쳐 집으로 갔다.' }
    ] });
  E.push({ id: 'mid_parent_care', title: '돌봄 순번', ageMin: 45, ageMax: 59, route: [], condition: { parentsAlive: true }, weight: 6, once: true,
    text: '부모님이 부쩍 깜빡하신다는 이야기가 가족 단체방에 올라왔다. 누가 더 자주 들를지 정해야 했다.',
    choices: [
      { label: '내가 더 맡는다', effects: { bond: 5, mental: -4, money: -200 }, result: '주말마다 반찬통을 들고 본가에 갔다.' },
      { label: '형제와 나눈다', effects: { bond: 2, mental: -1 }, result: '달력에 순번을 적었다. 가끔은 순번이 꼬였다.' },
      { label: '돌봄 서비스를 알아본다', effects: { money: -400, mental: 1 }, result: '주 3회 오시는 요양보호사님과 부모님이 금방 친해졌다.' }
    ] });
  E.push({ id: 'mid_volunteer', title: '주말 봉사', ageMin: 40, ageMax: 65, route: [], condition: {}, weight: 5, once: true,
    text: '동네 복지관에서 주말 도시락 배달 봉사자를 찾고 있었다.',
    choices: [
      { label: '해 본다', effects: { bond: 3, mental: 2, social: 1 }, result: '도시락을 받은 할머니가 사탕 한 줌을 쥐여 주었다.' },
      { label: '지금은 여유가 없다', effects: { mental: -1 }, result: '전단지는 냉장고에 붙여 두었다.' }
    ] });
  E.push({ id: 'mid_old_dream', title: '서랍 속 옛 꿈', ageMin: 42, ageMax: 60, route: [], condition: {}, weight: 5, once: true,
    text: '이사 짐을 싸다가 스무 살 때 쓰던 기타 피크와 스케치북을 찾았다.',
    choices: [
      { label: '다시 해 본다', effects: { sense: 4, mental: 3, money: -100 }, result: '손가락은 굳었지만, 그 시절 노래 한 곡은 끝까지 쳤다.' },
      { label: '추억으로 둔다', effects: { mental: 1 }, result: '피크를 지갑 안쪽에 넣었다.' }
    ] });

  // ── 노년 ──
  E.push({ id: 'sn_walk_club', title: '아침 걷기 모임', ageMin: 60, ageMax: 76, route: [], condition: {}, weight: 6, once: true,
    text: '공원 입구에 매일 아침 여섯 시에 모이는 걷기 모임이 있었다.',
    choices: [
      { label: '같이 걷는다', effects: { health: 3, social: 2 }, result: '걸음보다 이야기가 더 빨랐다.' },
      { label: '혼자 걷는다', effects: { health: 2, mental: 1 }, result: '이어폰에서 옛날 노래가 흘러나왔다.' }
    ] });
  E.push({ id: 'sn_senior_job', title: '어르신 일자리', ageMin: 60, ageMax: 74, route: [], condition: {}, weight: 6, once: true,
    text: '주민센터 게시판에 "어르신 일자리 모집 — 등하굣길 지킴이, 도서관 정리" 공고가 붙었다.',
    choices: [
      { label: '지원한다', effects: { money: 300, social: 2, health: -1 }, result: '노란 조끼를 입고 횡단보도에 섰다. 아이들이 "안녕하세요" 하고 지나갔다.' },
      { label: '쉬기로 한다', effects: { mental: 2 }, result: '그 시간에 낮잠을 잤다. 그것도 나쁘지 않았다.' }
    ] });
  E.push({ id: 'sn_hometown', title: '고향 가는 길', ageMin: 62, ageMax: 78, route: [], condition: {}, weight: 5, once: true,
    text: '어릴 적 살던 동네가 재개발된다는 소식을 들었다.',
    choices: [
      { label: '마지막으로 가 본다', effects: { mental: 3, bond: 2, money: -50 }, result: '골목은 그대로였다. 구멍가게 자리에는 편의점이 있었다.' },
      { label: '사진으로 본다', effects: { mental: 1 }, result: '지도 앱으로 옛 골목을 한참 들여다보았다.' }
    ] });
  E.push({ id: 'sn_cooking', title: '요리 교실', ageMin: 60, ageMax: 76, route: [], condition: {}, weight: 5, once: true,
    text: '복지관 요리 교실 첫 시간. 앞치마를 두른 사람들이 다들 쑥스러워했다.',
    choices: [
      { label: '등록한다', effects: { sense: 2, social: 2, health: 1 }, result: '처음 만든 잡채를 가족 단체방에 올렸다. 반응이 뜨거웠다.' },
      { label: '먹는 쪽이 낫다', effects: { mental: 1 }, result: '대신 맛집 목록을 하나 더 늘렸다.' }
    ] });
  E.push({ id: 'sn_friend_farewell', title: '친구의 부고', ageMin: 65, ageMax: 79, route: [], condition: {}, weight: 5, once: true,
    text: '오랜 친구의 부고 문자가 왔다. 지난봄에 다음에 밥 한번 먹자고 했던 친구였다.',
    choices: [
      { label: '장례식장에 간다', effects: { bond: 3, mental: -2 }, result: '영정 사진 속 친구는 젊을 때 그대로 웃고 있었다.' },
      { label: '조용히 마음을 전한다', effects: { mental: -1, bond: 1 }, result: '그날 밤 친구와 찍은 옛 사진을 꺼내 보았다.' }
    ] });
  E.push({ id: 'sn_garden', title: '주말농장', ageMin: 60, ageMax: 78, route: [], condition: {}, weight: 5, once: true,
    text: '구청에서 주말농장 분양 추첨을 한다고 했다. 한 칸에 1년 3만원.',
    choices: [
      { label: '신청한다', effects: { health: 2, mental: 3, money: -5 }, result: '첫 상추를 따던 날, 이웃 칸 사람과 반씩 나눴다.' },
      { label: '베란다 화분 하나로', effects: { mental: 1 }, result: '방울토마토 세 알이 열렸다. 셋 다 아까워서 못 먹었다.' }
    ] });
  E.push({ id: 'sn_grand_visit', title: '손주 방학', ageMin: 60, ageMax: 79, route: [], condition: KIDS, weight: 5, once: true,
    text: '"방학 동안 애들 좀 봐 주실 수 있어요?" 자녀의 전화였다.',
    choices: [
      { label: '흔쾌히 맡는다', effects: { bond: 5, health: -2, mental: 1 }, result: '일주일 만에 허리가 아팠다. 그래도 매일 웃었다.' },
      { label: '주말만 맡는다', effects: { bond: 2, mental: 1 }, result: '주말마다 놀이터 벤치가 내 자리가 되었다.' }
    ] });
})(window.GAME_DATA.events);
