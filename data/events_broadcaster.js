// 방송인의 생활 (v1.44). 아이돌 '그룹 다음'에서 방송인이 된 뒤 69세까지의 직업 이벤트 (예전엔 하나도 없었다).
// - 처음(통편집·리액션·캐릭터) → 자리 잡기(라디오·농담·폐지·진행자) → 화면 밖(막내 작가·가족) → 오래 하기(신조어·아침 방송·첫 테이프) → 마지막 방송.
// - 이어지는 이야기: 사람을 깎아내리는 농담을 하면 3년 뒤부터 '다시보기 속의 나', 새벽 라디오를 맡으면 7년 뒤부터 '사연을 보낸 사람'.
// - 금액·목표치는 모두 게임 값. 프로그램·방송사·사람 이름은 쓰지 않는다 (14장 규칙 5·8).
(function (E) {
  // v1.45: 아이돌이었던 사람에게만 / 무명을 벗어난 뒤에만 나오는 이벤트. 그 밖의 출신별 이벤트는 events_showbiz.js
  const IDOL = ['bc_expose', 'bc_member_show'];
  const KNOWN = ['bc_first_mc', 'bc_observation', 'bc_name_food', 'bc_award', 'bc_quiz', 'bc_morning', 'bc_replacement', 'bc_family_offer'];
  // 방송인일 때만, 군 복무 중에는 나오지 않는다
  const add = (id, title, ageMin, ageMax, weight, text, choices, cond, forced) => {
    const flags = { has: IDOL.includes(id) ? ['idolDebut'] : [], not: KNOWN.includes(id) ? ['inService', 'unknown'] : ['inService'] };
    E.push({ id, title, ageMin, ageMax, route: ['music'], weight, forced: !!forced, once: true, text, choices,
      condition: Object.assign({ musicStage: ['broadcaster'], flags }, cond) });
  };

  // ── 처음 ──
  add('bc_cut_out', '사라진 네 시간', 20, 42, 16,
    '첫 예능 녹화는 네 시간이었다. 가족과 함께 본방송을 기다렸다. 화면에 내가 나온 시간은 7초, 그중 4초는 뒷모습이었다.', [
      { label: '담당 PD에게 이유를 물어본다', check: { id: 'check_talk',
          onSuccess: { effects: { social: 3, fame: 2 }, result: '"재미있었는데 다 남의 말을 끊고 하셨어요." 다음 주에는 기다렸다가 말했고, 2분이 나왔다.' },
          onFail: { effects: { mental: -2 }, result: '"편집은 원래 그래요." 통화는 7초보다 조금 길었다.' } } },
      { label: '살아남은 장면들만 골라 공부한다', effects: { study: 2, social: 2 }, result: '방송에 남는 말은 대체로 짧았고, 다음 사람이 받을 수 있는 말이었다.' },
      { label: '7초를 캡처해 멤버들에게 보낸다', showIf: { flags: { has: ['idolDebut'] } }, effects: { bond: 3, mental: 2 }, result: '"뒷모습 연기 좋다"는 답이 왔다. 한참 웃고 나니 괜찮아졌다.' },
      { label: '가족과 7초를 여러 번 돌려 본다', showIf: { flags: { not: ['idolDebut'] } }, effects: { bond: 3, mental: 2 }, result: '열 번을 보니 1분이 넘었다. 다들 뒷모습이 듬직하다고 했다.' }
    ]);
  add('bc_reaction', '놀라는 사람', 20, 40, 14,
    '내 역할은 놀라는 것이었다. "우와"와 "진짜요?"를 세 시간 동안 번갈아 했다. 광대뼈가 아팠다.', [
      { label: '정말 궁금한 것을 하나 묻는다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 4, social: 2 }, result: '출연자가 처음으로 준비하지 않은 대답을 했다. 그 대답이 예고편에 실렸다.' },
          onFail: { effects: { mental: -1 }, result: '진행자가 말했다. "그건 이따가 나올 얘기예요." 나는 우와, 하고 말했다.' } } },
      { label: '놀라는 법을 열두 가지로 나눈다', effects: { sense: 3, fame: 1 }, result: '작게 놀라기, 늦게 놀라기, 안 놀란 척하기. 여덟 번째가 제일 잘 팔렸다.' },
      { label: '맡은 만큼만 한다', effects: { mental: 1, health: 1 }, result: '집에 오는 길에는 아무것에도 놀라지 않았다.' }
    ]);
  add('bc_character', '대본 속의 나', 20, 48, 12,
    '작가가 새 캐릭터를 적어 왔다. "뭐든 잘 흘리고 길을 못 찾는 사람." 나는 지도를 꽤 잘 보는 편이었다.', [
      { label: '그대로 맡는다', effects: { fame: 5, mental: -3 }, result: '식당에서 물을 흘리자 옆자리에서 박수가 나왔다. 진짜로 흘린 것이었다.' },
      { label: '실제 내 이야기로 바꿔 보자고 한다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 4, mental: 3 }, result: '"지도를 너무 잘 봐서 아무도 안 따라오는 사람"이 되었다. 그쪽이 더 웃겼다.' },
          onFail: { effects: { mental: -1 }, result: '"그건 좀 안 세요." 다음 장면에서 나는 엉뚱한 골목으로 걸어갔다.' } } },
      { label: '다른 출연자에게 어울리겠다고 말한다', effects: { bond: 2, fame: -1 }, result: '그 친구는 실제로 길을 잃었고 스태프 다섯 명이 찾으러 갔다.' }
    ]);
  add('bc_hidden_cam', '몰래카메라', 20, 46, 9,
    '함께 방송하는 동료를 속이는 몰래카메라를 하자고 했다. 가짜로 계약이 취소되었다고 말하는 내용이었다. 그 동료는 얼마 전까지 일이 끊겨 있었다.', [
      { label: '다른 내용으로 바꾸자고 한다', effects: { bond: 4, social: 1 }, result: '가짜 생일 파티가 되었다. 생일이 아닌 동료가 제일 크게 울었다.' },
      { label: '대본대로 속인다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 4, bond: -3 }, result: '시청률은 좋았다. 동료는 카메라 앞에서 웃었고, 차에 타서는 말이 없었다.' },
          onFail: { effects: { bond: -5, mental: -3 }, result: '동료가 울기 시작하자 내가 먼저 카메라를 가렸다. 방송은 나가지 않았다.' } } },
      { label: '내가 속는 쪽을 맡는다', effects: { fame: 2, mental: -1, bond: 2 }, result: '알고도 속는 연기는 생각보다 어려웠다. 다들 내가 진짜 속은 줄 안다.' }
    ]);

  // ── 자리 잡기 ──
  add('bc_radio', '새벽 두 시의 주파수', 22, 52, 13,
    '새벽 두 시 라디오 진행을 맡아 달라고 했다. 출연료는 적고, 낮 방송과 겹치면 잠잘 시간이 없었다. 스튜디오에는 마이크와 시계와 물컵뿐이었다.', [
      { label: '맡는다', setFlagAge: { bcRadioAt: 7 }, effects: { sense: 4, bond: 3, health: -3 }, milestone: { icon: '📻', text: '새벽 라디오의 진행자가 되었다' }, result: '첫 사연은 병원 야간 근무자가 보냈다. "불 켜진 창문이 여기 말고도 있다고 말해 주세요." 그대로 말했다.' },
      { label: '일주일만 대신 진행한다', effects: { sense: 2, social: 1 }, result: '마지막 날 청취자들이 문자로 배웅해 주었다. 얼굴 없는 사람들이 얼굴보다 또렷했다.' },
      { label: '낮 방송에 집중한다 (500만원)', effects: { money: 500, health: 1 }, result: '가끔 새벽에 깨면 그 주파수를 틀었다. 다른 목소리가 잘하고 있었다.' }
    ]);
  add('bc_radio_after', '사연을 보낸 사람', 29, 68, 50,
    '방송국 로비에서 누가 나를 불렀다. "예전에 새벽 라디오에 사연 보냈던 사람이에요. 시험 떨어진 날이요." 목에 교사 신분증이 걸려 있었다.', [
      { label: '그날 읽은 사연을 기억해 낸다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 6, mental: 6 }, result: '"편의점 앞 의자에서 별을 세고 있다고 하셨죠. 일곱 개까지." 그 사람이 여덟 번째부터 이야기해 주었다.' },
          onFail: { effects: { bond: 4, mental: 2 }, result: '기억나지 않았다. 솔직히 말하자 그 사람이 웃었다. "괜찮아요. 제가 기억하니까요."' } } },
      { label: '지금 방송에 초대한다', effects: { bond: 4, fame: 3 }, result: '사연을 보내던 사람이 사연을 읽었다. 나는 물컵을 채워 주었다.' }
    ], { ageReached: 'bcRadioAt' });
  add('bc_mean_joke', '웃음이 터진 자리', 20, 54, 11,
    '녹화가 늘어졌다. 옆자리 신인의 외모를 걸고넘어지면 웃음이 터질 것 같았다. 농담은 이미 혀끝에 있었다.', [
      { label: '나를 낮추는 농담으로 바꾼다', effects: { social: 2, bond: 2, mental: -1 }, result: '웃음은 절반쯤이었다. 신인이 쉬는 시간에 물을 하나 더 가져왔다.' },
      { label: '그 농담을 한다', setFlagAge: { bcJokeAt: 3 }, effects: { fame: 4, bond: -2 }, result: '그날 제일 큰 웃음이었다. 신인도 웃었다. 조금 늦게.' },
      { label: '다른 방향으로 분위기를 바꾼다', check: { id: 'check_live',
          onSuccess: { effects: { fame: 4, social: 2 }, result: '내 의자가 부서진 척했다. 진짜로 부서졌다.' },
          onFail: { effects: { mental: -2 }, result: '내 이야기는 조용히 지나갔다. 편집점이라는 말이 들렸다.' } } }
    ]);
  add('bc_mean_joke_after', '다시보기 속의 나', 23, 68, 50,
    '예전 방송 장면이 다시 돌아다녔다. 내가 농담을 하고, 모두 웃고, 신인의 얼굴이 잠깐 굳는 2초였다. 그때는 보지 못한 2초였다.', [
      { label: '그 사람에게 직접 사과한다', effects: { bond: 4, mental: 2 }, result: '"그날 이후로 거울 보는 게 싫었어요." 긴 침묵 끝에 들은 말이었다. 오래 고개를 숙였다.' },
      { label: '방송에서 그 장면을 다시 보며 이야기한다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 2, social: 4, mental: 3 }, result: '"웃긴 사람이 아니라 힘이 센 사람이었습니다." 그 말이 농담보다 오래 남았다.' },
          onFail: { effects: { fame: -3, mental: -2 }, result: '"그때는 다들 그랬다"는 말이 섞여 버렸다. 그 부분만 남았다.' } } },
      { label: '영상이 내려가기를 기다린다', effects: { fame: -4, mental: -4 }, result: '하나가 내려가면 둘이 올라왔다.' }
    ], { ageReached: 'bcJokeAt' });
  add('bc_live_accident', '생방송 3분', 22, 64, 11,
    '생방송 중에 다음 출연자가 도착하지 않았다. 귓속으로 PD의 목소리가 들렸다. "3분만요. 아무거나요."', [
      { label: '방청객에게 마이크를 건넨다', check: { id: 'check_live',
          onSuccess: { effects: { fame: 5, social: 2 }, result: '결혼 50년 된 부부가 노래를 불렀다. 출연자가 도착했는데 아무도 들여보내지 않았다.' },
          onFail: { effects: { mental: -2 }, result: '마이크를 받은 분이 카메라를 보고 굳었다. 나도 같이 굳었다. 3분은 길었다.' } } },
      { label: '그룹 시절 노래를 반주 없이 부른다', showIf: { flags: { has: ['idolDebut'] } }, effects: { fame: 3, mental: 2 }, result: '2절에서 방청석이 따라 불렀다. 안무는 몸이 먼저 기억하고 있었다.' },
      { label: '할 줄 아는 노래를 반주 없이 부른다', showIf: { flags: { not: ['idolDebut'] } }, effects: { fame: 2, mental: 1 }, result: '음은 절반쯤 맞았다. 방청석이 나머지 절반을 불러 주었다.' },
      { label: '무슨 일이 있는지 그대로 말한다', effects: { social: 2, mental: 1 }, result: '"출연자가 지금 주차장에 계십니다." 3분 동안 주차장 중계를 했다.' }
    ]);
  add('bc_cancelled', '마지막 회 자막', 22, 64, 11,
    '내가 나오던 프로그램이 없어진다고 했다. 마지막 회 녹화에는 간식이 평소보다 많았다. 아무도 먹지 않았다.', [
      { label: '제작진과 마지막 단체 사진을 찍는다', effects: { bond: 5 }, result: '서른네 명이 찍힌 사진에서 나는 맨 끝에 서 있었다. 그 사람들과 세 프로그램을 더 했다.' },
      { label: '새 기획안을 들고 방송국을 돈다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 4, money: 1500 }, milestone: { icon: '📺', text: '직접 쓴 기획안이 프로그램이 되었다' }, result: '네 번째 방송국에서 물었다. "이거 본인이 쓰신 거예요?" 봄에 첫 회가 나갔다.' },
          onFail: { effects: { mental: -3 }, result: '"재미는 있는데"로 시작하는 말을 다섯 번 들었다.' } } },
      { label: '한 계절 쉰다 (600만원)', effects: { money: -600, mental: 6, health: 2 }, result: '본방송 시간이 되면 저절로 시계를 보았다. 한 달쯤 지나자 보지 않게 되었다.' }
    ]);
  add('bc_first_mc', '가운데 자리', 25, 52, 12,
    '처음으로 메인 진행자 제안이 왔다. 늘 앉던 왼쪽 끝이 아니라 가운데 의자였다. 대본의 첫 줄이 내 것이었다.', [
      { label: '맡는다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 7, money: 2000, mental: 2 }, milestone: { icon: '🎤', text: '처음으로 프로그램의 메인 진행자가 되었다' }, result: '가운데에 앉아 보니 왼쪽 끝이 잘 보였다. 그 자리 사람에게 먼저 말을 걸었다.' },
          onFail: { effects: { fame: 1, mental: -3 }, result: '여덟 회 만에 자리가 바뀌었다. 왼쪽 끝 의자는 그대로 있었다.' } } },
      { label: '둘이 함께하는 진행을 제안한다', effects: { bond: 4, fame: 3, money: 800 }, result: '한 사람이 말을 잃으면 한 사람이 이었다. 둘 다 잃으면 그냥 웃었다.' },
      { label: '아직은 이르다고 말한다', effects: { mental: 1, study: 2 }, result: '왼쪽 끝에서 진행자가 언제 숨을 쉬는지 한 해 더 보았다.' }
    ]);
  add('bc_observation', '거실의 카메라 스물네 대', 24, 60, 10,
    '집에서 사는 모습을 찍는 프로그램이었다. 거실에만 카메라 스물네 대가 달린다고 했다. 제작진은 "평소처럼만 하시면 돼요"라고 했다.', [
      { label: '대청소를 하고 평소인 척한다', effects: { money: 900, fame: 3, mental: -2 }, result: '꽃병을 처음 샀다. 시청자들은 꽃병에 물이 없다는 것을 알아냈다. 출연료에서 꽃값을 빼고도 남았다.' },
      { label: '진짜 평소대로 보여 준다', check: { id: 'check_live',
          onSuccess: { effects: { fame: 5, money: 1000, mental: 2 }, result: '냉장고 앞에 서서 밥을 먹는 장면에 "나도"라는 댓글이 만 개 달렸다.' },
          onFail: { effects: { fame: 1, money: 1000, mental: -3 }, result: '양말 바구니가 기사 제목이 되었다.' } } },
      { label: '집은 보여 주지 않기로 한다', effects: { mental: 4 }, result: '돌아와 문을 닫으면 아무도 보지 않았다. 그게 얼마나 큰지 알고 있었다.' }
    ]);
  add('bc_cold_water', '얼음물 벌칙', 20, 50, 9,
    '한겨울 야외 녹화. 가위바위보에서 진 사람이 계곡물에 들어가기로 했다. 물가에 얼음이 얼어 있었다. 내가 졌다.', [
      { label: '들어간다', effects: { fame: 4, health: -5 }, result: '방송에는 9초 나갔다. 감기는 3주 갔다.' },
      { label: '벌칙을 바꾸자고 흥정한다', check: { id: 'check_live',
          onSuccess: { effects: { fame: 4, social: 2 }, result: '40분 동안 흥정한 장면이 통째로 방송에 나갔다. 결국 발만 담갔다.' },
          onFail: { effects: { health: -4, fame: 1 }, result: '흥정하다가 미끄러져 빠졌다. 카메라는 그걸 놓쳤다.' } } },
      { label: '안전 요원과 구급차부터 확인한다', effects: { social: 2, bond: 2 }, result: '둘 다 없었다. 녹화는 한 시간 멈췄고, 다음 주부터는 늘 있었다.' }
    ]);
  add('bc_home_shopping', '마감 임박', 22, 60, 10,
    '홈쇼핑 생방송에 나갔다. 대본에 "저도 매일 써요"라고 적혀 있었다. 오늘 처음 본 물건이었다.', [
      { label: '"오늘 처음 써 봤는데요"라고 말한다', check: { id: 'check_live',
          onSuccess: { effects: { money: 1200, social: 2, mental: 2 }, result: '뚜껑을 여는 데 한참 걸렸다. "저처럼 힘없는 분은 참고하세요." 준비한 물량이 모두 나갔다.' },
          onFail: { effects: { money: 300, mental: -1 }, result: '주문 숫자가 천천히 올라갔다. 다음 출연은 없었다.' } } },
      { label: '대본대로 읽는다 (1,200만원)', effects: { money: 1200, mental: -3 }, result: '시장에서 만난 분이 말했다. "매일 쓰신다기에 샀어요." 대답 대신 장바구니를 고쳐 들었다.' },
      { label: '한 달 써 보고 나가겠다고 한다', effects: { money: 500, social: 2 }, result: '한 달 뒤, 좋은 점 셋과 아쉬운 점 하나를 말했다. 회사는 아쉬운 점을 고쳤다.' }
    ]);
  add('bc_name_food', '내 얼굴이 그려진 봉투', 26, 60, 9,
    '식품 회사가 내 이름과 얼굴을 넣은 만두를 팔자고 했다. 봉투 그림이 먼저 나와 있었다. 만두는 아직 없었다.', [
      { label: '맛을 정하는 회의까지 모두 들어간다', effects: { health: -1 }, check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 3500, fame: 2 }, result: '만두를 사백 개쯤 먹었다. 마트에서 내 얼굴이 품절된 것을 보고 이상한 기분이 들었다.' },
          onFail: { effects: { mental: -2, money: -300 }, result: '원가를 낮추자는 말에 이름을 뺐다. 먹은 만두만 남았다.' } } },
      { label: '이름만 빌려준다 (1,500만원)', effects: { money: 1500, fame: -2 }, result: '댓글에 내 이름과 "속이 없다"는 말이 나란히 달렸다. 만두 이야기였다.' },
      { label: '거절한다', effects: { mental: 2 }, result: '봉투 그림만 한 장 얻어 왔다. 웃는 얼굴이 나보다 나았다.' }
    ]);
  add('bc_expose', '"그때 이야기 좀 해 주세요"', 22, 56, 10,
    '토크쇼 사전 질문지에 그룹 시절 멤버들의 이름이 적혀 있었다. "사이가 나빴다는 소문의 진실은?" 별표가 두 개 쳐져 있었다.', [
      { label: '멤버들에게 먼저 전화한다', effects: { bond: 5, fame: 2 }, result: '"그거 말해, 치킨 다리 사건." 허락받은 폭로로 한 시간을 채웠다.' },
      { label: '나의 이야기로 돌려서 대답한다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 4, bond: 2 }, result: '"제일 사이가 나빴던 건 저랑 제 알람 시계였어요." 별표 두 개가 지워졌다.' },
          onFail: { effects: { mental: -2 }, result: '"말을 돌리는 걸 보니"라는 자막이 붙어 나갔다.' } } },
      { label: '조금 부풀려서 말한다', effects: { fame: 5, bond: -7 }, result: '실시간 검색어에 올랐다. 단체방에서 한 명이 나갔다.' }
    ]);
  add('bc_quiz', '마지막 문제', 22, 62, 9,
    '연예인 퀴즈 대회 결승이었다. 상금은 전액 기부. 마지막 문제의 화면이 켜졌고, 상대는 박사 출신 방송인이었다.', [
      { label: '버저를 누르고 본다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 6, study: 2 }, milestone: { icon: '🧠', text: '방송 퀴즈 대회에서 우승했다' }, result: '대기실에서 읽던 잡지에 나온 내용이었다. 나보다 사회자가 더 놀랐다.' },
          onFail: { effects: { fame: 3, mental: 1 }, result: '"고등어"라고 말했다. 질문은 인물을 묻는 것이었다. 1년 동안 고등어로 불렸다.' } } },
      { label: '상대가 누르기를 기다린다', effects: { social: 2, mental: 1 }, result: '상대도 몰랐다. 둘이 30초 동안 서로를 보았다.' },
      { label: '석 달 전부터 공부했다고 고백한다', effects: { study: 4, bond: 1 }, result: '공책 세 권을 꺼내자 방청석이 조용해졌다가 박수가 나왔다.' }
    ]);
  add('bc_award', '연말의 원탁', 25, 66, 10,
    '연말 시상식 원탁에 앉았다. 앞에는 이름표와 물 한 병. 예능 부문 후보로 내 얼굴이 떴다. 하필 물을 마시는 장면이었다.', [
      { label: '떨리는 손으로 기다린다', check: { id: 'check_talk_award',
          onSuccess: { effects: { fame: 8, mental: 5 }, milestone: { icon: '🏆', text: '예능으로 첫 상을 받았다' }, result: '"통편집되던 사람입니다." 소감의 첫 문장이었다.' },
          onFail: { effects: { mental: -1, fame: 1 }, result: '빈 물병을 들고 한참 박수를 쳤다. 물병 부딪는 소리가 마이크에 잡혔다.' } } },
      { label: '축하 무대를 맡는다', showIf: { flags: { has: ['idolDebut'] } }, effects: { fame: 4, health: -2, mental: 2 }, result: '오랜만에 춤을 췄다. 무릎은 사흘 뒤에 알아차렸다.' },
      { label: '옆자리 후보와 떡볶이 내기를 한다', showIf: { flags: { not: ['idolDebut'] } }, effects: { bond: 4, mental: 2, fame: 1 }, result: '둘 다 빈손으로 나왔다. 정장 두 벌이 분식집 구석에 나란히 앉았다.' }
    ]);

  // ── 화면 밖 ──
  add('bc_youngest_writer', '막내 작가의 의자', 22, 62, 11,
    '새벽 네 시 편집실 복도, 막내 작가가 의자 두 개를 붙이고 자고 있었다. 석 달째 계약서 없이 일하고 있다고 했다.', [
      { label: '계약서를 쓰고 시작하자고 제작진에게 말한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 4, social: 2 }, result: '다음 주에 막내 작가 네 명이 모두 계약서를 썼다. 대본 끝에 작은 글씨로 "감사합니다"가 있었다.' },
          onFail: { effects: { mental: -2, bond: 2 }, result: '"방송이 원래 이래요." 나도 예전에 그 말을 듣고 고개를 끄덕인 적이 있었다.' } } },
      { label: '상담받을 수 있는 곳을 알려 준다', effects: { bond: 3, study: 1 }, result: '함께 전화번호를 찾았다. 작가는 번호를 손등에 적었다.' },
      { label: '담요를 덮어 주고 지나간다', effects: { bond: 1, mental: -2 }, result: '담요는 다음 날 깨끗이 빨아 돌아왔다. 의자는 여전히 두 개였다.' }
    ]);
  add('bc_festival', '장터의 사회자', 24, 66, 10,
    '작은 읍의 고추 축제 사회를 맡았다. 무대는 트럭 짐칸이었고, 첫 참가자는 여든여섯 살 할머니였다.', [
      { label: '할머니 옆에 앉아 천천히 묻는다', effects: { bond: 5, mental: 2 }, result: '노래 한 곡에 앞서 시집온 이야기가 20분이었다. 아무도 재촉하지 않았다.' },
      { label: '흥을 올려 본다', check: { id: 'check_live',
          onSuccess: { effects: { fame: 3, social: 3 }, result: '이장님이 트랙터 위에서 춤을 췄다. 출연료 말고도 고추 열 근을 받았다.' },
          onFail: { effects: { mental: -1 }, result: '음향이 꺼졌다. 할머니가 먼저 손뼉으로 박자를 맞춰 주셨다.' } } },
      { label: '참가자 모두의 이름을 외워 부른다', effects: { social: 2, study: 2 }, result: '스물세 명이었다. 이듬해에도 불러 달라는 전화가 왔다.' }
    ]);
  add('bc_member_show', '옆자리의 멤버', 24, 60, 11,
    '같은 그룹이던 멤버와 나란히 출연했다. 카메라가 돌자 둘 다 예전 버릇대로 줄을 맞춰 섰다.', [
      { label: '그때 못 한 말을 한다', effects: { bond: 6, mental: 2 }, result: '"연습실에서 먼저 집에 간 날, 사실 울고 있었어." "알아. 그래서 불 안 껐잖아."' },
      { label: '둘이서 옛 안무로 대결한다', check: { id: 'check_live',
          onSuccess: { effects: { fame: 5, bond: 2 }, result: '한 박자도 틀리지 않았다. 끝나고 둘 다 바닥에 누웠다.' },
          onFail: { effects: { fame: 3, health: -2, bond: 2 }, result: '같은 부분에서 같이 틀렸다. 그게 더 화제가 되었다.' } } },
      { label: '멤버가 돋보이도록 뒤에서 받쳐 준다', effects: { bond: 4, social: 2 }, result: '멤버의 다음 일이 그 방송에서 들어왔다. 밥은 그쪽이 샀다.' }
    ]);
  add('bc_family_offer', '가족도 함께 나오시죠', 28, 58, 40,
    '아이와 함께 출연하는 프로그램에서 연락이 왔다. 출연료는 지금의 세 배. 아이는 옆에서 블록을 쌓고 있었다.', [
      { label: '아이에게 설명하고 물어본다', effects: { bond: 5 }, result: '"거기 가면 블록 있어?" 긴 이야기 끝에 안 하기로 했다. 아이가 정한 첫 번째 계약이었다.' },
      { label: '얼굴이 나오지 않는 조건으로 한 번만 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 1500, bond: 2 }, result: '아이는 목소리로만 나왔다. "우리 집에서 내가 제일 안 시끄러워요."' },
          onFail: { effects: { mental: 1 }, result: '제작진은 얼굴이 필요하다고 했다. 이야기는 거기서 끝났다.' } } },
      { label: '출연한다 (3,000만원)', effects: { money: 3000, fame: 4, bond: -4 }, result: '놀이터에서 모르는 사람들이 아이의 이름을 불렀다. 아이가 내 뒤로 숨었다.' }
    ], { kidAge: [3, 10] });
  add('bc_parents_seat', '방청석 세 번째 줄', 22, 56, 10,
    '부모님이 말도 없이 방청석에 앉아 계셨다. 세 번째 줄, 제일 좋은 옷이었다. 눈이 마주치자 대본이 하얘졌다.', [
      { label: '그대로 부모님을 소개한다', effects: { bond: 5, fame: 2 }, result: '일어나 인사하시는데 나보다 카메라를 잘 보셨다.' },
      { label: '아무 일 없는 듯 진행한다', check: { id: 'check_live',
          onSuccess: { effects: { fame: 3, bond: 3 }, result: '끝까지 한 번도 틀리지 않았다. 집에 가는 차에서 들은 말은 "물 좀 자주 마셔라"였다.' },
          onFail: { effects: { bond: 3, mental: -1 }, result: '두 번 더듬었다. 세 번째 줄에서 제일 먼저 박수가 나왔다.' } } },
      { label: '끝나고 방송국 구내식당에 모시고 간다', effects: { bond: 5, mental: 1 }, result: '"텔레비전에 나오는 사람들도 된장국을 먹네." 식판 사진을 여러 장 찍으셨다.' }
    ], { parentsAlive: true });

  // ── 오래 하기 ──
  add('bc_short_clip', '아무도 본방송을 보지 않는다', 28, 62, 10,
    '회의에서 처음 듣는 말이 나왔다. "이제 본방은 없다고 생각하세요. 40초로 잘렸을 때 남는 말을 해 주세요."', [
      { label: '40초짜리 말하기를 연습한다', check: { id: 'check_live',
          onSuccess: { effects: { fame: 5 }, result: '대답 하나가 온 나라 휴대폰에 돌아다녔다. 앞뒤 이야기는 아무도 몰랐다.' },
          onFail: { effects: { mental: -2 }, result: '40초 안에 끝내려다 혀가 꼬였다. 꼬인 부분이 40초로 잘려 나갔다.' } } },
      { label: '긴 이야기를 하는 작은 방송을 시작한다 (300만원)', effects: { money: -300, bond: 3, sense: 3 }, result: '두 시간 동안 한 사람의 이야기만 듣는 방송이었다. 끝까지 듣는 사람이 생각보다 많았다.' },
      { label: '하던 대로 한다', effects: { mental: 2, fame: -1 }, result: '내 말은 늘 41초쯤에서 재미있어졌다.' }
    ]);
  add('bc_new_words', '모르는 낱말', 42, 62, 14,
    '스무 살 출연자가 한 말을 알아듣지 못했다. 나만 빼고 모두 웃었다. 귓속에서 PD가 뜻을 알려 주었지만 이미 다음 이야기였다.', [
      { label: '"그게 무슨 뜻이에요?"라고 묻는다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 4, social: 2 }, result: '출연자의 설명을 듣던 방청석에서도 "아" 소리가 났다. 모르는 사람은 나만이 아니었다.' },
          onFail: { effects: { mental: -2 }, result: '설명을 세 번 들었다. 세 번째에는 알아들은 척했다.' } } },
      { label: '작가들에게 한 달에 한 번 배운다', effects: { study: 3, bond: 2 }, result: '수업이 끝나면 내가 옛날 말을 하나씩 가르쳤다. "삐삐"가 제일 인기였다.' },
      { label: '내 또래와 하는 방송을 찾아본다', effects: { mental: 3, social: 2, fame: -1 }, result: '첫 회 주제는 "방금 뭐 하러 왔더라"였다. 다들 할 말이 많았다.' }
    ]);
  add('bc_morning', '아침 방송 천 회', 36, 64, 11,
    '새벽 네 시에 일어나 아침 방송을 한 지 천 번째 날이었다. 케이크가 나왔다. 아침 여섯 시에 먹는 케이크도 천 번째 날에는 맛있었다.', [
      { label: '계속한다', effects: { money: 1500, bond: 3, health: -3 }, milestone: { icon: '☀️', text: '아침 방송 천 회를 맞았다' }, result: '병원 대기실에서 어느 어르신이 말했다. "매일 아침밥 같이 먹는 사람이네."' },
      { label: '저녁이 있는 시간대로 옮긴다', effects: { health: 4, mental: 3, fame: -2 }, milestone: { icon: '☀️', text: '아침 방송 천 회를 채우고 자리를 옮겼다' }, result: '처음 한 달은 밤 아홉 시만 되면 졸았다. 저녁노을을 오랜만에 끝까지 보았다.' },
      { label: '천 번 동안 화면 밖에 있던 사람들을 소개한다', effects: { bond: 5, fame: 2 }, milestone: { icon: '☀️', text: '아침 방송 천 회를 맞았다' }, result: '조명, 음향, 청소, 주차. 이름을 다 부르니 방송 시간이 꼭 맞게 끝났다.' }
    ]);
  add('bc_health_show', '채널을 돌리면', 44, 66, 9,
    '건강 정보 방송에서 어떤 열매를 소개했다. 녹화가 끝나고 알았다. 같은 시간 옆 채널 홈쇼핑에서 그 열매를 팔고 있었다.', [
      { label: '제작진에게 시청자에게 알리자고 한다', check: { id: 'check_talk',
          onSuccess: { effects: { social: 3, mental: 4 }, result: '다음 회부터 화면 위에 "협찬"이라는 글자가 크게 붙었다. 열매는 절반만 팔렸다.' },
          onFail: { effects: { mental: -2, money: -700 }, result: '다음 개편 때 내 자리가 없어졌다. 집에서 열매 없이 아침을 먹었다.' } } },
      { label: '내 입으로는 효능을 말하지 않는다', effects: { mental: 1, fame: -1 }, result: '"맛은 자두랑 비슷하네요." 내가 할 수 있는 말은 거기까지였다.' },
      { label: '모르는 척한다 (1,000만원)', effects: { money: 1000, mental: -4 }, result: '동네 약국 앞에서 어르신이 그 열매를 들고 물었다. "이거 약이랑 같이 먹어도 되지요?"' }
    ]);
  add('bc_replacement', '새 진행자', 44, 66, 12,
    '봄 개편 기사를 휴대폰으로 읽었다. 내 프로그램에 새 진행자가 온다고 했다. 아직 아무도 내게 전화하지 않았다.', [
      { label: '마지막 회에 새 진행자를 직접 소개한다', effects: { bond: 5, social: 2 }, result: '큐카드 사이에 쪽지를 끼워 두었다. "두 번째 카메라가 잘 나와요."' },
      { label: '다른 방송국에 먼저 연락한다', check: { id: 'check_talk',
          onSuccess: { effects: { money: 1500, fame: 3, mental: 3 }, result: '같은 요일 같은 시간, 옆 채널에서 새 방송을 시작했다. 첫 게스트는 그 새 진행자였다.' },
          onFail: { effects: { mental: -4 }, result: '"개편이 끝나서요." 가을에 다시 전화하기로 했다.' } } },
      { label: '왜 미리 말하지 않았는지 묻는다', effects: { mental: 2, social: 1 }, result: '국장은 한참 말이 없다가 미안하다고 했다. 다음 사람에게는 먼저 전화하겠다고 했다.' }
    ]);
  add('bc_mentor_stage', '무대 아래의 선배', 34, 64, 10,
    '예능이 처음인 후배가 대기실 구석에서 떨고 있었다. 손에는 질문지, 여백마다 빼곡한 글씨. 예전의 나였다.', [
      { label: '첫 질문을 쉬운 것으로 바꿔 던진다', effects: { bond: 4, social: 2 }, result: '"오늘 아침 뭐 드셨어요?" 후배의 어깨가 내려갔다. 그날 후배는 내 첫 방송보다 훨씬 오래 나왔다.' },
      { label: '떨리면 물을 마시라고 알려 준다', effects: { bond: 3, mental: 1 }, result: '후배는 물을 네 병 마셨고, 녹화 중에 세 번 화장실에 갔다.' },
      { label: '일부러 어려운 질문으로 기회를 준다', check: { id: 'check_live',
          onSuccess: { effects: { fame: 3, bond: 4 }, result: '후배가 잠깐 생각하더니 엉뚱하고 좋은 대답을 했다. 다음 주 섭외가 세 개 들어왔다고 했다.' },
          onFail: { effects: { bond: -2, mental: -1 }, result: '후배가 얼어붙었다. 끝나고 찾아가 미안하다고 했다.' } } }
    ]);
  add('bc_first_tape', '첫 방송 테이프', 58, 68, 15,
    '방송국 자료실에서 연락이 왔다. 오래된 영상을 정리하다 내가 나온 첫 예능을 찾았다고 했다. 편집되기 전의 네 시간짜리 원본이었다.', [
      { label: '네 시간을 끝까지 본다', effects: { mental: 6, sense: 2 }, result: '잘려 나간 나는 생각보다 열심이었다. 세 시간쯤에는 꽤 웃겼다.' },
      { label: '특집 방송으로 함께 본다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 5, mental: 4 }, milestone: { icon: '📼', text: '편집되었던 첫 방송이 처음으로 공개되었다' }, result: '그때의 PD가 전화를 연결했다. "미안해요. 지금 보니 자르면 안 됐네."' },
          onFail: { effects: { mental: 2, fame: 1 }, result: '지금 봐도 자른 이유를 알 것 같았다. 다 같이 웃었다.' } } },
      { label: '그때 함께 나온 사람들에게 보낸다', effects: { bond: 6 }, result: '답장이 하나씩 왔다. 한 사람의 답장은 그 사람의 딸이 보냈다. "좋아하셨을 거예요."' }
    ]);
  // 일은 70세에 끝난다 (data/career.js survivalUntil) → 그 직전 해에 반드시
  add('bc_last_show', '끝인사', 69, 69, 1,
    '마지막 녹화 날, 큐카드의 마지막 장이 비어 있었다. 작가가 말했다. "거긴 선생님이 하고 싶은 말 하시라고 비워 뒀어요."', [
      { label: '"다음 주에 뵙겠습니다"라고 말한다', effects: { mental: 5, bond: 3 }, milestone: { icon: '📺', text: '늘 하던 끝인사로 마지막 방송을 마쳤다' }, result: '버릇이 먼저 나왔다. 스튜디오가 웃다가 조용해졌다가 다시 박수를 쳤다.' },
      { label: '카메라 뒤의 사람들을 화면에 부른다', effects: { bond: 6 }, milestone: { icon: '📺', text: '제작진과 함께 서서 마지막 방송을 마쳤다' }, result: '모두 나오자 카메라를 잡을 사람이 없었다. 조금 기울어진 화면으로 방송이 끝났다.' },
      { label: '빈 카드를 그대로 보여 주고 고개를 숙인다', effects: { sense: 2, mental: 5, fame: 2 }, milestone: { icon: '📺', text: '말없이 인사하며 마지막 방송을 마쳤다' }, result: '평생 말로 일한 사람의 마지막 7초였다. 이번에는 한 프레임도 잘리지 않았다.' }
    ], null, true);
})(window.GAME_DATA.events);
