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

  // ── v0.99: 매판 다른 어린 시절 (유년기 4 · 초등 5) ──
  E.push({ id: 'ch_tooth', title: '흔들리는 앞니', ageMin: 6, ageMax: 7, route: [], condition: {}, weight: 7, once: true,
    text: '앞니가 며칠째 흔들렸다. 혀로 밀 때마다 조금씩 더 기울었다.',
    choices: [
      { label: '실로 묶어 단번에 뺀다', effects: { mental: 2, health: 1 }, result: '"하나, 둘—" 셋을 세기도 전에 끝났다. 빠진 이는 지붕 위로 던졌다.' },
      { label: '치과에 가자고 조른다', effects: { bond: 2 }, result: '치과 의자에서 받은 스티커가 이보다 소중했다.' }
    ] });
  E.push({ id: 'ch_bike', title: '보조 바퀴', ageMin: 5, ageMax: 7, route: [], condition: {}, weight: 7, once: true,
    text: '자전거 보조 바퀴를 떼기로 한 날. 뒤에서 잡아 주던 손이 언제 놓였는지 몰랐다.',
    choices: [
      { label: '끝까지 페달을 밟는다', effects: { health: 2, mental: 1 }, revealTalent: 'athletic', result: '골목 끝까지 혼자 갔다. 돌아보니 아무도 잡고 있지 않았다.' },
      { label: '무릎이 까져 울었다', effects: { mental: -1, bond: 2 }, result: '빨간약을 바른 무릎으로 다음 날 다시 탔다.' }
    ] });
  E.push({ id: 'ch_sea', title: '처음 본 바다', ageMin: 3, ageMax: 6, route: [], condition: {}, weight: 6, once: true,
    text: '처음으로 바다에 갔다. 파도가 발등까지 왔다가 도망가기를 반복했다.',
    choices: [
      { label: '모래성을 쌓는다', effects: { sense: 2 }, revealTalent: 'aesthetic', result: '파도가 성을 무너뜨릴 때마다 더 크게 다시 쌓았다.' },
      { label: '파도를 쫓아 뛴다', effects: { health: 2, mental: 1 }, result: '돌아오는 차 안에서 모래 묻은 채로 곯아떨어졌다.' }
    ] });
  E.push({ id: 'ch_blocks_count', title: '계단 숫자 세기', ageMin: 4, ageMax: 6, route: [], condition: {}, weight: 5, once: true,
    text: '아파트 계단을 오를 때마다 숫자를 셌다. 오늘은 백을 넘겨 보기로 했다.',
    choices: [
      { label: '거꾸로도 세어 본다', effects: { study: 2 }, revealTalent: 'math', result: '"백, 아흔아홉…" 집 앞에 도착할 때까지 틀리지 않았다.' },
      { label: '숫자에 노래를 붙인다', effects: { sense: 2 }, revealTalent: 'pitch', result: '그날부터 계단 노래가 생겼다.' }
    ] });
  E.push({ id: 'el_diary', title: '개학 전날의 일기', ageMin: 8, ageMax: 12, route: [], condition: {}, weight: 7, once: true,
    text: '개학 전날 밤. 방학 일기장은 7월 말에서 멈춰 있었다.',
    choices: [
      { label: '날씨를 지어내며 몰아 쓴다', effects: { study: 1, mental: -1 }, revealTalent: 'language', result: '한 달 치 날씨가 모두 "맑음"이었다. 선생님은 빨간 펜으로 해님을 그려 주었다.' },
      { label: '솔직하게 빈칸으로 낸다', effects: { mental: 2, study: -1 }, result: '"솔직해서 좋다"는 말과 함께 반성문 한 장을 받았다.' }
    ] });
  E.push({ id: 'el_garden', title: '학급 텃밭', ageMin: 8, ageMax: 11, route: [], condition: {}, weight: 6, once: true,
    text: '학교 뒤뜰 텃밭에서 우리 반 방울토마토를 키우게 되었다. 물 주기 당번표가 붙었다.',
    choices: [
      { label: '아침마다 물을 준다', effects: { health: 1, bond: 2 }, result: '여름 방학 직전, 첫 토마토를 반 친구들과 나눠 먹었다.' },
      { label: '관찰 일지를 그림으로 그린다', effects: { sense: 2 }, revealTalent: 'aesthetic', result: '관찰 일지가 복도 게시판에 걸렸다.' }
    ] });
  E.push({ id: 'el_umbrella', title: '갑자기 내린 비', ageMin: 8, ageMax: 12, route: [], condition: {}, weight: 6, once: true,
    text: '하교 시간에 소나기가 쏟아졌다. 교문 앞은 우산을 든 어른들로 붐볐다.',
    choices: [
      { label: '친구 우산에 같이 들어간다', effects: { social: 2 }, result: '어깨 한쪽씩 젖은 채로 집까지 수다를 떨었다.' },
      { label: '그냥 뛰어간다', effects: { health: 1, mental: 1 }, result: '흠뻑 젖은 채 웃으며 현관문을 열었다.' }
    ] });
  E.push({ id: 'el_relay_pick', title: '피구 대장', ageMin: 9, ageMax: 12, route: [], condition: {}, weight: 6, once: true,
    text: '체육 시간, 피구 편을 가르는데 대장을 맡게 되었다. 아직 이름이 불리지 않은 친구가 몇 남았다.',
    choices: [
      { label: '잘 피하는 애부터 고른다', effects: { reflex: 2 }, revealTalent: 'reflex', result: '우리 편은 마지막 한 명까지 버텼다.' },
      { label: '맨 마지막까지 남은 친구를 먼저 부른다', effects: { social: 2, bond: 2 }, result: '그 친구는 그날 공을 두 번이나 받아 냈다.' }
    ] });
  E.push({ id: 'el_slime', title: '슬라임 장사', ageMin: 9, ageMax: 12, route: [], condition: {}, weight: 5, once: true,
    text: '반에 슬라임 열풍이 불었다. 내가 만든 슬라임을 사겠다는 친구가 생겼다.',
    choices: [
      { label: '색을 섞어 신제품을 만든다', effects: { sense: 1, social: 1 }, revealTalent: 'business', result: '"한정판"이라고 써 붙이자 쉬는 시간마다 줄이 생겼다. 선생님이 장사를 금지할 때까지.' },
      { label: '그냥 친구들에게 나눠 준다', effects: { bond: 2, social: 1 }, result: '책상 서랍이 고맙다는 쪽지로 가득 찼다.' }
    ] });
})(window.GAME_DATA.events);
