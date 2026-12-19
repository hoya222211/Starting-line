// 배우의 생활 (v1.43). 아이돌 '그룹 다음'에서 배우가 된 뒤 69세까지의 직업 이벤트 (예전엔 하나도 없었다).
// - 처음(꼬리표·대본 리딩·이름 없는 배역) → 현장(대기·밤샘·출연료·무례) → 이름(악역·상·실패) → 나이(부모 역·조부모 역·대사) → 마지막 컷.
// - 이어지는 이야기: 후배에게 가해진 폭언을 못 본 척하면 3년 뒤부터 '그 현장의 이름', 소극장 연극을 하면 6년 뒤부터 '의자를 나르던 사람'.
// - 금액·목표치는 모두 게임 값. 작품·방송사·사람 이름은 쓰지 않고 실제 사건을 떠올리게 하지 않는다 (14장 규칙 5·8).
(function (E) {
  // v1.45: 아이돌이었던 사람에게만 / 무명을 벗어난 뒤에만 나오는 이벤트. 그 밖의 출신별 이벤트는 events_showbiz.js
  const IDOL = ['act_label', 'act_coffee_truck'];
  const KNOWN = ['act_villain', 'act_coffee_truck', 'act_flop', 'act_award', 'act_typecast', 'act_face_scan', 'act_body_role'];
  // 배우일 때만, 군 복무 중에는 나오지 않는다
  const add = (id, title, ageMin, ageMax, weight, text, choices, cond, forced) => {
    const flags = { has: IDOL.includes(id) ? ['idolDebut'] : [], not: KNOWN.includes(id) ? ['inService', 'unknown'] : ['inService'] };
    E.push({ id, title, ageMin, ageMax, route: ['music'], weight, forced: !!forced, once: true, text, choices,
      condition: Object.assign({ musicStage: ['actor'], flags }, cond) });
  };

  // ── 처음 ──
  add('act_label', '이름 앞의 꼬리표', 20, 42, 16,
    '첫 드라마 기사 제목에 내 이름이 나왔다. 이름 앞에는 "아이돌 출신"이 붙어 있었다. 댓글은 연기를 보기 전에 이미 끝나 있었다.', [
      { label: '연기 선생님을 다시 찾아간다 (200만원)', effects: { money: -200, sense: 3, mental: 1 }, result: '첫 수업은 걷기였다. 무대 위에서 걷던 버릇을 빼는 데 두 달이 걸렸다.' },
      { label: '다음 장면으로 보여 주겠다고 마음먹는다', check: { id: 'check_act',
          onSuccess: { effects: { fame: 4, mental: 3 }, result: '4회가 나간 뒤 기사 제목에서 꼬리표가 사라졌다. 그 기사를 저장해 두었다.' },
          onFail: { effects: { mental: -3 }, result: '댓글을 읽지 않기로 해 놓고 새벽까지 읽었다.' } } },
      { label: '꼬리표까지 내 이름이라고 생각한다', effects: { mental: 3, bond: 1 }, result: '무대에 섰던 시간이 부끄러웠던 적은 한 번도 없었다.' }
    ]);
  add('act_reading', '대본 리딩 날', 20, 40, 15,
    '긴 책상에 서른 명이 둘러앉았다. 옆자리는 어릴 때 텔레비전에서 보던 선배였다. 내 첫 대사는 "네, 알겠습니다"였다.', [
      { label: '밤새 준비한 대로 힘껏 읽는다', check: { id: 'check_act',
          onSuccess: { effects: { sense: 2, fame: 2 }, result: '선배가 대본에서 고개를 들었다. "그 대사, 그렇게도 되네."' },
          onFail: { effects: { mental: -2 }, result: '"네, 알겠습니다"가 혼자 너무 비장했다. 누군가 웃음을 참았다.' } } },
      { label: '다른 사람의 대사를 듣는 데 집중한다', effects: { sense: 3, social: 1 }, result: '연기의 절반은 듣는 일이라는 것을 그날 알았다.' },
      { label: '끝나고 선배에게 먼저 인사한다', effects: { social: 2, bond: 2 }, result: '선배는 물병을 건네며 말했다. "나는 첫 리딩 때 페이지를 잘못 넘겼어."' }
    ]);
  add('act_detective_two', '형사 2', 20, 46, 12,
    '새 배역의 이름은 "형사 2"였다. 대사는 세 줄, 그중 한 줄은 "저쪽입니다"였다.', [
      { label: '형사 2의 이력서를 혼자 써 본다', effects: { sense: 4 }, result: '서른네 살, 야근이 잦고 김밥을 싫어한다. 화면에는 나오지 않았지만 걸음이 달라졌다.' },
      { label: '감독에게 동작 하나를 제안한다', check: { id: 'check_act_cast',
          onSuccess: { effects: { fame: 3, social: 2 }, result: '다음 주 대본에 형사 2의 대사가 여덟 줄로 늘어 있었다. 이름도 생겼다.' },
          onFail: { effects: { mental: -1 }, result: '"좋은데, 이번엔 그냥 가죠." 그냥 갔다.' } } },
      { label: '시키는 대로 하고 일찍 들어간다', effects: { health: 1, mental: 1 }, result: '"저쪽입니다"를 하고 집에 왔다. 저녁이 길었다.' }
    ]);
  add('act_dialect', '바닷가 마을의 말', 20, 55, 10,
    '새 배역은 바닷가 마을 사람이었다. 대본에는 사투리가 빼곡했는데, 나는 그 지역에 딱 한 번 가 본 적이 있었다.', [
      { label: '한 달 동안 그 마을에서 지낸다 (150만원)', effects: { money: -150, sense: 3, bond: 2 }, result: '민박집 할머니가 대사를 고쳐 주셨다. "그런 말은 싸울 때나 쓰는 기라."' },
      { label: '녹음 파일을 하루 종일 듣는다', check: { id: 'check_act',
          onSuccess: { effects: { fame: 4 }, result: '방송 뒤 그 지역 사람들이 물었다. "고향이 어디 쪽이라예?"' },
          onFail: { effects: { mental: -2, fame: -1 }, result: '그 지역 시청자들이 자막이 필요하다고 했다.' } } },
      { label: '표준어로 바꾸자고 제안한다', effects: { social: 1 }, result: '작가는 사흘 만에 대사를 고쳐 왔다. 배역은 "몇 년 전 이사 온 사람"이 되어 있었다.' }
    ]);
  add('act_retake', '스물세 번째 테이크', 20, 62, 10,
    '슬레이트에 23이라고 적혀 있었다. 우는 장면이었다. 스물두 번째까지는 울었는데, 이제 눈물이 나오지 않았다.', [
      { label: '울지 않고 해 보겠다고 말한다', check: { id: 'check_act',
          onSuccess: { effects: { fame: 4, sense: 2 }, result: '마른 눈으로 가만히 앉아 있었다. 방송에는 그 테이크가 나갔다.' },
          onFail: { effects: { mental: -2 }, result: '감독은 모니터를 보다가 다섯 번째 테이크로 쓰겠다고 했다. 나머지 열여덟 번은 내 안에만 남았다.' } } },
      { label: '10분만 쉬자고 부탁한다', effects: { mental: 2, social: 1 }, result: '조명팀 막내가 제일 먼저 바닥에 앉았다. 다들 그 말을 기다린 것 같았다.' },
      { label: '될 때까지 계속한다', effects: { sense: 3, mental: -4 }, result: '서른한 번째에 오케이가 났다. 집에 와서도 배역이 벗겨지지 않았다.' }
    ]);

  // ── 현장 ──
  add('act_waiting', '대기 열한 시간', 20, 60, 10,
    '새벽 다섯 시에 분장을 마쳤다. 내 장면은 오후 네 시에 시작되었다. 배우가 하는 일의 대부분은 기다리는 것이었다.', [
      { label: '대본을 더 들여다본다', effects: { sense: 2, study: 1 }, result: '열한 시간 동안 네 줄을 읽었다. 네 줄이 열한 시간만큼 깊어졌다.' },
      { label: '단역 배우들과 난로를 나눠 쬔다', effects: { bond: 3, social: 2 }, result: '20년째 단역을 하는 분이 말했다. "연기보다 기다리는 게 어렵지. 그건 아무도 안 가르쳐 줘."' },
      { label: '차에서 잔다', effects: { health: 2 }, result: '얼굴에 시트 자국이 남아 분장을 다시 했다. 분장 선생님이 한숨을 길게 쉬었다.' }
    ]);
  add('act_drowsy', '새벽 고속도로', 20, 56, 10,
    '지방 촬영을 마치고 올라오는 길, 차가 차선을 밟았다. 운전하는 매니저는 이틀째 잠을 못 잤다고 했다.', [
      { label: '휴게소에 차를 세우고 둘 다 잔다', effects: { health: 2, bond: 3 }, result: '아침 햇빛에 눈을 떴다. 다음 일정에는 늦었고, 우리는 무사했다.' },
      { label: '회사에 운전 인력을 늘려 달라고 요구한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { bond: 4, mental: 2 }, result: '장거리 촬영에는 기사님이 한 분 더 왔다. 매니저는 조수석에서 마음 놓고 졸았다.' },
          onFail: { effects: { mental: -2, money: -200 }, result: '회사는 예산이 없다고 했다. 그해 장거리 운전비는 내가 냈다. 200만원이었다.' } } },
      { label: '내가 운전대를 잡는다', effects: { health: -3, bond: 2 }, result: '매니저는 조수석에서 5분 만에 잠들었다. 나는 창문을 열고 노래를 불렀다. 오랜만이었다.' }
    ]);
  add('act_all_night', '이틀짜리 하루', 22, 62, 9,
    '촬영표에는 "하루"라고 적혀 있었는데 서른 시간이 지났다. 조명을 들고 있던 스태프의 무릎이 꺾였다.', [
      { label: '"오늘은 여기까지 하시죠"라고 말한다', check: { id: 'check_act_cast',
          onSuccess: { effects: { bond: 5, social: 2 }, result: '촬영감독이 먼저 카메라를 껐다. 다음 주부터 촬영표에 끝나는 시간이 적혔다.' },
          onFail: { effects: { mental: -2, bond: 2 }, result: '세 시간을 더 찍었다. 쓰러졌던 스태프가 다음 날 커피를 놓고 갔다.' } } },
      { label: '제작사에 촬영 시간을 지키라고 서면으로 요구한다', effects: { social: 2, mental: 1, fame: -1 }, result: '까다롭다는 소문이 났다. 다음 현장의 스태프들이 먼저 와서 인사했다.' },
      { label: '내 몫을 빨리 끝내려고 집중한다', effects: { sense: 1, health: -3 }, result: '한 번에 오케이를 받았다. 그래도 해는 이미 두 번 떴다.' }
    ]);
  add('act_unpaid', '들어오지 않은 출연료', 22, 64, 10,
    '드라마가 끝나고 여섯 달, 출연료가 들어오지 않았다. 제작사 전화는 꺼져 있었다. 단역 배우 단체방에 "저도요"가 끝없이 올라왔다.', [
      { label: '단역들과 함께 법적 절차를 밟는다 (200만원)', effects: { money: -200 }, check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 1500, bond: 4 }, result: '1년 만에 일부가 들어왔다. 제일 적게 받는 사람부터 나눴다.' },
          onFail: { effects: { mental: -3, bond: 2 }, result: '재판은 이겼는데 제작사에 남은 돈이 없었다. 종이 한 장이 남았다.' } } },
      { label: '방송 인터뷰에서 이야기한다', effects: { fame: 2, social: 2, mental: -1 }, result: '이튿날 다른 제작사들이 밀린 출연료를 서둘러 보냈다고 했다. 우리 것은 아니었다.' },
      { label: '잊고 다음 작품으로 간다', effects: { mental: -3, money: -500 }, result: '다음 계약서부터는 입금 날짜를 제일 먼저 읽었다.' }
    ]);
  add('act_abuse', '조용해진 세트장', 24, 58, 11,
    '감독이 신인 배우에게 소리를 질렀다. 연기 이야기가 아니었다. 쉰 명이 있는 세트장에서 아무도 고개를 들지 않았다.', [
      { label: '그 자리에서 멈춰 달라고 말한다', check: { id: 'check_act_cast',
          onSuccess: { effects: { bond: 4, mental: 3 }, result: '감독은 나갔다가 20분 뒤 돌아와 사과했다. 신인 배우는 그제야 물을 한 모금 마셨다.' },
          onFail: { effects: { fame: -2, mental: 1, bond: 3 }, result: '다음 작품 연락은 오지 않았다. 대신 신인 배우의 문자가 왔다. "선배님 덕분에 계속할 수 있을 것 같아요."' } } },
      { label: '신인 배우와 함께 신고 창구에 간다', effects: { bond: 4, social: 1 }, result: '혼자였으면 문 앞에서 돌아갔을 거라고 했다. 나도 문고리를 잡고 잠깐 망설였다.' },
      { label: '못 본 척 대본을 본다', setFlagAge: { actAbuseAt: 3 }, effects: { mental: -4 }, result: '같은 줄을 열 번 읽었다. 한 글자도 들어오지 않았다.' }
    ]);
  add('act_abuse_after', '그 현장의 이름', 27, 68, 50,
    '그때의 신인 배우가 인터뷰를 했다. "그날 세트장에 쉰 명이 있었어요. 저는 다들 어디를 보고 있었는지 기억해요."', [
      { label: '연락해서 사과한다', effects: { bond: 3, mental: 3 }, result: '답장은 열흘 뒤에 왔다. "대본 들고 계시던 것도 기억해요. 연락 주셔서 고맙습니다."' },
      { label: '나도 그 자리에 있었다고 공개적으로 증언한다', check: { id: 'check_act_cast',
          onSuccess: { effects: { bond: 4, fame: 1, mental: 4 }, milestone: { icon: '🗣️', text: '침묵했던 촬영장의 일을 증언했다' }, result: '내 글 아래로 그날의 스태프들이 하나둘 이름을 적었다. 마흔한 명이었다.' },
          onFail: { effects: { fame: -3, mental: 2 }, result: '"왜 이제 와서"라는 말을 많이 들었다. 나도 같은 생각을 했다.' } } },
      { label: '아무 말도 하지 않는다', effects: { mental: -6 }, result: '인터뷰 영상을 끝까지 보지 못했다.' }
    ], { ageReached: 'actAbuseAt' });
  add('act_stunt', '3층 난간', 20, 52, 9,
    '3층 난간에서 뛰어내리는 장면이었다. 감독이 슬쩍 물었다. "대역 없이 가면 그림이 훨씬 좋을 텐데."', [
      { label: '무술팀에 맡긴다', effects: { mental: 2, bond: 2 }, result: '대역 배우가 세 번 뛰었다. 방송이 나간 날 그 이름을 내 계정에 적었다.' },
      { label: '안전 장비를 다시 확인하고 직접 한다', check: { id: 'check_act',
          onSuccess: { effects: { fame: 5, health: -1 }, result: '컷 소리보다 박수가 먼저 나왔다. 다리는 저녁까지 떨렸다.' },
          onFail: { effects: { health: -7, money: -300 }, result: '착지하다 발목이 꺾였다. 여섯 주 동안 배역도 목발을 짚게 되었다.' } } },
      { label: '장면을 바꾸자고 한다', effects: { social: 2, sense: 1 }, result: '뛰어내리는 대신 계단을 천천히 걸어 내려왔다. 그쪽이 더 무서웠다고들 했다.' }
    ]);
  add('act_body_role', '배역의 몸', 20, 54, 9,
    '제작사가 배역을 위해 두 달 안에 몸을 크게 바꿔 달라고 했다. 계약서에는 숫자가 적혀 있었다.', [
      { label: '의사와 상의해 가능한 만큼만 한다 (100만원)', effects: { money: -100, health: 2, social: 1 }, result: '숫자를 지우고 "건강에 무리가 없는 범위"라고 고쳐 썼다. 나머지는 옷과 분장이 해 주었다.' },
      { label: '숫자대로 맞춘다', effects: { health: -7, fame: 4 }, result: '"몰라볼 뻔했다"는 기사가 났다. 계단을 오를 때마다 쉬어야 했다.' },
      { label: '그 배역을 내려놓는다', effects: { mental: 3, fame: -1 }, result: '다른 배우가 맡았다. 완성된 작품을 보니 몸보다 눈빛이 좋은 사람이었다.' }
    ]);

  // ── 이름 ──
  add('act_villain', '미움받는 사람', 22, 64, 11,
    '악역이 큰 인기를 끌었다. 시장에 갔더니 반찬 가게 사장님이 내 등을 찰싹 때렸다. "사람이 그러면 못써!"', [
      { label: '극 중 말투로 사과한다', effects: { bond: 3, fame: 3, social: 1 }, result: '사장님은 깻잎을 한 봉지 더 담아 주었다. "다음 주엔 좀 착하게 살아."' },
      { label: '다음에도 악역을 맡는다', check: { id: 'check_act',
          onSuccess: { effects: { fame: 5, money: 1500 }, result: '"저 사람이 나오면 불안하다"는 말은 이 바닥에서 최고의 칭찬이었다.' },
          onFail: { effects: { mental: -2 }, result: '같은 표정이 두 번째에는 무섭지 않았다.' } } },
      { label: '마스크를 쓰고 다닌다', effects: { mental: 1, bond: -1 }, result: '마스크를 써도 눈 때문에 들켰다. 눈이 제일 나빴다고 했다.' }
    ]);
  add('act_coffee_truck', '커피차의 현수막', 22, 58, 11,
    '촬영장에 커피차가 왔다. 현수막에는 그룹 시절의 응원 색이 칠해져 있었다. "우리는 아직 여기 있어요."', [
      { label: '한 명 한 명에게 커피를 건넨다', effects: { bond: 5, mental: 3 }, result: '교복을 입고 오던 팬은 이제 사원증을 걸고 있었다. 점심시간에 뛰어왔다고 했다.' },
      { label: '멤버들에게 사진을 보낸다', effects: { bond: 4 }, result: '조용하던 단체방에 읽지 않은 메시지가 쌓였다.' },
      { label: '촬영에 집중하느라 인사를 미룬다', effects: { sense: 1, bond: -2 }, result: '나와 보니 커피차는 떠난 뒤였다. 내 몫의 컵에 이름이 적혀 있었다.' }
    ]);
  add('act_dating_news', '우산 하나', 22, 40, 9,
    '상대 배우와 우산을 같이 쓴 사진이 열애설로 나왔다. 제작사가 전화했다. "드라마 끝날 때까지만 애매하게 답해 주시면 안 될까요?"', [
      { label: '사실이 아니라고 바로 밝힌다', effects: { mental: 3, social: 1 }, result: '시청률은 조금 떨어졌다. 상대 배우가 문자를 보냈다. "고마워요. 저도 그 말 하고 싶었어요."' },
      { label: '"좋은 동료입니다"라고만 한다', effects: { fame: 3, mental: -2 }, result: '그 말 하나로 기사 마흔 개가 나왔다.' },
      { label: '우산 회사에 광고를 제안한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 1000, fame: 3 }, result: '둘이 우산을 하나씩 따로 쓰고 나왔다. 사람들이 웃었고, 소문도 거기서 끝났다. 광고료는 1,000만원이었다.' },
          onFail: { effects: { mental: -1 }, result: '우산은 이미 잘 팔리고 있다고 했다.' } } }
    ], { flags: { not: ['inService', 'married', 'unknown'] } });
  add('act_flop', '관객 삼만 명', 25, 62, 10,
    '첫 주연 영화가 개봉했다. 2주 만에 상영관이 사라졌다. 마지막 날 마지막 회차, 극장에는 네 명이 앉아 있었다. 나까지.', [
      { label: '끝나고 관객 세 명에게 인사한다', effects: { bond: 4, mental: 2 }, result: '한 명이 말했다. "저 이거 세 번째예요." 그 말로 1년을 버텼다.' },
      { label: '무엇이 부족했는지 처음부터 본다', effects: { sense: 4, mental: -2 }, result: '41분쯤에서 내가 장면을 놓치고 있었다. 그 1분을 여러 번 돌려 보았다.' },
      { label: '바로 다음 오디션을 잡는다', check: { id: 'check_act_cast',
          onSuccess: { effects: { money: 1500, mental: 3 }, result: '새 작품의 감독이 말했다. "그 영화 봤어요. 저는 좋았습니다." 삼만 명 중 한 명이었다.' },
          onFail: { effects: { mental: -4 }, result: '"지난 작품 성적이…" 문장은 끝까지 나오지 않았다.' } } }
    ]);
  add('act_theater', '객석 여든 개', 24, 56, 11,
    '소극장에서 연극 제안이 왔다. 석 달 공연, 출연료는 드라마 한 회보다 적었다. 객석은 여든 개였다.', [
      { label: '석 달을 무대에 선다 (포기한 일 800만원)', setFlagAge: { actStageAt: 6 }, effects: { sense: 5, money: -800, health: -1 }, result: '같은 대사를 아흔 번 했고 아흔 번 모두 달랐다. 맨 앞자리 관객의 숨소리까지 들렸다.' },
      { label: '낭독 공연으로 하루만 참여한다', effects: { sense: 2, bond: 1 }, result: '대본을 들고 있었는데 한 번도 보지 않았다.' },
      { label: '드라마 일정을 지킨다 (800만원)', effects: { money: 800 }, result: '공연 마지막 날 포스터 앞을 지나갔다. 내가 맡을 뻔한 이름을 읽었다.' }
    ]);
  add('act_theater_after', '의자를 나르던 사람', 30, 68, 50,
    '낯익은 사람이 시나리오를 들고 찾아왔다. 그 소극장에서 의자를 나르던 조연출이었다. 첫 영화를 만든다고 했다. "그때부터 주인공은 선배님으로 썼어요."', [
      { label: '출연료를 받지 않고 함께한다 (500만원)', effects: { money: -500 }, check: { id: 'check_act',
          onSuccess: { effects: { fame: 8, mental: 5, sense: 2 }, milestone: { icon: '🎬', text: '소극장에서 만난 감독의 첫 영화로 이름을 알렸다' }, result: '작은 영화제에서 시작해 극장이 하나씩 늘었다. 포스터의 내 이름 앞에는 아무것도 붙지 않았다.' },
          onFail: { effects: { bond: 4, sense: 2 }, result: '영화는 조용히 지나갔다. 둘이 다음 작품 이야기를 하며 밤을 새웠다.' } } },
      { label: '시나리오를 읽고 의견을 적어 준다', effects: { bond: 3, study: 1 }, result: '여백이 모자라 뒷면까지 썼다. 완성된 영화의 첫 장면이 내 의견대로 바뀌어 있었다.' }
    ], { ageReached: 'actStageAt' });
  add('act_award', '봉투가 열리기 전', 25, 66, 10,
    '조연상 후보 다섯 명의 얼굴이 화면에 나란히 떴다. 카메라가 나를 비추고 있었다. 봉투를 뜯는 소리가 마이크를 타고 들렸다.', [
      { label: '숨을 참고 기다린다', check: { id: 'check_act_award',
          onSuccess: { effects: { fame: 8, mental: 5 }, milestone: { icon: '🏆', text: '연기로 첫 상을 받았다' }, result: '준비한 소감은 기억나지 않았고, 연습실 바닥 이야기를 했다.' },
          onFail: { effects: { mental: -1, fame: 1 }, result: '제일 먼저 일어나 박수를 쳤다. 그 장면이 다음 날 기사가 되었다.' } } },
      { label: '옆자리 후보와 떡볶이 내기를 한다', effects: { bond: 4, mental: 2, fame: 2 }, result: '둘 다 받지 못했다. 시상식 옷을 입은 채로 분식집에 갔다.' }
    ]);
  add('act_typecast', '일곱 번째 실장님', 28, 54, 10,
    '새 대본을 펼쳤다. "차가운 인상의 실장, 사실은 외롭다." 일곱 번째 실장이었다. 정장은 이제 내 것을 입고 갔다.', [
      { label: '전혀 다른 배역의 오디션을 본다', check: { id: 'check_act_cast',
          onSuccess: { effects: { fame: 5, sense: 2 }, result: '이번에는 늘 웃는 떡집 주인이었다. 앞치마가 정장보다 편했다.' },
          onFail: { effects: { mental: -3 }, result: '"실장님 느낌이 너무 강하셔서요." 나는 떡집 주인처럼 웃으며 나왔다.' } } },
      { label: '일곱 번째 실장을 다르게 만든다', effects: { sense: 3, fame: 1 }, result: '이번 실장은 화분을 키웠다. 대본에는 없던 화분이 마지막 회까지 자랐다.' },
      { label: '잘하는 것을 계속한다 (1,200만원)', effects: { money: 1200, mental: -1 }, result: '사람들은 안심하고 나를 불렀다. 나는 안심하고 구두를 닦았다.' }
    ]);
  add('act_silence', '울리지 않는 전화', 26, 62, 13,
    '마지막 촬영이 끝난 지 열네 달이 지났다. 전화기를 바꿔야 하나 생각했다. 전화기는 멀쩡했다.', [
      { label: '프로필을 들고 직접 돌아다닌다', check: { id: 'check_act_cast',
          onSuccess: { effects: { mental: 5, money: 800 }, result: '서른두 번째 문에서 "안 그래도 찾고 있었어요"라는 말을 들었다.' },
          onFail: { effects: { mental: -4 }, result: '프로필 사진이 5년 전 것이라는 말을 세 번 들었다.' } } },
      { label: '동네 카페에서 일한다 (600만원)', effects: { money: 600, social: 2, mental: 1 }, result: '손님이 물었다. "배우 닮으셨다는 말 안 들으세요?" "가끔요."' },
      { label: '그동안 못 읽은 희곡을 읽는다', effects: { study: 2, sense: 3, mental: -1 }, result: '혼자 거실에서 세 사람 역을 했다. 아랫집에서 다투느냐고 물었다.' }
    ]);
  add('act_overseas', '자막이 붙는 오디션', 24, 52, 9,
    '해외 작품의 오디션 영상을 보내 달라는 메일이 왔다. 대사는 모두 영어였다. 마감은 닷새 뒤였다.', [
      { label: '닷새 동안 통째로 외운다', effects: { health: -2, study: 2 }, check: { id: 'check_act_cast',
          onSuccess: { effects: { fame: 8, money: 4000 }, milestone: { icon: '🌏', text: '해외 작품에 출연했다' }, result: '넉 달 동안 시차가 열 시간 나는 곳에서 살았다. 촬영장의 밥차 줄은 어디나 길었다.' },
          onFail: { effects: { mental: -1 }, result: '답장은 오지 않았다. 외운 대사는 10년이 지나도 잊히지 않았다.' } } },
      { label: '우리말로 바꿔 연기해서 보낸다', effects: { sense: 3, mental: 2 }, result: '담당자가 답했다. "무슨 말인지는 모르겠는데 무슨 마음인지는 알겠습니다." 배역은 다른 사람에게 갔다.' },
      { label: '이번에는 보내지 않는다', effects: { mental: 1 }, result: '대신 영어 수업을 등록했다. 다음 메일을 위해서였다.' }
    ]);
  add('act_face_scan', '얼굴의 주인', 30, 64, 9,
    '새 계약서에 낯선 조항이 있었다. 촬영 전에 얼굴과 몸을 스캔하고, 그 자료는 제작사가 기한 없이 쓸 수 있다고 했다.', [
      { label: '이 작품에만 쓰도록 고친다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { mental: 4, social: 2 }, result: '"이 작품에 한하여"라는 말이 들어갔다. 동료 배우들이 그 문장을 빌려 달라고 했다.' },
          onFail: { effects: { mental: -2, money: -500 }, result: '제작사는 다른 배우를 찾겠다고 했다. 내 얼굴은 나와 함께 집에 왔다.' } } },
      { label: '돈을 더 받고 사인한다 (2,500만원)', effects: { money: 2500, mental: -4 }, result: '몇 년 뒤 광고에서 나를 보았다. 찍은 기억이 없는 광고였다.' },
      { label: '스캔 없이 찍을 방법을 제안한다', effects: { sense: 1, social: 2 }, result: '분장 두 시간을 더 하기로 했다. 분장 선생님이 제일 기뻐했다.' }
    ]);

  // ── 집 ──
  add('act_mother_market', '시장의 텔레비전', 24, 60, 11,
    '어머니가 단골 가게마다 내 드라마 시간을 적어 두고 다녔다. 과일 가게 달력에도, 세탁소 문에도 어머니 글씨가 있었다.', [
      { label: '어머니와 함께 시장에 간다', effects: { bond: 5 }, result: '가게마다 5분씩 섰다. 어머니는 장은 하나도 보지 않았다.' },
      { label: '방송에 나가 어머니 이야기를 한다', effects: { bond: 3, fame: 3 }, result: '그 주에 시장 사람들이 모두 방송을 보았다. 과일 가게 사장님은 자기 이야기가 빠졌다고 서운해했다.' },
      { label: '창피하니 그만하시라고 한다', effects: { bond: -3 }, result: '다음 드라마 때 달력은 비어 있었다. 나는 그 빈칸이 자꾸 신경 쓰였다.' }
    ], { motherHome: true });
  add('act_kid_cry', '텔레비전 속에서 죽은 날', 28, 60, 40,
    '내 배역이 죽는 회차를 아이가 보고 말았다. 아이는 텔레비전과 나를 번갈아 보다가 울음을 터뜨렸다. 나는 부엌에서 귤을 까고 있었다.', [
      { label: '촬영장에 데려가 보여 준다', effects: { bond: 5 }, result: '화면 속 비가 호스에서 나오는 물이라는 것을 알고, 아이는 그 호스만 구경했다.' },
      { label: '그 장면을 거실에서 다시 연기한다', effects: { bond: 4, mental: 2 }, result: '이번에는 쓰러졌다가 벌떡 일어났다. 아이는 열두 번을 더 시켰다.' },
      { label: '다음에는 죽지 않는 역을 고르겠다고 약속한다', effects: { bond: 3, fame: -1 }, result: '새 대본을 받으면 마지막 쪽부터 펼쳤다.' }
    ], { kidAge: [4, 11] });

  // ── 나이 ──
  add('act_parent_role', '주인공의 부모 역', 40, 56, 15,
    '새 대본이 왔다. 주인공이 아니라 주인공의 부모 역이었다. 주인공을 맡은 배우는 나보다 열네 살 어렸다.', [
      { label: '맡는다 (1,200만원)', effects: { money: 1200 }, check: { id: 'check_act',
          onSuccess: { effects: { fame: 5, bond: 2 }, result: '밥을 퍼 주는 장면 하나로 많은 사람이 울었다. 주걱을 쥔 손만 나온 장면이었다.' },
          onFail: { effects: { mental: -2 }, result: '"부모처럼 안 보인다"는 평이 있었다. 칭찬인지 아닌지 한참 생각했다.' } } },
      { label: '내 나이가 주인공인 이야기를 찾아다닌다', effects: { social: 2, mental: -1, sense: 2 }, result: '그런 대본은 드물었다. 작가들을 만나 "써 주세요"라고 말하고 다녔다.' },
      { label: '거절한다', effects: { mental: -1, money: -500 }, result: '다음 대본도, 그다음 대본도 부모 역이었다.' }
    ]);
  add('act_short_film', '감독 의자', 34, 62, 9,
    '오래 품고 있던 이야기가 있었다. 15분짜리 단편영화. 감독 의자에 내 이름을 붙여 볼까 생각했다.', [
      { label: '직접 연출한다 (800만원)', effects: { money: -800 }, check: { id: 'check_act',
          onSuccess: { effects: { fame: 5, sense: 4 }, milestone: { icon: '🎞️', text: '첫 단편영화를 연출했다' }, result: '배우에게 "한 번만 더"라고 말하고 나서, 그 말을 하는 쪽도 힘들다는 것을 알았다.' },
          onFail: { effects: { sense: 3, mental: -1 }, result: '영화제 열한 곳에서 떨어졌다. 열두 번째는 동네 도서관 상영회였다. 만석이었다.' } } },
      { label: '소설로 먼저 써 본다', effects: { study: 2, sense: 3 }, result: '서랍 속 원고가 마흔 장이 되었다. 주인공의 이름은 아직 정하지 못했다.' },
      { label: '젊은 감독에게 이야기를 건넨다', effects: { bond: 3, social: 1 }, result: '영화가 끝나고 "이야기"라는 낱말과 내 이름이 나란히 올라갔다.' }
    ]);
  add('act_lines', '사라진 대사', 54, 66, 15,
    '카메라가 도는데 다음 대사가 떠오르지 않았다. 어제 백 번을 읽은 줄이었다. 세트장이 조용해졌다.', [
      { label: '떠오를 때까지 그대로 서 있는다', check: { id: 'check_act',
          onSuccess: { effects: { fame: 4, mental: 3 }, result: '11초의 침묵이 그대로 방송에 나갔다. 사람들은 그 침묵이 제일 좋았다고 했다.' },
          onFail: { effects: { mental: -3 }, result: '감독이 부드럽게 컷을 외쳤다. 부드러워서 더 아팠다.' } } },
      { label: '상대 배우에게 도움을 청한다', effects: { bond: 4, mental: 1 }, result: '스물다섯 살 상대 배우가 소매 안쪽을 보여 주었다. 거기에도 대사가 적혀 있었다.' },
      { label: '외우는 방법을 바꾼다', effects: { study: 3, health: 1 }, result: '걸으면서 외우기 시작했다. 공원의 산책 친구들이 줄거리를 먼저 알게 되었다.' }
    ]);
  add('act_grandparent_role', '분장이 필요 없는 얼굴', 58, 67, 15,
    '조부모 역을 맡았다. 분장 선생님이 내 얼굴을 한참 보더니 붓을 내려놓았다. "오늘은 할 게 없는데요."', [
      { label: '주름이 잘 보이게 조명을 부탁한다', effects: { sense: 3, mental: 4, fame: 2 }, result: '화면 속 얼굴에 지나온 배역들이 하나씩 앉아 있는 것 같았다.' },
      { label: '아역 배우와 쉬는 시간마다 논다', effects: { bond: 5, mental: 2 }, result: '마지막 촬영 날 아역 배우가 울며 매달렸다. 극 중에서는 한 번도 안 울던 아이였다.' },
      { label: '주인공을 하고 싶다고 말한다', check: { id: 'check_act_cast',
          onSuccess: { effects: { fame: 5, mental: 4 }, milestone: { icon: '🌷', text: '예순 무렵에 다시 주인공을 맡았다' }, result: '예순에 첫사랑을 다시 만나는 이야기의 주인공이 되었다. 촬영 전날 잠을 설쳤다.' },
          onFail: { effects: { mental: -1 }, result: '"그럼 조부모가 주인공인 걸로 가 볼까요?" 농담인 줄 알았는데 다음 해에 대본이 왔다.' } } }
    ]);
  const SHOW = { icon: '🎞️', text: '출연작을 모은 작은 상영회가 열렸다' };
  add('act_retrospective', '나의 얼굴들', 60, 68, 14,
    '작은 극장에서 내 출연작을 모아 상영하겠다고 했다. 상영표 맨 위에는 대사가 세 줄뿐이던 첫 작품이 있었다.', [
      { label: '매일 가서 관객과 이야기한다', effects: { bond: 5, health: -1, mental: 3 }, milestone: SHOW, result: '한 관객이 그 세 줄을 외우고 있었다. 나는 두 번째 줄을 잊고 있었다.' },
      { label: '함께 나온 단역 배우들을 모두 초대한다', effects: { bond: 6 }, milestone: SHOW, result: '무대 인사에 서른일곱 명이 올라왔다. 객석만큼 무대에도 사람이 많았다.' },
      { label: '맨 뒷자리에서 혼자 본다', effects: { mental: 5, sense: 2 }, milestone: SHOW, result: '화면 속의 젊은 내가 우는 장면에서, 앉아 있던 내가 먼저 울었다.' }
    ]);
  // 일은 70세에 끝난다 (data/career.js survivalUntil) → 그 직전 해에 반드시
  add('act_last_cut', '마지막 컷', 69, 69, 1,
    '내 배역이 문을 닫고 나가는 장면이었다. 대본에는 한 줄뿐이었다. "천천히 돌아보고, 나간다." 슬레이트에는 1이라고 적혀 있었다.', [
      { label: '대본대로 천천히 돌아본다', effects: { mental: 5, sense: 2 }, milestone: { icon: '🎬', text: '마지막 촬영을 한 번에 마쳤다' }, result: '조명, 카메라, 스태프의 얼굴까지 하나씩 보았다. "컷" 소리가 평소보다 한참 늦게 나왔다.' },
      { label: '돌아보지 않고 나간다', effects: { mental: 4, fame: 2 }, milestone: { icon: '🎬', text: '돌아보지 않고 마지막 장면을 나갔다' }, result: '문밖은 세트 뒤편의 합판과 전선이었다. 문 너머에서 박수가 들렸다.' },
      { label: '한 번만 더 찍자고 부탁한다', effects: { bond: 4, mental: 4 }, milestone: { icon: '🎬', text: '한 번 더 부탁해 마지막 촬영을 마쳤다' }, result: '다들 웃으며 제자리로 돌아갔다. 평생 듣던 말을 처음으로 내가 했다.' }
    ], null, true);
})(window.GAME_DATA.events);
