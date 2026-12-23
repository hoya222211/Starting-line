// 음악을 가르치는 사람(ml_: 보컬 트레이너·음악 학원 강사·입시학원 원장)과 거리·영상의 가수(mk_: 버스킹·크리에이터)의 길과 생활 (v1.55)
// 예전엔 연습생·아이돌의 전향으로만 될 수 있었고 전용 이벤트가 한두 개뿐이었다.
// - 들어가는 길 (플래그 mlFrom): 트레이너 — 축가 전문(vocal) / 강사 — 동네 피아노 학원(piano) / 크리에이터 — 거리(street) · 방에서 부른 노래(room)
//   입시학원 원장은 트레이너·강사가 5년 뒤 스스로 연다 (출신 플래그는 그대로)
// - 위의 네 길은 이름 없는 단계(unknown)로 시작해 3년마다 판정. 이름·수입은 data/music.js 의 unknown
// - 이어지는 이야기: 그만두는 아이에게 문을 열어 두면 7년 뒤 '아직 그 자리', 빈말로 붙잡으면 5년 뒤 '가능성이라는 말',
//   한 명뿐인 관객에게 끝까지 부르면 6년 뒤 '그날의 관객', 남의 사연을 허락 없이 올리면 3년 뒤 '내려 주세요'
// - 금액·목표치는 모두 게임 값. 실제 곡·가수·학교·회사는 쓰지 않는다 (14장 규칙 5·8)
(function (E) {
  const FREE = window.GAME_DATA.freeAdult;   // events_showbiz.js
  const ADULT = [{ gender: 'f' }, { gender: 'm', flags: { has: ['served'] } }];
  const LESSON = ['trainer', 'teacher', 'academy'];
  const AGAIN = { breakAt: 3 };
  const rookie = (stage, from) => ({ musicStage: stage, setFlag: { mlFrom: from, unknown: true }, setFlagAge: AGAIN, effects: { mental: 4, sense: 1 } });
  const entry = (id, title, ageMin, ageMax, weight, text, choices, who) => E.push({ id, title, ageMin, ageMax, route: [], weight, once: true, text, choices,
    condition: Object.assign({}, FREE, { anyOf: ADULT.flatMap(a => who.map(w => Object.assign({}, a, w))) }) });

  // ── 들어가는 길 ──
  entry('ml_in_vocal', '축가 전문', 22, 38, 15,
    '이번 달에만 결혼식 축가를 네 번 불렀다. 네 번째 결혼식의 뷔페에서 누가 옆에 앉았다. 보컬 학원 원장이라고 했다. "아까 신랑 친구들한테 코러스 알려 주는 거 봤어요. 10분 만에 되게 하시던데요."', [
      { label: '학원에서 한 반을 맡아 본다', check: { id: 'check_ml_teach',
          onSuccess: Object.assign({ result: '첫 수업에 온 사람은 다음 달에 축가를 불러야 하는 회사원이었다. 이건 내가 제일 잘 아는 분야였다.' }, rookie('trainer', 'vocal')),
          onFail: { effects: { mental: -1, bond: 1 }, result: '시범 수업에서 나만 계속 불렀다. 원장이 박수를 쳤다. "잘 부르시는 건 알겠어요."' } } },
      { label: '계속 축가만 부른다', effects: { bond: 3, money: 30 }, result: '봄마다 주말이 없었다. 스물두 쌍이 아직도 결혼기념일에 문자를 보낸다.' }
    ], [{ hiddenTalent: ['pitch'] }, { sense: { min: 50 }, social: { min: 45 } }]);
  entry('ml_in_piano', '동그라미 열 개', 21, 38, 15,
    '어릴 때 다니던 피아노 학원에 우연히 들렀다. 원장님은 그대로였고 피아노는 조금 낮아 보였다. "손목 아파서 그런데, 유치부 좀 봐 줄 수 있어?" 연습실 벽에는 내가 색칠한 동그라미가 아직 남아 있었다.', [
      { label: '유치부를 맡는다', check: { id: 'check_ml_teach',
          onSuccess: Object.assign({ result: '다섯 살이 물었다. "선생님, 왜 검은 거는 누워 있어요?" 태어나서 한 번도 생각해 본 적 없는 질문이었다. 다음 날도 가고 싶어졌다.' }, rookie('teacher', 'piano')),
          onFail: { effects: { mental: -1, bond: 2 }, result: '40분 동안 화장실에 여섯 번 데려갔다. 피아노는 두 번 쳤다. 원장님이 웃으며 커피를 타 주셨다.' } } },
      { label: '한 곡 치고 온다', effects: { mental: 3, sense: 1 }, result: '손가락이 기억하는 데까지만 쳤다. 여덟 마디였다. 원장님이 "연습 안 했네" 하셨다.' }
    ], [{ hiddenTalent: ['pitch'] }, { sense: { min: 50 }, study: { min: 40 } }]);
  entry('mk_in_room', '이불 덮고 부른 노래', 20, 36, 14,
    '옆방에 들릴까 봐 이불을 뒤집어쓰고 노래를 녹음해 인터넷에 올렸다. 자고 일어나니 댓글이 하나 있었다. "목소리 뒤에서 이불 부스럭거리는 소리 너무 좋아요."', [
      { label: '매주 한 곡씩 올린다', check: { id: 'check_mk_live',
          onSuccess: Object.assign({ result: '열두 번째 노래에서 숫자가 갑자기 뛰었다. 이불은 그대로 썼다. 이제는 그게 이름표가 되었다.' }, rookie('creator', 'room')),
          onFail: { effects: { mental: -2 }, result: '열두 번째까지 올렸다. 댓글은 여전히 그 한 사람이었다. 이불을 빨았다.' } } },
      { label: '그 댓글 하나로 충분하다', effects: { mental: 4 }, result: '화면을 캡처해 두었다. 힘든 날에 열어 보면 부스럭거리는 소리가 들리는 것 같았다.' }
    ], [{ hiddenTalent: ['pitch'] }, { sense: { min: 55 } }]);
  entry('mk_in_street', '빈 기타 케이스', 20, 34, 13,
    '버스킹을 하던 사람이 화장실이 급하다며 처음 보는 내게 기타를 맡겼다. "아무거나 치고 계세요!" 사람들이 나를 보고 있었다. 케이스에는 3,200원이 들어 있었다.', [
      { label: '아는 노래를 부른다', check: { id: 'check_mk_live',
          onSuccess: Object.assign({ result: '돌아온 주인이 맨 뒤에 서서 끝까지 들었다. 케이스에는 1만 4천원이 있었다. "반 가져가세요. 그리고 다음 주에도 오세요."' }, rookie('creator', 'street')),
          onFail: { effects: { mental: -1, social: 1 }, result: '1절만 세 번 불렀다. 주인은 25분 만에 왔다. 케이스에는 3,200원이 그대로 있었다.' } } },
      { label: '기타를 안고 가만히 서 있는다', effects: { mental: 1 }, result: '행위 예술인 줄 알고 누가 500원을 넣었다.' }
    ], [{ hiddenTalent: ['pitch'] }, { hiddenTalent: ['dance', 'looks'], sense: { min: 40 } }, { sense: { min: 50 }, social: { min: 45 } }]);
  E.push({ id: 'ml_in_academy', title: '연습실 열쇠 다섯 개', ageMin: 32, ageMax: 58, route: ['music'], weight: 12, once: true,
    condition: { musicStage: ['trainer', 'teacher'], stageYears: { min: 5 }, flags: { not: ['inService', 'unknown'] } },
    text: '음대와 실용음악과를 준비하는 학생이 하나둘 나를 따라다녔다. 연습실을 빌려 다니다 보니 주머니에 열쇠가 다섯 개였다. 부동산 사장이 말했다. "그냥 하나 얻으시죠. 열쇠 하나면 되잖아요."',
    choices: [
      { label: '실용음악 입시학원을 연다 (2,000만원)', musicStage: 'academy', effects: { money: -2000, mental: 4, social: 1 }, result: '열쇠는 하나가 되었고 고지서는 다섯 장이 되었다. 문에 내 이름을 붙이는데 테이프를 세 번 다시 붙였다.' },
      { label: '열쇠 다섯 개로 버틴다', effects: { health: -1, money: 200 }, result: '주머니에서 늘 소리가 났다. 학생들은 그 소리만 듣고도 자세를 고쳐 앉았다.' },
      { label: '학생을 다섯 명만 남긴다', effects: { bond: 4, mental: 2 }, result: '열쇠 하나로 되는 만큼만 가르쳤다. 다섯 명의 부르는 버릇을 눈 감고도 구별했다.' }
    ] });

  // ── 이름 없는 단계 ──
  const breaking = (stage, id, title, text, choices) => E.push({ id, title, ageMin: 20, ageMax: 68, route: ['music'], forced: true, weight: 1, once: false, text, choices,
    condition: { musicStage: [stage], ageReached: 'breakAt', flags: { has: ['unknown'], not: ['inService'] } } });
  const known = (icon, text, effects, result) => ({ setFlag: { unknown: false }, effects, milestone: { icon, text }, result });
  breaking('trainer', 'ml_break_vocal', '이름이 적힌 시간표',
    ['학원 시간표에는 "보컬 A, 보컬 B, 기타"라고 적혀 있었다. 나는 기타였다. 악기가 아니라 그 밖의 사람이라는 뜻이었다. 원장이 공개 수업을 한번 해 보겠느냐고 물었다.',
      '공개 수업 기회가 다시 왔다. 지난번에는 준비한 말이 절반 남았는데 시간이 끝났다. 이번에는 말을 절반만 준비했다.',
      '새로 온 원장이 시간표를 보더니 물었다. "이 기타라는 분은 누구세요?" 손을 들었다.'], [
      { label: '공개 수업을 한다', setFlagAge: AGAIN, check: { id: 'check_ml_teach',
          onSuccess: known('🎙️', '보컬 트레이너로 이름을 걸었다', { fame: 4, mental: 6 }, '맨 앞에 앉은 사람이 40분 만에 못 내던 음을 냈다. 본인이 제일 놀라서 입을 막았다. 다음 달 시간표에 내 이름 세 글자가 적혔다.'),
          onFail: { effects: { mental: -3 }, result: '아무도 틀리지 않으려고 아무도 부르지 않았다. 45분 동안 내 목소리만 들렸다.' } } },
      { label: '행사 합창 지도를 돌며 경력을 쌓는다 (400만원)', setFlagAge: AGAIN, effects: { money: 400, social: 1, health: -1 }, result: '회사 창립 기념일 합창단 여섯 곳을 가르쳤다. 여섯 곳 모두 사장님이 독창을 하겠다고 했다.' },
      { label: '여기까지 하고 다른 일을 찾는다', changeRoute: 'survival', setFlag: { unknown: false }, effects: { mental: -2 }, result: '시간표에서 "기타"가 지워졌다. 지운 자리가 조금 더 하얬다.' }
    ]);
  breaking('teacher', 'ml_break_piano', '선생님 말고 원장 선생님',
    ['아이들은 나를 "작은 선생님"이라고 불렀다. 큰 선생님은 따로 있었다. 큰 선생님이 이사를 가게 되었고, 반 서른 명을 맡을 사람이 필요했다.',
      '정식 강사 자리가 다시 났다. 지난번에 떨어진 뒤로 유치부 아이들은 나를 위해 매일 네 잎 클로버를 찾아왔다. 대부분 세 잎이었다.',
      '원장님이 물었다. "작은 선생님, 언제까지 작을 거예요?" 농담 같았는데 눈은 진지했다.'], [
      { label: '보호자들 앞에서 수업을 보여 준다', setFlagAge: AGAIN, check: { id: 'check_ml_teach',
          onSuccess: known('🎹', '음악 학원의 정식 강사가 되었다', { fame: 2, mental: 6, bond: 2 }, '젓가락 행진곡을 서른 명이 이어서 쳤다. 마지막 아이가 한 음을 눌렀고, 보호자들이 일어났다. 다음 날부터 "작은"이 빠졌다.'),
          onFail: { effects: { mental: -3 }, result: '긴장한 아이가 피아노 밑으로 들어가 나오지 않았다. 나도 들어가고 싶었다.' } } },
      { label: '방문 수업을 더 다닌다 (400만원)', setFlagAge: AGAIN, effects: { money: 400, health: -1, bond: 1 }, result: '동네의 피아노를 다 쳐 보았다. 어느 집 피아노의 어느 건반이 안 나오는지 모두 알게 되었다.' },
      { label: '여기까지 하고 다른 일을 찾는다', changeRoute: 'survival', setFlag: { unknown: false }, effects: { mental: -2 }, result: '마지막 날 아이들이 클로버를 한 봉지 주었다. 세 잎이 백 개쯤 되었다. 세 잎의 뜻은 행복이라고 했다.' }
    ]);
  breaking('creator', 'mk_break', '천 명',
    ['구독자가 978명에서 두 달째 멈춰 있었다. 천 명이 되면 무엇이 달라지는지는 몰랐다. 그래도 매일 아침 그 숫자를 보았다. 이번 노래는 조금 다르게 해 볼 생각이었다.',
      '숫자는 다시 멈췄다. 이번에는 지난번보다 조금 높은 곳이었다. 멈춰 있는 숫자 옆에 이름들이 있었다. 몇 명은 처음부터 있던 이름이었다.',
      '비슷하게 시작한 사람들은 대부분 그만두었다. 축하 댓글을 달아 주던 사람들의 마지막 영상 날짜가 하나둘 옛날이 되었다.'], [
      { label: '거리와 영상을 하나로 이어 본다', setFlagAge: AGAIN, check: { id: 'check_mk_live',
          onSuccess: known('📹', '노래로 이름을 알리기 시작했다', { fame: 8, mental: 6 }, '노래 중간에 지나가던 버스 기사가 경적으로 박자를 맞췄다. 그 4초가 전국을 돌았다. 천 명은 어느새 지나 있었다.'),
          onFail: { effects: { mental: -3 }, result: '979명이 되었다. 새로 온 한 명은 어머니의 두 번째 계정이었다.' } } },
      { label: '카페와 행사에서 부르며 버틴다 (400만원)', setFlagAge: AGAIN, effects: { money: 400, sense: 1 }, result: '돌잔치에서 발라드를 불렀다. 아이가 마이크를 잡았다. 모두 그쪽이 더 좋았다고 했다.' },
      { label: '여기까지 하고 다른 일을 찾는다', changeRoute: 'survival', setFlag: { unknown: false }, effects: { mental: -2 }, result: '채널은 지우지 않았다. 몇 년 뒤에도 가끔 알림이 왔다. "이분 요즘 뭐 하세요?"' }
    ]);

  // ── 공통 도우미. KNOWN: 이름을 건 뒤에만 ──
  const KNOWN = ['ml_vt_monthly', 'ml_vt_actor', 'mk_claim', 'mk_amp', 'mk_mask', 'ml_star', 'ml_judge', 'ml_contract', 'mk_festival', 'mk_brand', 'mk_million', 'mk_plaza', 'mk_anniversary'];
  const add = (stage, id, title, ageMin, ageMax, weight, text, choices, cond, forced) => E.push({ id, title, ageMin, ageMax, route: ['music'], weight, forced: !!forced, once: true, text, choices,
    condition: Object.assign({ musicStage: stage, flags: { not: KNOWN.includes(id) ? ['inService', 'unknown'] : ['inService'] } }, cond) });

  // ════ 가르치는 사람 공통 ════
  const ml = (...a) => add(LESSON, ...a);
  ml('ml_first', '첫 제자의 첫 음', 20, 46, 20,
    '처음 맡은 학생이 첫 음을 냈다. 틀린 음이었다. 학생은 눈을 감고 다음 말을 기다렸다. 내 첫 선생님은 이럴 때 한숨을 쉬었다.', [
      { label: '"그 음도 있는 음이야"라고 한다', effects: { bond: 4, mental: 2 }, result: '틀린 음에 어울리는 반주를 붙여 주었다. 갑자기 노래가 되었다. 학생이 눈을 떴다.' },
      { label: '맞는 음을 짧게 들려준다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { social: 3, mental: 2 }, result: '말없이 세 번 들려주었다. 세 번째에 두 소리가 겹쳐서 하나로 들렸다. 둘 다 숨을 참고 있었다.' },
          onFail: { effects: { mental: -2 }, result: '들려줄수록 학생의 소리가 작아졌다. 마지막에는 내 소리만 남았다.' } } },
      { label: '한숨을 참고 물을 마신다', effects: { mental: 1, health: 1 }, result: '물 마시는 소리가 방 안에 크게 울렸다. 학생도 물을 마셨다. 그다음 음은 조금 나았다.' }
    ]);
  ml('ml_quit', '"저 이제 안 올래요"', 22, 58, 18,
    '3년 배운 아이가 현관에서 신발을 신은 채 말했다. "저 이제 안 올래요. 재미없어요." 다음 달 발표회 순서표에는 그 아이의 이름이 세 번째에 있었다.', [
      { label: '"그래. 문은 안 잠가 둘게"라고 한다', setFlagAge: { mlDoorAt: 7 }, effects: { bond: 2, mental: -1 }, result: '아이는 악보를 두고 갔다. 책장 맨 아래 칸에 이름표를 붙여 꽂아 두었다. 발표회에서는 세 번째 자리를 비워 두고 잠깐 쉬었다.' },
      { label: '발표회까지만 하자고 설득한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 3, social: 2 }, result: '무대에서 내려온 아이가 말했다. "재밌네요." 그러고는 정말 그만두었다. 좋은 끝이었다.' },
          onFail: { effects: { bond: -2, mental: -2 }, result: '발표회 날 아이는 오지 않았다. 순서표의 이름 위에 줄을 긋는데 볼펜이 나오지 않았다.' } } },
      { label: '무엇이 재미없었는지 묻는다', effects: { study: 2, bond: 1 }, result: '"제가 고른 곡이 한 번도 없었어요." 그날부터 모든 학생이 한 달에 한 곡은 스스로 고르게 했다.' }
    ]);
  ml('ml_quit_after', '아직 그 자리', 29, 66, 50,
    '문이 열리고 키 큰 사람이 들어와 신발장 앞에서 머뭇거렸다. "저… 문 안 잠그신다고 하셔서요." 책장 맨 아래 칸에서 악보를 꺼냈다. 이름표의 글씨가 조금 바래 있었다.', [
      { label: '멈췄던 마디부터 다시 한다', effects: { bond: 5, mental: 5 }, milestone: { icon: '🚪', text: '그만두었던 제자가 다시 왔다' }, result: '"여기까지 했었죠?" 손가락이 연필 자국을 찾아냈다. 그때 내가 적은 말이었다. "천천히."' },
      { label: '왜 왔는지 묻지 않고 차를 끓인다', effects: { bond: 4, mental: 3 }, milestone: { icon: '🚪', text: '그만두었던 제자가 다시 왔다' }, result: '차를 다 마실 때까지 아무 말이 없었다. "요즘 좀 힘들어서요." 그날은 악보를 펴지 않았다. 다음 주에 폈다.' },
      { label: '이번에는 곡을 직접 고르게 한다', effects: { bond: 4, sense: 2 }, milestone: { icon: '🚪', text: '그만두었던 제자가 다시 왔다' }, result: '고른 것은 그때 발표회에서 하려던 곡이었다. "그때 이거 사실 좋아했어요."' }
    ], { ageReached: 'mlDoorAt' });
  ml('ml_hope', '"저, 될까요?"', 23, 58, 17,
    '스물네 살 학생이 물었다. 회사를 그만두고 음악만 해 볼까 한다고 했다. 열심히 했고, 남들보다 늦게 늘었다. 레슨비를 가장 꼬박꼬박 내는 학생이기도 했다. "저, 될까요?"', [
      { label: '"가능성 있어. 조금만 더 하자"라고 한다', setFlagAge: { mlHopeAt: 5 }, effects: { money: 200, mental: -3 }, result: '학생이 환하게 웃었다. 그 가능성이 얼마만큼인지는 말하지 않았다. 다음 달부터 주 세 번 왔다.' },
      { label: '지금 보이는 것을 그대로 말한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 4, mental: 2 }, result: '잘하는 것 세 가지와 부족한 것 네 가지를 말했다. 학생은 다 적었다. 회사를 다니면서 하기로 했다. 10년째 토요일마다 온다.' },
          onFail: { effects: { mental: -3, bond: -1 }, result: '네 번째를 말할 때 학생이 울었다. 잘하는 것부터 말했어야 했다. 순서가 틀렸다.' } } },
      { label: '"안 돼도 할 거야?"라고 되묻는다', effects: { bond: 3, study: 1 }, result: '학생은 오래 생각하더니 고개를 끄덕였다. "그럼 물어볼 필요 없었네요." 문을 나가며 콧노래를 불렀다.' }
    ]);
  ml('ml_hope_after', '가능성이라는 말', 28, 65, 50,
    '그 학생이 마지막 수업을 하러 왔다. 몇 해가 지나 있었다. 오디션은 모두 떨어졌다. 화가 나 있지는 않았다. "선생님, 그때 사실은 어떻게 생각하셨어요?"', [
      { label: '그때 말하지 않은 것을 말한다', effects: { bond: 3, mental: 1, money: -200 }, milestone: { icon: '✉️', text: '제자에게 늦은 대답을 했다' }, result: '학생은 창밖을 보다가 말했다. "그때 들었으면 화냈을 거예요. 지금은 고맙네요. 반반이에요." 그해 받은 레슨비의 일부를 돌려주려 했다. 반만 받았다.' },
      { label: '함께 할 수 있는 일을 찾아 준다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { bond: 5, social: 2, mental: 3 }, milestone: { icon: '✉️', text: '제자가 음악 곁에 남을 일을 함께 찾았다' }, result: '늦게 배운 사람은 어디서 막히는지 안다. 복지관 음악 교실의 강사가 되었고, 나보다 잘 가르친다는 소문이 들렸다.' },
          onFail: { effects: { mental: -2, bond: 1 }, result: '세 곳에 전화했고 세 곳 다 자리가 없었다. 학생이 나를 위로했다. "제가 알아볼게요. 이제 진짜로요."' } } },
      { label: '"나도 확신이 없었다"고 한다', effects: { mental: -2, bond: 1 }, result: '"그러셨구나." 신발을 신는 소리가 길었다. 그날 이후 나는 가능성이라는 말을 쓰지 않는다.' }
    ], { ageReached: 'mlHopeAt' });
  ml('ml_wedding', '여섯 번째 음', 24, 62, 15,
    '쉰여덟 살 학생이 찾아왔다. 평생 노래를 해 본 적이 없다고 했다. 두 달 뒤 딸 결혼식에서 축가를 부르고 싶다고 했다. 첫 수업에서 낼 수 있는 음은 다섯 개였다. 노래에는 여섯 개가 필요했다.', [
      { label: '여섯 번째 음을 만들어 본다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { bond: 4, mental: 4, sense: 1 }, result: '식장에서 그 음이 나왔다. 조금 떨렸고 조금 길었다. 신부가 화장을 다시 했다. 영상을 받고 나도 울었다.' },
          onFail: { effects: { bond: 3, mental: 1 }, result: '여섯 번째 음은 끝내 나오지 않았다. 식장에서 그 음이 올 때마다 하객들이 대신 불러 주었다. 연습한 것보다 좋았다.' } } },
      { label: '다섯 개로 되는 노래를 새로 만든다', effects: { sense: 3, bond: 3 }, result: '가사는 학생이 썼다. "네가 처음 걸은 날 나는 회사에 있었다." 다섯 음이면 충분한 노래였다.' },
      { label: '말로 하는 편지를 권한다', effects: { bond: 2, social: 1 }, result: '"노래로 하고 싶어요. 말로는 못 하겠어서요." 다음 날부터 다섯 음을 연습했다.' }
    ]);
  ml('ml_metronome', '점점 빨라지는 아이', 21, 62, 14,
    '어떤 곡이든 뒤로 갈수록 빨라지는 학생이 있었다. 3분짜리 곡이 2분 10초에 끝났다. 메트로놈을 켜면 메트로놈을 이겼다.', [
      { label: '왜 빨라지는지 가만히 듣는다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { bond: 3, study: 2 }, result: '틀릴까 봐 얼른 끝내고 싶은 것이었다. 일부러 틀리는 날을 만들었다. 서로 누가 더 멋지게 틀리나 겨뤘다. 다음 주 곡은 2분 55초였다.' },
          onFail: { effects: { mental: -1 }, result: '나도 모르게 같이 빨라졌다. 1분 48초. 우리의 최고 기록이었다.' } } },
      { label: '걸으면서 하게 한다', effects: { health: 2, bond: 2 }, result: '방 안을 걷는 속도에 맞춰 했다. 배가 고프다고 하자 다시 빨라졌다.' },
      { label: '빠른 곡을 준다', effects: { sense: 2, mental: 1 }, result: '아무도 못 따라올 만큼 빨랐다. 단점이 그날만은 장기였다. 발표회 마지막 순서가 되었다.' }
    ]);
  ml('ml_recital', '멈춘 손', 22, 64, 16,
    '발표회 날이었다. 한 아이가 중간에 멈췄다. 다음이 생각나지 않는 얼굴이었다. 관객 백 명이 조용했다. 아이가 고개를 돌려 나를 찾았다.', [
      { label: '객석에서 다음 음을 흥얼거린다', effects: { bond: 5, mental: 2 }, result: '내 소리가 먼저였는데 앞줄의 아이들이 따라 흥얼거렸다. 아이가 그 소리를 타고 들어왔다. 원래 그런 곡인 줄 안 사람도 있었다.' },
      { label: '무대로 올라가 옆에 앉는다', effects: { bond: 4, social: 1 }, result: '"처음부터 같이 할까?" 고개를 저었다. "혼자 할래요. 옆에만 있어요." 끝까지 옆에만 있었다.' },
      { label: '눈을 마주치고 기다린다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { bond: 4, mental: 4 }, result: '11초였다. 아이의 손이 다시 내려왔다. 그날 제일 큰 박수는 11초 뒤의 첫 음에 나왔다.' },
          onFail: { effects: { mental: -3, bond: 1 }, result: '아이가 무대 뒤로 뛰어갔다. 계단에 앉아 초코우유를 나눠 마셨다. "다음에는 옆에 와 주세요." 약속했다.' } } }
    ]);
  ml('ml_own', '내 소리', 28, 62, 15,
    '하루 종일 남의 소리를 들었다. 집에 가다가 마지막으로 나를 위해 음악을 한 게 언제인지 세어 보았다. 손가락이 모자랐다. 빈 연습실이 하나 있었다.', [
      { label: '들어가서 불을 켠다', effects: { sense: 3, mental: 4 }, result: '한 시간만 하려고 했는데 막차를 놓쳤다. 택시비가 아깝지 않았다.' },
      { label: '작은 공연을 연다 (60만원)', check: { id: 'check_mk_live',
          onSuccess: { effects: { money: -60, fame: 3, mental: 6 }, result: '학생들이 맨 앞에 앉아 팔짱을 끼고 들었다. 끝나자 한 아이가 말했다. "선생님도 숨이 좀 짧네요."' },
          onFail: { effects: { money: -60, mental: 1 }, result: '두 번째 곡에서 가사를 잊었다. 학생들이 정말 좋아했다. 한 달 동안 그 이야기만 했다.' } } },
      { label: '내일로 미룬다', effects: { health: 1, mental: -2 }, result: '내일은 수업이 여덟 개였다.' }
    ]);
  ml('ml_app', '참 잘했어요 앱', 27, 62, 14,
    '학생이 휴대폰을 보여 주었다. 인공지능이 소리를 듣고 점수를 매기는 앱이었다. "여기서는 97점인데 선생님은 왜 자꾸 다시 하래요?" 한 달 구독료는 우리 수업 15분 값이었다.', [
      { label: '내가 해 본다', effects: { mental: 2, sense: 1 }, result: '71점이 나왔다. 앱이 말했다. "조금 더 연습해 보세요!" 학생이 바닥을 굴렀다.' },
      { label: '97점짜리 녹음을 같이 들어 본다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { social: 2, study: 2, bond: 2 }, result: '"어디가 슬픈 데야?" 학생이 한참 듣더니 말했다. "없네요." 남은 3점이 거기 있었다.' },
          onFail: { effects: { mental: -2 }, result: '"음은 다 맞는데요?" 맞았다. 무엇이 빠졌는지 말로 하려니 자꾸 손만 움직였다.' } } },
      { label: '집에서는 앱, 여기서는 나로 나눈다', effects: { study: 2, social: 1 }, result: '음정은 앱이 봐 주고 나는 표정을 보았다. 할 일이 줄 줄 알았는데 더 중요한 것만 남았다.' }
    ]);
  ml('ml_cancel', '10분 전의 문자', 22, 60, 14,
    '"쌤 오늘 못 가요ㅠㅠ" 수업 10분 전이었다. 이번 달에 네 번째였다. 이 시간을 위해 다른 사람을 돌려보냈고, 저녁도 거르고 왔다. 창밖에서 그 학생이 친구와 떡볶이를 먹고 있었다.', [
      { label: '떡볶이집으로 간다', effects: { bond: 3, money: -2 }, result: '학생의 젓가락이 공중에서 멈췄다. 옆에 앉아 어묵을 시켰다. "오늘 수업은 박자야. 같은 속도로 씹어 봐."' },
      { label: '취소 규칙을 문서로 만든다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 200, social: 2 }, result: '하루 전까지는 옮길 수 있고, 그 뒤로는 수업한 것으로 친다. 다들 고개를 끄덕였다. 신기하게도 아픈 사람이 줄었다.' },
          onFail: { effects: { mental: -2, money: -100 }, result: '"정 없으시네요." 두 명이 그만두었다. 정은 저녁밥에서 나온다고 말하고 싶었다.' } } },
      { label: '빈 시간에 연습한다', effects: { sense: 2, mental: 1 }, result: '뜻밖의 40분이었다. 다음 주에 학생이 떡볶이를 포장해 왔다. 본 줄 알고 있었다.' }
    ]);
  ml('ml_star', '빠진 이름 하나', 30, 64, 15,
    '6년을 가르친 제자가 방송에서 상을 받았다. 소감이 길었다. 회사, 친구들, 기르는 고양이까지 나왔다. 내 이름은 없었다. 같이 보던 학생들이 슬쩍 나를 보았다.', [
      { label: '고양이가 큰일 했다고 웃는다', effects: { mental: 2, bond: 2 }, result: '밤 두 시에 전화가 왔다. "선생님, 저 어떡해요. 내려와서 알았어요." 우는 소리에도 음정이 있었다. 잘 가르쳤구나 싶었다.' },
      { label: '축하 문자를 보낸다', effects: { bond: 3, mental: 1 }, result: '"둘째 소절 숨 좋았다." 답장이 왔다. "그거 알아봐 주는 사람 선생님밖에 없어요."' },
      { label: '텔레비전을 끈다', effects: { mental: -3 }, result: '검은 화면에 내 얼굴이 비쳤다. 서운하다는 것을 인정하는 데 사흘이 걸렸다. 인정하고 나니 별일이 아니었다.' }
    ]);
  ml('ml_judge', '심사위원석', 30, 66, 14,
    '전국 대회 심사를 맡았다. 참가 번호 31번이 들어왔는데 아는 숨소리였다. 내 학생의 동생이었다. 어제 간식까지 나눠 먹은 사이였다. 이름은 가려져 있었다.', [
      { label: '심사에서 빠지겠다고 말한다', effects: { mental: 2, fame: 2 }, result: '그 순서에만 자리를 비웠다. 복도에서 문에 귀를 댔다. 심사할 때보다 더 떨렸다.' },
      { label: '다른 사람과 똑같이 점수를 준다', effects: { mental: -3, study: 1 }, result: '똑같이 주었다고 생각했다. 그날 밤 점수를 열 번 다시 생각했다. 똑같이라는 말이 이렇게 어려운 줄 몰랐다.' },
      { label: '떨어진 모두에게 한 줄씩 적어 준다', effects: { bond: 4, health: -1 }, result: '백열두 줄을 적었다. 몇 년 뒤 어느 가수의 인터뷰에 그 종이가 나왔다. "이거 보고 안 그만뒀어요."' }
    ]);
  ml('ml_generation', '"그게 누군데요?"', 32, 66, 14,
    '예를 들려고 내가 자란 시절 최고의 가수 이름을 말했다. 학생 여섯 명이 동시에 물었다. "그게 누군데요?" 숨이 잠깐 멎었다. 전국이 알던 이름이었다.', [
      { label: '노래를 틀어 준다', effects: { bond: 3, sense: 2 }, result: '3분 동안 아무도 휴대폰을 보지 않았다. 끝나고 한 명이 물었다. "이분 요즘 데뷔했어요?"' },
      { label: '학생들의 가수를 하나씩 소개받는다', check: { id: 'check_talk',
          onSuccess: { effects: { study: 2, social: 3 }, result: '여섯 명의 설명이 여섯 시간짜리였다. 다음 주에 내가 안무를 틀리게 따라 하자 수업이 끝나지 않았다.' },
          onFail: { effects: { mental: -1 }, result: '이름을 섞어서 말했다. 두 팬덤이 동시에 화를 냈다. 교실이 처음으로 하나가 되었다. 나에게 맞서서.' } } },
      { label: '벽에 그 가수의 사진을 붙인다', effects: { mental: 2 }, result: '한 달 뒤 누가 옆에 자기 가수의 사진을 붙였다. 벽이 연표가 되었다.' }
    ]);
  ml('ml_busdriver', '첫차 전의 수업', 25, 64, 13,
    '버스 기사 한 분이 새벽 네 시에 수업을 해 줄 수 있느냐고 물었다. 첫차가 다섯 시 십 분이라고 했다. "운전하면서 머릿속으로는 다 해 봤어요. 소리만 안 내 봤지."', [
      { label: '새벽 네 시에 문을 연다', effects: { bond: 5, health: -2 }, result: '40분을 하고 제복을 입고 나갔다. 어느 아침 그 버스를 탔다. 룸미러 속의 입이 작게 움직이고 있었다.' },
      { label: '종점 차고지에서 한다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { bond: 4, social: 2, mental: 3 }, result: '기사 여섯 명이 모였다. 버스 안은 소리가 잘 울렸다. 노선 번호를 딴 합창단이 생겼다.' },
          onFail: { effects: { bond: 2, health: -1 }, result: '엔진 소리에 아무것도 들리지 않았다. 커피만 마시고 왔다. 무료로 태워 주셨다.' } } },
      { label: '듣기 좋은 녹음을 만들어 드린다', effects: { sense: 1, bond: 2, study: 1 }, result: '한 바퀴 도는 데 걸리는 78분에 맞춰 만들었다. 막히는 날에는 한 번 더 들으신다고 했다.' }
    ]);
  ml('ml_breakup', '이별한 학생', 23, 62, 13,
    '학생이 이별했다. 그날부터 슬픈 곡만 하겠다고 했다. 네 주째 같은 곡이었다. 놀랍게도 소리는 태어나서 제일 좋았다.', [
      { label: '그대로 하게 둔다', effects: { sense: 2, bond: 3 }, result: '다섯째 주에 학생이 말했다. "이제 이 곡 질려요." 다 나은 것이었다. 소리도 원래대로 돌아왔다.' },
      { label: '녹음해 둔다', effects: { bond: 2, sense: 2 }, result: '1년 뒤 새 애인과 함께 듣다가 기겁했다. "이거 저예요?" 지워 달라고 했다. 아까워서 하나는 남겼다.' },
      { label: '신나는 곡을 들이민다', check: { id: 'check_talk',
          onSuccess: { effects: { social: 2, mental: 3 }, result: '울면서 신나는 곡을 했다. 둘 다 웃음이 터졌다. 세상에서 가장 이상한 버전이었고 앙코르까지 했다.' },
          onFail: { effects: { mental: -1, bond: -1 }, result: '"선생님은 사랑을 몰라요." 반박하려다 그만두었다.' } } }
    ]);
  ml('ml_piano_left', '버려지는 피아노', 24, 66, 14,
    '재활용장에 피아노가 나와 있었다. 폐기물 스티커가 붙어 있었다. 뚜껑을 열자 건반에 스티커가 붙어 있었다. 도, 레, 미. 아이 글씨였다. 비가 올 것 같은 하늘이었다.', [
      { label: '수레를 빌려 옮긴다 (20만원)', effects: { money: -20, health: -1, sense: 3, mental: 2 }, result: '조율사가 말했다. "이건 고치는 값이 더 들어요." 소리가 조금 이상한 채로 두었다. 학생들이 제일 좋아하는 피아노가 되었다.' },
      { label: '그 자리에서 한 곡 한다', effects: { mental: 4, sense: 1 }, result: '3층 창문이 열렸다. 한 사람이 끝까지 내려다보다가 손을 흔들었다. 스티커를 붙인 아이의 가족인 것 같았다.' },
      { label: '필요한 곳을 찾아 연결한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 4, social: 2 }, result: '섬에 있는 작은 학교가 받겠다고 했다. 전교생 아홉 명이 배에서 내리는 피아노를 마중 나온 사진이 왔다.' },
          onFail: { effects: { mental: -2 }, result: '전화하는 동안 트럭이 왔다. 내려지는 순간 피아노가 한 번 울렸다. 모든 음이 한꺼번에 났다.' } } }
    ]);
  ml('ml_discount', '"형제 할인 되나요?"', 23, 60, 13,
    '보호자가 물었다. "형제 할인 되나요?" 된다고 했다. "사촌은요?" 다음 주에는 "같은 아파트는요?"라고 물었다. 계산해 보니 이 동네에서 정가를 내는 사람은 한 명이었다. 그 한 명은 할인이 있는 줄 몰랐다.', [
      { label: '모두 같은 값으로 바꾼다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 300, social: 2, mental: 2 }, result: '값을 조금 내리고 할인을 없앴다. 정가를 내던 한 명이 제일 먼저 웃었다. 계산이 쉬워지자 저녁이 생겼다.' },
          onFail: { effects: { money: -200, mental: -2 }, result: '아파트 한 동이 통째로 빠져나갔다. 정가를 내던 한 명은 남았다. 할인해 주고 싶었다.' } } },
      { label: '정가를 내는 한 명에게 말해 준다', effects: { bond: 4, money: -30 }, result: '"알고 있었어요. 오래 하시라고요." 말문이 막혔다.' },
      { label: '"우주인도 할인됩니다"라고 한다', effects: { social: 2, money: -50, bond: 1 }, result: '다음 달에 아이가 우주인 옷을 입고 왔다. 약속은 약속이었다.' }
    ]);
  ml('ml_highnote', '반 키를 내리는 날', 45, 68, 20,
    '시범을 보이는데 늘 되던 데서 걸렸다. 다시 했다. 또 걸렸다. 학생들은 못 들은 척했다. 못 들은 척하는 법은 내가 가르친 적이 없었다.', [
      { label: '반 키를 내린다', effects: { mental: 4, sense: 2 }, result: '내려간 자리에 있던 소리가 뜻밖에 좋았다. 젊을 때는 지나치기만 하던 높이였다.' },
      { label: '그 부분을 학생에게 맡긴다', effects: { bond: 4, mental: 2 }, result: '"여기는 네가 해 줘." 학생이 쉽게 해냈다. 내가 올려 준 자리에서 내가 못 하는 것을 했다. 그게 이 일이었다.' },
      { label: '새벽마다 혼자 연습한다', check: { id: 'check_rehab',
          onSuccess: { effects: { health: 2, mental: 4, sense: 1 }, result: '석 달 뒤 다시 되었다. 아무에게도 말하지 않았는데 학생들이 박수를 쳤다. 역시 다 알고 있었다.' },
          onFail: { effects: { health: -2, mental: -1 }, result: '의사가 말했다. "이제 아껴 쓰셔야 해요." 아껴 쓰는 법을 처음부터 배웠다.' } } }
    ]);
  ml('ml_kid', '우리 아이의 다른 선생님', 28, 60, 40,
    '우리 아이가 음악을 배우고 싶다고 했다. 기뻐서 의자를 꺼냈다. 아이가 말했다. "아니, 다른 선생님한테. 집에서는 가족만 하면 안 돼?"', [
      { label: '다른 선생님을 찾아 준다 (120만원)', effects: { money: -120, bond: 5, mental: 1 }, result: '복도 의자에 앉아 기다렸다. 안에서 틀린 소리가 들렸다. 벌떡 일어났다가 다시 앉았다. 보호자의 의자는 이런 자리였다.' },
      { label: '한 번만 해 보자고 한다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { bond: 3, sense: 1 }, result: '한 번이 두 번이 되었다. 아이가 정한 규칙은 하나였다. 틀려도 눈썹을 올리지 않기. 제일 어려운 규칙이었다.' },
          onFail: { effects: { bond: -2, mental: -2 }, result: '7분 만에 아이가 말했다. "학생들한테도 이래?" 아니었다. 학생들에게는 참을성이 있었다.' } } },
      { label: '부엌에서 같이 흥얼거리기만 한다', effects: { bond: 4, mental: 3 }, result: '설거지할 때마다 화음이 붙었다. 배운 적도 가르친 적도 없는 화음이었다.' }
    ], { kidAge: [7, 15] });
  ml('ml_contract', '4대 보험', 27, 58, 14,
    '같은 곳에서 여러 해를 일했다. 출근 시간도 자리도 정해져 있었다. 그런데 서류에는 "프리랜서"라고 되어 있었다. 동료가 그만두면서 퇴직금을 물었다가 웃음만 듣고 왔다고 했다.', [
      { label: '근로 계약을 다시 쓰자고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 400, mental: 3, social: 1 }, result: '출퇴근 기록과 시간표를 모아 갔다. 대표가 한참 넘겨 보더니 새 계약서를 꺼냈다. 동료의 퇴직금도 같이 정리되었다.' },
          onFail: { effects: { mental: -3 }, result: '"우리 가족 같은 사이잖아요." 가족은 그런 서류를 쓰지 않는다고 했다. 그 말은 맞았다. 가족은 월급도 안 준다.' } } },
      { label: '고용노동부에 상담해 본다', effects: { study: 3, mental: 1, money: 200 }, result: '이름이 아니라 실제로 어떻게 일했는지를 본다고 했다. 상담하는 분이 물었다. "앞에 똑같은 분이 세 분 계셨어요. 같은 학원이세요?"' },
      { label: '진짜 프리랜서처럼 일한다', effects: { mental: 2, health: 2, money: -200 }, result: '수업만 하고 바로 퇴근했다. 청소도 전단지도 하지 않았다. 처음으로 서류와 생활이 맞았다.' }
    ], { musicStage: ['trainer', 'teacher'], stageYears: { min: 3 } });
  ml('ml_last', '마지막 레슨', 69, 69, 1,
    '마지막 수업이 끝났다. 학생이 돌아간 뒤에도 방에는 소리가 조금 남아 있었다. 의자 두 개가 나란히 있었다. 하나는 늘 비는 의자였고, 하나는 늘 내가 앉던 의자였다.', [
      { label: '학생의 의자에 앉아 본다', effects: { mental: 6, bond: 1 }, milestone: { icon: '🪑', text: '학생의 의자에 앉아 마지막 수업을 마쳤다' }, result: '내 의자가 생각보다 가까이 있었다. 이렇게 가까운 데서 한숨을 쉬었구나 싶었다. 웃기도 했을 것이다. 웃은 날이 더 많았기를 바랐다.' },
      { label: '제자들과 한 곡을 한다', effects: { bond: 6, mental: 4 }, milestone: { icon: '🪑', text: '제자들과 한 곡을 함께하고 일을 마쳤다' }, result: '나이도 실력도 제각각이었다. 그런데 다들 같은 자리에서 숨을 쉬었다. 내가 쉬던 자리였다.' },
      { label: '틀린 음을 하나 내고 불을 끈다', effects: { mental: 5, sense: 2 }, milestone: { icon: '🪑', text: '틀린 음 하나를 남기고 일을 마쳤다' }, result: '첫 제자의 첫 음과 같은 음이었다. 그 음도 있는 음이었다.' }
    ], null, true);

  // ════ 보컬 트레이너만 ════
  const vt = (...a) => add(['trainer'], ...a);
  vt('ml_vt_nodule', '쉬지 않는 목', 23, 60, 18,
    '가수 지망생의 목소리가 2주째 쉬어 있었다. 병원에서는 한 달 동안 노래하지 말라고 했다. 오디션은 열흘 뒤였다. 학생이 속삭였다. "이번 한 번만요." 속삭이는 것도 안 된다고 했는데.', [
      { label: '오디션을 미루게 한다', effects: { bond: 3, mental: 1 }, result: '한 달 동안 글로 싸웠다. 메모지 두 권을 썼다. 목이 나은 날 첫마디가 "감사합니다"였다. 두 번째는 "근데 너무하셨어요"였다.' },
      { label: '회사에 직접 연락해 본다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { bond: 4, social: 2, mental: 2 }, result: '담당자가 말했다. "아픈 걸 말해 주는 사람이 처음이에요." 날짜가 한 달 뒤로 바뀌었고 다른 지원자 두 명의 날짜도 바뀌었다.' },
          onFail: { effects: { mental: -2, bond: 1 }, result: '"다음 기회에 뵐게요." 학생은 문자를 보고 고개를 끄덕였다. 목이 나으면 다음이 있다고 종이에 크게 적었다.' } } },
      { label: '낮은 곡으로 바꿔 나가게 한다', effects: { bond: 1, health: -1, fame: 1, mental: -2 }, result: '붙었다. 그런데 목소리가 돌아오는 데 반년이 걸렸다. 붙은 게 맞는지 둘 다 자신이 없었다.' }
    ]);
  vt('ml_vt_monthly', '월말 평가의 유리창', 26, 58, 16,
    '기획사에서 연습생들의 월말 평가를 도와 달라고 했다. 유리창 너머로 열다섯 살이 서 있었다. 점수표의 맨 아래 칸은 이랬다. "계속 / 보류 / 정리." 정리라는 글자가 책상 치우는 말 같았다.', [
      { label: '점수 대신 문장을 적는다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 3, bond: 3 }, result: '"고음이 약함" 대신 "두 달이면 고음이 열릴 목"이라고 적었다. 회사가 두 달을 기다렸다. 다음 달부터 점수표에 문장 칸이 생겼다.' },
          onFail: { effects: { mental: -2 }, result: '"그래서 동그라미는 어디예요?" 긴 문장 옆에 누군가 대신 표시했다.' } } },
      { label: '평가가 끝난 아이를 불러 세운다', effects: { bond: 4, mental: 1 }, result: '"오늘 둘째 줄 좋았어." 아이는 복도에서 한참 서 있었다. 그 한마디를 몇 년 뒤까지 기억하고 있었다.' },
      { label: '정해진 대로 표시한다 (300만원)', effects: { money: 300, mental: -3 }, result: '세 명에게 "정리"를 표시했다. 나오는 길에 그중 한 명과 승강기를 같이 탔다. 아이가 배꼽 인사를 했다.' }
    ]);
  vt('ml_vt_actor', '석 달 안에 가수처럼', 27, 60, 14,
    '유명 배우가 가수 역을 맡았다며 찾아왔다. 촬영까지 석 달이었다. 첫 소리를 듣고 눈을 감았다. 배우가 물었다. "심각한가요?" 매니저가 먼저 고개를 끄덕였다.', [
      { label: '석 달 동안 매일 만난다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { money: 600, fame: 5, mental: 2 }, result: '영화에서 배우가 직접 불렀다. 기사마다 "대역인 줄 알았다"고 했다. 자막 맨 끝에서 내 이름이 0.7초 동안 지나갔다.' },
          onFail: { effects: { money: 400, mental: -1 }, result: '노래는 다른 사람이 불렀다. 대신 숨 쉬는 모습이 진짜 가수 같다는 평이 나왔다. 그건 내가 가르친 것이었다.' } } },
      { label: '못 부르는 가수 역으로 바꾸자고 한다', effects: { fame: 2, social: 2 }, result: '감독이 무릎을 쳤다. 영화에서 제일 유명한 장면이 되었다. 연기가 아니라는 것은 셋만 알았다.' },
      { label: '정중히 거절한다', effects: { mental: 2, bond: 1 }, result: '그 석 달 동안 원래 학생들을 가르쳤다. 영화는 안 보았다. 궁금해서 예고편만 네 번 보았다.' }
    ]);
  vt('ml_vt_karaoke', '노래방 98점', 22, 62, 14,
    '회사원 학생이 노래방 기계를 이기고 싶다고 했다. 회식마다 부장이 98점을 받고 자기는 62점이라고 했다. "감정은 필요 없고요, 점수만요."', [
      { label: '기계가 좋아하는 창법을 연구한다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { money: 100, social: 3, study: 1 }, result: '기계는 크고 또박또박한 소리를 좋아했다. 다음 회식에서 99점이 나왔다. 부장이 조용히 내 연락처를 물어보았다고 했다.' },
          onFail: { effects: { mental: 1 }, result: '셋이서 노래방 여섯 시간을 연구했다. 최고점은 탬버린만 친 판에서 나왔다.' } } },
      { label: '점수가 안 나오는 기계를 추천한다', effects: { mental: 2, social: 1 }, result: '다음 회식 장소를 학생이 예약했다. 아무도 몇 점인지 몰랐고 처음으로 다 같이 불렀다.' },
      { label: '감정을 조금만 넣어 보자고 한다', effects: { bond: 3, sense: 1 }, result: '71점이 나왔다. 그런데 노래가 끝나자 옆방에서 박수를 쳤다. 학생은 그 뒤로 점수 화면을 껐다.' }
    ]);
  vt('ml_vt_ghost', '무대 뒤의 마이크', 27, 58, 14,
    '공연 두 시간 전, 가수의 목이 잠겼다. 관계자가 내 팔을 잡았다. "선생님이 뒤에서 불러 주시면 아무도 몰라요." 객석에서는 벌써 이름을 부르고 있었다.', [
      { label: '관객에게 사실대로 말하자고 한다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 4, mental: 4, bond: 2 }, result: '가수가 갈라진 목소리로 말했다. "오늘은 여러분이 불러 주세요." 만 명이 불렀다. 그 공연은 지금도 전설로 남아 있다.' },
          onFail: { effects: { mental: -2 }, result: '의견은 받아들여지지 않았고 녹음한 노래가 나왔다. 나는 맨 뒤에서 들었다. 입 모양이 반 박자 늦었다.' } } },
      { label: '뒤에서 부른다 (500만원)', effects: { money: 500, mental: -3 }, result: '박수가 쏟아졌다. 커튼 뒤에서 나도 모르게 고개를 숙여 인사했다. 아무도 보지 못했다.' },
      { label: '무대에 함께 서서 화음을 맡는다', effects: { fame: 3, sense: 2, bond: 2 }, result: '못 내는 음마다 내가 옆에서 받쳤다. 객석에서 누가 외쳤다. "저 사람 누구야!" 가수가 마이크를 돌렸다. "제 선생님이요."' }
    ], { flags: { not: ['inService', 'unknown'] } });
  vt('ml_vt_accent', '노래할 때만 사라지는 것', 23, 60, 13,
    '말을 더듬는 회사원이 왔다. 발표가 무섭다고 했다. 그런데 노래를 시키자 한 번도 막히지 않았다. 본인이 제일 놀랐다. "저 지금… 어떻게 한 거예요?"', [
      { label: '말에 가락을 조금 붙여 본다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { bond: 5, study: 2, mental: 3 }, result: '전문 치료와 함께 반년을 했다. 발표 날 문자가 왔다. "막혔는데 안 무서웠어요." 그 말이 더 좋았다.' },
          onFail: { effects: { bond: 2, mental: -1 }, result: '가락이 너무 붙어서 "안녕하십니까"가 뮤지컬이 되었다. 둘이 한참 웃었다. 언어 치료실을 함께 찾아갔다.' } } },
      { label: '언어 치료 전문가를 소개한다', effects: { study: 2, bond: 2 }, result: '내가 할 수 있는 일과 없는 일을 나눠 말했다. 치료실이 끝나는 날마다 여기에 와서 한 곡씩 부르고 갔다.' },
      { label: '한 곡 더 부르게 한다', effects: { bond: 3, mental: 2 }, result: '세 곡을 연달아 불렀다. 문을 나서며 그 사람이 말했다. "오늘 말 제일 많이 했어요."' }
    ]);

  // ════ 음악 학원 강사만 ════
  const te = (...a) => add(['teacher'], ...a);
  te('ml_te_circles', '한 번에 세 개씩', 21, 60, 20,
    '열 번 칠 때마다 동그라미를 열 개 칠하는 종이가 있었다. 아이가 5분 만에 다 칠해 왔다. 연습실 밖에서 들은 것은 두 번이었다. 동그라미는 아주 예쁘게 칠해져 있었다.', [
      { label: '"와, 색칠 잘했다"라고 한다', effects: { bond: 3, mental: 2 }, result: '아이가 먼저 무너졌다. "사실은 두 번 쳤어요…" 나도 고백했다. 어릴 때 한 번에 세 개씩 칠했다고.' },
      { label: '동그라미를 없애고 녹음을 해 온다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { study: 2, social: 2 }, result: '아이가 자기 소리를 처음 들었다. "이거 저예요? 왜 이래요?" 그날은 스무 번을 쳤다. 칠할 종이도 없는데.' },
          onFail: { effects: { mental: -1 }, result: '녹음 파일 열 개가 왔다. 열 개가 모두 똑같았다. 기침 소리의 위치까지.' } } },
      { label: '친 만큼만 칠하는 날을 정한다', effects: { bond: 2, study: 1 }, result: '정직한 날의 종이는 대부분 하얬다. 하얀 종이를 벽에 붙여 두었다. 조금씩 채워졌다.' }
    ]);
  te('ml_te_same', '만 번째 같은 곡', 28, 64, 16,
    '아이들은 모두 그 곡을 치고 싶어 했다. 오늘 하루에만 열한 번을 들었다. 엘리베이터에서도, 후진하는 트럭에서도 그 곡이 나왔다. 꿈에서도 나왔다. 꿈에서는 틀린 데서 멈췄다.', [
      { label: '그 곡을 열 가지로 바꿔 친다', effects: { sense: 4, mental: 3 }, result: '트로트로, 왈츠로, 거꾸로 쳤다. 아이들이 복도에 모여들었다. 열한 번째에 처음으로 다시 좋아졌다.' },
      { label: '왜 치고 싶은지 묻는다', effects: { bond: 3, study: 1 }, result: '"할머니가 이것만 아세요." 그날부터 그 곡은 다르게 들렸다. 며칠 동안은.' },
      { label: '귀마개를 산다', effects: { mental: 2, bond: -1 }, result: '귀마개를 껴도 마음속에서 들렸다. 셋째 마디의 틀린 음까지.' }
    ]);
  te('ml_te_contest', '대상이 여덟 명', 23, 60, 15,
    '콩쿠르에 학생들을 데려갔다. 결과가 붙었다. 대상이 여덟 명, 최우수상이 열두 명, 우수상이 나머지 전부였다. 트로피 값은 따로였다. 아이는 대상이라며 뛰어왔다.', [
      { label: '같이 뛴다', effects: { bond: 4, mental: 2 }, result: '아이에게는 세상에 하나뿐인 대상이었다. 여덟 개 중 하나라는 말은 스무 살이 되면 하기로 했다.' },
      { label: '다음 해부터 우리끼리 음악회를 연다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { social: 3, bond: 3, money: -50 }, result: '상은 아이들이 정했다. "제일 크게 틀리고 안 운 상." 그 상이 제일 받고 싶은 상이 되었다.' },
          onFail: { effects: { mental: -2, money: -80 }, result: '"트로피는 없나요?" 보호자들이 물었다. 결국 다음 해에도 참가비를 냈다.' } } },
      { label: '트로피 값을 보호자들에게 미리 알린다', effects: { social: 2, mental: 1 }, result: '절반이 사지 않겠다고 했다. 대신 그 돈으로 다 같이 피자를 먹었다. 피자가 더 컸다.' }
    ]);
  te('ml_te_van', '학원 차', 25, 62, 14,
    '운전하시는 분이 다쳐서 내가 학원 차를 몰게 되었다. 아이 열한 명이 동시에 다른 노래를 불렀다. 신호에 걸리자 한 아이가 말했다. "선생님, 저 지금 토할 것 같은데 참을 수 있어요."', [
      { label: '바로 차를 세운다', effects: { health: 1, bond: 3 }, result: '참을 수 없었다. 길가에 나란히 서서 바람을 쐬었다. 다음 날부터 운전석 옆에 봉지와 사탕을 두었다.' },
      { label: '다 같이 한 노래를 부르게 한다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { bond: 4, sense: 1, mental: 2 }, result: '돌림노래가 되었다. 뒷줄이 한 박자 늦게 따라왔다. 창문을 열자 정류장 사람들이 쳐다보았다. 학원 광고가 필요 없었다.' },
          onFail: { effects: { mental: -2, health: -1 }, result: '열한 명이 각자 자기 노래를 더 크게 불렀다. 내릴 때 귀에서 소리가 났다. 토하지는 않았다.' } } },
      { label: '승하차 확인표를 만든다', effects: { study: 2, social: 1 }, result: '내린 뒤 맨 뒷자리까지 걸어가 확인하는 칸을 넣었다. 어느 날 거기서 잠든 아이를 찾았다. 표를 한 장 더 붙였다.' }
    ]);
  te('ml_te_wrist', '젓가락이 무거운 날', 32, 64, 15,
    '하루에 여섯 시간씩 시범을 보인 지 여러 해였다. 아침에 젓가락이 무거웠다. 병원에서 힘줄이 부었다고 했다. "직업이 뭐예요?" 대답하기 전에 의사가 내 손가락을 보고 고개를 끄덕였다.', [
      { label: '한 달 동안 말로만 가르친다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { health: 3, social: 2, study: 1 }, result: '손을 못 쓰니 귀가 열렸다. 학생들이 혼자 찾아낼 때까지 기다리게 되었다. 손이 나은 뒤에도 절반만 보여 주었다.' },
          onFail: { effects: { health: 1, mental: -1 }, result: '"이렇게, 아니, 이렇게" 하다가 결국 손이 나갔다. 의사에게 또 혼났다.' } } },
      { label: '시범은 잘하는 학생에게 맡긴다', effects: { health: 2, bond: 3 }, result: '열세 살이 선생님 의자에 앉았다. 말투까지 나를 똑같이 따라 했다. 내가 그런 말을 그렇게 자주 하는지 몰랐다.' },
      { label: '파스를 붙이고 계속한다', effects: { health: -4, money: 100 }, result: '연습실에서 파스 냄새가 났다. 아이들이 그 냄새를 음악 냄새라고 불렀다. 병뚜껑은 아이들이 따 주었다.' }
    ]);
  te('ml_te_tuner', '조율사의 귀', 25, 66, 13,
    '봄가을마다 오시는 조율사가 있었다. 일흔이 넘으셨다. 피아노 속에 머리를 넣고 말씀하셨다. "이 집 애들은 도를 세게 치네. 화난 애가 하나 있어." 누구인지 바로 떠올랐다.', [
      { label: '그 아이에게 요즘 어떤지 묻는다', effects: { bond: 5 }, result: '집이 멀리 이사 간다고 했다. 말할 데가 없어서 도에 말하고 있었다. 마지막 달에는 도가 부드러웠다.' },
      { label: '조율하는 법을 배워 본다', check: { id: 'check_rehab',
          onSuccess: { effects: { sense: 3, study: 2 }, result: '소리가 맞는 순간 울림이 멈췄다. 조율사가 말했다. "이제 들리지? 사람도 그래." 무슨 뜻인지는 나중에 알았다.' },
          onFail: { effects: { sense: 1, mental: 1 }, result: '한 음을 맞추는 데 두 시간이 걸렸다. 조율사가 2분 만에 다시 맞추셨다.' } } },
      { label: '따뜻한 차를 내드린다', effects: { bond: 3, mental: 2 }, result: '차를 마시며 이 동네 피아노의 역사를 들었다. 옛날에는 골목마다 있었다고 했다. 이제 우리 집이 마지막이었다.' }
    ]);

  // ════ 입시학원 원장만 ════
  const ac = (...a) => add(['academy'], ...a);
  ac('ml_ac_room', '새벽 두 시의 연습실', 32, 64, 18,
    '연습실은 밤 열 시까지였다. 닫으러 들어갔는데 3번 방에 불이 켜져 있었다. 학생이 손전등으로 악보를 비추고 있었다. 집에는 소리를 낼 곳이 없다고 했다.', [
      { label: '자정까지 문을 연다', effects: { bond: 4, health: -2 }, result: '3번 방이 차자 4번 방이 찼다. 나는 소파에서 졸았다. 열두 시가 되면 학생들이 나를 깨워 집에 보냈다.' },
      { label: '안전한 이용 규칙을 만들어 맡긴다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { social: 3, money: 200, mental: 1 }, result: '귀가 시간과 연락처를 적고, 두 명 이상일 때만 남기로 했다. 일 년 동안 규칙을 어긴 사람은 딱 한 명, 나였다.' },
          onFail: { effects: { mental: -2, money: -100 }, result: '첫 주에 방음문이 고장 났다. 건물 전체가 새벽 한 시의 고음을 들었다.' } } },
      { label: '낮에 빈 시간을 무료로 열어 준다', effects: { bond: 3, money: -50 }, result: '학교가 끝나고 뛰어오는 발소리가 늘 네 시 이십 분에 났다. 그 소리로 시간을 알았다.' }
    ]);
  ac('ml_ac_reserve', '예비 1번', 33, 66, 18,
    '학생이 예비 번호 1번을 받았다. 한 명만 등록하지 않으면 붙는다. 마지막 날 저녁 아홉 시가 마감이었다. 여덟 시 사십 분, 학원의 모두가 전화기 하나를 보고 있었다.', [
      { label: '끝까지 함께 기다린다', effects: { bond: 5, mental: 1 }, result: '여덟 시 오십칠 분에 전화가 울렸다. 대출 광고였다. 다들 비명을 질렀다. 여덟 시 오십구 분에 한 번 더 울렸다. 이번에는 아니었다.' },
      { label: '내년 이야기를 꺼낸다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 3, study: 2 }, result: '아홉 시가 지났다. 준비해 둔 말을 했다. "한 명 차이면 일 년 뒤에는 앞이야." 다음 해에 맨 앞으로 붙었다.' },
          onFail: { effects: { mental: -3 }, result: '"아직 20분 남았잖아요." 학생의 목소리가 갈라졌다. 20분은 그 사람의 것이었다.' } } },
      { label: '밥을 시킨다', effects: { bond: 4, money: -10 }, result: '짜장면이 도착한 순간 전화가 울렸다. 학교였다. 모두 젓가락을 든 채로 껴안았다. 면이 다 불었는데 아무도 신경 쓰지 않았다.' }
    ]);
  ac('ml_ac_song', '모두가 고른 그 노래', 32, 64, 15,
    '올해 입시생 열여덟 명 중 열한 명이 같은 노래를 골랐다. 심사위원은 하루에 백 명을 듣는다. 열한 명 모두 이유가 같았다. "작년에 붙은 선배가 이거 했대요."', [
      { label: '한 명씩 어울리는 곡을 찾아 준다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { fame: 4, social: 2, health: -1 }, result: '서랍 속의 오래된 곡들을 꺼냈다. 시험장에서 심사위원이 고개를 들었다고 했다. "이 학원은 다 다르네요." 최고의 칭찬이었다.' },
          onFail: { effects: { mental: -2 }, result: '"이건 아무도 안 하는 곡이잖아요." 그래서 고른 것이라고 말했지만 학생의 얼굴은 불안했다. 결국 열한 명이 같은 노래로 나갔다.' } } },
      { label: '열한 명을 한 방에서 이어 부르게 한다', effects: { study: 2, bond: 2 }, result: '일곱 번째에서 모두 지쳤다. "심사위원님들 불쌍하다." 여섯 명이 스스로 곡을 바꿨다.' },
      { label: '작년 그 선배를 부른다', effects: { bond: 3, social: 1 }, result: '"저 그 노래로 붙은 게 아니라, 그 노래를 제일 좋아해서 붙은 거예요." 교실이 조용해졌다.' }
    ]);
  ac('ml_ac_wall', '계란판', 32, 60, 14,
    '방음 공사 견적이 3,000만원 나왔다. 예산은 800만원이었다. 옆 건물은 요가원이었다. 명상 시간마다 우리 드럼이 함께했다. 직원이 물었다. "계란판은 어때요?"', [
      { label: '학생들과 직접 공사한다 (800만원)', check: { id: 'check_rehab',
          onSuccess: { effects: { money: -800, bond: 5, mental: 3 }, result: '보름이 걸렸다. 벽마다 만든 사람의 이름을 안쪽에 적었다. 요가원에서 문자가 왔다. "오늘은 마음이 고요합니다."' },
          onFail: { effects: { money: -900, health: -2, mental: -1 }, result: '벽은 섰는데 문이 안 닫혔다. 문을 맞추는 데 100만원이 더 들었다.' } } },
      { label: '요가원과 시간표를 맞춘다', effects: { social: 3, bond: 2 }, result: '명상 시간에는 우리도 불을 끄고 쉬었다. 학생들의 긴장이 줄었다. 시험 전날에는 요가원에서 무료로 한 시간을 열어 주었다.' },
      { label: '계란판을 붙인다 (5만원)', effects: { money: -5, mental: 1 }, result: '소리는 그대로 나갔고 방은 아주 귀여워졌다. 사진 찍으러 오는 사람이 생겼다.' }
    ]);
  ac('ml_ac_empty', '정원 미달', 36, 66, 15,
    '해마다 원서를 넣는 학생이 줄었다. 지방의 어느 실용음악과가 문을 닫는다고 했다. 우리 학생 세 명이 다니는 학교였다. 상담 전화는 오후 내내 한 통이었다. 잘못 건 전화였다.', [
      { label: '입시 말고 어른들의 반을 만든다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 500, social: 3, mental: 2 }, result: '퇴근한 사람들이 넥타이를 풀고 드럼을 쳤다. 시험이 없는데 제일 열심히 했다. 저녁 일곱 시가 제일 바쁜 시간이 되었다.' },
          onFail: { effects: { money: -300, mental: -2 }, result: '전단지를 보고 온 사람은 셋이었다. 둘은 한 달 만에 야근에 졌다. 남은 한 명과 듀엣을 했다.' } } },
      { label: '학교가 없어지는 세 명을 돕는다', effects: { bond: 5, study: 1 }, result: '편입 요강을 함께 읽고 연습실을 내주었다. 셋은 다른 학교에서도 셋이서 팀을 했다. 팀 이름이 "폐과"였다.' },
      { label: '작은 곳으로 옮긴다', effects: { money: 300, mental: -1, health: 1 }, result: '방이 여섯 개에서 세 개가 되었다. 모든 소리가 다 들렸다. 누가 오늘 기분이 안 좋은지 문 앞에서 알 수 있었다.' }
    ]);
  ac('ml_ac_band', '졸업생의 이름표', 38, 67, 16,
    '학원 문 앞에 공연 포스터가 붙어 있었다. 졸업생 네 명이 만든 밴드였다. 우리 학원에서 만난 사이였다. 팀 이름이 우리 학원 주소였다. 작은 글씨로 적혀 있었다. "원장님은 무료, 대신 맨 앞자리."', [
      { label: '맨 앞자리에 앉는다', effects: { bond: 5, mental: 5 }, result: '손을 어디에 둘지 몰랐다. 마지막 곡 전에 보컬이 말했다. "저희가 처음 만난 방이 3번 방이에요." 그 방은 내가 창고로 쓰려던 방이었다.' },
      { label: '학생들을 다 데려간다 (40만원)', effects: { money: -40, bond: 4, social: 2 }, result: '돌아오는 길에 학생들이 멤버를 짜고 있었다. 벌써 보컬이 네 명이었다. 드럼은 아무도 없었다.' },
      { label: '맨 뒤에 서서 듣는다', effects: { mental: 4, sense: 2 }, result: '소리는 뒤에서 들어야 안다. 넷 다 각자 소리를 줄여 서로를 들려주고 있었다. 그건 가르친 적이 없었다.' }
    ]);

  // ════ 버스킹·크리에이터 ════
  const mk = (...a) => add(['creator'], ...a);
  mk('mk_one', '한 명의 관객', 20, 56, 20,
    '비가 올 것 같은 저녁이었다. 다들 지나가고 한 사람만 남아 있었다. 정장에 구두를 신고 계단에 앉아 있었다. 준비한 노래는 일곱 곡이었다. 두 번째 곡이 끝나자 빗방울이 떨어졌다.', [
      { label: '일곱 곡을 모두 부른다', setFlagAge: { mkOneAt: 6 }, effects: { mental: 2, health: -1, bond: 2 }, result: '그 사람은 우산도 없이 끝까지 들었다. 박수가 하나뿐이라 아주 또렷했다. 케이스에는 돈 대신 사직서가 들어 있었다. 반으로 접혀 있었다.' },
      { label: '듣고 싶은 노래를 묻는다', effects: { bond: 4, sense: 1 }, result: '"아무거나요. 조용하지만 않으면 돼요." 제일 시끄러운 노래를 불렀다. 그 사람이 처음으로 발을 움직였다.' },
      { label: '장비가 젖기 전에 접는다', effects: { health: 1, mental: -1 }, result: '짐을 싸고 돌아보니 그 사람은 아직 앉아 있었다. 인사를 했는데 듣지 못한 것 같았다. 집에 와서도 그 계단이 생각났다.' }
    ]);
  mk('mk_one_after', '그날의 관객', 26, 64, 50,
    '공연이 끝나고 한 사람이 다가왔다. 아이 손을 잡고 있었다. "저, 기억 안 나시죠? 비 오는 날 계단요." 일곱 곡이 떠올랐다. "그날 회사에 사직서를 내러 가던 길이었어요. 사실은 그보다 더 많은 걸 그만두고 싶었고요."', [
      { label: '그날의 일곱 곡을 다시 부른다', effects: { bond: 5, mental: 6 }, milestone: { icon: '☔', text: '비 오는 날의 한 명뿐인 관객을 다시 만났다' }, result: '이번에는 관객이 많았다. 그런데 박수 하나가 또렷하게 들렸다. 아이가 물었다. "이 노래 왜 다 알아?"' },
      { label: '돌려주지 못한 사직서를 꺼낸다', effects: { bond: 5, mental: 4 }, milestone: { icon: '☔', text: '비 오는 날의 한 명뿐인 관객을 다시 만났다' }, result: '케이스 안주머니에 계속 넣고 다녔다. 그 사람이 펴 보더니 크게 웃었다. "맞춤법 틀렸네요. 안 내길 잘했다."' },
      { label: '"와 주셔서 고맙습니다"라고만 한다', effects: { bond: 4, mental: 4 }, milestone: { icon: '☔', text: '비 오는 날의 한 명뿐인 관객을 다시 만났다' }, result: '"제가 할 말인데요." 두 사람이 서로 먼저 고개를 숙이려다 이마를 부딪쳤다.' }
    ], { ageReached: 'mkOneAt' });
  mk('mk_story', '사연이 있는 영상', 22, 56, 17,
    '노래를 듣던 분이 울면서 자기 이야기를 들려주었다. 먼저 떠난 사람이 좋아하던 노래라고 했다. 카메라가 계속 돌아가고 있었다. 집에 와서 보니 정말 좋은 장면이었다. 연락처는 묻지 않았다.', [
      { label: '제목을 붙여 올린다', setFlagAge: { mkStoryAt: 3 }, effects: { fame: 8, money: 400, mental: -2 }, result: '하룻밤에 40만 번 재생되었다. 다들 함께 울었다는 댓글을 달았다. 그분이 보았을지는 생각하지 않으려 했다.' },
      { label: '그분이 다시 올 때까지 기다린다', check: { id: 'check_mk_live',
          onSuccess: { effects: { bond: 5, fame: 4, mental: 3 }, result: '같은 자리에서 다섯 주를 불렀다. 다섯째 주에 그분이 왔다. 영상을 함께 보고 말했다. "얼굴은 빼고, 노래는 남겨 주세요."' },
          onFail: { effects: { mental: 1, bond: 1 }, result: '그분은 오지 않았다. 영상은 폴더 안에 그대로 있다. 이름은 "보내지 않음"이다.' } } },
      { label: '노래하는 부분만 올린다', effects: { mental: 2, fame: 1 }, result: '재생 수는 평소와 같았다. 댓글이 하나 달렸다. "이날 저 거기 있었어요. 이야기 안 올려 주셔서 감사해요."' }
    ]);
  mk('mk_story_after', '"내려 주세요"', 25, 60, 50,
    '메일이 왔다. "그 영상 속 사람의 딸입니다. 회사 사람들이 다 알게 되었어요. 어머니는 그 뒤로 그 거리에 못 가세요. 내려 주세요." 영상은 이제 200만 번을 넘었다. 내 채널에서 제일 유명한 영상이었다.', [
      { label: '바로 내리고 찾아가 사과한다', effects: { fame: -4, money: -400, mental: 2, bond: 3 }, milestone: { icon: '🗑️', text: '가장 유명한 영상을 스스로 내렸다' }, result: '그분은 화를 내지 않았다. "노래는 좋았어요. 그날은 그냥 들은 걸로 하고 싶었어요." 수익은 모두 그분이 고른 곳에 보냈다.' },
      { label: '퍼진 영상까지 모두 내리게 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { fame: -3, study: 2, mental: 3 }, milestone: { icon: '🗑️', text: '퍼진 영상을 끝까지 찾아 내렸다' }, result: '두 달 동안 백스물여섯 곳에 연락했다. 마지막 한 곳이 내려간 날 딸에게서 답장이 왔다. "어머니랑 어제 그 거리에 갔다 왔어요."' },
          onFail: { effects: { fame: -3, mental: -3 }, result: '내 것은 내렸다. 그런데 아침마다 새로운 곳에서 또 나왔다. 올리는 데는 3초가 걸렸었다.' } } },
      { label: '얼굴만 가리고 남긴다', effects: { fame: -2, mental: -4 }, result: '답장은 없었다. 가린 자리가 오히려 눈에 띄었다. 한 달 뒤 스스로 내렸다. 한 달이 늦었다.' }
    ], { ageReached: 'mkStoryAt' });
  mk('mk_shop', '치킨집 사장님', 20, 58, 16,
    '노래를 시작하자 뒤의 치킨집 문이 벌컥 열렸다. 사장님이 앞치마를 두른 채 나왔다. "학생, 여기서 이러면…" 관객들이 숨을 죽였다. 가게 안에는 손님이 없었다.', [
      { label: '소리를 줄이고 자리를 옮긴다', effects: { bond: 1, mental: -1 }, result: '열 걸음을 옮겼다. 나중에 사장님이 물 한 병을 들고 왔다. "그게 아니라, 좀 더 가까이서 하라고."' },
      { label: '치킨 노래를 즉석에서 만든다', check: { id: 'check_mk_live',
          onSuccess: { effects: { fame: 3, social: 3, bond: 3 }, result: '"바삭, 바삭"이 후렴이었다. 자정에 닭이 다 떨어졌다. 그 뒤로 그 자리는 내 자리가 되었고 저녁은 늘 치킨이었다. 가끔은 밥이 먹고 싶었다.' },
          onFail: { effects: { mental: -1, social: 1 }, result: '운이 맞지 않았다. "튀김옷… 이웃…" 사장님이 고개를 저으며 들어갔다. 그래도 웃고 계셨다.' } } },
      { label: '정해진 공연 구역을 알아본다', effects: { study: 2, social: 1 }, result: '구청에 신청하는 곳이 있었다. 추첨이었고 경쟁률이 내 오디션보다 높았다.' }
    ]);
  mk('mk_plaza', '추첨 번호 88', 23, 58, 14,
    '광장 공연 허가는 추첨이었다. 공을 뽑는 자리에 기타, 저글링, 마술, 태평소가 모여 있었다. 좋은 시간은 토요일 저녁 하나였다. 옆 사람이 말했다. "저는 6년째예요. 마술로도 안 되더라고요."', [
      { label: '떨어진 사람들과 함께 공연을 만든다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { fame: 4, social: 3, bond: 4 }, result: '화요일 오후 두 시를 우리가 가져갔다. 아무도 원하지 않던 시간이었다. 태평소에 맞춰 비둘기가 날았고, 석 달 뒤에는 화요일도 추첨을 했다.' },
          onFail: { effects: { mental: -1, bond: 2 }, result: '모두 다른 박자로 움직였다. 저글링 공이 앰프에 들어갔다. 관객은 정말 즐거워했다.' } } },
      { label: '번호를 믿고 기다린다', effects: { mental: 2, fame: 2 }, result: '88번이 불렸다. 일어서는데 다리가 풀렸다. 옆의 마술사가 진심으로 박수를 쳤다. 손에서 꽃이 나왔다.' },
      { label: '골목에서 한다', effects: { sense: 2, bond: 1 }, result: '허가가 필요 없는 아는 카페의 마당이었다. 열다섯 명이면 꽉 찼다. 마이크도 필요 없었다.' }
    ]);
  mk('mk_exposure', '"노출로 드릴게요"', 21, 52, 17,
    '행사 담당자가 메일을 보냈다. 두 시간 공연, 음향은 직접 준비, 출연료는 없음. 대신 "많은 분들께 노출되실 기회"라고 했다. 마지막 줄에는 "주차도 어려우니 양해 부탁드립니다"라고 적혀 있었다.', [
      { label: '출연료 표를 만들어 답장한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 200, mental: 3, social: 1 }, result: '한 시간 뒤 전화가 왔다. "사실 예산이 있긴 한데요." 있었다. 그 뒤로 표를 모든 답장에 붙였고, 동료들도 같은 표를 쓰기 시작했다.' },
          onFail: { effects: { mental: -1 }, result: '"다른 분들은 다 그냥 해 주시던데요." 다른 분들이 누구인지 물었더니 답장이 끊겼다.' } } },
      { label: '집주인에게도 노출로 낼 수 있는지 물어본다', effects: { mental: 4, social: 1 }, result: '그 답장을 올렸더니 십만 명이 좋아했다. 집주인도 눌렀다. 월세는 그대로였다.' },
      { label: '경험이라 생각하고 간다', effects: { fame: 1, health: -2, mental: -2 }, result: '비까지 왔다. 관객은 담당자와 담당자의 동료였다. 두 시간 동안 두 명에게 노출되었다.' }
    ]);
  mk('mk_claim', '남의 노래, 내 목소리', 21, 56, 15,
    '남의 노래를 불러 올린 영상에 노란 표시가 떴다. "저작권 소유자가 확인되었습니다." 재생 수 80만의 수익이 모두 다른 곳으로 갔다. 생각해 보니 맞는 일이었다. 그래도 통장은 비어 있었다.', [
      { label: '내 노래를 하나 만들어 본다', check: { id: 'check_compose',
          onSuccess: { effects: { sense: 3, fame: 4, mental: 4 }, result: '남의 노래 사이에 슬쩍 끼워 올렸다. "이거 원곡 누구예요?"라는 댓글이 달렸다. 답글에 "저요"라고 쓰는 데 한참 걸렸다.' },
          onFail: { effects: { sense: 1, mental: -1 }, result: '만들고 보니 어디서 들어 본 노래였다. 내가 지난달에 부른 노래였다.' } } },
      { label: '허락을 받는 법을 공부한다', effects: { study: 3, money: 100 }, result: '서류를 읽느라 사흘이 걸렸다. 정식으로 나누는 방법이 있었다. 진작 물어볼걸 싶었다.' },
      { label: '수익 없이 계속 부른다', effects: { sense: 1, mental: 2, bond: 1 }, result: '원곡을 쓴 사람이 댓글을 달았다. "제 노래가 이렇게 부르면 이런 노래였네요." 캡처해서 벽에 붙였다.' }
    ]);
  mk('mk_million', '하룻밤의 백만', 21, 50, 16,
    '아침에 휴대폰이 뜨거웠다. 어젯밤 올린 영상이 백만 번 재생되었다. 노래 때문이 아니었다. 고음을 내는 순간 뒤에서 비둘기가 똑같이 입을 벌렸기 때문이었다.', [
      { label: '비둘기와 후속편을 찍는다', check: { id: 'check_mk_live',
          onSuccess: { effects: { fame: 9, money: 600 }, result: '과자를 뿌렸더니 스물세 마리가 왔다. 코러스가 완벽했다. 노래도 한 번 들어 봐 달라고 자막에 적었다. 열 명 중 한 명이 정말 들었다.' },
          onFail: { effects: { mental: -2, health: -1 }, result: '비둘기는 섭외에 응하지 않았다. 대신 어깨에 흔적을 남겼다. 그 영상은 올리지 않았다.' } } },
      { label: '다음 날 평소처럼 노래를 올린다', effects: { mental: 3, sense: 2, fame: 2 }, result: '재생 수는 천 번이었다. 백만 명이 지나간 자리에 삼백 명이 남아 있었다. 그 삼백 명은 오래 있었다.' },
      { label: '밤새 새로 고침을 누른다', effects: { mental: -3, health: -2, fame: 3 }, result: '사흘 뒤 숫자가 멈췄다. 세상은 춤추는 두더지에게 가 있었다.' }
    ]);
  mk('mk_daily', '365번째 영상', 23, 54, 15,
    '하루에 하나씩 올리겠다고 약속한 지 여섯 달이 지났다. 오늘은 열이 났다. 휴대폰을 들자 알림이 하나 떠 있었다. "오늘 거 언제 올라와요?" 체온계는 38.7도였다.', [
      { label: '쉰다고 올린다', effects: { health: 3, mental: 3 }, result: '한 줄을 쓰는 데 한 시간이 걸렸다. 댓글이 달렸다. "드디어요." "제발 좀 쉬어요." 기다리는 줄만 알았는데 걱정하고 있었다.' },
      { label: '기침하는 채로 부른다', effects: { fame: 2, health: -3, mental: -1 }, result: '"기침이 박자에 맞아요"라는 댓글이 제일 많은 공감을 받았다. 다음 날은 40도였다.' },
      { label: '일주일에 하나로 바꾼다', check: { id: 'check_cast',
          onSuccess: { effects: { sense: 3, mental: 3, fame: 2 }, result: '이유를 솔직하게 말했다. 일주일에 하나를 만들자 하나가 일곱 개보다 오래 남았다.' },
          onFail: { effects: { fame: -3, mental: 1 }, result: '숫자가 줄었다. 추천 화면에서 내가 사라졌다. 대신 저녁에 해 지는 것을 보았다.' } } }
    ]);
  mk('mk_brand', '노래 중간의 음료수', 24, 56, 15,
    '음료 회사가 협찬을 제안했다. 조건은 후렴 직전에 한 모금 마시고 "캬" 하는 것이었다. 노래는 헤어진 사람을 그리워하는 발라드였다. 금액은 넉 달 치 월세였다.', [
      { label: '광고 표시를 하고 노래 뒤에 넣자고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 500, mental: 2 }, result: '다 부르고 나서 진심으로 목이 말랐다. "캬"가 정말 시원했다. 회사는 만족했고 노래도 무사했다.' },
          onFail: { effects: { mental: -1 }, result: '"후렴 직전이 포인트인데요." 포인트가 서로 달랐다. 물을 마셨다.' } } },
      { label: '그대로 한다 (500만원)', effects: { money: 500, fame: 2, mental: -2 }, result: '"네가 없는 밤, 캬." 한동안 거리에서 사람들이 나를 보고 캬 했다. 월세는 냈다.' },
      { label: '신나는 노래로 바꾼다', effects: { money: 300, sense: 1, mental: 1 }, result: '여름 노래를 새로 골랐다. 이번에는 음료가 어울렸다. 헤어진 사람은 다음 주에 그리워하기로 했다.' }
    ]);
  mk('mk_comment', '37번 읽은 댓글', 21, 58, 16,
    '댓글 사백 개가 달렸다. 삼백구십구 개는 좋다는 말이었다. 하나는 이랬다. "아직도 이거 하네." 그 한 줄을 서른일곱 번 읽었다. 나머지는 한 번씩 읽었다.', [
      { label: '"네, 아직도 합니다"라고 답한다', effects: { mental: 5, fame: 2 }, result: '그 답글이 제일 많은 공감을 받았다. 다음 공연에 그 말을 적은 옷을 입은 사람들이 왔다.' },
      { label: '좋은 댓글을 소리 내어 읽는다', effects: { mental: 4 }, result: '삼백구십구 개를 읽는 데 두 시간이 걸렸다. 이백 개쯤에서 목이 메었다. 서른일곱 번 읽은 그 말이 생각나지 않았다.' },
      { label: '댓글 창을 닫는다', check: { id: 'check_cast',
          onSuccess: { effects: { mental: 3, sense: 1 }, result: '이유를 적어 두었더니 편지가 왔다. 손으로 쓴 것이었다. 손으로 쓴 악플은 한 통도 없었다.' },
          onFail: { effects: { mental: -2, fame: -1 }, result: '다른 곳에 "댓글 왜 막았대"라는 글이 올라왔다. 거기까지 가서 읽었다. 서른여덟 번째였다.' } } }
    ]);
  mk('mk_mother', '두 번째 줄의 얼굴', 21, 50, 15,
    '가족에게는 회사에 다닌다고 말해 두었다. 노래하다가 고개를 들었는데 두 번째 줄에 어머니가 서 있었다. 장바구니를 들고 있었다. 파가 비쭉 나와 있었다. 2절이 남아 있었다.', [
      { label: '끝까지 부른다', effects: { bond: 5, mental: 4 }, result: '어머니가 지갑을 열어 케이스에 만원을 넣었다. 집에 와서야 말씀하셨다. "2절이 더 낫더라. 밥은 먹고 하는 거지?"' },
      { label: '어머니에게 마이크를 넘긴다', check: { id: 'check_mk_live',
          onSuccess: { effects: { bond: 6, fame: 4, mental: 4 }, result: '한사코 손을 젓다가 한 소절을 부르셨다. 사람들이 멈춰 섰다. 재능이 어디서 왔는지 그날 알았다.' },
          onFail: { effects: { bond: 2, mental: -1 }, result: '어머니가 파를 휘두르며 도망가셨다. 저녁 내내 놀림을 받았다. 그래도 저녁상이 있었다.' } } },
      { label: '모자를 눌러쓴다', effects: { mental: -3 }, result: '저녁에 전화가 왔다. "오늘 시장에서 너랑 목소리가 똑같은 애를 봤다. 잘하더라." 잠시 있다가 덧붙이셨다. "춥겠더라."' }
    ], { motherHome: true });
  mk('mk_proposal', '세 번째 곡에서 무릎을', 22, 58, 14,
    '누가 쪽지를 건넸다. "세 번째 곡 때 청혼할 거예요. 도와주세요." 두 번째 곡이 끝났을 때 다른 사람이 쪽지를 건넸다. "오늘 헤어지자고 할 거예요. 슬픈 곡은 피해 주세요." 두 사람은 같은 벤치에서 일어났다.', [
      { label: '세 번째 곡을 부르지 않는다', effects: { bond: 3, mental: -1 }, result: '두 번째 곡을 네 번 불렀다. 관객들이 의아해했다. 그사이에 둘은 이야기를 했고, 천천히 다른 방향으로 걸어갔다. 한 사람이 나를 보고 고개를 숙였다.' },
      { label: '앰프가 고장 난 척한다', check: { id: 'check_cast',
          onSuccess: { effects: { bond: 4, social: 3 }, result: '"10분만 쉬겠습니다!" 그 10분이 두 사람에게 필요한 시간이었다. 다음 달에 둘이 따로따로 와서 고맙다고 했다.' },
          onFail: { effects: { mental: -2 }, result: '친절한 관객이 앰프를 고쳐 주었다. 전자 회사에 다닌다고 했다. 세 번째 곡이 시작되었다. 눈을 감고 불렀다.' } } },
      { label: '"두 분 먼저 이야기하고 오세요"라고 쪽지를 돌려준다', effects: { bond: 4, mental: 2 }, result: '한 시간 뒤 둘이 같이 돌아왔다. 손은 잡고 있지 않았고 울고 있지도 않았다. 신나는 곡을 신청했다.' }
    ]);
  mk('mk_repost', '출처: 인터넷', 22, 56, 14,
    '유명한 웃긴 영상 모음에 내 노래가 나왔다. 이름은 없었다. 오른쪽 아래에 "출처: 인터넷"이라고 적혀 있었다. 나는 인터넷이 아니었다. 재생 수는 내 원본의 서른 배였다.', [
      { label: '이름을 적어 달라고 요청한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { fame: 5, money: 200, mental: 2 }, result: '사과와 함께 이름과 주소가 붙었다. 그날 구독자가 두 배가 되었다. 인터넷에게도 이름이 있었다.' },
          onFail: { effects: { mental: -2 }, result: '"홍보해 드린 건데요." 삭제 요청서를 썼다. 처리까지 3주가 걸렸고, 그동안 영상은 할 일을 다 했다.' } } },
      { label: '채널 이름을 "출처 인터넷"으로 바꾼다', effects: { fame: 4, mental: 4 }, result: '전국의 모든 영상이 내 홍보가 되었다. 지금까지 한 일 중에 제일 영리했다.' },
      { label: '다음부터 화면 가운데에 이름을 넣는다', effects: { study: 1, mental: 1 }, result: '이름이 너무 커서 얼굴이 안 보였다. "글씨가 노래하는 줄"이라는 댓글이 달렸다.' }
    ]);
  mk('mk_winter', '영하 7도의 손', 22, 58, 15,
    '12월의 거리였다. 장갑을 끼면 기타를 칠 수 없었고, 벗으면 손이 움직이지 않았다. 손끝이 줄에 붙었다. 관객들은 서서 손을 비비며 다음 곡을 기다리고 있었다.', [
      { label: '손뼉만으로 노래한다', check: { id: 'check_mk_live',
          onSuccess: { effects: { fame: 3, bond: 4, mental: 3 }, result: '관객들도 손을 녹이려고 손뼉을 쳤다. 점점 커졌다. 그 겨울 제일 따뜻한 20분이었다.' },
          onFail: { effects: { mental: 1, health: -1 }, result: '박자가 제각각이었다. 다들 추워서 떨고 있었다. 떨리는 박자는 맞추기 어려웠다.' } } },
      { label: '손가락 끝을 자른 장갑을 낀다', effects: { health: -1, sense: 1, bond: 2 }, result: '앞줄의 할머니가 다음 주에 털실로 짠 것을 가져오셨다. 손가락 길이가 다 달랐다. 겨우내 그것만 꼈다.' },
      { label: '실내로 들어간다', effects: { health: 2, mental: 1 }, result: '지하상가 분수 앞이었다. 소리가 둥글게 울렸다. 옆 가게에서 앞에 놓으라며 난로를 내주었다.' }
    ]);
  mk('mk_bench', '늘 오시는 분', 24, 62, 15,
    '공연마다 같은 벤치에 앉는 할아버지가 계셨다. 한 번도 박수를 치지 않으셨다. 늘 눈을 감고 계셨다. 어느 날 벤치가 비어 있었다. 그다음 주에도 비어 있었다.', [
      { label: '벤치를 향해 부른다', effects: { bond: 3, mental: 2 }, result: '셋째 주에 할아버지가 오셨다. 병원에 계셨다고 했다. "창문 열어 놓으니 조금 들리더라." 병원은 두 블록 떨어져 있었다.' },
      { label: '근처 가게에 물어본다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 5, social: 1 }, result: '구두 수선집에서 병원을 알려 주었다. 병실에서 아주 작은 소리로 불렀다. 옆 침대까지 네 분이 처음으로 박수를 치셨다.' },
          onFail: { effects: { mental: -2 }, result: '아무도 이름을 몰랐다. 매주 보았는데 나도 몰랐다. 그날부터 관객에게 이름을 묻기 시작했다.' } } },
      { label: '왜 박수를 안 치셨는지 생각해 본다', effects: { sense: 2 }, result: '다시 오신 날 여쭈었다. "박수 치면 끝나잖아." 그 말로 노래를 하나 만들었다.' }
    ]);
  mk('mk_noise', '"집에서 자는 사람도 있어요"', 22, 60, 14,
    '밤 아홉 시, 한 사람이 다가왔다. 눈이 빨갰다. "저기, 저 새벽에 출근하거든요. 노래는 좋은데요, 제 방 창문이 저거예요." 가리킨 창문은 앰프에서 스무 걸음 떨어져 있었다.', [
      { label: '바로 끄고 사과한다', effects: { bond: 3, mental: 1 }, result: '관객들도 함께 고개를 숙였다. 다음 날 창문 아래에 귤 한 봉지를 두고 왔다. 며칠 뒤 같은 자리에 쪽지가 있었다. "토요일은 괜찮아요."' },
      { label: '그 동네 사람들에게 시간을 물어본다', check: { id: 'check_talk',
          onSuccess: { effects: { social: 3, bond: 4 }, result: '저녁 여섯 시부터 일곱 시 반까지로 정했다. 다들 그 시간에 창문을 열었다. 빨래를 개면서 듣는다고 했다.' },
          onFail: { effects: { mental: -1, study: 1 }, result: '집집마다 자는 시간이 달랐다. 아무도 자지 않는 시간은 하루에 40분뿐이었다. 그 40분에 했다.' } } },
      { label: '앰프 없이 한 곡만 더 한다', effects: { sense: 2, bond: 1 }, result: '자장가였다. 창문의 불이 꺼졌다. 다들 까치발로 헤어졌다.' }
    ]);
  mk('mk_festival', '일곱 번째 무대', 25, 60, 15,
    '큰 축제에서 연락이 왔다. 무대는 모두 일곱 개였다. 나는 일곱 번째였다. 지도에서 찾아보니 화장실 옆이었다. 시간은 제일 유명한 팀과 똑같았다.', [
      { label: '화장실 줄에 선 사람들을 관객으로 만든다', check: { id: 'check_mk_live',
          onSuccess: { effects: { fame: 7, mental: 5, social: 2 }, result: '"어차피 20분 기다리셔야 합니다!" 줄이 관객이 되었다. 볼일을 본 사람들이 돌아와 다시 줄을 섰다. 다음 해에는 세 번째 무대였다.' },
          onFail: { effects: { mental: -2, fame: 1 }, result: '다들 급했다. 급한 사람에게 발라드는 통하지 않았다.' } } },
      { label: '다른 무대가 끝난 뒤에 한 번 더 한다', effects: { health: -1, fame: 3, bond: 2 }, result: '밤 열한 시, 막차를 놓친 사람들이 모였다. 돗자리에 누워 별을 보며 들었다. 어떤 사람은 그날 밤이 제일 좋았다고 했다.' },
      { label: '유명한 팀을 보러 간다', effects: { sense: 2, mental: -1 }, result: '일곱 번째 무대 앞에는 "잠시 자리를 비웁니다"라고 적어 두었다. 돌아오니 아래에 누가 적어 놓았다. "기다렸는데."' }
    ]);
  mk('mk_child', '따라 부르는 아이', 21, 60, 13,
    '다섯 살쯤 된 아이가 맨 앞에서 온 힘을 다해 따라 불렀다. 가사는 하나도 맞지 않았다. "사랑했던 날들"을 "자장면 단무지"로 불렀다. 관객들은 이미 아이만 보고 있었다.', [
      { label: '그 가사로 바꿔 부른다', effects: { fame: 3, bond: 3, mental: 4 }, result: '"자장면 단무지"를 백 명이 합창했다. 아이가 고개를 끄덕였다. 이제야 맞게 부른다는 얼굴이었다.' },
      { label: '무대로 불러 같이 부른다', check: { id: 'check_mk_live',
          onSuccess: { effects: { bond: 4, fame: 4 }, result: '마이크를 받은 아이가 말했다. "다음 노래도 제가 할게요." 40분을 했다. 내가 코러스였다.' },
          onFail: { effects: { bond: 1, mental: 1 }, result: '무대에 올라온 순간 입을 꾹 다물었다. 사람이 이렇게 많은 줄 몰랐던 모양이었다. 귓속말로 가사를 알려 주고 내려갔다.' } } },
      { label: '원래 가사로 끝까지 부른다', effects: { sense: 1, mental: -1 }, result: '집중하려고 했는데 나도 모르게 단무지라고 불렀다. 돌이킬 수 없었다.' }
    ]);
  mk('mk_tourist', '말이 안 통하는 앙코르', 22, 60, 13,
    '외국인 관광객 여덟 명이 앞에 앉아 있었다. 노래가 끝나자 무슨 말을 외쳤다. 번역 앱을 내밀었더니 이렇게 나왔다. "당신의 양파는 훌륭합니다. 하나 더 주세요."', [
      { label: '그 나라의 노래를 찾아 불러 본다', check: { id: 'check_mk_live',
          onSuccess: { effects: { fame: 4, bond: 4, social: 2 }, result: '발음은 엉망이었는데 여덟 명이 모두 일어났다. 한 사람은 울었다. 집에서 두 달째 떨어져 있었다고 했다.' },
          onFail: { effects: { social: 1, mental: 1 }, result: '알고 보니 옆 나라 노래였다. 여덟 명이 정중하게 박수를 쳤다. 앱이 말했다. "이웃의 양파도 좋습니다."' } } },
      { label: '양파를 하나 사다 드린다', effects: { bond: 3, mental: 3, money: -1 }, result: '다들 배를 잡고 웃었다. 몇 달 뒤 엽서가 왔다. 양파 앞에서 찍은 여덟 명의 사진이었다.' },
      { label: '같은 노래를 한 번 더 부른다', effects: { sense: 1, fame: 2 }, result: '두 번째에는 후렴을 따라 불렀다. 뜻은 몰랐을 것이다. 그런데 슬픈 데서 다 같이 조용해졌다.' }
    ]);
  mk('mk_amp', '꺼진 앰프', 23, 62, 14,
    '제일 높은 부분에서 앰프가 꺼졌다. 배터리였다. 300명 앞에서 내 목소리가 갑자기 내 크기로 돌아왔다. 뒷줄에서 "안 들려요!" 했다. 여분의 배터리는 집에 있었다.', [
      { label: '모두에게 가까이 오라고 한다', effects: { bond: 5, mental: 3 }, result: '300명이 원을 그리며 좁혀 앉았다. 서로 어깨가 닿았다. 숨소리까지 들리는 거리에서 불렀다. 그 뒤로 일 년에 한 번은 일부러 배터리를 두고 간다.' },
      { label: '배에 힘을 주고 부른다', check: { id: 'check_mk_live',
          onSuccess: { effects: { fame: 5, mental: 4 }, result: '맨 뒷줄에서 누가 손을 들어 동그라미를 그렸다. 들린다는 뜻이었다. 다음 날 목이 쉬었지만 웃음이 났다.' },
          onFail: { effects: { health: -2, mental: -1 }, result: '둘째 줄까지만 들렸다. 셋째 줄부터는 앞사람이 가사를 전해 주었다. 맨 뒤에서는 다른 노래가 되어 있었다.' } } },
      { label: '관객에게 마이크를 부탁한다', effects: { social: 3, bond: 3 }, result: '"휴대폰 손전등 말고 스피커 켜 주세요!" 같은 반주를 300대가 조금씩 어긋나게 틀었다. 세상에서 제일 이상하고 큰 소리였다.' }
    ]);
  mk('mk_mask', '가면을 쓴 가수', 22, 54, 13,
    '얼굴을 보여 주지 않고 노래만 올려 왔다. 사람들은 궁금해했다. 누구는 할아버지라고 했고 누구는 쌍둥이라고 했다. 댓글 내기까지 생겼다. 큰 방송국에서 물었다. "우리 방송에서 처음 공개하시죠?"', [
      { label: '방송에서 공개한다', check: { id: 'check_mk_live',
          onSuccess: { effects: { fame: 8, money: 400, mental: 1 }, result: '모두가 숨을 멈췄다. 가면을 벗었다. "…누구세요?" 유명한 사람이 아니라는 게 제일 큰 반전이었다. 그게 더 사랑받았다.' },
          onFail: { effects: { fame: 3, mental: -2 }, result: '"상상이 더 좋았어요"라는 댓글이 달렸다. 내 얼굴이 내 상상에게 졌다.' } } },
      { label: '끝까지 보여 주지 않는다', effects: { mental: 4, sense: 2 }, result: '시장에서 내 노래를 듣는 사람 옆에 서 있었다. "이 사람 누굴까요?" 나에게 물었다. "글쎄요." 귤을 골랐다. 그 순간이 좋았다.' },
      { label: '친구에게 대신 나가 달라고 한다', effects: { bond: 2, mental: 1, fame: 1 }, result: '친구가 사인을 해 주느라 집에 못 갔다. 팬들은 아직도 그 친구가 나인 줄 안다. 가끔 밥을 산다.' }
    ], { flagIs: { mlFrom: 'room' } });
  mk('mk_construction', '공사 안내문', 32, 66, 16,
    '늘 노래하던 자리에 가림막이 섰다. 새 건물이 들어온다고 했다. 치킨집도, 벤치도, 계단도 없었다. 안내문의 완공 그림 속에는 사람들이 걷고 있었다. 노래하는 사람은 그려져 있지 않았다.', [
      { label: '가림막 앞에서 마지막 공연을 한다', effects: { bond: 5, fame: 3, mental: 2 }, result: '오래된 관객들이 왔다. 다들 자기가 서 있던 자리를 가리켰다. "난 여기서 처음 들었어." 가림막에 분필로 이름을 적었다.' },
      { label: '공연할 자리를 넣어 달라고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { social: 3, fame: 3, mental: 4 }, result: '관객 1,200명의 서명을 들고 갔다. 3년 뒤 건물 앞에 동그란 단이 하나 생겼다. 높이 15센티미터. 첫 공연을 부탁받았다.' },
          onFail: { effects: { mental: -2, bond: 2 }, result: '"검토하겠습니다"라는 답이 네 번 왔다. 서명한 종이는 돌려받았다. 이름들이 고마워서 버릴 수 없었다.' } } },
      { label: '새 거리를 찾아 걷는다', effects: { health: 2, sense: 2 }, result: '신발 한 켤레가 닳도록 걸었다. 다리 밑이었다. 소리가 물을 건너갔다 돌아왔다. 케이스를 내려놓았다.' }
    ], { stageYears: { min: 8 } });
  mk('mk_anniversary', '10년째 첫 줄', 34, 66, 18,
    '처음부터 보던 사람들이 있었다. 고등학생이던 사람이 유모차를 밀고 왔다. 군복을 입고 왔던 사람은 머리가 조금 줄었다. 내 노래의 키도 반음 내려와 있었다. 다들 아는데 아무도 말하지 않았다.', [
      { label: '반음 내렸다고 말한다', effects: { bond: 5, mental: 4 }, result: '"저희도 내려왔어요!" 누가 외쳤다. 한참 웃었다. 그날은 다 같이 편한 높이로 불렀다.' },
      { label: '첫 영상의 노래를 그때 옷으로 부른다', check: { id: 'check_mk_live',
          onSuccess: { effects: { fame: 5, bond: 4, sense: 2 }, result: '단추가 안 잠겨서 열고 불렀다. 옛날 영상과 나란히 놓인 영상이 돌았다. "지금이 더 좋다"는 말이 제일 많았다.' },
          onFail: { effects: { mental: 1, bond: 2 }, result: '2절 가사를 잊었다. 첫 줄의 사람들이 대신 불러 주었다. 나보다 정확했다.' } } },
      { label: '관객의 10년을 묻는다', effects: { bond: 6 }, result: '한 사람씩 짧게 말했다. 취직, 이별, 이사, 아기. 그 모든 날에 내 노래가 배경으로 깔려 있었다. 노래보다 이야기를 더 오래 들었다.' }
    ], { stageYears: { min: 10 } });
  mk('mk_kid', '"우리 집 가수"', 28, 60, 40,
    '아이의 학교에서 가족 소개 발표가 있었다. 아이가 말했다. "우리 집에는 가수가 있습니다. 텔레비전에는 안 나오고 지하철역 앞에 나옵니다." 선생님이 물었다. "그럼 언제 볼 수 있어요?" 아이가 대답했다. "비 안 오는 날요."', [
      { label: '학교 운동장에서 한번 부른다', check: { id: 'check_mk_live',
          onSuccess: { effects: { bond: 5, fame: 2, mental: 4 }, result: '만화 주제가를 불렀더니 전교생이 떼창을 했다. 아이가 맨 앞에서 관객을 정리하고 있었다. 매니저의 얼굴이었다.' },
          onFail: { effects: { bond: 2, mental: 1 }, result: '종이 쳐서 1절에서 끝났다. 급식이 나를 이겼다. 아이는 괜찮다고 했다. 자기도 배가 고팠다고.' } } },
      { label: '아이를 공연에 데려간다', effects: { bond: 4, health: 1 }, result: '아이가 케이스 옆에 앉아 동전을 종류별로 쌓았다. "오백원이 제일 인기야." 끝날 무렵에는 내 어깨에 기대어 잠들었다.' },
      { label: '발표 원고를 액자에 넣는다', effects: { mental: 5 }, result: '어떤 소개보다 정확했다. 비 안 오는 날, 지하철역 앞.' }
    ], { kidAge: [7, 13] });
  mk('mk_last', '케이스를 닫는 소리', 69, 69, 1,
    '마지막 공연이었다. 오래된 케이스는 안감이 다 닳아 있었다. 그 안에서 평생 동전과 쪽지와 사탕을 받았다. 이제 노래 한 곡이 남았다. 해가 지고 있었다.', [
      { label: '첫 거리에서 불렀던 노래를 부른다', effects: { mental: 6, sense: 2 }, milestone: { icon: '🎸', text: '처음 불렀던 노래로 마지막 공연을 마쳤다' }, result: '젊을 때는 뜻을 모르고 불렀던 가사였다. 이제는 알 것 같아서 천천히 불렀다. 케이스를 닫자 딸깍 소리가 났다. 그게 마지막 음이었다.' },
      { label: '구경하던 청년에게 기타를 맡긴다', effects: { bond: 6, mental: 4 }, milestone: { icon: '🎸', text: '기타를 다음 사람에게 넘기고 거리를 떠났다' }, result: '"화장실이 급해서요. 아무거나 치고 계세요." 모퉁이를 돌아 벽에 기대어 들었다. 1절이 조금 떨렸다. 돌아가지 않았다.' },
      { label: '관객에게 마지막 곡을 맡긴다', effects: { bond: 5, mental: 5 }, milestone: { icon: '🎸', text: '관객의 노래를 들으며 마지막 공연을 마쳤다' }, result: '계단에 앉아 들었다. 박수를 치고 싶지 않았다. 치면 끝나니까. 결국 제일 크게 쳤다.' }
    ], null, true);

  // ── 출신별 ──
  const FROM = {
    trainee: { flags: { has: ['musicTrainee'], not: ['idolDebut', 'inService'] } },
    idol: { flags: { has: ['idolDebut'], not: ['inService'] } }
  };
  const from = (stage, key, id, title, ageMin, ageMax, weight, text, choices) => add(stage, id, title, ageMin, ageMax, weight, text, choices,
    FROM[key] || { flagIs: { mlFrom: key }, flags: { not: ['inService'] } });
  // 가르치는 사람 — 연습생 출신
  from(LESSON, 'trainee', 'ml_tn_mirror', '거울 앞의 뒷줄', 21, 58, 24,
    '연습실 거울 앞에서 학생이 맨 뒷줄에 섰다. 자기 자리는 늘 거기라고 했다. 내가 연습생이던 때 서던 자리였다. 거울에서 제일 작게 보이는 자리였다.', [
      { label: '그 옆에 같이 선다', effects: { bond: 5, mental: 2 }, result: '"여기서는 다 보여. 앞줄은 자기만 보거든." 학생이 처음으로 거울 속의 전체를 보았다. 그날 대형을 다시 짠 것은 그 학생이었다.' },
      { label: '줄을 없애고 동그랗게 선다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { social: 3, bond: 3 }, result: '동그라미에는 뒷줄이 없었다. 모두 서로의 얼굴을 보고 했다. 거울에는 천을 씌웠다.' },
          onFail: { effects: { mental: -1 }, result: '돌다가 다들 어지러워했다. 쉬었다가 다시 줄을 섰다. 그 학생은 가운데 줄에 섰다.' } } },
      { label: '앞으로 나오라고 한다', effects: { mental: -1, social: 1 }, result: '앞에 선 학생의 어깨가 굳었다. 나도 예전에 그랬다는 게 뒤늦게 생각났다. 다음 날 물 한 병을 건네며 사과했다.' }
    ]);
  from(LESSON, 'trainee', 'ml_tn_debut', '데뷔한 동기의 티켓', 23, 56, 18,
    '같이 연습하던 동기가 콘서트 티켓을 보내왔다. 자리는 무대에서 아주 가까웠다. 가까울수록 나를 알아볼 텐데. 수업 시간표를 보니 그날 저녁은 비어 있었다. 바쁘다고 말하기 어려웠다.', [
      { label: '간다', effects: { bond: 4, mental: 2, sense: 1 }, result: '셋째 곡에서 동기가 나를 찾아냈다. 연습실에서 둘이 만든 장난 안무를 1초 동안 했다. 만 명 중에 나만 알아보았다.' },
      { label: '학생 두 명을 대신 보낸다', effects: { bond: 3, mental: -1 }, result: '학생들이 돌아와서 말했다. "그분이 선생님 이야기 했어요. 저보다 잘하던 사람이 있었다고." 채점하던 손이 잠깐 멈췄다.' },
      { label: '솔직하게 부럽다고 답장한다', effects: { mental: 4, bond: 2 }, result: '금방 전화가 왔다. "난 너 부러워. 넌 저녁에 집에 가잖아." 한 시간 동안 서로 부러워했다.' }
    ]);
  // 가르치는 사람 — 아이돌 출신
  from(LESSON, 'idol', 'ml_id_video', '옛날 무대 영상', 27, 62, 24,
    '학생들이 모여 킥킥거리고 있었다. 화면에는 내 데뷔 무대가 나오고 있었다. 머리가 초록색이었다. 어깨에는 깃털이 있었다. "선생님, 이거 진심이에요?"', [
      { label: '안무를 그대로 춰 준다', effects: { bond: 5, mental: 4, health: -1 }, result: '몸이 기억하고 있었다. 깃털이 없어서 조금 허전했다. 학생들의 웃음이 어느 순간 멈췄다. "와, 잘하셨네요."' },
      { label: '그 무대에서 무엇이 틀렸는지 설명한다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { study: 2, social: 3 }, result: '"여기서 숨을 못 쉬었어. 41초 봐." 내 실수가 제일 좋은 교재였다. 학생들이 다음 무대도 틀어 달라고 했다.' },
          onFail: { effects: { mental: -1, bond: 1 }, result: '설명하려는데 자꾸 깃털로 이야기가 돌아갔다.' } } },
      { label: '"응, 진심이었어"라고 한다', effects: { mental: 4, bond: 3 }, result: '아무도 웃지 않았다. 한 학생이 말했다. "저도 뭔가에 저렇게 진심이고 싶어요."' }
    ]);
  from(LESSON, 'idol', 'ml_id_contract', '계약서를 들고 온 학생', 28, 62, 18,
    '학생이 회사의 계약서를 들고 왔다. 눈이 반짝거렸다. 나는 이 종이를 안다. 그때의 나는 두 번째 장까지만 읽고 도장을 찍었다. 이 계약서도 세 번째 장이 제일 길었다.', [
      { label: '세 번째 장부터 함께 읽는다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { bond: 5, study: 2, mental: 3 }, result: '비용을 누가 언제까지 갚는지 한 줄이 비어 있었다. 회사에 물으니 고쳐서 다시 보내 주었다. 그때의 나에게도 이런 사람이 있었으면 했다.' },
          onFail: { effects: { bond: 1, mental: -2 }, result: '"빨리 안 하면 다른 애한테 간대요." 내가 들었던 말과 똑같았다. 토씨 하나 다르지 않았다. 하룻밤만 자고 정하자고 부탁했다.' } } },
      { label: '법률 상담을 받게 한다 (30만원)', effects: { money: -30, bond: 4, study: 1 }, result: '상담이 끝나고 학생이 물었다. "선생님은 그때 얼마나 못 받으셨어요?" 계산해 본 적이 없었다. 그날 밤 계산해 보고 잠을 못 잤다.' },
      { label: '내 이야기를 들려준다', effects: { bond: 4, mental: 1 }, result: '좋았던 것부터 말했다. 그게 순서라고 생각했다. 힘들었던 이야기는 두 배로 길었지만 학생은 좋았던 이야기를 적고 있었다. 세 번째 장도 적게 했다.' }
    ]);
  // 축가 전문
  from(['trainer'], 'vocal', 'ml_vo_hundred', '백 번째 축가', 25, 60, 24,
    '수첩을 넘기다가 알았다. 다음 주가 백 번째 축가였다. 청첩장의 이름이 낯익었다. 첫 번째 축가의 주인공이었다. 두 번째 결혼이었다.', [
      { label: '다른 노래를 새로 준비한다', effects: { sense: 2, bond: 4 }, result: '"그때 그 노래는 피해 주세요"라는 부탁도 없었는데 신부가 먼저 웃었다. "이번 노래가 더 좋네요. 이번 사람도요."' },
      { label: '제자들과 합창으로 부른다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { bond: 5, fame: 2, mental: 3 }, result: '축가를 배우러 왔던 학생 열두 명이 한 줄로 섰다. 저마다 자기 결혼식 생각을 했는지 신부보다 많이 울었다.' },
          onFail: { effects: { bond: 3, mental: 1 }, result: '열두 명이 모두 주인공처럼 불렀다. 화음은 없었고 축하는 넘쳤다.' } } },
      { label: '축의금을 두 번째로 낸다', effects: { money: -10, mental: 1, bond: 2 }, result: '봉투에 "이번에는 환불 불가"라고 적었다. 신혼집 냉장고에 붙여 두었다고 했다.' }
    ]);
  from(['trainer'], 'vocal', 'ml_vo_paper', '"어디 나오셨어요?"', 23, 54, 18,
    '새 학생이 물었다. "선생님은 어디 나오셨어요?" 방송을 묻는 건지 학교를 묻는 건지 알 수 없었다. 둘 다 아니었다. 내가 나온 곳은 결혼식장이었다.', [
      { label: '"결혼식장요. 여든 군데"라고 한다', effects: { social: 3, mental: 3 }, result: '학생이 웃다가 진지해졌다. "그럼 떨리는 데서 부르는 건 제일 잘 아시겠네요." 그게 정확히 내 전공이었다.' },
      { label: '발성을 제대로 배우러 다닌다 (150만원)', effects: { money: -150, study: 3, sense: 2 }, result: '감으로 하던 것들에 이름이 있었다. 절반은 맞게 하고 있었고 절반은 목에 나쁜 버릇이었다. 학생에게 가르치기 전에 알아서 다행이었다.' },
      { label: '한 곡 불러 준다', check: { id: 'check_mk_live',
          onSuccess: { effects: { fame: 2, mental: 3 }, result: '다 듣고 학생이 가방에서 수강료 봉투를 꺼냈다. 학교 이름은 다시 묻지 않았다.' },
          onFail: { effects: { mental: -2 }, result: '하필 감기 기운이 있었다. 학생이 말했다. "생각해 보고 연락드릴게요." 생각은 아직 하는 중인 것 같다.' } } }
    ]);
  // 동네 피아노 학원
  from(['teacher'], 'piano', 'ml_pn_owner', '원장님의 손목', 24, 60, 24,
    '원장님의 손목은 낫지 않았다. 이제 건반을 누르지 못하셨다. 대신 옆에 앉아 아이들의 소리를 들으셨다. 어느 날 물으셨다. "너 어릴 때 내가 가르친 거, 하나라도 도움 됐니?"', [
      { label: '그 시절의 곡을 친다', effects: { bond: 6, mental: 4 }, result: '여덟 마디가 아니라 끝까지 쳤다. 원장님이 말씀하셨다. "연습했네." 그 말을 들으려고 석 달을 연습했다.' },
      { label: '벽의 동그라미를 가리킨다', effects: { bond: 5, mental: 2 }, result: '"저 한 번에 세 개씩 칠했어요." "알아. 너만 그런 줄 아니?" 둘이 한참 웃었다. 원장님은 다 알면서 도장을 찍어 주셨다.' },
      { label: '왼손을 맡아 달라고 한다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { bond: 5, sense: 3 }, result: '아픈 쪽은 오른손이었다. 원장님의 왼손과 내 오른손이 한 곡을 쳤다. 아이들이 문틈으로 보고 있었다.' },
          onFail: { effects: { bond: 3, mental: -1 }, result: '원장님이 고개를 저으셨다. "듣는 게 좋아." 의자를 피아노 쪽으로 조금 더 당겨 드렸다.' } } }
    ]);
  from(['teacher'], 'piano', 'ml_pn_major', '음대를 나오지 않은 강사', 24, 56, 18,
    '옆 동네에 유학을 다녀온 선생님이 학원을 열었다. 학부모 모임에서 누군가 내 전공을 물었다고 했다. 아이들은 전공이 뭔지 몰랐다. 전공이 과자 이름인 줄 아는 아이도 있었다.', [
      { label: '학점으로 음악 학위를 준비한다 (200만원)', effects: { money: -200, study: 4, mental: 2 }, result: '밤마다 화성학 책을 폈다. 아이들에게 숙제를 하라고 할 때 목소리에 힘이 없어졌다. 나도 밀려 있었기 때문이다.' },
      { label: '공개 수업을 열어 보여 준다', check: { id: 'check_ml_teach',
          onSuccess: { effects: { social: 3, bond: 2, mental: 3 }, result: '보호자들도 한 명씩 의자에 앉혔다. 평생 건반을 안 만져 본 사람이 20분 만에 한 줄을 쳤다. 다음 날부터 저녁 어른반이 생겼다.' },
          onFail: { effects: { mental: -2 }, result: '아이들이 평소보다 다섯 배로 까불었다. 보호자들은 웃었지만 두 명은 옆 동네로 갔다.' } } },
      { label: '그 선생님을 찾아가 배운다', effects: { sense: 3, social: 2, money: -50 }, result: '"저는 연주는 하는데 다섯 살은 무서워요." 서로 바꿔서 가르쳐 주기로 했다. 나는 손목을, 그분은 화장실 가는 타이밍을 배웠다.' }
    ]);
  // 크리에이터 — 연습생 출신
  from(['creator'], 'trainee', 'mk_tn_free', '정해지지 않은 표정', 22, 54, 24,
    '거리에서 첫 곡을 부르고 멈칫했다. 연습실에서는 둘째 줄에 웃고 셋째 줄에 윙크하기로 정해져 있었다. 여기서는 아무도 표정을 정해 주지 않았다. 내 진짜 표정이 뭔지 잘 몰랐다.', [
      { label: '아무 표정도 짓지 않고 부른다', effects: { sense: 3, mental: 4 }, result: '한 아이가 물었다. "화났어요?" "아니, 이게 원래 얼굴이야." 말하고 나니 웃음이 나왔다. 정해지지 않은 첫 웃음이었다.' },
      { label: '연습한 대로 윙크한다', effects: { fame: 2, mental: -1 }, result: '지나가던 아주머니가 주위를 둘러보고 물었다. "나?" 고개를 끄덕였다. 그날 케이스에 처음으로 만원짜리가 들어왔다.' },
      { label: '눈을 감고 부른다', check: { id: 'check_mk_live',
          onSuccess: { effects: { sense: 3, fame: 3, mental: 2 }, result: '눈을 떴을 때 사람들이 세 겹으로 서 있었다. 거울이 없는 데서 처음으로 끝까지 불렀다.' },
          onFail: { effects: { mental: 1 }, result: '눈을 떠 보니 방향이 돌아가 있었다. 나는 자판기를 향해 부르고 있었다.' } } }
    ]);
  from(['creator'], 'trainee', 'mk_tn_company', '예전 회사의 쪽지', 24, 50, 16,
    '예전 기획사에서 쪽지가 왔다. "영상 잘 보고 있어요. 다시 이야기해 볼까요?" 나를 내보낸 사람의 이름이었다. 그때 그 사람은 "네 목소리는 특징이 없다"고 했었다.', [
      { label: '만나서 조건을 듣는다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 600, fame: 5, mental: 2 }, result: '음원 한 장만 함께 내기로 했다. 계약서에 "창법은 본인이 정한다"는 줄을 넣었다. 그 줄을 읽을 때 상대가 헛기침을 했다.' },
          onFail: { effects: { mental: -1 }, result: '"우선 살을 좀…"이라는 말이 나온 순간 일어났다. 커피는 들고 나왔다. 아까워서.' } } },
      { label: '"이제 특징이 있나요?"라고 묻는다', effects: { mental: 5 }, result: '답장이 오는 데 이틀이 걸렸다. "그때는 제가 못 들었습니다." 그 문장이면 되었다. 만나지는 않았다.' },
      { label: '읽고 답하지 않는다', effects: { mental: 2, sense: 1 }, result: '그날 부른 노래가 제일 좋았다. 특징이 있었다.' }
    ]);
  // 크리에이터 — 아이돌 출신
  from(['creator'], 'idol', 'mk_id_street', '모자를 벗는 순간', 26, 58, 24,
    '모자를 눌러쓰고 노래하고 있었다. 누군가 내 옛 이름을 불렀다. 사람들이 휴대폰을 들었다. 옆에서 저글링하던 친구가 속삭였다. "너… 유명한 사람이었어?" 관객은 갑자기 네 배가 되었다.', [
      { label: '모자를 벗고 옛 노래를 부른다', effects: { fame: 6, mental: 3, bond: 2 }, result: '뒷줄에서 응원 구호가 나왔다. 직장인이 된 팬들이 순서까지 정확히 외쳤다. 저글링하던 친구가 공을 다 떨어뜨렸다.' },
      { label: '"닮았다는 말 많이 들어요"라고 한다', effects: { mental: 2, sense: 2 }, result: '사람들이 흩어지고 원래 있던 스무 명이 남았다. 한 사람이 다가와 작게 말했다. "저는 알아요. 계속 비밀로 할게요."' },
      { label: '자리를 옆 친구에게 넘긴다', effects: { bond: 5, social: 2 }, result: '"이 친구 저글링 한번 보세요!" 그날 친구는 공 일곱 개를 처음으로 성공했다. 나중에 정말 유명해졌다.' }
    ]);
  from(['creator'], 'idol', 'mk_id_small', '만 명과 열두 명', 27, 60, 16,
    '예전에는 만 명 앞에서 노래했다. 오늘은 열두 명이었다. 인터뷰하러 온 사람이 물었다. "비교되지 않으세요?" 관객 열두 명이 함께 대답을 기다렸다.', [
      { label: '"만 명일 때는 얼굴이 안 보였어요"라고 한다', effects: { bond: 4, mental: 5 }, result: '열두 명이 고개를 조금 들었다. 한 명씩 눈을 맞추며 불렀다. 만 명에게는 할 수 없는 일이었다.' },
      { label: '"조금은요"라고 한다', effects: { mental: 3, bond: 3 }, result: '솔직해서 좋다는 말을 들었다. 관객 한 명이 휴대폰으로 함성 소리를 틀어 주었다. 다들 크게 웃었다.' },
      { label: '열두 명과 단체 사진을 찍는다', effects: { bond: 5, fame: 1 }, result: '열세 번째 자리가 비어서 지나가던 우체부를 불렀다. 그 사진이 내가 가진 사진 중에 제일 좋다.' }
    ]);
  // 거리 출신
  from(['creator'], 'street', 'mk_st_owner', '기타를 맡겼던 사람', 22, 58, 24,
    '처음 내게 기타를 맡기고 화장실에 갔던 그 사람이 거리를 떠난다고 했다. 고향에서 과수원을 물려받는다고 했다. 마지막 날 그 사람이 말했다. "사실 그날 화장실 안 급했어요."', [
      { label: '왜 그랬는지 묻는다', effects: { bond: 5, mental: 4 }, result: '"매주 맨 뒤에서 입만 벙긋하시길래요." 나는 내가 그러는 줄도 몰랐다. 그 사람의 기타 케이스에 처음 받은 3,200원을 넣었다.' },
      { label: '과수원에서 공연을 연다', check: { id: 'check_mk_live',
          onSuccess: { effects: { fame: 4, bond: 5, health: 1 }, result: '사과나무 아래에 돗자리가 깔렸다. 음정이 틀릴 때마다 사과가 떨어졌다. 해마다 가을이면 관객들이 기차를 탄다.' },
          onFail: { effects: { bond: 3, health: -1 }, result: '벌이 관객보다 많았다. 1절만 부르고 다 같이 뛰었다. 사과를 한 상자 받아 왔다.' } } },
      { label: '그 기타를 산다 (50만원)', effects: { money: -50, bond: 3, sense: 2 }, result: '"그냥 가져가요." 억지로 돈을 넣었다. 집에 와서 열어 보니 돈이 그대로 있었다. 사과 스티커가 붙어 있었다.' }
    ]);
  from(['creator'], 'street', 'mk_st_coins', '은행 창구의 동전', 22, 56, 16,
    '석 달 모은 동전을 들고 은행에 갔다. 무게가 11킬로그램이었다. 창구 직원이 물었다. "저금통이 크셨나 봐요." 기계가 돌아가는 동안 뒤에 줄이 길어졌다. 외국 동전 네 개와 단추 하나가 나왔다.', [
      { label: '직업을 말한다', effects: { social: 2, mental: 3 }, result: '"거리에서 노래해요." 직원이 고개를 들었다. "혹시 역 앞이요? 저 퇴근길에 매일 들어요." 뒷줄에서도 두 명이 손을 들었다.' },
      { label: '단추의 주인을 찾는다', check: { id: 'check_cast',
          onSuccess: { effects: { bond: 4, fame: 2 }, result: '다음 공연에서 단추를 들어 보였다. 외투 하나에 단추 하나가 비어 있었다. "넣을 게 그것밖에 없었어요. 그날 너무 좋아서요."' },
          onFail: { effects: { mental: 1 }, result: '아무도 나서지 않았다. 내 외투에 달았다. 색이 달라서 사람들이 그 단추만 기억했다.' } } },
      { label: '송금 큐알 코드를 붙인다', effects: { money: 200, study: 1 }, result: '케이스가 가벼워졌다. 보내는 사람 이름에 짧은 말을 적는 사람들이 생겼다. "두번째곡최고", "내일면접임".' }
    ]);
  // 방 출신
  from(['creator'], 'room', 'mk_rm_out', '이불 밖', 21, 50, 24,
    '처음으로 사람들 앞에서 불러 달라는 초대를 받았다. 관객은 서른 명이라고 했다. 화면 속에서는 삼천 명도 괜찮았다. 숫자였으니까. 서른 명은 얼굴이 서른 개였다.', [
      { label: '이불을 들고 무대에 오른다', check: { id: 'check_mk_live',
          onSuccess: { effects: { fame: 6, mental: 6, social: 2 }, result: '뒤집어쓰고 1절을 부르고, 2절에서 벗었다. 서른 명이 숨을 참는 소리가 들렸다. 이불 부스럭거리는 소리보다 좋았다.' },
          onFail: { effects: { mental: 1, fame: 1 }, result: '이불을 끝내 벗지 못했다. 이불이 노래하는 공연이 되었다. 관객 서른 명은 그것도 좋아했다.' } } },
      { label: '불을 끄고 부르게 해 달라고 한다', effects: { sense: 3, mental: 3 }, result: '깜깜한 데서 모두가 각자의 방에 있는 것처럼 들었다. 끝나고도 한참 불을 켜지 않았다.' },
      { label: '아직은 화면이 편하다고 한다', effects: { mental: 1 }, result: '초대한 사람이 말했다. "그럼 서른 명이 채널로 갈게요." 정말 정각에 서른 명이 들어와 이름을 하나씩 적었다.' }
    ]);
  from(['creator'], 'room', 'mk_rm_first', '첫 댓글의 주인', 24, 58, 18,
    '첫 영상에 첫 댓글을 단 사람은 지금도 모든 영상에 한 줄을 남겼다. 이불 소리가 좋다던 그 사람이었다. 어느 날부터 댓글이 끊겼다. 여덟 주가 지났다. 구독자 숫자는 하나도 줄지 않았다.', [
      { label: '그 사람을 위한 노래를 올린다', effects: { bond: 5, sense: 2 }, result: '제목은 "부스럭"이었다. 사흘 뒤 댓글이 달렸다. "아기가 태어나서 바빴어요. 태교는 이걸로 했습니다." 화면을 붙들고 한참 웃었다.' },
      { label: '쪽지를 보낸다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 5, mental: 4 }, result: '밤에 일하는 간호사였다. 여덟 주 동안 낮 근무로 바뀌었다고 했다. "새벽 세 시에 듣던 노래라 낮에는 이상하더라고요." 낮에 듣는 노래를 하나 만들었다.' },
          onFail: { effects: { mental: -1 }, result: '답장은 없었다. 없어도 매주 그 사람이 듣는다고 생각하고 불렀다. 열한째 주에 한 줄이 돌아왔다. "듣고 있어요."' } } },
      { label: '첫 댓글을 채널 맨 위에 걸어 둔다', effects: { mental: 3, bond: 2 }, result: '새로 온 사람들이 물었다. "이불이 무슨 뜻이에요?" 오래된 사람들이 대신 대답해 주었다. 조금 자랑하는 말투였다.' }
    ]);
})(window.GAME_DATA.events);
