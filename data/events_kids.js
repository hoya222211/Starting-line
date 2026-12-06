// 유년기(0~7)·초등(8~13) 이벤트 더하기 (v0.17)
// 시뮬레이션에서 0~7세 이벤트가 3개뿐이라 '밤중의 열'이 79%의 판에 나왔다. 매판 다른 어린 시절이 되도록 늘렸다.
// 20세 전 비용은 부모님이 낸다 (기획서 4-3). 재능은 가진 아이에게만 드러난다 (revealTalent).
(function (E) {
  // ── 유년기 ──
  E.push({ id: 'ch_first_word', title: '첫마디', ageMin: 1, ageMax: 2, route: [], condition: {}, weight: 8, once: true,
    text: '"엄마"인지 "아빠"인지를 두고 부모님이 일주일째 다퉜다. 사실 첫마디는 "맘마"였다.',
    choices: [
      { label: '아무 말이나 따라 한다', effects: { social: 1, bond: 2 }, revealTalent: 'language', result: '그 주에 새 단어를 다섯 개나 늘렸다.' },
      { label: '손가락으로 가리킨다', effects: { mental: 1 }, result: '말보다 손짓이 빨랐다. 다들 알아들었다.' }
    ] });
  E.push({ id: 'ch_daycare', title: '어린이집 첫날', ageMin: 2, ageMax: 4, route: [], condition: {}, weight: 8, once: true,
    text: '어린이집 문 앞에서 부모님 바짓가랑이를 꼭 붙잡았다.',
    choices: [
      { label: '울면서 들어간다', effects: { mental: -1, social: 1 }, result: '점심시간쯤엔 옆자리 친구와 블록을 쌓고 있었다.' },
      { label: '씩씩하게 손을 흔든다', effects: { social: 2 }, result: '돌아서서 운 건 부모님 쪽이었다.' }
    ] });
  E.push({ id: 'ch_crayon_wall', title: '거실 벽 그림', ageMin: 3, ageMax: 6, route: [], condition: {}, weight: 7, once: true,
    text: '크레파스로 거실 벽 한가득 그림을 그렸다. 해와 강아지와 가족이 있었다.',
    choices: [
      { label: '더 그린다', effects: { sense: 2, bond: -1 }, revealTalent: 'aesthetic', result: '혼은 났지만, 부모님은 그 벽을 사진으로 남겼다.' },
      { label: '지우개로 지워 본다', effects: { mental: -1 }, result: '지울수록 번졌다. 결국 그 자리에 달력을 걸었다.' }
    ] });
  E.push({ id: 'ch_toy_piano', title: '장난감 피아노', ageMin: 3, ageMax: 6, route: [], condition: {}, weight: 6, once: true,
    text: '할머니가 사 준 장난감 피아노에서 텔레비전 광고 노래가 흘러나왔다. 누가 가르쳐 준 적도 없었다.',
    choices: [
      { label: '하루 종일 두드린다', effects: { sense: 2 }, revealTalent: 'pitch', result: '온 가족이 그 광고 노래를 외우게 되었다.' },
      { label: '금방 싫증 낸다', effects: { mental: 1 }, result: '피아노는 인형들의 침대가 되었다.' }
    ] });
  E.push({ id: 'ch_playground', title: '놀이터', ageMin: 3, ageMax: 7, route: [], condition: {}, weight: 7, once: true,
    text: '미끄럼틀 꼭대기에서 아래를 내려다봤다. 형, 누나들은 거꾸로 올라가고 있었다.',
    choices: [
      { label: '거꾸로 올라가 본다', effects: { health: 2, mental: 1 }, revealTalent: 'athletic', result: '무릎이 까졌지만, 꼭대기까지 갔다.' },
      { label: '모래성을 쌓는다', effects: { sense: 1, social: 1 }, result: '옆 아이와 함께 쌓은 성이 해 질 녘까지 버텼다.' }
    ] });
  E.push({ id: 'ch_lost_market', title: '시장에서 길을 잃다', ageMin: 4, ageMax: 7, route: [], condition: {}, weight: 5, once: true,
    text: '붕어빵 냄새를 따라가다 고개를 들어 보니 아무도 없었다.',
    choices: [
      { label: '가게 아주머니에게 말한다', effects: { social: 2, mental: -1 }, result: '안내 방송이 나가고 10분 뒤, 숨이 찬 부모님이 뛰어왔다.' },
      { label: '그 자리에서 기다린다', effects: { mental: -2, bond: 2 }, result: '부모님은 오던 길을 되짚어 왔다. 손을 한참 놓지 않았다.' }
    ] });
  E.push({ id: 'ch_why', title: '"왜?"의 시기', ageMin: 4, ageMax: 6, route: [], condition: {}, weight: 6, once: true,
    text: '"하늘은 왜 파래?" "비는 왜 와?" "왜 자야 돼?" 하루에 백 번쯤 물었다.',
    choices: [
      { label: '답을 들을 때까지 묻는다', effects: { study: 2, bond: 1 }, revealTalent: 'math', result: '부모님이 결국 어린이 과학 책을 사 왔다.' },
      { label: '스스로 지어낸다', effects: { sense: 2 }, result: '"구름이 울어서 비가 와." 그 말에 다들 웃었다.' }
    ] });

  // ── 초등 ──
  E.push({ id: 'el_class_rep', title: '반장 선거', ageMin: 9, ageMax: 12, route: [], condition: {}, weight: 6, once: true,
    text: '반장 선거 날. 친구가 "너 나가 봐"라며 등을 떠밀었다.',
    choices: [
      { label: '나간다', effects: { social: 3, mental: -1 }, revealTalent: 'speech', result: '연설 중에 말이 꼬였는데, 그게 오히려 웃겼다. 두 표 차였다.' },
      { label: '친구를 밀어준다', effects: { social: 1, bond: 2 }, result: '친구가 반장이 되었다. 첫 번째 지시는 "우리 같이 청소하자"였다.' }
    ] });
  E.push({ id: 'el_field_trip', title: '현장 체험 학습', ageMin: 8, ageMax: 12, route: [], condition: {}, weight: 7, once: true,
    text: '현장 체험 학습 날 아침, 김밥 도시락 뚜껑을 열기도 전에 버스가 출발했다.',
    choices: [
      { label: '버스 뒷자리에서 노래한다', effects: { social: 2, sense: 1 }, result: '선생님이 조용히 하라고 했지만, 반 전체가 따라 불렀다.' },
      { label: '창밖만 본다', effects: { mental: 1, sense: 1 }, result: '처음 보는 바다가 창문 가득 들어왔다.' }
    ] });
  E.push({ id: 'el_hamster', title: '햄스터', ageMin: 8, ageMax: 11, route: [], condition: {}, weight: 6, once: true,
    text: '친구네 햄스터가 새끼를 낳았다며 한 마리 데려가라고 했다.',
    choices: [
      { label: '부모님을 조른다', effects: { bond: 2, mental: 2 }, result: '이름은 "솜이"로 했다. 밤마다 쳇바퀴 소리가 자장가였다.' },
      { label: '구경만 한다', effects: { mental: -1 }, result: '친구 집에 갈 때마다 솜이 형제들을 보러 갔다.' }
    ] });
  E.push({ id: 'el_math_contest', title: '교내 수학 경시대회', ageMin: 10, ageMax: 13, route: [], condition: {}, weight: 5, once: true,
    text: '교내 수학 경시대회 안내문이 나왔다. 상품은 문화상품권이었다.',
    choices: [
      { label: '나가 본다', effects: { study: 2, mental: -1 }, revealTalent: 'math', result: '마지막 문제는 못 풀었다. 그래도 시험지 뒷면까지 낙서처럼 계산이 빼곡했다.' },
      { label: '구경만 한다', effects: { mental: 1 }, result: '그 시간에 운동장에서 피구를 했다.' }
    ] });
  E.push({ id: 'el_lunch_soccer', title: '점심시간 축구', ageMin: 8, ageMax: 12, route: [], condition: {}, weight: 7, once: true,
    text: '점심시간 종이 울리자마자 운동장으로 뛰었다. 오늘은 반 대항전이었다.',
    choices: [
      { label: '공격수를 한다', effects: { health: 2, social: 1 }, revealTalent: 'athletic', result: '골대 앞에서 헛발질을 했다. 다음 판에 골을 넣었다.' },
      { label: '골키퍼를 자청한다', effects: { health: 1, mental: 1 }, result: '아무도 하기 싫어하는 자리였다. 친구들이 고마워했다.' },
      { label: '벤치에서 응원한다', effects: { social: 1 }, result: '목이 쉬도록 소리 질렀다.' }
    ] });
  E.push({ id: 'el_library', title: '도서관 대출왕', ageMin: 8, ageMax: 12, route: [], condition: {}, weight: 6, once: true,
    text: '학교 도서관 대출 카드에 도장이 한 칸만 남았다. 다 채우면 "이달의 독서왕"이었다.',
    choices: [
      { label: '두꺼운 책에 도전한다', effects: { study: 2, sense: 1 }, revealTalent: 'language', result: '책장을 덮고 나니 밖이 어두웠다. 그날부터 이야기를 지어 쓰기 시작했다.' },
      { label: '만화책으로 채운다', effects: { mental: 2 }, result: '도장은 다 찼다. 사서 선생님이 웃으며 모른 척해 주었다.' }
    ] });
  E.push({ id: 'el_new_friend', title: '전학 온 아이', ageMin: 9, ageMax: 13, route: [], condition: {}, weight: 6, once: true,
    text: '전학 온 아이가 쉬는 시간마다 혼자 창밖을 보고 있었다.',
    choices: [
      { label: '먼저 말을 건다', effects: { social: 2, bond: 3 }, result: '"너도 이 게임 해?" 그 한마디로 둘은 단짝이 되었다.' },
      { label: '눈치만 본다', effects: { mental: -1 }, result: '며칠 뒤 그 아이는 다른 무리와 어울리고 있었다. 왠지 아쉬웠다.' }
    ] });
  E.push({ id: 'el_arcade', title: '문방구 오락기', ageMin: 9, ageMax: 13, route: [], condition: {}, weight: 5, once: true,
    text: '문방구 앞 오락기에 동네 최고 점수가 적혀 있었다. 이니셜이 세 글자였다.',
    choices: [
      { label: '최고 점수에 도전한다', effects: { reflex: 3, mental: 1, study: -1 }, revealTalent: 'reflex', result: '해가 질 때까지 했다. 맨 위에 내 이니셜이 올라갔다.' },
      { label: '집에 간다', effects: { study: 1 }, result: '숙제를 하면서도 그 화면이 눈에 아른거렸다.' }
    ] });
  E.push({ id: 'el_market_day', title: '알뜰 장터', ageMin: 9, ageMax: 12, route: [], condition: {}, weight: 5, once: true,
    text: '학교 알뜰 장터 날. 안 쓰는 물건을 들고 와 팔 수 있었다.',
    choices: [
      { label: '목청 높여 판다', effects: { social: 2, money: 2 }, revealTalent: 'business', result: '"오늘만 이 가격!" 들고 온 물건이 한 시간 만에 다 팔렸다.' },
      { label: '사는 쪽이 재밌다', effects: { mental: 2 }, result: '천 원에 산 낡은 보드게임이 그해 최고의 장난감이 되었다.' }
    ] });
})(window.GAME_DATA.events);
