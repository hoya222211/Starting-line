// v1.0: 유머와 요즘 사회 — 밈·유행·생활 속 사회 문제 (모든 루트 공통)
// 실제 상표·인물 이름은 쓰지 않는다 (14장 규칙 5). 놀리는 대상은 상황이지 사람이 아니다.
// 통계를 지어내지 않는다: 숫자가 필요한 장면은 쓰지 않거나 게임 안의 값만 쓴다.
(function (E) {
  // ── 10대 ──
  // 두쫀쿠: 굽지 않는다. 피스타치오 스프레드와 볶은 카다이프 속을 마시멜로 반죽으로 감싸 코코아 가루에 굴린 것
  E.push({ id: 'mm_dubai_cookie', title: '두쫀쿠 대란', ageMin: 12, ageMax: 30, route: [], condition: {}, weight: 5, once: true,
    text: '‘두바이 쫀득쿠키’, 줄여서 두쫀쿠가 난리다. 피스타치오 크림과 바삭한 카다이프를 쫀득한 마시멜로 반죽으로 감싸 코코아 가루에 굴린 것. 한 개에 만원 가까운데도 디저트 가게 앞엔 문 열기 전부터 줄이 섰고, 단톡방은 "두쫀쿠 구함"으로 가득했다.',
    choices: [
      { label: '아침 일찍 줄 서서 산다', effects: { social: 2, money: -1 }, result: '한 시간 기다려 마지막 두 개를 건졌다. 반으로 가르자 초록 속이 쭉 늘어났다. 단면 사진 하나에 단톡방이 뒤집혔다.' },
      { label: '레시피를 찾아 직접 만든다', effects: { sense: 1, mental: 1, money: -2 }, revealTalent: 'business', result: '피스타치오 스프레드 한 병 값에 놀랐고, 녹인 마시멜로가 손가락마다 달라붙었다. 부엌은 코코아 가루로 뒤덮였다. 모양은 감자 같았지만 친구들이 "파는 거보다 낫다"며 하나에 얼마냐고 물었다.' },
      { label: '유행이 지나가길 기다린다', effects: { mental: 1 }, result: '몇 달 뒤 줄이 사라진 가게에서 여유롭게 하나를 샀다. 쫀득하고 바삭했다. 조금 억울했다.' }
    ] });
  E.push({ id: 'mm_mbti', title: '너 T야?', ageMin: 14, ageMax: 22, route: [], condition: {}, weight: 6, once: true,
    text: '친구가 속상한 이야기를 털어놓았다. 해결책을 말하려는 순간 친구가 물었다. "너 혹시 T야?"',
    choices: [
      { label: '"많이 힘들었겠다"부터 말한다', effects: { social: 2, bond: 2 }, result: '친구는 "역시 F였구나"라며 웃었다. 나는 아직 내 유형을 모른다.' },
      { label: '"그래서 해결책은 세 가지야"', effects: { study: 1, social: -1 }, result: '친구는 한숨을 쉬었지만, 일주일 뒤 그중 두 번째 방법을 써 봤다고 했다.' }
    ] });
  E.push({ id: 'mm_shortform', title: '알고리즘의 늪', ageMin: 13, ageMax: 40, route: [], condition: {}, weight: 5, once: true,
    text: '"딱 하나만 보고 자야지." 짧은 영상을 넘기다 고개를 드니 새벽 세 시였다.',
    choices: [
      { label: '휴대폰을 거실에 두고 잔다', effects: { mental: 2, health: 1 }, result: '첫날은 손이 허전했다. 사흘째부터는 꿈을 꾸었다.' },
      { label: '이것도 공부라며 저장해 둔다', effects: { sense: 1, mental: -1 }, result: '저장한 영상은 412개가 되었다. 다시 본 건 하나도 없었다.' }
    ] });

  // ── 20대 ──
  E.push({ id: 'mm_potato_market', title: '감자마켓 거래', ageMin: 20, ageMax: 60, route: [], condition: {}, weight: 5, once: true,
    text: '중고 거래 앱 \'감자마켓\'에 안 쓰는 물건을 올렸다. 첫 메시지: "혹시 반값에 되나요? 지금 문 앞이에요."',
    choices: [
      { label: '정중하게 거절한다', effects: { money: 15, mental: 1 }, result: '이틀 뒤 제값에 팔렸다. 받는 사람이 귤 두 개를 덤으로 주고 갔다.' },
      { label: '귀찮아서 그냥 깎아 준다', effects: { money: 7, social: 1 }, result: '"감사합니다! 매너온도 올려 드릴게요." 내 온도가 0.1도 올랐다.' }
    ] });
  E.push({ id: 'mm_nospend', title: '무지출 챌린지', ageMin: 20, ageMax: 35, route: [], condition: {}, weight: 5, once: true,
    text: '월급날까지 일주일. 통장 잔고를 보고 \'무지출 챌린지\'를 선언했다. 친구들 단톡방에 인증하기로 했다.',
    choices: [
      { label: '도시락을 싸며 끝까지 버틴다', effects: { money: 30, mental: -1 }, result: '7일 성공. 마지막 날 축하한다며 친구가 치킨을 사 줬다. 엄밀히는 무지출이었다.' },
      { label: '사흘째 커피 한 잔에 무너진다', effects: { mental: 2, money: -1 }, result: '"이건 생존 지출"이라고 단톡방에 올렸다. 다들 이해해 줬다.' }
    ] });
  E.push({ id: 'mm_openrun', title: '오픈런', ageMin: 20, ageMax: 45, route: [], condition: {}, weight: 4, once: true,
    text: '한정판이 풀리는 날. 새벽 다섯 시, 백화점 앞 줄은 이미 골목을 돌아 있었다.',
    choices: [
      { label: '접이식 의자를 펴고 기다린다', effects: { money: -50, mental: 2, health: -1 }, result: '아홉 시 반, 문이 열리자마자 달렸다. 내 앞에서 품절됐다. 줄에서 사귄 친구는 남았다.' },
      { label: '줄을 보고 그냥 해장국을 먹으러 간다', effects: { mental: 2, health: 1 }, result: '해장국은 줄 없이 들어갔다. 오늘의 승자는 나였다.' }
    ] });
  E.push({ id: 'mm_wedding_gift', title: '축의금 얼마?', ageMin: 28, ageMax: 45, route: [], condition: {}, weight: 6, once: true,
    text: '대학 동기의 청첩장이 왔다. 연락은 3년 만이었다. 축의금 봉투를 앞에 두고 검색창에 "애매한 사이 축의금"을 쳤다.',
    choices: [
      { label: '식장에 가서 밥도 먹는다', effects: { money: -10, social: 2, bond: 1 }, result: '뷔페 갈비가 맛있었다. 신랑 신부가 "와 줘서 고맙다"며 진심으로 웃었다.' },
      { label: '못 가는 대신 봉투만 보낸다', effects: { money: -5 }, result: '계좌 이체 메모에 "결혼 축하해!"라고 썼다. 1분 만에 하트가 돌아왔다.' },
      { label: '정중히 축하 메시지만 보낸다', effects: { social: -1, mental: 1 }, result: '"고마워, 잘 지내!" 답장은 다정했다. 아마 서로 그게 편했을 것이다.' }
    ] });
  E.push({ id: 'mm_jeonse_hunt', title: '방 보러 가는 날', ageMin: 20, ageMax: 34, route: [], condition: { housing: ['monthly', 'parents'] }, weight: 5, once: true,
    text: '앱 사진 속 방은 넓고 환했다. 실제로 가 보니 광각 렌즈의 힘이었다. 중개사가 말했다. "이 가격엔 이게 최선이에요."',
    choices: [
      { label: '꼼꼼히 수압과 곰팡이를 본다', effects: { study: 1, mental: 1 }, result: '수압이 약했다. 다음 집을 보기로 했다. 그다음 집도, 그다음 집도.' },
      { label: '창밖 풍경에 홀려 계약을 고민한다', effects: { sense: 1, mental: -1 }, result: '창밖은 옆 건물 벽이었다. 사진은 정말 대단한 기술이다.' }
    ] });
  E.push({ id: 'mm_coin', title: '단톡방의 떡상 소식', ageMin: 20, ageMax: 55, route: [], condition: {}, weight: 4, once: true,
    text: '동창 단톡방에 누군가 수익률 캡처를 올렸다. "이거 아직 안 늦었다." 단톡방이 갑자기 활발해졌다.',
    choices: [
      { label: '남는 돈만 조금 넣어 본다', effects: { money: -100, mental: -1 }, result: '사흘 동안 하루 마흔 번 앱을 열었다. 넣은 돈의 절반이 사라졌다. 단톡방은 조용해졌다.' },
      { label: '"부러우면 지는 거다"라며 넘긴다', effects: { mental: 2 }, result: '한 달 뒤 그 친구가 단톡방에 올린 건 "다들 잘 지내지?"였다.' }
    ] });

  // ── 회사 ──
  E.push({ id: 'mm_earphone', title: '이어폰 한 쪽', ageMin: 30, ageMax: 59, route: [], condition: { jobKind: ['company', 'public'] }, weight: 5, once: true,
    text: '새로 온 신입이 이어폰을 한 쪽 끼고 일한다. 옆자리 선배가 내 눈치를 봤다. 내가 뭐라고 해야 하나?',
    choices: [
      { label: '일만 잘하면 됐다며 넘어간다', effects: { social: 1, mental: 1 }, result: '신입은 그 달 보고서를 제일 먼저 냈다. 집중할 때 음악을 듣는다고 했다.' },
      { label: '회의 때만 빼 달라고 부탁한다', effects: { social: 2 }, result: '"아, 몰랐어요!" 신입은 바로 고개를 끄덕였다. 말하면 되는 일이었다.' }
    ] });
  E.push({ id: 'mm_quiet_quit', title: '조용한 퇴사', ageMin: 26, ageMax: 45, route: [], condition: { jobKind: ['company'] }, weight: 5, once: true,
    text: '정시 퇴근, 맡은 일만, 회식은 1차까지. 누군가는 이걸 \'조용한 퇴사\'라고 불렀다. 팀장이 면담을 하자고 했다.',
    choices: [
      { label: '선을 지키는 이유를 솔직히 말한다', effects: { mental: 3, social: -1 }, result: '팀장은 한참 듣다가 "나도 그렇게 살 걸 그랬다"고 했다.' },
      { label: '다시 야근 모드로 돌아간다', effects: { mental: -3, social: 2 }, result: '평가는 올랐다. 저녁이 사라졌다.' }
    ] });
  E.push({ id: 'mm_ai_report', title: 'AI가 쓴 보고서', ageMin: 22, ageMax: 59, route: [], condition: { jobKind: ['company', 'public', 'medical'] }, weight: 5, once: true,
    text: '팀장이 말했다. "요즘 AI가 보고서 다 써 준다며? 이번 건 내일 아침까지 되지?"',
    choices: [
      { label: 'AI 초안을 받아 꼼꼼히 고친다', effects: { study: 2, mental: -1 }, result: '초안은 십 분 만에 나왔다. 틀린 숫자를 고치는 데 세 시간이 걸렸다.' },
      { label: '그대로 올린다', effects: { mental: 2, fame: -1 }, result: '보고서에 존재하지 않는 회의 날짜가 적혀 있었다. 그 주 회의 안건이 되었다.' }
    ] });
  // 회식 메뉴: 두 윗사람의 취향을 다 맞추는 답이 하나 있다. 한쪽만 맞추면 다음 날 다른 쪽에게 털린다
  E.push({ id: 'mm_dinner_small', title: '회식 장소 정하기', ageMin: 22, ageMax: 59, route: [], condition: { companySize: 'small' }, weight: 5, once: true,
    text: '이번 회식 장소를 막내인 내가 정하게 됐다. 사장님은 늘 "회식은 소고기지"라고 하고, 부장님은 점심마다 "요즘 회가 땡긴다"고 한다. 단톡방에 "장소 정해지면 공지해"가 올라왔다.',
    choices: [
      { label: '동네 한우집을 예약한다', effects: { mental: -4, social: 1 }, result: '사장님은 연신 "고기 잘 골랐네"였다. 다음 날 아침, 부장님이 내 자리로 와서 말했다. "회 먹고 싶다고 몇 번을 말했는데. 센스가 없어, 센스가." 오전 내내 결재가 반려됐다.' },
      { label: '바닷가 느낌 횟집을 예약한다', effects: { mental: -4, social: 1 }, result: '부장님은 소주잔을 세 번이나 채워 줬다. 다음 날 아침, 사장님이 지나가며 말했다. "회는 배가 안 차. 막내가 회사 사정을 너무 아는 거 아니야?" 그 말이 하루 종일 귀에 남았다.' },
      { label: '육회와 물회도 파는 한우집을 찾는다', effects: { social: 3, mental: 2 }, result: '사장님은 등심을, 부장님은 물회를 시켰다. 둘이 동시에 "여기 누가 찾았어?" 다음 날 단톡방에 "막내 센스 굿"이 올라왔다.' },
      { label: '점심 회식을 제안한다', effects: { mental: -2 }, result: '"점심에 무슨 회식이야." 둘이 처음으로 의견이 맞았다. 결국 저녁에, 둘이 고른 곳으로 갔다.' }
    ] });
  E.push({ id: 'mm_dinner_large', title: '회식 메뉴 투표', ageMin: 22, ageMax: 59, route: [], condition: { companySize: 'large' }, weight: 5, once: true,
    text: '팀 회식 장소를 정하는 투표를 내가 맡았다. 부장님은 "회식은 삼겹살에 2차는 노래방"이 신념이고, 과장님은 아이 하원 때문에 "늦어도 9시엔 나가야 해요"라고 했다.',
    choices: [
      { label: '삼겹살 1차, 노래방 2차로 공지한다', effects: { mental: -4, social: 1 }, result: '부장님은 노래방에서 18번을 두 번 불렀다. 다음 날 아침, 과장님이 조용히 메신저를 보냈다. "9시라고 했잖아요. 어제 하원 도우미 연장비만 3만원 나왔어요." 그 주 내 보고서는 과장님 손에서 세 번 돌아왔다.' },
      { label: '깔끔하게 점심 회식으로 한다', effects: { mental: -4, social: 1 }, result: '과장님은 엄지를 들어 줬다. 다음 날 아침 회의에서 부장님이 말했다. "요즘 애들은 회식도 점심에 하냐. 팀워크는 저녁에 생기는 거야." 회의가 40분 길어졌다.' },
      { label: '6시 반 삼겹살, 1차만 공지하고 8시 반에 정리한다', effects: { social: 3, mental: 2 }, result: '부장님은 삼겹살을 직접 구웠고, 과장님은 8시 40분에 웃으며 먼저 일어났다. 부장님이 말했다. "이번 회식 깔끔하네. 누가 짰어?"' },
      { label: '투표를 "아무거나"로 올린다', effects: { mental: -2 }, result: '"아무거나"가 1위를 했다. 결국 부장님이 정했다. 삼겹살, 그리고 노래방.' }
    ] });

  // ── 생활 ──
  E.push({ id: 'mm_noise', title: '위층의 쿵쿵', ageMin: 22, ageMax: 75, route: [], condition: { housing: ['monthly', 'jeonse', 'own'] }, weight: 5, once: true,
    text: '밤 열한 시, 천장에서 쿵쿵 소리가 났다. 사흘째였다. 엘리베이터에 붙은 \'층간소음 서로 배려해요\' 안내문이 오늘따라 크게 보였다.',
    choices: [
      { label: '손편지와 귤 한 봉지를 문고리에 건다', effects: { social: 2, mental: 1 }, result: '다음 날 답장이 왔다. "아이가 막 걷기 시작했어요. 매트를 더 깔게요." 함께 귤 사진이 왔다.' },
      { label: '관리사무소에 이야기한다', effects: { mental: 1 }, result: '소리는 줄었다. 엘리베이터에서 마주치면 서로 조금 어색했다.' },
      { label: '귀마개를 산다', effects: { mental: -1 }, result: '귀마개 사이로도 쿵, 쿵. 이사 갈 집을 검색하기 시작했다.' }
    ] });
  E.push({ id: 'mm_delivery_fee', title: '배달비', ageMin: 20, ageMax: 70, route: [], condition: {}, weight: 5, once: true,
    text: '떡볶이 한 그릇을 시키려는데 최소 주문 금액과 배달비를 더하니 두 그릇 값이었다.',
    choices: [
      { label: '두 그릇 시켜서 내일 아침도 해결한다', effects: { money: -3, mental: 1 }, result: '다음 날 아침, 식은 떡볶이는 이상하게 더 맛있었다.' },
      { label: '슬리퍼 신고 직접 포장하러 간다', effects: { health: 1, money: -1 }, result: '가게 사장님이 어묵 국물을 한 컵 더 챙겨 주었다.' }
    ] });
  E.push({ id: 'mm_subscriptions', title: '구독료 정리', ageMin: 25, ageMax: 65, route: [], condition: {}, weight: 4, once: true,
    text: '카드 명세서를 보다가 매달 나가는 구독료가 일곱 개라는 걸 알았다. 그중 셋은 무엇인지 기억도 나지 않았다.',
    choices: [
      { label: '하나만 남기고 다 해지한다', effects: { money: 60, mental: 1 }, result: '해지 버튼은 네 번째 메뉴 안에 숨어 있었다. 결국 찾아냈다.' },
      { label: '"언젠가 볼 거야"라며 둔다', effects: { money: -30 }, result: '언젠가는 오지 않았다. 구독료는 꼬박꼬박 왔다.' }
    ] });
  E.push({ id: 'mm_holiday_talk', title: '명절 잔소리', ageMin: 20, ageMax: 45, route: [], condition: {}, weight: 6, once: true,
    text: '명절 친척 모임. 전을 부치던 큰어머니가 물었다. "취업은? 결혼은? 애는?" 질문이 순서대로 왔다.',
    choices: [
      { label: '웃으며 질문으로 받아친다', effects: { social: 2 }, revealTalent: 'speech', result: '"큰어머니는 요즘 건강 어떠세요?" 화제가 무릎 관절로 넘어갔다. 한 시간 동안.' },
      { label: '설거지를 자청해 부엌으로 피한다', effects: { bond: 2, mental: 1 }, result: '부엌에는 이미 사촌 셋이 피신해 있었다. 우리는 말없이 고개를 끄덕였다.' }
    ] });
  E.push({ id: 'mm_owoonwan', title: '오운완', ageMin: 18, ageMax: 50, route: [], condition: {}, weight: 5, once: true,
    text: '헬스장 1년 회원권을 끊었다. 첫날 \'오늘 운동 완료\' 사진을 올렸다. 좋아요가 스물세 개 달렸다.',
    choices: [
      { label: '석 달 동안 매일 인증한다', effects: { health: 3, mental: 1 }, result: '석 달째, 인증을 잊은 날도 몸은 헬스장에 가 있었다.' },
      { label: '두 번째 인증은 오지 않았다', effects: { money: -40, mental: -1 }, result: '회원권 기부 천사가 되었다. 헬스장 사장님만 웃었다.' }
    ] });
  E.push({ id: 'mm_kiosk', title: '키오스크 앞에서', ageMin: 62, ageMax: 95, route: [], condition: {}, weight: 6, once: true,
    text: '단골 국숫집에 사람 대신 주문 기계가 생겼다. 화면 속 버튼이 자꾸 다음 장으로 넘어갔다. 뒤에 줄이 생겼다.',
    choices: [
      { label: '뒤에 선 학생에게 도움을 청한다', effects: { social: 2, mental: 1 }, result: '학생이 천천히 알려 주었다. "다음엔 혼자 하실 수 있어요." 다음엔 정말 혼자 했다.' },
      { label: '주민센터 디지털 교실에 등록한다', effects: { study: 2, social: 1 }, result: '석 달 뒤, 손주에게 영상 통화를 먼저 걸었다.' }
    ] });
})(window.GAME_DATA.events);
