// 작곡가가 되는 길과 작곡가의 생활 (v1.46). 예전엔 연습생·아이돌의 전향으로만 될 수 있었고 전용 이벤트가 없었다.
// - 들어가는 길: 방에서 혼자 만든 데모(demo) · 밴드의 자작곡(band). 출신은 플래그 cpFrom. 연습생·아이돌 출신은 musicTrainee.
// - 데모·밴드 출신은 무명(unknown)으로 시작해 3년마다 '첫 타이틀곡' 판정 (방송인·배우의 무명과 같은 규칙, events_showbiz.js)
// - 이어지는 이야기: 곡을 통째로 넘기면 5년 뒤부터 '온 거리에 나오는 노래', 빠진 이름을 넘어가면 3년 뒤부터 '다시 온 그 회사'
// - 금액·목표치는 모두 게임 값. 실제 곡·가사·가수·회사는 쓰지 않는다 (14장 규칙 5·8).
(function (E) {
  const FREE = window.GAME_DATA.freeAdult;   // 아직 다른 길에 묶이지 않은 어른 (events_showbiz.js)
  const ADULT = [{ gender: 'f' }, { gender: 'm', flags: { has: ['served'] } }];
  const rookie = from => ({ musicStage: 'composer', setFlag: { cpFrom: from, unknown: true }, setFlagAge: { breakAt: 3 }, effects: { mental: 4, sense: 2 } });

  // ── 들어가는 길 ──
  const entry = (id, title, text, choices, who) => E.push({ id, title, ageMin: 21, ageMax: 33, route: [], weight: 20, once: true, text, choices,
    condition: Object.assign({}, FREE, { anyOf: ADULT.flatMap(a => who.map(w => Object.assign({}, a, w))) }) });
  entry('sg_demo', '이불 속에서 만든 노래',
    '자정부터 두 시까지, 노트북으로 혼자 노래를 만들었다. 폴더에 서른 곡이 모였다. 어느 날 "데모곡을 받습니다"라는 글을 보았다.', [
      { label: '가장 좋은 세 곡을 보낸다', check: { id: 'check_demo',
          onSuccess: Object.assign({ result: '두 달 뒤 답장이 왔다. "두 번째 곡, 혹시 다른 사람에게도 보내셨나요?" 아니라고 답하는 데 3초가 걸렸다.' }, rookie('demo')),
          onFail: { effects: { mental: -2 }, result: '메일 옆의 숫자 1이 사라졌다. 답장은 오지 않았다.' } } },
      { label: '인터넷에 무료로 올린다', effects: { sense: 2, mental: 2 }, result: '재생 수는 열한 번이었다. 그중 여덟 번은 나였고, 세 번은 누구인지 지금도 궁금하다.' }
    ], [{ hiddenTalent: ['pitch'] }, { sense: { min: 55 } }]);
  entry('sg_band', '친구의 밴드',
    '친구의 밴드에서 건반이 비었다고 했다. 합주실에 가 보니 다들 남의 노래만 하고 있었다. "우리 노래는 없어?" 세 명이 나를 보았다.', [
      { label: '밴드의 노래를 쓴다', check: { id: 'check_band',
          onSuccess: Object.assign({ result: '작은 공연장에서 처음 우리 노래를 했다. 2절부터 앞줄이 따라 불렀다. 쓴 사람을 찾는 연락이 왔다.' }, rookie('band')),
          onFail: { effects: { bond: 2, mental: -1 }, result: '관객은 다섯 명이었고 모두 친구였다. 뒤풀이는 즐거웠다.' } } },
      { label: '공연 날 짐만 날라 준다', effects: { bond: 3, health: 1 }, result: '앰프는 무거웠다. 맨 앞에서 제일 크게 소리를 질렀다.' }
    ], [{ hiddenTalent: ['pitch'], social: { min: 35 } }, { sense: { min: 45 }, social: { min: 45 } }]);
  // '음악 활동' 계획을 고른 청년에게는 반드시 한 번
  E.push({ id: 'sg_plan', title: '부르는 사람과 쓰는 사람', ageMin: 22, ageMax: 29, route: [], forced: true, weight: 1, once: true,
    condition: Object.assign({}, FREE, { plan: ['yo_music'], anyOf: ADULT }),
    text: '합주실 사장님이 말했다. "너는 부를 때보다 만들 때 표정이 좋더라." 그러고 보니 남의 노래를 연습하다가 자꾸 다른 가락을 붙이고 있었다.',
    choices: [
      { label: '혼자 데모곡을 만들어 보낸다', check: { id: 'check_demo',
          onSuccess: Object.assign({ result: '서른 군데에 보냈고 한 군데에서 답장이 왔다. 한 군데면 충분했다.' }, rookie('demo')),
          onFail: { effects: { mental: -3 }, result: '서른 군데에 보냈다. 자동 응답 메일 두 통이 왔다.' } } },
      { label: '밴드를 모아 우리 노래를 한다', check: { id: 'check_band',
          onSuccess: Object.assign({ result: '드러머가 구한 승합차를 타고 첫 공연을 갔다. 노래는 내가 썼고 길은 모두 함께 잃었다.' }, rookie('band')),
          onFail: { effects: { bond: 1, mental: -2 }, result: '베이스가 취직했고 다음 달에 기타가 이사했다. 노래 네 곡이 남았다.' } } },
      { label: '지금처럼 취미로 즐긴다', effects: { mental: 2, sense: 1 }, result: '만든 노래는 친구 생일마다 한 곡씩 선물했다.' }
    ] });

  // ── 무명: 3년마다 타이틀곡의 기회가 온다 ──
  const AGAIN = { breakAt: 3 };
  E.push({ id: 'sg_break', title: '첫 타이틀곡', ageMin: 20, ageMax: 68, route: ['music'], forced: true, weight: 1, once: false,
    condition: { musicStage: ['composer'], ageReached: 'breakAt', flags: { has: ['unknown'], not: ['inService'] } },
    text: ['새 앨범의 타이틀곡을 공개 모집한다는 연락이 왔다. 지금까지 팔린 내 곡은 모두 앨범의 여섯 번째쯤에 있었다.',
      '또 한 번 타이틀곡 모집이 열렸다. 지난번 탈락 메일은 지우지 않고 남겨 두었다.',
      '담당자가 바뀌었다며 처음 뵙겠다는 메일이 왔다. 나는 세 번째 담당자에게 인사했다. 타이틀곡 자리는 이번에도 하나였다.'],
    choices: [
      { label: '석 달을 들여 한 곡에 건다', setFlagAge: AGAIN, check: { id: 'check_compose',
          onSuccess: { setFlag: { unknown: false }, effects: { fame: 10, mental: 6 }, milestone: { icon: '🎼', text: '처음으로 타이틀곡을 썼다' }, result: '발매일 자정, 곡 정보를 눌러 보았다. 작곡 칸에 내 이름이 있었다. 새로고침해도 있었다.' },
          onFail: { effects: { mental: -3 }, result: '"수록곡으로는 어떠세요?" 이번에도 여섯 번째였다.' } } },
      { label: '행사 음악을 맡으며 버틴다 (400만원)', setFlagAge: AGAIN, effects: { money: 400, sense: 1 }, result: '체육대회 입장곡과 세탁소 개업 음악을 만들었다. 세탁소 사장님은 눈물을 글썽였다.' },
      { label: '여기까지 하고 다른 일을 찾는다', changeRoute: 'survival', setFlag: { unknown: false }, effects: { mental: -2 }, result: '건반을 중고로 팔았다. 사러 온 학생에게 전원 켜는 법을 오래 설명했다.' }
    ] });

  // ── 공통 ──
  // KNOWN: 이름난 뒤에만
  const KNOWN = ['sg_camp', 'sg_similar', 'sg_store', 'sg_fourteen', 'sg_award', 'sg_school_song', 'sg_remake', 'sg_assistant'];
  const add = (id, title, ageMin, ageMax, weight, text, choices, cond, forced) => E.push({ id, title, ageMin, ageMax, route: ['music'], weight, forced: !!forced, once: true, text, choices,
    condition: Object.assign({ musicStage: ['composer'], flags: { not: KNOWN.includes(id) ? ['inService', 'unknown'] : ['inService'] } }, cond) });

  add('sg_deadline', '마감 여섯 시간 전', 20, 60, 16,
    '밤 12시에 전화가 왔다. 내일 아침 6시까지 한 곡이 필요하다고 했다. 원래 있던 곡이 빠졌다는 말만 있고 이유는 없었다.', [
      { label: '밤을 새워 쓴다', check: { id: 'check_compose',
          onSuccess: { effects: { fame: 3, money: 300, health: -1 }, result: '5시 52분에 보냈다. 6시 1분에 답이 왔다. "이게 왜 이제 나왔죠?"' },
          onFail: { effects: { health: -2, mental: -2 }, result: '5시 50분에 보냈다. 9시에 원래 곡으로 가기로 했다는 연락이 왔다.' } } },
      { label: '묵혀 둔 곡을 꺼내 다듬는다', effects: { money: 200, sense: 1 }, result: '예전에 떨어진 곡이었다. 아무도 기억하지 못했고 나도 말하지 않았다.' },
      { label: '"여섯 시간으로는 못 씁니다"라고 한다', effects: { mental: 2, health: 1 }, result: '전화기 너머가 잠깐 조용했다. 그다음부터는 사흘 전에 전화가 왔다.' }
    ]);
  add('sg_no_reply', '읽음', 20, 45, 16,
    '보낸 곡의 파일을 상대가 열어 본 시각까지 알 수 있는 서비스가 있었다. 어젯밤 11시 4분, 재생 시간 9초. 노래는 11초부터 시작한다.', [
      { label: '첫 3초에 후렴을 넣는다', effects: { sense: 1, fame: 2 }, result: '다음 곡은 47초 동안 재생되었다. 장족의 발전이었다.' },
      { label: '다시 들어 달라고 짧게 쓴다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 3, social: 2 }, result: '"11초부터 들어 주세요." 답장이 왔다. "안 들었으면 큰일 날 뻔했네요."' },
          onFail: { effects: { mental: -2 }, result: '이번에는 6초였다.' } } },
      { label: '그 서비스를 해지한다', effects: { mental: 4 }, result: '모르는 편이 더 잘 써졌다. 한 달에 만 원도 아꼈다.' }
    ]);
  add('sg_guide', '가이드 보컬', 20, 50, 13,
    '가수에게 들려줄 견본을 불러 줄 사람이 필요했다. 녹음하러 온 사람은 실제 가수보다 이 노래를 더 잘 불렀다. 하지만 발매될 음반에 그 목소리는 들어가지 않는다.', [
      { label: '코러스로라도 목소리를 남기자고 한다', check: { id: 'check_cast',
          onSuccess: { effects: { bond: 4, fame: 1 }, result: '후렴 뒤에 그 목소리가 얇게 깔렸다. 크레딧에 이름도 올랐다.' },
          onFail: { effects: { bond: 2, mental: -1 }, result: '회사는 어렵다고 했다. 그 사람은 익숙하다는 듯 웃었다.' } } },
      { label: '약속보다 넉넉하게 드린다 (50만원)', effects: { money: -50, bond: 4 }, result: '봉투를 받은 사람이 액수를 두 번 확인했다. 그 뒤로 내 곡을 가장 먼저 불러 주었다.' },
      { label: '그 목소리에 맞는 곡을 따로 쓴다', effects: { sense: 3, bond: 2 }, result: '아무도 주문하지 않은 곡이었다. 그해에 쓴 것 중 제일 좋았다.' }
    ]);
  add('sg_royalty', '첫 저작권료', 20, 46, 18,
    '저작권료가 처음 들어왔다. 4,120원이었다. 명세서는 여섯 장이었다.', [
      { label: '명세서를 액자에 넣는다', effects: { mental: 4, money: -2 }, result: '액자가 저작권료보다 비쌌다. 작업실 벽 한가운데에 걸었다.' },
      { label: '명세서를 끝까지 읽어 본다', effects: { study: 3 }, result: '어디에서 몇 번 나왔는지가 줄마다 적혀 있었다. 어느 노래방에서 누군가 세 번 불렀다.' },
      { label: '그 돈으로 국수를 사 먹는다', effects: { mental: 3, health: 1 }, result: '내가 만든 노래가 사 준 첫 끼였다. 국물까지 다 마셨다.' }
    ]);
  add('sg_buyout', '한 번에 다 드릴게요', 21, 50, 18,
    '제작사가 곡의 권리를 통째로 사겠다고 했다. 지금 1,000만원을 주고, 대신 앞으로 노래가 얼마나 나오든 더는 받지 않는 조건이었다. 통장이 얇은 달이었다.', [
      { label: '넘긴다 (1,000만원)', setFlagAge: { songSold: 5 }, effects: { money: 1000, mental: -1 }, result: '도장을 찍었다. 통장은 든든했고, 파일 이름 옆에 "넘김"이라고 적어 두었다.' },
      { label: '나눠 받는 계약을 제안한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 400, fame: 2, mental: 3 }, result: '지금 400만원, 나머지는 나오는 만큼. 계약서가 두 장에서 다섯 장으로 늘었다.' },
          onFail: { effects: { mental: -2 }, result: '제작사는 다른 곡을 샀다. 내 곡은 내 폴더에 남았다.' } } },
      { label: '팔지 않는다', effects: { mental: 2, sense: 1 }, result: '그 달은 행사 음악으로 메웠다. 곡은 2년 뒤 다른 가수의 앨범에 실렸다.' }
    ]);
  add('sg_buyout_after', '온 거리에 나오는 노래', 25, 68, 50,
    '예전에 통째로 넘긴 노래가 광고에 쓰이더니 온 거리에서 나왔다. 카페에서도, 택시에서도, 옆집 벽 너머에서도. 내 통장에는 아무 일도 없었다.', [
      { label: '추가 보상을 정중히 요청한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 1500, mental: 4 }, result: '의무는 없지만 그러는 게 맞겠다는 답이 왔다. 새 곡 계약서도 함께 왔는데, 이번에는 나눠 받는 조건이었다.' },
          onFail: { effects: { mental: -3 }, result: '계약서 사본이 답장으로 왔다. 내 도장이 선명했다.' } } },
      { label: '"그 노래 제가 썼어요"라고 알리기 시작한다', effects: { fame: 5, mental: 1 }, result: '믿는 사람이 절반이었다. 그 절반 중에서 의뢰가 세 건 들어왔다.' },
      { label: '따라 흥얼거리며 지나간다', effects: { mental: 3, bond: 1 }, result: '횡단보도에서 아이가 그 노래를 불렀다. 2절 음을 틀리길래 작게 고쳐 불러 주었다.' }
    ], { ageReached: 'songSold' });
  add('sg_credit', '빠진 이름', 21, 55, 16,
    '셋이서 함께 쓴 곡이 발매되었다. 작곡 칸에는 두 명의 이름만 있었다. 후렴은 내가 썼다.', [
      { label: '작업 파일의 날짜를 모아 보낸다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 3, mental: 4 }, result: '후렴이 처음 나온 새벽 3시의 파일이 있었다. 사흘 뒤 세 번째 이름이 올라왔다.' },
          onFail: { effects: { mental: -3 }, result: '파일은 컴퓨터를 바꿀 때 사라졌다. 회사는 확인해 보겠다고 했고, 아직 확인하고 있다.' } } },
      { label: '두 사람에게 먼저 물어본다', effects: { bond: 3, social: 2 }, result: '한 명은 몰랐다고 했고 한 명은 말이 없었다. 다음 달 정정된 이름이 조용히 올라왔다.' },
      { label: '다음 일을 생각해 넘어간다', setFlagAge: { creditGap: 3 }, effects: { money: 200, mental: -4 }, result: '"다음에 꼭 챙겨 드릴게요." 다음이 언제인지는 적혀 있지 않았다.' }
    ]);
  add('sg_credit_again', '다시 온 그 회사', 24, 64, 50,
    '이름을 빼고 곡을 냈던 회사에서 다시 연락이 왔다. 이번에는 신인 작곡가 한 명과 함께 써 달라고 했다. 계약서에 신인의 이름은 없었다.', [
      { label: '이름을 먼저 적자고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { bond: 5, fame: 3, mental: 4 }, result: '계약서에 세 사람의 이름이 들어갔다. 예전 그 곡의 정보도 함께 고쳐졌다.' },
          onFail: { effects: { mental: 2 }, result: '회사는 전례가 없다고 했다. 나는 그래서 왔다고 하고 일어났다.' } } },
      { label: '신인에게 내 이야기를 들려준다', effects: { bond: 5, mental: 2 }, result: '신인은 그날부터 작업 파일마다 날짜를 적었다. 나도 그때부터 그렇게 했다.' },
      { label: '조용히 맡는다 (500만원)', effects: { money: 500, mental: -4, bond: -2 }, result: '발매된 곡의 정보를 열지 않았다. 신인에게서 "괜찮아요"라는 문자가 왔다.' }
    ], { ageReached: 'creditGap' });
  add('sg_lyricist', '세 글자', 22, 60, 14,
    '작사가가 후렴의 음 하나를 늘려 달라고 했다. 넣고 싶은 말이 네 글자인데 음이 세 개뿐이었다. 나는 음을 늘리면 노래가 무너진다고 했다. 둘 다 새벽 두 시였다.', [
      { label: '음을 늘려 본다', effects: { sense: 2, bond: 3 }, result: '무너지지 않았다. 오히려 거기서 사람들이 숨을 멈췄다.' },
      { label: '세 글자로 된 다른 말을 함께 찾는다', check: { id: 'check_compose',
          onSuccess: { effects: { fame: 3, bond: 3 }, result: '새벽 네 시에 둘이 동시에 같은 말을 했다. 그 세 글자가 노래의 제목이 되었다.' },
          onFail: { effects: { mental: -1, health: -1 }, result: '후보를 예순 개 적었다. 해가 떴고 결국 "라라라"가 되었다.' } } },
      { label: '각자 자고 낮에 다시 만난다', effects: { health: 2, bond: 1 }, result: '낮에 들으니 둘 다 맞았고 둘 다 조금씩 틀렸다.' }
    ]);
  add('sg_jingle', '12초', 22, 62, 14,
    '라면 광고 음악을 맡았다. 길이는 12초. 요청서에는 이렇게 적혀 있었다. "따뜻하면서 시원하고, 추억이 있지만 새롭게."', [
      { label: '진짜 라면을 끓이며 쓴다 (500만원)', effects: { money: 500, sense: 1, health: -1 }, result: '물 끓는 소리에서 박자를 따왔다. 일주일 동안 라면 열아홉 봉지를 먹었다.' },
      { label: '서로 다른 열 곡을 보낸다', check: { id: 'check_compose',
          onSuccess: { effects: { money: 900, fame: 4 }, result: '제일 장난으로 만든 아홉 번째가 뽑혔다. 동네 아이들이 그 12초를 부르며 지나갔다.' },
          onFail: { effects: { money: 200, mental: -2 }, result: '"1번의 따뜻함과 7번의 시원함을 합쳐 주세요." 합쳤더니 미지근했다.' } } },
      { label: '무슨 뜻인지 만나서 묻는다', effects: { money: 400, social: 2 }, result: '담당자도 몰랐다. 둘이 한참 웃고 나서 그냥 맛있게 들리는 쪽으로 정했다.' }
    ]);
  add('sg_drama', '대사 뒤의 음악', 24, 64, 14,
    '드라마 음악을 맡았다. 이별 장면에 넣을 곡을 보냈더니 감독이 물었다. "좋은데요, 음악이 배우보다 먼저 울어요."', [
      { label: '음을 절반으로 덜어 낸다', effects: { sense: 4 }, result: '피아노 다섯 음만 남았다. 방송 날, 사람들은 음악이 있었는지도 몰랐다. 잘된 것이었다.' },
      { label: '음악 없이 가자고 한다', effects: { mental: 2, social: 2 }, result: '작곡가가 침묵을 제안한 것은 처음이라고 했다. 그 회차의 시청자 게시판이 조용히 뒤집혔다.' },
      { label: '원래 곡을 끝까지 설득한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 4, money: 500 }, result: '방송이 끝나고 제목을 묻는 글이 줄을 이었다. 감독이 먼저 전화했다. "제가 졌습니다."' },
          onFail: { effects: { mental: -2 }, result: '편집본에서 내 음악은 문이 닫히는 소리와 함께 끝났다.' } } }
    ]);
  add('sg_ai', '3초 만에 나온 노래', 30, 66, 15,
    '의뢰인이 인공지능으로 만든 노래를 들려주었다. "3초 만에 이렇게 나오더라고요. 이걸 조금만 사람처럼 고쳐 주실 수 있어요? 반값에요."', [
      { label: '고치는 대신 처음부터 쓰겠다고 한다', check: { id: 'check_compose',
          onSuccess: { effects: { money: 600, fame: 3, mental: 3 }, result: '두 곡을 나란히 들은 의뢰인이 한참 말이 없었다. "왜 이쪽만 또 듣고 싶죠?"' },
          onFail: { effects: { mental: -3 }, result: '"솔직히 차이를 잘 모르겠어요." 의뢰인은 미안해하며 말했다.' } } },
      { label: '반값에 고친다 (300만원)', effects: { money: 300, mental: -2 }, result: '어디가 어색한지 찾는 데 사흘이 걸렸다. 새로 쓰는 것보다 오래였다.' },
      { label: '나도 도구로 써 본다', effects: { study: 3, sense: 1 }, result: '백 곡을 뽑아 한 마디를 건졌다. 나머지 예순네 마디는 내가 썼다.' }
    ]);
  add('sg_camp', '일주일의 합숙', 25, 55, 14,
    '여러 나라의 작곡가가 모여 일주일 동안 곡을 쓰는 자리에 초대받았다. 방마다 세 명씩, 하루에 한 곡. 첫날 같은 방 사람들과는 "안녕하세요" 말고 통하는 말이 없었다.', [
      { label: '말 대신 건반부터 누른다', check: { id: 'check_compose',
          onSuccess: { effects: { fame: 5, social: 2 }, milestone: { icon: '🌏', text: '여러 나라의 작곡가와 함께 쓴 곡이 나왔다' }, result: '코드 네 개 만에 셋이 동시에 고개를 끄덕였다. 그 곡은 바다 건너 가수가 불렀다.' },
          onFail: { effects: { mental: -1, social: 1 }, result: '일곱 곡을 썼고 일곱 곡 모두 채택되지 않았다. 다음 해에도 만나자고 손짓으로 약속했다.' } } },
      { label: '저녁마다 밥을 해서 나눈다', effects: { bond: 4, social: 3 }, result: '김치볶음밥이 공용어가 되었다. 마지막 날 세 나라 말로 된 조리법이 벽에 붙었다.' },
      { label: '남의 방을 돌며 배운다', effects: { study: 2, sense: 3 }, result: '어떤 사람은 청소기 소리로 시작했고 어떤 사람은 울면서 시작했다. 공책 한 권이 찼다.' }
    ]);
  add('sg_similar', '비슷하다는 글', 24, 62, 16,
    '새로 나온 내 곡이 다른 노래와 비슷하다는 글이 올라왔다. 둘을 이어 붙인 영상까지 있었다. 나는 그 노래를 들어 본 적이 없었다. 들어 보니, 네 마디가 정말 비슷했다.', [
      { label: '만든 과정을 모두 공개한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 3, mental: 2 }, result: '첫 메모부터 마지막 파일까지 열아홉 개를 올렸다. 처음 글을 쓴 사람이 사과문을 붙였다.' },
          onFail: { effects: { fame: -3, mental: -4 }, result: '설명이 길어질수록 변명처럼 들렸다. 사람들은 이어 붙인 영상만 기억했다.' } } },
      { label: '상대 작곡가에게 직접 연락한다', effects: { social: 3, mental: 1 }, result: '"저도 그 네 마디는 다른 데서 들은 것 같아요." 둘이 이름을 나란히 올리기로 했다.' },
      { label: '그 네 마디를 다시 쓴다', effects: { sense: 2, money: -200, mental: -1 }, result: '고친 판이 다시 나왔다. 처음 것보다 나았다는 사실이 조금 분했다.' }
    ]);
  add('sg_store', '편의점의 내 노래', 23, 60, 16,
    '새벽에 물을 사러 간 편의점에서 내가 쓴 노래가 나왔다. 계산하던 사람이 후렴을 작게 따라 불렀다. 나는 물 하나를 들고 계산대 앞에 서 있었다.', [
      { label: '"이 노래 좋아하세요?" 하고 묻는다', effects: { mental: 4, bond: 1 }, result: '"하루에 마흔 번 나와서요." 좋아한다는 말인지는 끝내 알 수 없었다.' },
      { label: '노래가 끝날 때까지 물건을 고른다', effects: { mental: 4, money: -2 }, result: '3분 40초 동안 과자 여섯 봉지를 골랐다. 마지막 화음까지 듣고 나왔다.' },
      { label: '작업실로 돌아가 다음 곡을 쓴다', effects: { sense: 3, health: -1 }, result: '새벽에 일하는 사람이 마흔 번 들어도 괜찮을 노래를 쓰고 싶었다.' }
    ]);
  add('sg_fourteen', '최종_진짜최종_14', 24, 58, 15,
    '타이틀곡을 열네 번째 고치고 있었다. 파일 이름은 "최종_진짜최종_14"였다. 이번 의견은 이랬다. "다 좋은데 혹시 1번이 남아 있나요?"', [
      { label: '1번을 그대로 보낸다', effects: { mental: 2, fame: 3 }, result: '"이거예요! 많이 좋아졌네요." 나는 고맙다고 답했다.' },
      { label: '1번과 14번의 좋은 곳을 합친다', check: { id: 'check_compose',
          onSuccess: { effects: { fame: 5, sense: 1 }, result: '15번이 나왔다. 회의실에서 아무도 말을 하지 않았고, 그대로 발매되었다.' },
          onFail: { effects: { mental: -2, health: -1 }, result: '22번까지 갔다. 발매된 것은 1번이었다.' } } },
      { label: '고치는 횟수를 계약서에 적자고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { mental: 4, money: 200 }, result: '"수정은 세 번까지." 그 한 줄이 생기자 첫 의견부터 또렷해졌다.' },
          onFail: { effects: { mental: -1 }, result: '"에이, 서로 믿고 하는 일인데." 15번 파일을 만들었다.' } } }
    ]);
  add('sg_tinnitus', '없는 소리', 32, 62, 14,
    '조용한 밤인데 높은 소리가 들렸다. 건반을 짚어 보니 거의 "시"였다. 작업실의 전원을 다 꺼도 소리는 꺼지지 않았다.', [
      { label: '이비인후과에 간다 (30만원)', effects: { money: -30, health: 3, mental: 1 }, result: '의사는 헤드폰 시간을 절반으로 줄이라고 했다. 소리는 작아졌고, 스피커로 듣는 법을 다시 배웠다.' },
      { label: '그 음에 맞춰 곡을 쓴다', effects: { sense: 4, health: -2 }, result: '내내 "시"가 깔린 곡이 나왔다. 듣는 사람마다 이상하게 밤 같다고 했다. 이튿날 병원을 예약했다.' },
      { label: '한 달 동안 작업을 쉰다', effects: { health: 2, mental: 3, money: -200 }, result: '새소리와 물소리를 들었다. 쉬는 동안 떠오른 가락은 공책에 손으로 적었다.' }
    ]);
  add('sg_noise', '아랫집의 메모', 21, 56, 12,
    '문 앞에 메모가 붙어 있었다. "밤마다 같은 부분이 백 번 들립니다. 노래는 좋은데 그다음이 궁금해서 잠이 안 와요."', [
      { label: '완성된 곡과 귤을 들고 내려간다', effects: { bond: 4, mental: 2, money: -2 }, result: '아랫집 사람은 현관에서 끝까지 들었다. "아, 이렇게 끝나는구나." 그날 푹 잤다고 했다.' },
      { label: '방음 공사를 한다 (300만원)', effects: { money: -300, mental: 3 }, result: '벽이 10센티미터 두꺼워졌다. 세상에서 가장 조용한 방이 생겼고, 처음 며칠은 오히려 아무것도 못 썼다.' },
      { label: '밤에는 헤드폰만 쓴다', effects: { health: -1, bond: 2 }, result: '다음 메모는 짧았다. "감사합니다. 그런데 그 노래 어떻게 됐어요?"' }
    ]);
  add('sg_award', '작곡가상', 27, 66, 14,
    '한 해의 좋은 노래를 뽑는 시상식에 후보로 올랐다. 생중계 안내문에 작곡가상은 광고 시간에 시상한다고 적혀 있었다.', [
      { label: '소감을 외워 간다', check: { id: 'check_compose_award',
          onSuccess: { effects: { fame: 8, mental: 6 }, milestone: { icon: '🏆', text: '작곡가상을 받았다' }, result: '화면에는 치약 광고가 나가고 있었다. 객석의 박수는 그보다 훨씬 컸다.' },
          onFail: { effects: { mental: -1, bond: 2 }, result: '다른 이름이 불렸다. 나도 좋아하는 곡이었다. 소감은 주머니 속에서 접혔다.' } } },
      { label: '시상을 방송에 넣어 달라고 건의한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 4, bond: 4 }, result: '여러 작곡가가 함께 이름을 적었다. 그해부터 작곡가상이 방송에 나갔다.' },
          onFail: { effects: { mental: -1, bond: 2 }, result: '"내년에 검토하겠습니다." 대기실의 작곡가들이 내 어깨를 한 번씩 두드렸다.' } } },
      { label: '집에서 국을 끓이며 본다', effects: { mental: 3, health: 1 }, result: '광고가 나올 때마다 휴대폰을 확인했다. 국이 조금 졸았다.' }
    ]);
  add('sg_wedding', '세상에 한 번 나올 노래', 25, 50, 13,
    '오래된 친구가 결혼식 축가를 부탁했다. "네가 쓴 걸로." 예산을 묻자 친구가 말했다. "뷔페."', [
      { label: '두 사람의 이야기로 한 곡을 쓴다', effects: { bond: 5, sense: 2 }, result: '둘이 처음 만난 버스 번호를 2절에 넣었다. 신부와 신랑이 동시에 울고 하객들은 버스 번호를 궁금해했다.' },
      { label: '직접 부르기까지 한다', check: { id: 'check_cast',
          onSuccess: { effects: { bond: 6, mental: 2 }, result: '노래를 잘하지는 못했다. 그래서 다들 끝까지 귀를 기울였다.' },
          onFail: { effects: { bond: 3, mental: -2 }, result: '첫 음을 너무 높게 잡았다. 2절부터 하객들이 함께 불러 구해 주었다.' } } },
      { label: '잘 아는 곡을 편곡해 준다', effects: { bond: 3, mental: 1 }, result: '뷔페를 세 접시 먹었다. 친구는 곡보다 그 이야기를 더 오래 했다.' }
    ]);
  add('sg_kid_song', '우리 집 노래', 26, 56, 40,
    '아이가 양치할 때마다 제멋대로 만든 노래를 불렀다. 박자가 매번 달랐다. 그런데 하루 종일 그 노래가 내 머리에서 떠나지 않았다.', [
      { label: '아이를 공동 작곡가로 올린다', effects: { bond: 5, fame: 2 }, milestone: { icon: '🪥', text: '아이와 함께 쓴 노래를 냈다' }, result: '아이는 첫 저작권료로 젤리를 샀다. 양치를 두 번 했다.' },
      { label: '고치지 않고 그대로 녹음해 둔다', effects: { bond: 4, mental: 4 }, result: '파일 이름은 "양치_원본"이다. 내가 가진 것 중 하나뿐인, 수정한 적 없는 파일이다.' },
      { label: '박자를 가르쳐 준다', effects: { bond: 1, study: 1 }, result: '아이는 박자를 배웠고 노래는 조금 평범해졌다. 다음 날 아이가 다시 제멋대로 불러서 마음이 놓였다.' }
    ], { kidAge: [4, 11] });
  add('sg_mother_hum', '어머니의 콧노래', 24, 55, 14,
    '어머니가 나물을 다듬으며 콧노래를 불렀다. 처음 듣는 가락이었다. 무슨 노래냐고 묻자 어머니는 손을 멈췄다. "내가 방금 노래를 불렀니?"', [
      { label: '그 가락을 받아 적는다', check: { id: 'check_compose',
          onSuccess: { effects: { sense: 2, bond: 5, fame: 2 }, milestone: { icon: '🥬', text: '어머니의 콧노래로 곡을 썼다' }, result: '작곡 칸에 어머니의 이름을 함께 올렸다. 어머니는 이웃들에게 자기 노래라고 했고, 맞는 말이었다.' },
          onFail: { effects: { bond: 3 }, result: '적고 나서 들려드리자 어머니가 고개를 갸웃했다. "이게 아닌데." 원래 가락은 다시 나오지 않았다.' } } },
      { label: '옆에 앉아 함께 나물을 다듬는다', effects: { bond: 5, mental: 2 }, result: '콧노래는 끊겼다가 이어졌다. 그날 저녁 나물은 유난히 길이가 들쭉날쭉했다.' },
      { label: '젊었을 때 좋아한 노래를 여쭤본다', effects: { bond: 4, sense: 2 }, result: '어머니는 세 곡을 끝까지 기억하고 있었다. 가사를 한 군데도 틀리지 않았다.' }
    ], { motherHome: true });
  add('sg_modern', '요즘 소리', 40, 60, 16,
    '스물세 살 담당자가 조심스럽게 말했다. "작곡가님 곡은 정말 좋은데요, 뭐랄까… 저희 큰이모가 좋아하실 것 같아요."', [
      { label: '요즘 노래 백 곡을 듣는다', effects: { study: 3, sense: 1, health: -1 }, result: '서른 번째쯤에서 귀가 열렸다. 일흔 번째에서는 울었다. 좋은 노래는 여전히 많았다.' },
      { label: '젊은 작곡가와 함께 쓴다', check: { id: 'check_compose',
          onSuccess: { effects: { fame: 5, bond: 3 }, result: '나는 화음을, 그 친구는 소리를 맡았다. 담당자가 물었다. "이거 누가 쓰신 거예요?"' },
          onFail: { effects: { mental: -2, bond: 1 }, result: '서로 양보하다가 아무 맛도 나지 않는 곡이 되었다. 밥은 맛있게 먹었다.' } } },
      { label: '"그럼 그분들이 들을 곡을 쓰죠"라고 한다', effects: { mental: 4, money: 300 }, result: '그 나이대의 가수에게 준 곡이 전국의 관광버스에서 나왔다. 버스는 생각보다 많았다.' }
    ]);
  add('sg_school_song', '교가', 38, 66, 13,
    '새로 생기는 초등학교에서 교가를 부탁했다. 요청은 하나였다. "산 이름이 안 들어갔으면 좋겠어요. 저희는 산이 없어서요."', [
      { label: '아이들에게 학교에서 제일 좋은 곳을 묻는다', effects: { bond: 5, sense: 2 }, milestone: { icon: '🏫', text: '초등학교 교가를 썼다' }, result: '1위는 급식실이었다. 우리나라에 급식실이 나오는 교가가 생겼다.' },
      { label: '낮은 음만으로 쓴다', effects: { sense: 3, mental: 2 }, milestone: { icon: '🏫', text: '초등학교 교가를 썼다' }, result: '높은 음이 안 나와 입만 벌리던 어린 시절이 떠올랐다. 이 교가는 모두가 끝까지 부를 수 있다.' },
      { label: '작곡료를 악기로 기부한다', effects: { bond: 4, fame: 2, mental: 2 }, milestone: { icon: '🏫', text: '초등학교 교가를 쓰고 악기를 기부했다' }, result: '실로폰 서른 대가 들어갔다. 개교식 날의 첫 연주는 아주 시끄러웠고 아주 좋았다.' }
    ]);
  add('sg_remake', '다시 나온 노래', 48, 67, 15,
    '20년 전에 쓴 곡을 젊은 가수가 다시 불렀다. 속도가 두 배였고 내가 제일 아끼던 전주가 사라졌다. 사람들은 신곡인 줄 알았다.', [
      { label: '끝까지 세 번 듣는다', effects: { sense: 2, mental: 3 }, result: '세 번째에 알았다. 그 가수는 내가 전주에 넣었던 마음을 마지막 소절에 옮겨 두었다.' },
      { label: '그 가수를 만나 본다', effects: { bond: 4, social: 2, fame: 2 }, result: '"이 노래, 할머니가 저 재울 때 불러 주셨어요." 전주 이야기는 꺼내지 않았다.' },
      { label: '원곡을 다시 녹음한다', check: { id: 'check_compose',
          onSuccess: { effects: { fame: 5, money: 500 }, result: '두 곡이 순위표에 나란히 올랐다. 20년이 세 칸 사이에 있었다.' },
          onFail: { effects: { money: -300, mental: 1 }, result: '많이 팔리지는 않았다. 전주는 원하던 만큼 길게 넣었다.' } } }
    ], { stageYears: { min: 20 } });
  add('sg_unfinished', '끝내지 못한 폴더', 45, 67, 14,
    '컴퓨터를 바꾸다가 "나중에"라는 폴더를 열었다. 끝내지 못한 곡이 312개 있었다. 가장 오래된 것은 스물몇 살의 여름에 만든 것이었다.', [
      { label: '제일 오래된 곡을 끝낸다', effects: { sense: 3, mental: 4 }, result: '젊은 내가 1절을 쓰고 지금의 내가 2절을 썼다. 둘은 꽤 잘 맞았다.' },
      { label: '젊은 작곡가들에게 나눠 준다', effects: { bond: 5, fame: 2 }, result: '"마음대로 쓰세요." 그중 몇 개는 이듬해 라디오에서 나왔다. 어디까지가 내 것인지 나도 헷갈렸다.' },
      { label: '폴더를 그대로 옮긴다', effects: { mental: 2 }, result: '이름만 바꾸었다. "나중에"에서 "천천히"로.' }
    ]);
  add('sg_assistant', '조수의 곡', 36, 64, 15,
    '3년째 함께 일한 조수가 자기 곡을 들려주었다. 이번에 내가 맡은 자리에 딱 맞는 곡이었다. 내가 쓴 것보다 나았다.', [
      { label: '조수의 곡을 대신 보낸다', effects: { bond: 5, mental: 1, fame: -1 }, milestone: { icon: '🌱', text: '함께 일하던 조수를 작곡가로 데뷔시켰다' }, result: '발매 날 조수는 곡 정보를 열고 자기 이름을 손가락으로 짚어 보았다. 예전의 나와 같은 손짓이었다.' },
      { label: '두 곡을 이름 없이 함께 보낸다', check: { id: 'check_compose',
          onSuccess: { effects: { fame: 4, bond: 2 }, result: '내 곡이 뽑혔다. 조수가 먼저 축하했고, 다음 자리는 조수의 것이 되었다.' },
          onFail: { effects: { bond: 4, mental: -1 }, result: '조수의 곡이 뽑혔다. 진 것이 이렇게 기쁠 줄은 몰랐다. 조금은 분했다.' } } },
      { label: '아직 이르다고 말한다', effects: { bond: -3, mental: -2 }, result: '조수는 고개를 끄덕였다. 석 달 뒤 다른 회사에서 그 곡이 나왔다. 좋은 곡이었다.' }
    ], { stageYears: { min: 4 } });
  add('sg_choir', '평균 나이 일흔넷', 56, 68, 15,
    '동네 어르신 합창단이 곡을 부탁했다. 단장님이 말했다. "숨이 짧으니 한 소절은 네 박자까지. 그리고 슬픈 노래는 이제 됐어요."', [
      { label: '네 박자마다 쉬는 노래를 쓴다', effects: { sense: 3, bond: 4, mental: 3 }, result: '쉼표가 음표보다 많은 악보였다. 다 같이 숨을 쉬는 소리가 노래의 일부가 되었다.' },
      { label: '지휘까지 맡는다', effects: { bond: 5, health: 1, money: -50 }, result: '내 손짓을 보는 사람은 절반이었다. 나머지는 서로의 얼굴을 보고 불렀고, 그게 더 잘 맞았다.' },
      { label: '단원들의 이야기를 가사로 받는다', check: { id: 'check_compose',
          onSuccess: { effects: { bond: 5, fame: 4 }, result: '"손주가 전화를 안 받네"로 시작하는 노래였다. 공연장이 웃다가 조용해졌다가 다시 웃었다.' },
          onFail: { effects: { bond: 3 }, result: '스물여섯 명의 이야기를 다 넣었더니 노래가 19분이 되었다. 단장님은 만족했다.' } } }
    ]);
  // 일은 70세에 끝난다 (data/career.js survivalUntil) → 그 직전 해에 반드시
  add('sg_last_song', '마지막 마디', 69, 69, 1,
    '마지막으로 맡은 곡이었다. 끝나는 화음만 정하면 되었다. 건반 위에 손을 올려놓고 한참 있었다. 창밖이 밝아지고 있었다.', [
      { label: '처음 쓴 곡의 첫 화음으로 끝낸다', effects: { mental: 5, sense: 2 }, milestone: { icon: '🎼', text: '처음 쓴 곡의 화음으로 마지막 곡을 맺었다' }, result: '시작과 끝이 같은 소리가 되었다. 아는 사람은 나뿐이어도 좋았다.' },
      { label: '끝나지 않은 것처럼 끝낸다', effects: { mental: 4, fame: 2 }, milestone: { icon: '🎼', text: '다음이 있을 것 같은 마지막 곡을 썼다' }, result: '담당자가 물었다. "뒤에 더 있는 거죠?" 나는 그렇다고 했다.' },
      { label: '함께 일한 사람들을 불러 모두 한 음씩 누른다', effects: { bond: 5, mental: 4 }, milestone: { icon: '🎼', text: '함께 일한 사람들과 마지막 화음을 눌렀다' }, result: '손가락 열한 개가 건반에 올라왔다. 이론으로는 설명할 수 없는 화음이었다.' }
    ], null, true);

  // ── 출신별 ──
  const from = (key, id, title, ageMin, ageMax, weight, text, choices, cond) => add(id, title, ageMin, ageMax, weight, text, choices,
    Object.assign(key === 'trainee' ? { flags: { has: ['musicTrainee'], not: ['inService'] } } : { flagIs: { cpFrom: key } }, cond));
  // 방에서 혼자
  from('demo', 'sg_dm_score', '읽지 못하는 악보', 21, 40, 22,
    '녹음실에서 바이올린 연주자가 물었다. "여기 세 번째 마디, 올림표가 맞나요?" 나는 악보를 읽을 줄 몰랐다. 모두 귀로 찍은 음이었다.', [
      { label: '솔직하게 말하고 불러 준다', effects: { bond: 3, mental: 2, sense: 1 }, result: '콧노래로 세 번째 마디를 불렀다. 연주자가 활을 들며 말했다. "악보보다 정확하네요."' },
      { label: '그날부터 악보를 배운다 (100만원)', effects: { money: -100, study: 3, sense: 2 }, result: '동네 피아노 학원에 등록했다. 옆자리 일곱 살이 높은음자리표 그리는 법을 알려 주었다.' },
      { label: '"느낌대로 해 주세요"라고 한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 3 }, result: '연주자의 느낌이 내 음보다 좋았다. 그대로 쓰고 이름을 올려 드렸다.' },
          onFail: { effects: { mental: -3 }, result: '연주자가 옆 사람을 보았다. 옆 사람은 천장을 보았다.' } } }
    ]);
  from('demo', 'sg_dm_nickname', '새벽두시노트북', 21, 44, 20,
    '닉네임으로만 활동했더니 소문이 생겼다. 이름난 작곡가의 다른 이름이라느니, 사실 세 명이라느니. 나는 그 글을 방에서 컵라면을 먹으며 읽었다.', [
      { label: '얼굴을 밝힌다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 5, social: 2 }, result: '사진 한 장을 올렸다. "정말 한 명이었어?"라는 말이 가장 많았다.' },
          onFail: { effects: { fame: 1, mental: -2 }, result: '아무도 믿지 않았다. 네 번째 사람이라는 소문이 늘었다.' } } },
      { label: '소문을 그대로 둔다', effects: { fame: 3, mental: 2 }, result: '어느 날 소문 속의 나는 일곱 명이 되어 있었다. 부럽기도 했다.' },
      { label: '가족에게만 먼저 말한다', effects: { bond: 5 }, result: '가족들은 밤마다 내가 게임을 하는 줄 알았다고 했다. 그날부터 컵라면 대신 과일이 놓였다.' }
    ]);
  from('demo', 'sg_dm_room', '방 밖의 작업', 23, 48, 20,
    '처음으로 다른 사람 앞에서 곡을 써야 했다. 소파에 네 명이 앉아 내 화면을 보고 있었다. 혼자일 때는 나오던 것이 하나도 나오지 않았다.', [
      { label: '불을 끄자고 한다', effects: { sense: 3, mental: 1 }, result: '어두워지자 손이 움직였다. 네 명도 어둠 속에서 말이 많아졌다. 그 방은 그 뒤로 늘 불을 껐다.' },
      { label: '틀린 것부터 들려준다', check: { id: 'check_compose',
          onSuccess: { effects: { fame: 4, social: 3 }, result: '망한 가락 하나에 누군가 화음을 얹었다. 혼자서는 평생 못 갔을 곳이었다.' },
          onFail: { effects: { mental: -3 }, result: '네 시간 동안 네 마디를 썼고 나오면서 지웠다. 집에 오는 길에 한 곡이 다 떠올랐다.' } } },
      { label: '집에서 써 오겠다고 한다', effects: { health: -1, sense: 2 }, result: '이불을 뒤집어쓰고 두 시간 만에 썼다. 나는 아직 이불 속의 작곡가였다.' }
    ]);
  // 밴드
  from('band', 'sg_bd_van', '승합차', 21, 38, 22,
    '밴드의 승합차가 고속도로에서 멈췄다. 공연은 세 시간 뒤, 남은 거리는 90킬로미터. 네 명이 갓길 울타리 밖에 나란히 서서 견인차를 기다렸다.', [
      { label: '기다리는 동안 노래를 쓴다', effects: { sense: 4, bond: 2 }, result: '견인차의 깜빡이 박자로 한 곡이 나왔다. 제목은 "90킬로미터". 지금도 공연의 마지막 곡이다.' },
      { label: '악기만 들고 택시를 부른다 (30만원)', effects: { money: -30, fame: 3 }, result: '시작 4분 전에 도착했다. 드럼은 택시에 안 들어가서 공연장의 의자를 두드렸다.' },
      { label: '공연장에 전화해 사과한다', effects: { mental: -1, bond: 3 }, result: '관객 열두 명이 기다리겠다고 했다. 밤 열한 시에 시작했고 한 명도 가지 않았다.' }
    ]);
  from('band', 'sg_bd_drummer', '드러머의 취직', 22, 40, 22,
    '드러머가 고깃집에서 말했다. "나 취직했어. 월요일부터 출근이야." 다들 축하한다고 했다. 고기가 타는데 아무도 뒤집지 않았다.', [
      { label: '주말에만 하는 밴드로 바꾼다', effects: { bond: 5, fame: -1 }, result: '연습은 일요일 두 시간이 되었다. 드러머는 넥타이를 주머니에 넣고 와서 예전보다 세게 쳤다.' },
      { label: '드러머를 위한 곡을 쓴다', check: { id: 'check_compose',
          onSuccess: { effects: { fame: 5, bond: 3 }, result: '"월요일"이라는 노래였다. 출근길에 듣는 사람이 많았다. 드러머는 매주 들었다고 했다.' },
          onFail: { effects: { bond: 4 }, result: '마지막 공연에서 한 번 불렀다. 박자가 자꾸 흔들렸다. 드러머가 울어서였다.' } } },
      { label: '밴드를 정리하고 곡만 쓴다', effects: { money: 200, mental: -2 }, result: '장비를 나눠 가졌다. 내 방에는 쓸 줄 모르는 심벌 하나가 남았다.' }
    ]);
  from('band', 'sg_bd_reunion', '다시 모인 네 명', 42, 66, 22,
    '예전 밴드가 오랜만에 공연을 하자고 했다. 기타는 배가 나왔고 베이스는 안경이 두 개였다. 첫 곡을 시작하자 손이 먼저 기억했다.', [
      { label: '새 노래를 한 곡 쓴다', check: { id: 'check_compose',
          onSuccess: { effects: { fame: 4, bond: 5, mental: 3 }, milestone: { icon: '🎸', text: '옛 밴드가 다시 모여 새 노래를 발표했다' }, result: '"우리도 부장이다"라는 노래였다. 객석의 부장들이 일어섰다.' },
          onFail: { effects: { bond: 4 }, result: '새 노래는 끝내 못 외웠다. 예전 노래로 두 시간을 채웠다. 다들 그걸 들으러 온 것이었다.' } } },
      { label: '예전 공연장에서 한다', effects: { bond: 5, mental: 4 }, result: '공연장은 고깃집이 되어 있었다. 사장님에게 사정해 불판 사이에서 세 곡을 했다.' },
      { label: '합주만 하고 공연은 하지 않는다', effects: { bond: 4, health: 1 }, result: '한 달에 한 번 모여 두 시간을 친다. 관객은 없고 간식이 좋아졌다.' }
    ], { stageYears: { min: 18 } });
  // 연습생·아이돌이었던 사람
  from('trainee', 'sg_tr_friend', '같은 연습실에서', 20, 44, 22,
    '연습실에서 함께 땀을 흘리던 동기가 내가 쓴 곡을 부르게 되었다. 유리창 너머로 동기가 헤드폰을 썼다. 나는 반대편에 앉아 있었다.', [
      { label: '동기의 버릇에 맞춰 음을 고친다', effects: { fame: 4, bond: 3 }, result: '숨을 쉬는 자리를 나는 이미 알고 있었다. 한 번에 녹음이 끝났다.' },
      { label: '솔직하게 부럽다고 말한다', effects: { bond: 5, mental: 1 }, result: '동기가 유리창에 이마를 대고 말했다. "나는 네가 앉은 그 의자가 부러워."' },
      { label: '더 어려운 음을 부탁해 본다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 5, sense: 1 }, result: '"너 나 싫어하지?" 하면서도 해냈다. 그 음이 노래의 얼굴이 되었다.' },
          onFail: { effects: { bond: -2, mental: -1 }, result: '스물두 번째에 목이 잠겼다. 따뜻한 물을 사 들고 사과하러 갔다.' } } }
    ]);
  from('trainee', 'sg_tr_sing', '직접 불러 보라는 말', 23, 48, 20,
    '견본 녹음을 들은 담당자가 말했다. "이거 그냥 직접 부르시면 안 돼요?" 마이크 앞에 다시 설 일은 없을 줄 알았다.', [
      { label: '내 이름으로 한 곡을 낸다', check: { id: 'check_compose',
          onSuccess: { effects: { fame: 5, mental: 5 }, milestone: { icon: '🎙️', text: '내가 쓴 노래를 직접 불렀다' }, result: '춤도 조명도 없었다. 목소리 하나였다. 예전 나를 기억한다는 댓글이 세 개 달렸다.' },
          onFail: { effects: { mental: -1, sense: 2 }, result: '조용히 나왔다가 조용히 내려갔다. 그래도 끝까지 부른 노래였다.' } } },
      { label: '곡만 주겠다고 한다', effects: { mental: 2, money: 300 }, result: '거절하고 나오는데 발걸음이 가벼웠다. 나는 쓰는 사람이 되어 있었다.' },
      { label: '코러스로만 목소리를 넣는다', effects: { sense: 2, bond: 1, mental: 2 }, result: '자세히 들으면 왼쪽에서 내가 들린다. 친구들은 매번 왼쪽 이어폰만 꼈다.' }
    ]);
  from('trainee', 'sg_tr_trainee', '마지막 평가를 앞둔 아이', 26, 60, 20,
    '회사 복도에서 연습생 한 명이 울고 있었다. 이번 평가에서 떨어지면 나가야 한다고 했다. 그 복도를 나는 잘 알고 있었다.', [
      { label: '평가에서 부를 곡을 써 준다', check: { id: 'check_compose',
          onSuccess: { effects: { bond: 5, fame: 3 }, milestone: { icon: '🎧', text: '연습생에게 써 준 곡이 데뷔곡이 되었다' }, result: '그 아이의 목소리에만 맞는 노래였다. 이듬해 그 곡이 데뷔곡이 되었다.' },
          onFail: { effects: { bond: 4, mental: -1 }, result: '아이는 떨어졌다. 몇 년 뒤 다른 일을 하는 그 아이가 아직도 그 노래를 부른다고 편지를 보냈다.' } } },
      { label: '노래 말고도 길이 있다고 이야기해 준다', effects: { bond: 4, mental: 3 }, result: '연습실을 나온 뒤의 이야기를 한 시간 했다. 아이가 물었다. "그럼 지금은 좋아요?" 좋다고 했다. 진짜였다.' },
      { label: '자판기 음료를 건네고 옆에 앉는다', effects: { bond: 3, mental: 2 }, result: '아무 말도 하지 않았다. 나도 그때 말은 필요 없었다.' }
    ]);
})(window.GAME_DATA.events);
