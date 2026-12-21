// 체육 코치·감독(ct_)과 입시 체육학원(pa_)이 되는 길과 생활 (v1.54). 예전엔 은퇴한 선수만 될 수 있었고, 감독 제의는 평생 한 번이었다.
// - 코치: 은퇴 선수(events_sports.js sp_pivot, ldFrom 없음) · 학교 운동부 출신(school) · 동네에서 공을 차던 사람(club) · 해설위원(media)
// - 입시 체육학원: 은퇴 선수 · 운동부 출신(prep) · 새벽 체육관(gym) · 코치·감독(coach)
// - school·club·prep·gym 은 이름 없는 단계(unknown)로 시작해 3년마다 판정. 이름·수입은 data/pro.js 의 unknown
// - 이어지는 이야기: 다친 선수를 내보내면 4년 뒤 '계단 앞에서', 작은 아이를 뽑으면 8년 뒤 '고개를 들어야 보이는 얼굴',
//   합격률을 부풀리면 3년 뒤 '현수막의 숫자', 학원비를 미뤄 주면 7년 뒤 '장부의 마지막 줄'
// - 금액·목표치는 모두 게임 값. 실제 구단·선수·경기·사건은 쓰지 않는다 (14장 규칙 5·8)
(function (E) {
  const FREE = window.GAME_DATA.freeAdult;   // events_showbiz.js
  const SPORTS = window.GAME_DATA.pro.sports;
  const ADULT = [{ gender: 'f' }, { gender: 'm', flags: { has: ['served'] } }];
  const STAFF = ['coach', 'manager'];
  const AGAIN = { breakAt: 3 };
  const rookie = (stage, from, sport) => ({ startPro: { field: 'sports', stage }, setFlag: Object.assign({ ldFrom: from, unknown: true }, sport ? { sport } : {}), setFlagAge: AGAIN, effects: { mental: 4, social: 1 } });
  // who: 갈래 조건 목록. 성별·병역 조건과 합친다
  const open = who => ({ anyOf: ADULT.flatMap(a => who.map(w => Object.assign({}, a, w, { flags: Object.assign({}, w.flags, { has: [].concat((a.flags || {}).has || [], (w.flags || {}).has || []) }) }))) });

  // ── 들어가는 길: 코치 ──
  E.push({ id: 'ct_in_school', title: '감독님의 호루라기', ageMin: 21, ageMax: 38, route: [], weight: 22, once: true,
    condition: Object.assign({}, FREE, open([{ flags: { has: ['sport'], not: ['clubSport'] } }])),
    text: '학교 다닐 때 운동을 가르쳐 준 감독님이 프로 구단의 유소년팀을 맡았다고 했다. "보조 코치가 필요해. 공 줍고 물 나르는 일이야." 그러고는 예전처럼 말했다. "내일 여섯 시."',
    choices: [
      { label: '내일 여섯 시에 나간다', check: { id: 'check_ct_lead',
          onSuccess: Object.assign({ result: '다섯 시 오십 분에 갔는데 감독님이 먼저 와 계셨다. 아이들이 줄을 서서 나에게 인사했다. 나도 모르게 줄 끝에 설 뻔했다.' }, rookie('coach', 'school')),
          onFail: { effects: { bond: 1, mental: -1 }, result: '공은 잘 주웠다. 아이가 "왜 이렇게 해요?"라고 물었을 때 "원래 그래"라고 답했다. 감독님이 고개를 저으셨다.' } } },
      { label: '"이제 운동은 안 해요"라고 한다', effects: { mental: 1 }, result: '다음 날 다섯 시 반에 눈이 떠졌다. 천장을 보다가 다시 잤다.' }
    ] });
  // 학교 때 선수가 아니었던 사람. 종목이 없으면 여기서 정해진다
  const CLUB_WIN = { soccer: '일곱 살 열여섯 명이 공 하나를 다 같이 쫓아다녔다. 그 한가운데 내가 있었다.', baseball: '공을 무서워하던 아이가 눈을 감고 잡았다. 나도 같이 눈을 감았다가 떴다.',
    basketball: '골대를 낮추자 교실이 시끄러워졌다. 처음 골을 넣은 아이가 나에게 달려와 안겼다.', volleyball: '풍선으로 시작했다. 한 달 뒤 풍선이 공으로 바뀐 줄 아무도 몰랐다.' };
  E.push({ id: 'ct_in_club', title: '일요일 아침의 작전판', ageMin: 22, ageMax: 42, route: [], weight: 14, once: true,
    condition: Object.assign({}, FREE, open([{ flags: { has: ['clubSport'] } }, { hiddenTalent: ['athletic'], flags: { not: ['sport'] } }, { health: { min: 60 }, social: { min: 50 }, flags: { not: ['sport'] } }])),
    text: '동호회에서 늘 작전을 짜는 사람은 나였다. 은박지에 싼 김밥으로 자리를 설명하자 상대 팀 사람이 다가왔다. 구단이 여는 어린이 교실의 담당자였다. "그 김밥 작전, 애들한테도 해 주실래요?" 우리 동호회의 종목은…',
    choices: SPORTS.map(sp => ({ label: `${sp.icon} ${sp.name}였다. 해 본다`, showIf: { flags: { not: ['sport'] } }, check: { id: 'check_ct_lead',
        onSuccess: Object.assign({ result: CLUB_WIN[sp.id] }, rookie('coach', 'club', sp.id)),
        onFail: { effects: { mental: -1, health: 1 }, result: '작전을 설명하는 동안 아이들은 김밥을 다 먹었다. 어른들과는 다른 종류의 상대였다.' } } }))
      .concat([
        { label: '"늦게 시작했는데 괜찮을까요?" 묻고 해 본다', showIf: { flags: { has: ['clubSport'] } }, check: { id: 'check_ct_lead',
          onSuccess: Object.assign({ result: '"그래서 부탁드리는 거예요. 처음 배우는 마음을 아시잖아요." 정말 그랬다. 어디서 막히는지 다 기억났다.' }, rookie('coach', 'club')),
          onFail: { effects: { mental: -1, health: 1 }, result: '작전을 설명하는 동안 아이들은 김밥을 다 먹었다. 어른들과는 다른 종류의 상대였다.' } } },
        { label: '일요일 아침으로 충분하다고 한다', effects: { health: 2, bond: 2 }, result: '그날도 이겼다. 작전은 점심으로 먹었다.' }
      ]) });
  E.push({ id: 'ct_in_media', title: '중계석에서 내려온 사람', ageMin: 30, ageMax: 60, route: ['sports'], weight: 10, once: true,
    condition: { pro: { field: 'sports', stage: ['caster'] }, stageYears: { min: 3 }, flags: { not: ['inService', 'unknown'] }, flagIn: { scFrom: [undefined, 'data', 'school'] } },
    text: '중계가 끝나자 감독이 중계석까지 올라왔다. "아까 왼쪽이 비었다고 하셨죠. 저희는 어제 밤새 봤는데 못 찾았거든요." 그러고는 물었다. "내려와서 같이 찾아 주실래요?"',
    choices: [
      { label: '벤치로 내려간다', check: { id: 'check_cast_read',
          onSuccess: { proStage: 'coach', setFlag: { ldFrom: 'media' }, setFlagAge: { managerAt: 5 }, effects: { mental: 3, fame: 2 }, result: '벤치에서는 왼쪽이 하나도 보이지 않았다. 높은 곳에서 본 것을 낮은 곳에서 설명하는 일이 시작되었다.' },
          onFail: { effects: { mental: -1 }, result: '일주일 동안 같이 훈련을 보았다. 빈 곳은 찾았지만 채우는 법은 몰랐다. 다시 계단을 올라갔다.' } } },
      { label: '쪽지로 적어 준다', effects: { bond: 2, social: 1 }, result: '다음 경기에서 왼쪽이 막혀 있었다. 중계 중에 웃음이 나와 기침으로 덮었다.' }
    ] });

  // ── 들어가는 길: 입시 체육학원 ──
  E.push({ id: 'pa_in_prep', title: '기록표의 빈칸', ageMin: 21, ageMax: 38, route: [], weight: 16, once: true,
    condition: Object.assign({}, FREE, open([{ flags: { has: ['sport'] } }])),
    text: '사촌 동생이 체대 입시를 준비한다고 해서 주말마다 운동장에서 자세를 봐 주었다. 석 달 만에 제자리멀리뛰기가 20센티미터 늘었다. 동생이 다니는 학원의 원장이 나를 찾아왔다. "이거, 누가 가르쳤어요?"',
    choices: [
      { label: '학원에서 가르쳐 본다', check: { id: 'check_ct_lead',
          onSuccess: Object.assign({ result: '첫날 학생들이 줄자를 들고 나를 둘러쌌다. "선생님은 몇 나와요?" 뛰었다. 다행히 줄자가 모자라지는 않았지만 창피하지도 않았다.' }, rookie('academy', 'prep')),
          onFail: { effects: { mental: -1, health: 1 }, result: '동생한테는 통하던 말이 스무 명한테는 통하지 않았다. 주말 운동장으로 돌아왔다.' } } },
      { label: '동생만 끝까지 봐 준다', effects: { bond: 4, health: 1 }, result: '합격 발표 날 동생이 줄자를 선물로 주었다. 처음 잰 날의 표시가 남아 있었다.' }
    ] });
  E.push({ id: 'pa_in_gym', title: '새벽 여섯 시의 체육관', ageMin: 22, ageMax: 40, route: [], weight: 12, once: true,
    condition: Object.assign({}, FREE, open([{ health: { min: 60 } }, { hiddenTalent: ['athletic'], health: { min: 50 } }])),
    text: '새벽마다 운동하러 가는 체육관에 교복을 입은 학생이 있었다. 혼자 윗몸일으키기를 하며 숫자를 셌다. 시험까지 넉 달 남았다고 했다. 열다섯 개째에서 늘 멈추길래 발을 잡아 주었다. 서른한 개를 했다.',
    choices: [
      { label: '체육관 관장에게 학생반을 만들자고 한다', check: { id: 'check_ct_lead',
          onSuccess: Object.assign({ result: '한 명이 네 명이 되고, 네 명이 열한 명이 되었다. 관장이 말했다. "이제 자네가 월급을 받아야겠는데."' }, rookie('academy', 'gym')),
          onFail: { effects: { mental: -1, social: 1 }, result: '"새벽 여섯 시에 누가 와요." 정말 그 학생 한 명뿐이었다. 둘이서 시험 날까지 했다.' } } },
      { label: '매일 발만 잡아 준다', effects: { bond: 3, health: 2 }, result: '넉 달 뒤 쉰여덟 개가 되었다. 그 학생의 이름은 끝까지 몰랐다. 시험을 보러 간 날 사탕이 놓여 있었다.' }
    ] });
  E.push({ id: 'pa_in_coach', title: '벤치 밖의 아이들', ageMin: 36, ageMax: 60, route: ['sports'], weight: 9, once: true,
    condition: { pro: { field: 'sports', stage: STAFF }, stageYears: { min: 4 }, flags: { not: ['inService', 'unknown'] } },
    text: '구단 선발 테스트에는 이백 명이 왔고 세 명이 붙었다. 나머지 백아흔일곱 명이 가방을 메고 나가는 뒷모습을 해마다 보았다. 올해는 그중 한 명이 돌아보며 물었다. "저는 이제 뭐 해요?"',
    choices: [
      { label: '그 아이들을 위한 학원을 연다 (2,000만원)', proStage: 'academy', setFlag: { ldFrom: 'coach' }, effects: { money: -2000, mental: 4, bond: 3 }, result: '첫 학생은 그 질문을 한 아이였다. 선수는 되지 못했지만 뛰는 걸 좋아했다. 그거면 할 수 있는 일이 아주 많았다.' },
      { label: '체대와 다른 길을 적은 종이를 만들어 나눠 준다', effects: { bond: 4, study: 1 }, result: '물리치료사, 체육 교사, 소방관, 심판. 다음 해부터는 나가는 아이들의 손에 종이 한 장이 들려 있었다.' },
      { label: '"다른 것도 잘할 거야"라고 한다', effects: { mental: -2 }, result: '아이는 꾸벅 인사하고 갔다. 무엇을 잘할지는 나도 몰랐다. 그 말이 며칠 동안 목에 걸려 있었다.' }
    ] });

  // ── 이름 없는 단계 ──
  E.push({ id: 'ct_break', title: '1군의 호출', ageMin: 20, ageMax: 68, route: ['sports'], forced: true, weight: 1, once: false,
    condition: { pro: { field: 'sports', stage: ['coach'] }, ageReached: 'breakAt', flags: { has: ['unknown'], not: ['inService'] } },
    text: ['구단에서 전화가 왔다. 1군 코치 한 명이 갑자기 그만두었다고 했다. 유소년 운동장에서 1군 경기장까지는 걸어서 5분이었다. 지금까지 그 5분을 걸어 본 적이 없었다.',
      '다시 1군 자리가 났다. 지난번에는 선수들의 눈을 보지 못하고 작전판만 보았다. 이번에는 작전판을 두고 갔다.',
      '새 감독이 유소년팀을 돌아보다가 내 훈련을 한 시간 동안 서서 보았다. 그러고는 물었다. "어른도 가르쳐 봤어요?"'],
    choices: [
      { label: '5분을 걸어간다', setFlagAge: AGAIN, check: { id: 'check_ct_lead',
          onSuccess: { setFlag: { unknown: false }, setFlagAge: { managerAt: 5 }, effects: { fame: 5, mental: 6 }, milestone: { icon: '📋', text: '1군 코치가 되었다' }, result: '나보다 연봉이 열 배인 선수가 물었다. "코치님, 아까 그거 다시 보여 주세요." 일곱 살 아이들에게 하던 말 그대로 설명했다. 통했다.' },
          onFail: { effects: { mental: -3 }, result: '"좋은데, 말이 좀 유치원 선생님 같으시네요." 다음 날 운동장에서 아이들이 뛰어왔다. 거기서는 그 말이 맞았다.' } } },
      { label: '다른 동네 교실까지 맡아 경력을 쌓는다 (400만원)', setFlagAge: AGAIN, effects: { money: 400, social: 1, health: -1 }, result: '일주일에 백이십 명의 신발 끈을 묶어 주었다. 이제 한 손으로도 된다.' },
      { label: '여기까지 하고 다른 일을 찾는다', changeRoute: 'survival', setFlag: { unknown: false }, effects: { mental: -2 }, result: '호루라기를 반납하려는데 감독님이 손을 저었다. "그건 가져가." 열쇠고리에 달아 두었다.' }
    ] });
  E.push({ id: 'pa_break', title: '내 이름의 체육관', ageMin: 20, ageMax: 68, route: ['sports'], forced: true, weight: 1, once: false,
    condition: { pro: { field: 'sports', stage: ['academy'] }, ageReached: 'breakAt', flags: { has: ['unknown'], not: ['inService'] } },
    text: ['학원 원장님이 은퇴한다며 매트와 허들을 싸게 넘기겠다고 했다. 근처 건물 지하에 천장이 높은 빈자리도 있었다. 계단을 내려가며 발소리를 들어 보았다. 잘 울렸다.',
      '지난번 그 지하는 노래방이 되었다. 이번에는 문 닫은 탁구장이 나왔다. 기둥이 두 개 있었는데 달리기에는 조금 애매한 자리였다.',
      '가르친 학생들이 "선생님 학원은 언제 생겨요?"라고 물은 지 몇 해가 되었다. 이번에는 부동산에서 먼저 전화가 왔다.'],
    choices: [
      { label: '학원을 연다 (1,500만원)', setFlagAge: AGAIN, check: { id: 'check_ct_lead',
          onSuccess: { setFlag: { unknown: false }, effects: { money: -1500, mental: 6, social: 2 }, milestone: { icon: '🏫', text: '내 이름의 입시 체육학원을 열었다' }, result: '첫날 온 학생은 네 명이었다. 매트 냄새가 아직 새것이었다. 천장이 높아서 구호가 열 배로 들렸다.' },
          onFail: { effects: { money: -300, mental: -3 }, result: '계약 직전에 위층 독서실에서 반대했다. 계약금 일부를 돌려받지 못했다. 매트는 아직 원장님 창고에 있다.' } } },
      { label: '강사로 몇 군데를 더 돈다 (400만원)', setFlagAge: AGAIN, effects: { money: 400, health: -1, social: 1 }, result: '학원 세 곳의 매트 두께를 발바닥으로 구별하게 되었다.' },
      { label: '여기까지 하고 다른 일을 찾는다', changeRoute: 'survival', setFlag: { unknown: false }, effects: { mental: -2 }, result: '초시계를 멈추고 건전지를 뺐다. 마지막 숫자가 천천히 사라졌다.' }
    ] });

  // ── 공통 도우미. KNOWN: 1군 코치·원장이 된 뒤에만 ──
  const KNOWN = ['ct_injured', 'ct_yips', 'ct_umpire', 'ct_tryout', 'ct_voice', 'ct_number', 'pa_rush', 'pa_mat', 'pa_uniform', 'pa_grandma', 'pa_changed', 'pa_demo', 'pa_kid', 'pa_last',
    'ct_rich', 'ct_farewell', 'ct_bet', 'ct_data', 'ct_holiday', 'pa_rate', 'pa_tab', 'pa_down', 'pa_heat', 'pa_hire', 'pa_rival', 'pa_wall'];
  const add = (stage, id, title, ageMin, ageMax, weight, text, choices, cond, forced) => E.push({ id, title, ageMin, ageMax, route: ['sports'], weight, forced: !!forced, once: true, text, choices,
    condition: Object.assign({ pro: { field: 'sports', stage }, flags: { not: KNOWN.includes(id) || stage.length === 1 && stage[0] !== 'academy' ? ['inService', 'unknown'] : ['inService'] } }, cond) });

  // ════ 코치·감독 공통 ════
  const ct = (...a) => add(STAFF, ...a);
  ct('ct_whistle', '첫 호루라기', 21, 46, 20,
    '처음으로 훈련을 혼자 맡았다. 호루라기를 불었는데 소리가 나지 않았다. 침이 말라 있었다. 선수들이 웃음을 참으며 나를 보았다.', [
      { label: '같이 웃고 손뼉을 친다', effects: { bond: 3, mental: 2 }, result: '그날 훈련은 손뼉으로 했다. 별명이 "짝짝이"가 되었다. 선수들은 그 소리만 나면 모였다.' },
      { label: '물을 마시고 다시 분다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { social: 3, mental: 2 }, result: '이번에는 옆 운동장 사람들까지 멈췄다. 모두 뛰기 시작했다. 나도 놀라서 한 걸음 뛰었다.' },
          onFail: { effects: { mental: -2 }, result: '물이 목에 걸렸다. 기침하는 동안 선수들이 알아서 몸을 풀었다. 나보다 순서를 잘 알았다.' } } },
      { label: '먼저 한 바퀴를 뛴다', effects: { health: 2, bond: 2 }, result: '아무 말도 안 했는데 선수들이 뒤를 따라왔다. 세 바퀴째에 내가 맨 뒤였다.' }
    ]);
  ct('ct_injured', '"뛸 수 있습니다"', 24, 58, 18,
    '결승전 두 시간 전이었다. 제일 잘하는 선수가 무릎에 붕대를 감고 있었다. 의사는 쉬어야 한다고 했고 선수는 말했다. "뛸 수 있습니다. 이 경기만요." 모두 내 입을 보고 있었다.', [
      { label: '명단에서 이름을 뺀다', effects: { bond: 2, mental: -1, fame: -1 }, result: '졌다. 선수는 사흘 동안 나와 말하지 않았다. 나흘째에 무릎 보호대를 한 채로 물을 떠 왔다.' },
      { label: '내보낸다', setFlagAge: { ctKneeAt: 4 }, effects: { fame: 5, mental: -2 }, result: '이겼다. 선수는 마지막에 절뚝이며 트로피를 들었다. 사진 속에서 나만 무릎을 보고 있었다.' },
      { label: '그 선수 없이 이길 방법을 찾는다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { fame: 6, mental: 4, bond: 2 }, result: '한 번도 뛰지 못한 선수가 마지막 점수를 냈다. 다친 선수가 벤치에서 한 발로 뛰어올랐다. 얼른 앉혔다.' },
          onFail: { effects: { mental: -3 }, result: '한 점이 모자랐다. "제가 있었으면"이라는 말은 아무도 하지 않았다. 그래서 더 크게 들렸다.' } } }
    ]);
  ct('ct_injured_after', '계단 앞에서', 28, 66, 50,
    '지하철역에서 그 선수를 만났다. 그 결승에 내보냈던 선수였다. 은퇴했다는 기사는 보았다. 승강기를 기다리고 있었다. 계단은 열 칸쯤 되었다. 나를 보더니 웃으며 말했다. "그래도 그날 우승했잖아요."', [
      { label: '"내가 막았어야 했다"고 말한다', effects: { bond: 4, mental: 2 }, milestone: { icon: '🦵', text: '다친 채 뛰게 한 선수에게 사과했다' }, result: '승강기가 왔는데 둘 다 타지 않았다. 한 대를 보내고, 또 한 대를 보냈다. 세 번째에 같이 탔다.' },
      { label: '팀 재활 코치로 와 달라고 한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 5, social: 2, mental: 3 }, milestone: { icon: '🦵', text: '다친 채 뛰게 한 선수가 재활 코치로 돌아왔다' }, result: '그 사람이 있는 동안 우리 팀에서 "이 경기만요"라는 말은 통하지 않았다. 나에게도.' },
          onFail: { effects: { bond: 1, mental: -2 }, result: '"운동장 냄새를 아직 못 맡겠어요." 승강기 문이 닫힐 때까지 손을 흔들었다.' } } },
      { label: '다음 날 선수 보호 규칙을 만든다', effects: { mental: 2, study: 2 }, result: '의사가 안 된다고 하면 감독도 바꿀 수 없다. 첫 줄에 그렇게 적었다. 나를 막으려고 만든 규칙이었다.' }
    ], { ageReached: 'ctKneeAt' });
  ct('ct_small', '제일 작은 아이', 23, 56, 17,
    '구단 유소년 선발을 도우러 간 날이었다. 기록표에 148센티미터라고 적힌 아이가 있었다. 또래보다 머리 하나가 작았다. 그런데 공이 어디로 갈지 아이만 먼저 알고 있었다. 옆에서 누군가 말했다. "키가 안 되겠는데."', [
      { label: '뽑자고 한다', setFlagAge: { ctSmallAt: 8 }, effects: { bond: 3, social: 1 }, result: '"책임지실 거예요?" "키는 제가 책임 못 지죠." 아이에게 맞는 유니폼이 없어서 바지를 세 번 접었다.' },
      { label: '아이에게 1년 뒤에 꼭 다시 오라고 한다', effects: { bond: 2, mental: -1 }, result: '아이가 날짜를 물었다. 손바닥에 적어 갔다. 다음 해 그날 아이는 문이 열리기도 전에 와 있었다. 2센티미터가 자랐다.' },
      { label: '키와 상관없는 기록을 재자고 제안한다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 3, study: 2 }, result: '공이 오기 전에 첫발을 떼는 시간을 쟀다. 그 아이가 일등이었다. 다음 해부터 기록표에 칸이 하나 늘었다.' },
          onFail: { effects: { mental: -2 }, result: '"재밌는 생각이네요." 회의는 그 말과 함께 끝났다. 기록표의 칸은 그대로였다.' } } }
    ]);
  ct('ct_small_after', '고개를 들어야 보이는 얼굴', 31, 68, 50,
    '누군가 뒤에서 어깨를 두드렸다. 돌아보니 가슴팍이 보였다. 고개를 한참 들어야 얼굴이 나왔다. "코치님, 저 148이요." 이제는 191센티미터라고 했다. 1군 유니폼을 입고 있었다.', [
      { label: '바지를 접어 주던 이야기를 한다', effects: { bond: 5, mental: 5 }, milestone: { icon: '📏', text: '제일 작던 아이가 1군 선수가 되어 찾아왔다' }, result: '"그 바지 아직 있어요. 이제 반바지예요." 둘이 나란히 사진을 찍었다. 이번에는 내가 까치발을 했다.' },
      { label: '"키 말고 첫발은 그대로냐"고 묻는다', effects: { bond: 3, mental: 4, study: 1 }, result: '그 자리에서 공을 하나 던졌다. 내 손을 떠나기도 전에 움직였다. 그대로였다.' },
      { label: '유소년 아이들 앞에 세운다', effects: { bond: 4, social: 2, mental: 3 }, result: '맨 앞줄에 앉은 제일 작은 아이가 손을 들었다. "몇 학년 때부터 컸어요?" 그 아이의 눈이 제일 빛났다.' }
    ], { ageReached: 'ctSmallAt' });
  ct('ct_old_way', '"우리 때는 다 그렇게 했어"', 25, 60, 17,
    '훈련장 뒤에서 큰 소리가 났다. 선배 코치가 어린 선수 하나를 세워 두고 소리치고 있었다. 아이는 고개를 숙인 채 떨고 있었다. 선배가 나를 보고 말했다. "우리 때는 다 그렇게 했어. 그래서 강해진 거야."', [
      { label: '그 자리에서 멈춰 세운다', effects: { bond: 3, social: -1, mental: 2 }, result: '"저는 그래서 강해진 게 아니라 그런데도 버틴 거예요." 선배는 대답하지 못했다. 아이에게 물을 주고 벤치에 같이 앉았다.' },
      { label: '구단에 정식으로 알린다', effects: { mental: 1, bond: 1, study: 1 }, result: '조사가 있었고 선배는 지도를 멈췄다. 몇몇은 나를 피했다. 며칠 뒤 신발장에 쪽지가 있었다. "고맙습니다." 이름은 없었다.' },
      { label: '선배를 따로 불러 이야기한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 3, social: 2 }, result: '두 시간을 이야기했다. 선배도 열네 살에 그 자리에 서 있었다고 했다. 다음 날 선배가 아이들 앞에서 사과했다.' },
          onFail: { effects: { mental: -3 }, result: '"너도 나중에 알게 될 거야." 다음 주에 또 소리가 났다. 이번에는 구단에 알렸다. 일주일이 늦은 것이 오래 마음에 걸렸다.' } } }
    ]);
  ct('ct_stand', '관중석의 또 다른 감독', 22, 58, 15,
    '유소년 경기에 지도를 나간 날이었다. 나는 "천천히"라고 외쳤다. 관중석에서는 "빨리!"라고 외쳤다. 또 다른 쪽에서는 "차!"라고 했다. 공을 가진 아이가 멈춰 서서 하늘을 보았다.', [
      { label: '다음 경기는 모두 말없이 보기로 한다', check: { id: 'check_talk',
          onSuccess: { effects: { social: 3, bond: 3 }, result: '관중석에 막대 사탕을 나눠 주었다. 입이 바빠지자 운동장에서 아이들 목소리가 들렸다. 서로 이름을 부르고 있었다.' },
          onFail: { effects: { mental: -2 }, result: '"응원도 못 해요?" 사탕은 5분 만에 다 깨물어 먹었다.' } } },
      { label: '아이에게 무슨 말이 들렸는지 묻는다', effects: { bond: 4 }, result: '"다 들렸는데 제 생각만 안 들렸어요." 그날 이후 나도 절반만 외쳤다.' },
      { label: '보호자들의 경기를 연다', effects: { bond: 3, social: 2, health: 1 }, result: '이번에는 아이들이 관중석에서 외쳤다. "빨리! 아니, 천천히!" 10분 만에 어른들이 모두 주저앉았다.' }
    ]);
  ct('ct_homework', '원정 버스의 문제집', 23, 58, 14,
    '원정 버스 맨 뒤에서 열일곱 살 유망주가 문제집을 펴 놓고 있었다. 모두 자는 시간이었다. 나를 보더니 얼른 덮었다. "죄송합니다. 운동에 집중하겠습니다." 사과할 일이 아니었다.', [
      { label: '옆에 앉아 같이 푼다', effects: { study: 2, bond: 4 }, result: '세 문제 중 두 문제를 내가 틀렸다. 선수가 나에게 설명해 주었다. 운동할 때보다 목소리가 컸다.' },
      { label: '버스에 공부 시간 한 시간을 만든다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { social: 2, bond: 3, study: 1 }, result: '처음에는 다들 책을 베고 잤다. 시즌이 끝날 무렵 세 명이 검정고시와 대학 이야기를 꺼냈다.' },
          onFail: { effects: { mental: -1 }, result: '"멀미 나요." 정말이었다. 휴게소에서 두 명이 토했다. 공부 시간은 식당으로 옮겼다.' } } },
      { label: '독서등을 하나 달아 준다', effects: { bond: 3, money: -5 }, result: '맨 뒷자리에 작은 불이 생겼다. 다음 해 그 자리에는 다른 선수가 앉아 있었다. 불은 계속 켜졌다.' }
    ]);
  ct('ct_yips', '공을 무서워하게 된 선수', 24, 60, 16,
    '늘 하던 동작이 갑자기 되지 않는 선수가 있었다. 다친 곳은 없었다. 쉬운 공이 올수록 몸이 굳었다. 선수가 말했다. "생각을 안 하려고 하면, 안 하려는 생각이 나요."', [
      { label: '한 달 동안 공 없이 걷기만 한다', effects: { bond: 4, health: 2 }, result: '둘이 동네를 걸었다. 삼 주째에 선수가 발끝으로 돌멩이를 찼다. 정확히 하수구로 들어갔다. 둘 다 못 본 척했다.' },
      { label: '전문 상담을 받게 해 준다', effects: { mental: 2, study: 2, bond: 2 }, result: '"저만 그런 게 아니래요." 선수가 돌아와서 한 첫마디였다. 다음 해부터 구단에 상담실이 생겼다.' },
      { label: '아주 쉬운 공부터 다시 시작한다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { bond: 3, fame: 3, mental: 2 }, result: '여섯 살 아이들 반에 넣었다. 아이들과 깔깔 웃다가 저도 모르게 몸이 움직였다. 두 달 뒤 경기장에서도 그랬다.' },
          onFail: { effects: { mental: -2 }, result: '쉬운 공일수록 더 무서워했다. 무엇이 쉬운지 내가 정할 일이 아니었다.' } } }
    ]);
  ct('ct_data', '느낌과 숫자', 27, 62, 15,
    '새로 온 분석원이 태블릿을 내밀었다. "이 선수는 오후보다 오전에 11퍼센트 느립니다." 나는 그 선수가 아침을 안 먹는다는 것을 알고 있었다. 우리는 서로의 얼굴을 보았다. 둘 다 조금 놀란 표정이었다.', [
      { label: '매일 10분씩 서로 아는 것을 나눈다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 5, study: 3 }, result: '느낌에 숫자가 붙고 숫자에 이유가 붙었다. 먼저 바뀐 것은 아침 식당의 메뉴였다.' },
          onFail: { effects: { mental: -1, study: 1 }, result: '"그건 데이터에 없는데요." "그건 눈에 안 보이는데." 10분이 한 시간이 되었다.' } } },
      { label: '아침밥을 챙겨 먹인다', effects: { bond: 4 }, result: '주먹밥을 하나 쥐여 주기 시작했다. 한 달 뒤 분석원이 말했다. "이상하네요. 11퍼센트가 사라졌어요."' },
      { label: '내 눈을 믿는다고 한다', effects: { mental: 1, social: -1 }, result: '반은 맞고 반은 틀렸다. 어느 반이 틀렸는지는 분석원만 알고 있었다. 물어보기까지 1년이 걸렸다.' }
    ]);
  ct('ct_umpire', '마지막 판정', 26, 64, 14,
    '경기 종료 직전의 판정으로 졌다. 화면을 다시 보니 오심이었다. 선수들은 억울해서 울고 있었고 기자들은 내 입을 기다렸다. 심판은 혼자 짐을 싸고 있었다. 손이 떨리고 있었다.', [
      { label: '"판정도 경기의 일부입니다"라고 한다', effects: { fame: 3, mental: -2 }, result: '라커룸 문을 닫고 벽을 한 번 쳤다. 손이 아팠다. 다음 날 심판에게서 짧은 문자가 왔다. "죄송합니다." 세 글자가 더 있었다. "고맙습니다."' },
      { label: '규정대로 이의를 제기한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { fame: 3, social: 2 }, result: '결과는 바뀌지 않았지만 다음 시즌부터 그런 장면은 화면으로 다시 보게 되었다. 우리가 첫 혜택을 받은 것은 아니었다.' },
          onFail: { effects: { money: -100, mental: -2 }, result: '서류에 도장이 하나 빠져서 접수되지 않았다. 제재금 고지서는 도장이 다 찍혀서 왔다.' } } },
      { label: '선수들에게 먼저 간다', effects: { bond: 5 }, result: '아무 말도 하지 않고 한 명씩 양말을 벗겨 주었다. 누가 웃기 시작했다. 냄새 때문이었다.' }
    ]);
  ct('ct_lostbus', '진 날의 버스', 22, 64, 15,
    '크게 진 날이었다. 돌아오는 버스에서 네 시간 동안 아무도 말하지 않았다. 과자 봉지 소리도 나지 않았다. 앞자리 화면에 비친 얼굴들이 모두 창밖을 보고 있었다.', [
      { label: '휴게소에서 내려 우동을 먹인다', effects: { bond: 4, money: -20 }, result: '스물세 그릇이 나왔다. 막내가 단무지를 떨어뜨렸다. "그것도 놓치냐." 누군가의 말에 다 같이 웃었다. 그날 첫 웃음이었다.' },
      { label: '마이크를 잡고 한마디 한다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { social: 3, bond: 2, mental: 2 }, result: '"오늘 진 건 내 작전이다. 너희가 뛴 건 좋았다." 짧게 하고 껐다. 뒤에서 누가 코를 풀었다.' },
          onFail: { effects: { mental: -2 }, result: '하다 보니 40분이 되었다. 아무도 자지 못했고 아무도 듣지 않았다. 기사님만 고개를 끄덕였다.' } } },
      { label: '조용히 둔다', effects: { mental: 1, bond: 1 }, result: '도착해서 내릴 때 선수 하나가 말했다. "아무 말 안 해 주셔서 감사합니다."' }
    ]);
  ct('ct_rich', '첫 월급의 자동차', 27, 62, 14,
    '스무 살 신인이 계약금으로 번쩍이는 수입차를 몰고 왔다. 주차장에 선수들이 모여들었다. 신인이 자랑스럽게 물었다. "코치님, 어때요?" 보험료는 생각해 보았는지 궁금했다.', [
      { label: '옆자리에 타서 보험료부터 묻는다', effects: { bond: 3, study: 1 }, result: '스무 살의 보험료를 들은 신인이 시동을 껐다. 다음 주에 돈 관리하는 법을 배우는 자리가 생겼다. 나도 들었다.' },
      { label: '은퇴한 선배를 불러 이야기를 듣게 한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 4, social: 2 }, result: '"나는 세 대 샀다가 네 대 팔았다." 계산이 안 맞는 이야기에 다들 웃다가 조용해졌다. 저금한 선수가 일곱 명 늘었다.' },
          onFail: { effects: { mental: -1 }, result: '선배가 더 비싼 차를 타고 왔다. 그날의 교훈은 주차장에서 사라졌다.' } } },
      { label: '"예쁘다"라고 한다', effects: { mental: 1, bond: 2 }, result: '신인이 제일 먼저 태운 사람은 할머니였다고 했다. 사진을 보여 주었다. 할머니가 선글라스를 쓰고 있었다.' }
    ]);
  ct('ct_envelope', '과일 상자 속의 봉투', 23, 60, 15,
    '어느 선수의 보호자가 과일 상자를 놓고 갔다. 배 사이에 봉투가 들어 있었다. 이번 주말이 선발 명단을 정하는 날이었다. 그 선수는 정말 경계선에 있었다.', [
      { label: '봉투만 돌려보내고 명단은 원래대로 정한다', effects: { mental: 3, bond: 1 }, result: '전화로 말했다. "배는 달았습니다." 그 선수는 뽑히지 않았다. 다음 해에 혼자 힘으로 뽑혔다. 그게 더 달았다.' },
      { label: '상자째 들고 구단에 알린다', effects: { study: 1, social: 1, mental: 1 }, result: '모든 선물을 받지 않는다는 안내문이 붙었다. 감자 한 봉지도 안 된다는 말에 농사짓는 집에서 제일 서운해했다.' },
      { label: '보호자를 만나 이야기한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 4, social: 1 }, result: '"다른 집은 다 한다고 해서요." 다른 집에도 물었다. 아무도 한 적이 없었다. 보호자가 처음으로 편하게 웃었다.' },
          onFail: { effects: { mental: -2 }, result: '"적어서 그러세요?" 그 말에 자리에서 일어났다. 상자를 들고 뛰어가 차에 실어 주었다.' } } }
    ]);
  ct('ct_bet', '모르는 번호의 부탁', 28, 62, 13,
    '모르는 번호로 전화가 왔다. 첫 점수를 상대에게 주기만 하면 된다고 했다. 지라는 것도 아니라고 했다. 액수는 내 1년 수입이었다. 마지막에 우리 집 주소를 말했다.', [
      { label: '통화를 녹음해 경찰과 연맹에 신고한다', effects: { mental: 2, fame: 4 }, milestone: { icon: '📞', text: '승부를 조작하자는 제안을 신고했다' }, result: '한동안 집 앞에 순찰차가 섰다. 석 달 뒤 그 번호의 주인들이 잡혔다. 다른 팀 두 명도 같은 전화를 받았다고 털어놓았다.' },
      { label: '선수들을 모두 모아 그 전화를 들려준다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { bond: 4, social: 2, mental: 1 }, result: '막내가 손을 들었다. "저도 받았어요." 무서워서 말하지 못했다고 했다. 함께 신고하러 갔다.' },
          onFail: { effects: { mental: -3 }, result: '아무도 손을 들지 않았다. 그런데 한 명이 자꾸 휴대폰을 뒤집었다. 신고서에 내 전화부터 적고, 그 선수 옆에 오래 앉아 있었다.' } } },
      { label: '끊고 번호를 막는다', effects: { mental: -3 }, result: '전화는 다른 사람에게 갔다. 뉴스에서 낯익은 이름을 보았다. 그때 말했더라면 하는 생각이 오래 갔다.' }
    ]);
  ct('ct_night_gym', '밤 아홉 시의 여자팀', 23, 58, 14,
    '같은 체육관을 쓰는 여자 유소년팀은 늘 밤 아홉 시에 왔다. 좋은 시간은 모두 남자팀이 썼다. 마지막 버스가 열 시 이십 분이라 정리 운동도 못 하고 뛰어갔다. 시간표는 십 년째 그대로였다.', [
      { label: '우리 시간과 하루씩 바꾸자고 한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 4, social: 2, mental: 2 }, result: '우리 선수들이 밤 아홉 시를 겪어 보고 먼저 말했다. "이건 아니네요." 시간표가 반반이 되었다.' },
          onFail: { effects: { mental: -2 }, result: '"원래 그래 왔는데요." 원래가 언제부터인지 아는 사람은 없었다. 우선 내가 맡은 요일 하나를 바꿨다.' } } },
      { label: '두 팀이 함께 훈련한다', effects: { bond: 3, social: 2, health: 1 }, result: '첫날 우리 팀이 졌다. 다음 날부터 다들 30분 일찍 왔다.' },
      { label: '버스 시간에 맞춰 차로 태워 준다', effects: { bond: 3, health: -1 }, result: '차 안이 그 팀의 정리 운동 시간이 되었다. 팔다리가 사방에서 늘어났다. 그중 한 명이 나중에 국가대표가 되었다.' }
    ]);
  ct('ct_voice', '쉬어 버린 목소리', 30, 66, 13,
    '아침에 일어났는데 목소리가 나오지 않았다. 의사는 성대에 작은 혹이 있다며 2주 동안 말하지 말라고 했다. 내일이 경기였다. 나는 종이에 "안 돼요"라고 적었다. 의사도 종이에 적었다. "됩니다."', [
      { label: '손짓과 그림으로 경기를 치른다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { fame: 4, mental: 3, health: 1 }, result: '소리치지 않자 선수들이 서로 말하기 시작했다. 2주 동안 4승을 했다. 목이 나은 뒤에도 조금만 외쳤다.' },
          onFail: { effects: { mental: -1 }, result: '"쉬어라"를 "누워라"로 알아들은 선수가 경기장에 누웠다. 상대 팀도 당황했다.' } } },
      { label: '2주를 온전히 쉰다', effects: { health: 3, mental: 2 }, result: '관중석에서 처음으로 우리 팀의 경기를 보았다. 내가 외치던 자리에서 선수들이 알아서 하고 있었다. 조금 서운했다.' },
      { label: '물을 마시며 외친다', effects: { health: -3, fame: 1 }, result: '이겼고 목소리는 한 달 동안 돌아오지 않았다. 집에서 전화를 받으면 다들 끊었다.' }
    ]);
  ct('ct_tryout', '번호표 47번', 24, 62, 15,
    '공개 테스트 날, 번호표 47번은 서른한 살이었다. 낮에는 택배를 나르고 밤에 혼자 운동했다고 했다. 실력은 조금 모자랐다. 그런데 남이 뛸 때 제일 크게 박수를 친 사람도 47번이었다.', [
      { label: '훈련 상대로 한 달을 함께해 보자고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { bond: 4, fame: 2, mental: 2 }, result: '한 달 뒤 선수들이 구단에 글을 냈다. "47번이 있으면 훈련이 안 힘듭니다." 47번은 정식 계약을 했고 등번호도 47번으로 골랐다.' },
          onFail: { effects: { bond: 1, mental: -1 }, result: '구단은 예산이 없다고 했다. 47번이 나를 달랬다. "한 달이면 됐어요. 동네에 자랑할 거예요."' } } },
      { label: '떨어진 이유를 하나씩 적어 준다', effects: { bond: 2, study: 1 }, result: '다음 해 같은 사람이 왔다. 내가 적은 것 중 네 개가 고쳐져 있었다. 종이는 접힌 자리가 다 닳아 있었다.' },
      { label: '"여기까지 잘 오셨습니다" 하고 악수한다', effects: { mental: 1, bond: 1 }, result: '손이 단단했다. 47번은 번호표를 달라고 했다. 뒷면에 날짜를 적어 주었다.' }
    ]);
  ct('ct_holiday', '명절의 경기', 28, 64, 13,
    '올해도 명절에 경기가 있었다. 벌써 여러 해째 차례상 사진을 휴대폰으로 받았다. 이번에는 사진 구석에 내 자리가 보였다. 빈 그릇에 숟가락까지 놓여 있었다.', [
      { label: '경기가 끝나고 밤길을 달려간다', effects: { bond: 5, health: -2 }, result: '새벽 두 시에 도착했다. 불이 켜져 있었고 국이 데워지고 있었다. 온 가족이 자는 척을 하다가 나왔다.' },
      { label: '가족을 경기장으로 부른다', effects: { bond: 4, money: -30 }, result: '관중석에 전 냄새가 퍼졌다. 앞줄 관중들이 다 얻어먹었다. 전광판에 우리 가족이 나왔는데 모두 씹고 있었다.' },
      { label: '집에 못 간 선수들과 떡국을 끓인다', effects: { bond: 3, social: 2 }, result: '떡이 다 풀어져서 죽이 되었다. 외국인 선수가 세 그릇을 먹었다. 원래 그런 음식인 줄 알았다.' }
    ]);
  ct('ct_farewell', '은퇴를 권하는 일', 33, 66, 15,
    '서른여섯 살 선수에게 자리가 없다고 말해야 했다. 선수는 이미 알고 있는 얼굴로 들어왔다. 커피 두 잔을 사 들고. "코치님, 커피 식기 전에 말씀하세요." 나보다 더 어른 같았다.', [
      { label: '돌려 말하지 않고 말한다', effects: { mental: -2, bond: 3 }, result: '커피가 식기 전에 끝났다. 선수는 남은 커피를 다 마시고 일어났다. "빨리 말해 주셔서 감사해요. 딸 데리러 갈 수 있겠어요."' },
      { label: '마지막 경기를 만들어 준다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { bond: 5, fame: 3, mental: 3 }, result: '홈구장에서 5분을 뛰었다. 관중이 그 5분 동안 앉지 않았다. 경기는 졌는데 아무도 먼저 나가지 않았다.' },
          onFail: { effects: { bond: 2, mental: -2 }, result: '일정이 맞지 않는다고 했다. 훈련장에서 우리끼리 했다. 관중은 청소하시는 분 한 명이었다. 박수가 제일 컸다.' } } },
      { label: '함께 다음 일을 찾는다', effects: { bond: 4, social: 2 }, result: '이력서를 같이 썼다. 특기 칸에 "버티기"라고 적었다가 지웠다가 다시 적었다. 그 칸 때문에 뽑혔다고 했다.' }
    ]);
  ct('ct_kid', '달리기 꼴찌의 부모', 28, 60, 40,
    '아이의 운동회에 갔다. 다른 부모들이 수군거렸다. "저 집은 체육 코치래." 출발 소리가 났다. 우리 아이는 꼴찌로 들어왔다. 중간에 넘어진 친구를 일으키느라 한 번, 신발을 주워 주느라 또 한 번 멈췄다.', [
      { label: '제일 크게 박수를 친다', effects: { bond: 5, mental: 4 }, result: '"나 꼴찌 했는데?" "알아. 다 봤어." 그날 저녁 치킨은 한 마리 더 시켰다.' },
      { label: '집에 와서 출발 자세를 가르쳐 준다', effects: { bond: -1, health: 1 }, result: '10분 만에 아이가 울었다. 선수들에게는 하지 않는 실수를 집에서 했다. 다음 날 둘이 그냥 뛰었다.' },
      { label: '부모 달리기에 나간다', effects: { health: -1, bond: 3, social: 1 }, result: '기대를 한 몸에 받고 출발했다가 종아리를 잡았다. 우리 집은 그날 꼴찌가 둘이었다. 아이가 나를 일으켜 주었다.' }
    ], { kidAge: [7, 13] });
  ct('ct_number', '등번호가 없는 사람', 42, 68, 22,
    '구단 기념관이 문을 열었다. 벽에는 선수들의 유니폼이 번호대로 걸려 있었다. 나에게는 번호가 없었다. 그런데 사진마다 구석에 내가 있었다. 늘 공이 아니라 사람을 보고 있었다.', [
      { label: '사진 속의 나를 세어 본다', effects: { mental: 5 }, result: '서른네 장이었다. 머리가 점점 희어졌다. 한 장에서는 웃고 있었다. 무슨 날이었는지 바로 기억났다.' },
      { label: '장비 담당과 세탁실 직원의 사진도 걸자고 한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 5, social: 3 }, result: '"번호 없는 사람들"이라는 벽이 생겼다. 세탁실 직원이 손주들을 데려와 한참 서 있었다.' },
          onFail: { effects: { mental: -1, bond: 1 }, result: '자리가 없다고 했다. 내 사진 한 장을 떼어 내고 그 자리에 걸었다. 아무도 다시 바꾸지 않았다.' } } },
      { label: '선수들을 데려와 선배들 이야기를 한다', effects: { bond: 4, social: 1 }, result: '유니폼마다 이야기가 있었다. 두 시간 뒤 막내가 물었다. "코치님은 몇 번이었어요?" "나는 안 적혀 있는 번호."' }
    ], { stageYears: { min: 12 } });
  ct('ct_last', '마지막 호루라기', 69, 69, 1,
    '마지막 훈련이 끝났다. 선수들이 운동장을 정리하고 있었다. 주머니에 호루라기가 들어 있었다. 입에 대면 쇠 맛이 났다. 오래 물고 있어서 이 자국이 나 있었다.', [
      { label: '한 번 길게 분다', effects: { mental: 6, bond: 2 }, milestone: { icon: '📣', text: '마지막 호루라기를 불고 운동장을 떠났다' }, result: '정리하던 선수들이 모두 멈추고 뛰어왔다. 습관이었다. 줄을 다 서고 나서야 이유를 알고 울었다.' },
      { label: '제일 어린 코치의 목에 걸어 준다', effects: { bond: 5, mental: 4 }, milestone: { icon: '📣', text: '호루라기를 후배 코치에게 물려주었다' }, result: '"소리가 안 날 때가 있을 거야. 그러면 손뼉을 쳐." 후배가 당장 불어 보았다. 소리가 나지 않았다. 둘이 손뼉을 쳤다.' },
      { label: '아무도 없는 운동장을 한 바퀴 뛴다', effects: { health: 1, mental: 5 }, milestone: { icon: '📣', text: '빈 운동장을 한 바퀴 돌고 일을 마쳤다' }, result: '오래 걸렸다. 다 돌고 나니 선수들이 출발선에 서 있었다. 초시계를 들고. "코치님, 신기록이요."' }
    ], null, true);

  // ════ 코치만 ════
  const co = (...a) => add(['coach'], ...a);
  co('ct_co_thousand', '천 개의 공', 26, 60, 16,
    '부진한 선수가 특훈을 부탁했다. "하루에 공 천 개씩 하겠습니다." 천 개를 던져 주려면 나도 천 번을 던져야 했다. 어깨가 먼저 반대했다.', [
      { label: '백 개만 하되 하나마다 이야기한다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { bond: 3, fame: 3, health: 1 }, result: '일흔세 번째 공에서 선수가 멈췄다. "아, 이거." 그날은 거기서 끝냈다.' },
          onFail: { effects: { mental: -1 }, result: '"말씀하시느라 몸이 식었어요." 백 개를 하는 데 네 시간이 걸렸다.' } } },
      { label: '천 개를 함께 한다', effects: { bond: 5, health: -4 }, result: '둘 다 다음 날 젓가락을 들지 못했다. 숟가락으로 국수를 먹으며 조금 친해졌다.' },
      { label: '왜 천 개인지 묻는다', effects: { bond: 3, mental: 1 }, result: '"안 하면 불안해서요." 그날 공은 하나도 던지지 않았다. 이야기가 천 개쯤 나왔다.' }
    ]);
  co('ct_co_shadow', '카메라에 잡히지 않은 손', 28, 62, 14,
    '우승한 날이었다. 감독은 헹가래를 받았고 선수들은 인터뷰를 했다. 나는 흩어진 공을 줍고 있었다. 기자가 다가왔다. "저기, 감독님 어디 계세요?"', [
      { label: '감독이 있는 곳을 알려 준다', effects: { mental: -1, social: 1 }, result: '공은 마흔한 개였다. 마지막 공을 주우려는데 누가 먼저 주웠다. 오늘의 최우수 선수였다. "코치님, 이거 같이 하시죠."' },
      { label: '공을 주우며 혼자 조금 운다', effects: { mental: 4 }, result: '땀이라고 하면 되는 얼굴이었다. 다음 날 신문 사진 구석에 공을 안고 있는 내가 있었다. 오려서 지갑에 넣었다.' },
      { label: '감독을 안으러 뛰어간다', effects: { bond: 4, mental: 3 }, result: '감독이 귀에 대고 소리쳤다. "네 작전이었어!" 시끄러워서 세 번 물었다. 세 번 다 말해 주었다.' }
    ]);
  co('ct_co_offer', '다른 벤치의 전화', 30, 58, 14,
    '상대 팀에서 연락이 왔다. 연봉을 더 주고, 내가 하고 싶던 방식으로 해도 된다고 했다. 다음 주에 바로 그 팀과 경기가 있었다. 나는 우리 팀의 작전을 다 알고 있었다.', [
      { label: '시즌이 끝난 뒤에 옮긴다 (600만원)', teamMove: true, effects: { money: 600, mental: 2, bond: -1 }, result: '새 팀 선수들이 물었다. "예전 팀 약점이 뭐예요?" "정이 많아요." 그 이상은 말하지 않았다.' },
      { label: '남는다', effects: { bond: 4, mental: 1 }, result: '감독은 몰랐고 나도 말하지 않았다. 다음 주 경기에서 이겼다. 상대 벤치의 감독이 나를 보고 웃으며 고개를 저었다.' },
      { label: '감독에게 솔직히 의논한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 400, social: 2, bond: 2 }, result: '"네가 하고 싶던 방식이 뭔데?" 처음 듣는 질문이었다. 다음 달부터 훈련의 절반이 내 방식이 되었다.' },
          onFail: { effects: { mental: -2 }, result: '"가고 싶으면 가." 그 뒤로 작전 회의 시간을 하루 늦게 들었다.' } } }
    ]);
  co('ct_co_fired', '감독이 떠난 다음 날', 30, 64, 14,
    '성적이 나빠 감독이 물러났다. 짐을 싸던 감독이 내게 작전판을 맡겼다. 지워지지 않은 화살표가 남아 있었다. 다음 경기는 사흘 뒤였고 벤치의 가운데 자리가 비어 있었다.', [
      { label: '임시로 남은 경기를 맡는다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { fame: 7, mental: 3 }, setFlagAge: { managerAt: 1 }, result: '남은 열한 경기에서 일곱 번 이겼다. 가운데 자리는 비워 두고 늘 옆자리에 앉았다. 구단이 그걸 눈여겨보았다.' },
          onFail: { effects: { mental: -3 }, result: '연패는 사람을 바꿔도 멈추지 않았다. 떠난 감독이 문자를 보냈다. "너 때문 아니야. 나도 그랬어."' } } },
      { label: '감독과 함께 그만둔다', changeRoute: 'survival', effects: { bond: 4, mental: -2 }, result: '감독이 화를 냈다. "너는 남았어야지." 그러고는 국밥을 사 주었다. 둘 다 내일 갈 곳이 없었다.' },
      { label: '작전판의 화살표를 지우지 않는다', effects: { bond: 3, mental: 1 }, result: '새 감독이 와서 물었다. "이건 뭐예요?" "좋은 작전인데 시간이 모자랐어요." 새 감독이 그대로 썼다. 이겼다.' }
    ]);

  // ════ 감독만 ════
  const mg = (...a) => add(['manager'], ...a);
  mg('ct_mg_losing', '열 번째 연패', 31, 68, 22,
    '아홉 번을 내리 졌다. 관중석에 "나가라"라고 적힌 천이 걸렸다. 글씨가 정성스러웠다. 편의점에 가면 주인이 나를 알아보고 초콜릿을 하나 더 넣어 주었다. 그게 제일 힘들었다.', [
      { label: '선수를 모두 바꿔 내보낸다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { fame: 5, mental: 4 }, result: '이름도 낯선 선수들이 이겼다. 천을 건 사람이 다음 경기에 새 천을 걸었다. "조금 더 있어라."' },
          onFail: { effects: { fame: -4, mental: -4 }, result: '열 번째도 졌다. 열한 번째에 이겼을 때 다들 우승한 것처럼 울었다.' } } },
      { label: '훈련을 하루 쉬고 다 같이 바다에 간다', effects: { bond: 4, mental: 2, fame: -1 }, result: '기사에는 "연패 중에 물놀이"라고 났다. 선수들은 모래밭에 서서 처음으로 서로에게 소리를 질렀다. 다음 경기에서 이겼다.' },
      { label: '천을 건 팬을 만나러 간다', effects: { bond: 4, social: 2 }, result: '스무 해째 응원한 사람이었다. 세 시간 동안 혼났다. 헤어질 때 그 사람이 말했다. "그래도 밥은 드세요."' }
    ]);
  mg('ct_mg_final', '마지막 경기의 마지막 작전', 31, 68, 22,
    '우승까지 한 걸음이 남았다. 작전 시간 1분. 선수들이 둥글게 모였고 내가 펜을 들었다. 손이 떨려서 첫 선이 비뚤어졌다. 아무도 웃지 않았다.', [
      { label: '준비한 작전을 그린다', check: { id: 'check_ct_title',
          onSuccess: { effects: { fame: 14, money: 2000, mental: 8 }, milestone: { icon: '🏆', text: '감독으로 우승을 이끌었다' }, result: '공이 비뚤어진 첫 선을 그대로 따라갔다. 우승이었다. 몸이 하늘로 떴다. 헹가래는 생각보다 무서웠다.' },
          onFail: { effects: { fame: 3, mental: -4 }, result: '작전대로 되었고, 마지막 하나가 빗나갔다. 내 탓도 선수 탓도 아니었다. 그래서 잠이 오지 않았다.' } } },
      { label: '펜을 제일 어린 선수에게 준다', check: { id: 'check_ct_title', bonus: [{ label: '선수들이 만든 작전', value: 1 }],
          onSuccess: { effects: { fame: 12, bond: 5, money: 2000, mental: 8 }, milestone: { icon: '🏆', text: '선수들이 그린 작전으로 우승했다' }, result: '막내가 그린 것은 동그라미 하나였다. "다 같이 여기요." 다 같이 거기 있었고, 공도 거기로 왔다.' },
          onFail: { effects: { bond: 5, mental: -2 }, result: '졌다. 그날의 작전판은 지우지 않고 라커룸에 걸었다. 다음 시즌 내내 거기 있었다.' } } },
      { label: '"여기까지 와 줘서 고맙다"라고만 한다', effects: { bond: 6, mental: 3, fame: 2 }, result: '1분 중 52초를 아무 말 없이 서로 보았다. 졌지만 선수들은 그 52초 이야기를 평생 했다.' }
    ], { stageYears: { min: 2 } });
  mg('ct_mg_owner', '구단주의 문자', 32, 66, 18,
    '경기 중에 구단주에게서 문자가 왔다. "9번 빼고 14번 넣으세요." 14번은 구단주의 조카와 같은 학교를 나왔다고 했다. 오늘 9번은 제일 잘하고 있었다.', [
      { label: '휴대폰을 뒤집어 놓는다', effects: { mental: 3, fame: 2 }, result: '9번이 두 골을 더 만들었다. 경기가 끝나고 답장을 보냈다. "방금 봤습니다." 거짓말은 아니었다.' },
      { label: '경기 뒤에 직접 만나 이야기한다', check: { id: 'check_talk',
          onSuccess: { effects: { social: 3, mental: 2 }, result: '"저는 구단주님 회사의 의자 배치를 정하지 않습니다." 구단주가 한참 있다가 웃었다. 문자는 더 오지 않았다.' },
          onFail: { effects: { mental: -3, money: -200 }, result: '"그럼 성적으로 보여 주세요." 다음 날 예산에서 전지훈련비가 빠졌다.' } } },
      { label: '14번을 넣는다', effects: { mental: -4, bond: -2, money: 300 }, result: '9번이 나가면서 나를 보았다. 14번도 들어가면서 나를 보았다. 둘 다 이유를 알고 있었다.' }
    ]);
  mg('ct_mg_pick', '단 한 장의 지명권', 32, 66, 18,
    '드래프트장에 앉았다. 1순위 지명권이 우리에게 왔다. 모두가 아는 천재가 한 명 있었다. 그런데 나는 어제 다른 선수를 만났다. 매일 첫차를 타고 훈련장에 간다는 아이였다.', [
      { label: '천재를 지명한다', effects: { fame: 5, mental: 1 }, result: '박수가 터졌다. 그 아이는 열세 번째로 다른 팀이 데려갔다. 몇 년 동안 두 선수의 기록을 나란히 찾아보았다. 거의 같았다.' },
      { label: '첫차를 타는 아이를 지명한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 7, bond: 4, mental: 4 }, result: '드래프트장이 술렁였다. 세 시즌 뒤 그 아이가 주장이 되었다. 지금도 제일 먼저 훈련장 문을 연다.' },
          onFail: { effects: { fame: -5, mental: -3, bond: 2 }, result: '몇 년 동안 천재의 활약이 나올 때마다 내 얼굴도 함께 나왔다. 아이는 첫차를 계속 탔다. 미안하다고 하자 오히려 나를 위로했다.' } } },
      { label: '지명권을 두 장과 바꾼다', effects: { social: 2, study: 2, fame: 2 }, result: '천재는 가고 두 명이 왔다. 둘 중 하나는 그 첫차 아이였다. 계산기를 두드린 밤이 처음으로 고마웠다.' }
    ]);
  mg('ct_mg_fired', '단장실의 조용한 커피', 34, 67, 20,
    '단장이 커피를 직접 내려 주었다. 한 번도 없던 일이었다. "감독님, 그동안 고생하셨습니다." 설탕을 넣어 주면서 과거형을 썼다. 계약은 1년이 남아 있었다.', [
      { label: '남은 시즌만 마치게 해 달라고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { mental: 3, fame: 4 }, result: '남은 스무 경기에서 열세 번을 이겼다. 시즌이 끝나고 단장이 또 커피를 내려 주었다. 이번에는 새 계약서가 옆에 있었다.' },
          onFail: { proStage: 'coach', setFlagAge: { managerAt: 4 }, effects: { money: 1500, mental: -4 }, result: '짐은 상자 두 개였다. 석 달 뒤 작은 팀에서 코치 자리를 제안했다. 다시 공을 던져 주는 일부터 시작했다.' } } },
      { label: '받아들이고 코치로 돌아간다 (1,500만원)', proStage: 'coach', setFlagAge: { managerAt: 4 }, effects: { money: 1500, mental: 1, bond: 2 }, result: '선수들과 다시 가까워졌다. 감독일 때는 들리지 않던 농담이 들렸다. 대부분 감독 이야기였다.' },
      { label: '커피를 다 마시고 선수들에게 인사하러 간다', proStage: 'coach', setFlagAge: { managerAt: 4 }, effects: { money: 1500, bond: 5, mental: -1 }, result: '한 명씩 안아 주는 데 두 시간이 걸렸다. 마지막 선수가 말했다. "다음 팀 어디예요? 저도 갈래요."' }
    ], { stageYears: { min: 4 } });

  // ── 종목마다 하나 (1군 코치·감독) ──
  const inSport = (sport, id, title, text, choices) => ct(id, title, 25, 66, 16, text, choices, { flagIs: { sport }, flags: { not: ['inService', 'unknown'] } });
  inSport('soccer', 'ct_sp_soccer', '다섯 번째 키커',
    '승부차기였다. 네 명은 손을 들었다. 다섯 번째는 아무도 들지 않았다. 잔디를 보는 사람, 하늘을 보는 사람, 신발 끈을 세 번째 묶는 사람이 있었다.', [
      { label: '신발 끈을 묶는 선수에게 간다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { fame: 6, bond: 4, mental: 4 }, result: '"무섭지?" "네." "나도." 그 선수가 공을 놓고 세 걸음 물러났다. 골망이 흔들렸다. 신발 끈은 풀려 있었다.' },
          onFail: { effects: { bond: 3, mental: -3 }, result: '공이 골대를 맞고 나왔다. 제일 먼저 달려갔다. "내가 시켰어. 네가 아니라 내가 놓친 거야."' } } },
      { label: '골키퍼에게 차 보라고 한다', effects: { fame: 3, mental: 2, bond: 2 }, result: '한가운데로 힘껏 찼다. 상대 골키퍼가 피했다. 두 골키퍼가 나중에 그 이야기로 친구가 되었다.' },
      { label: '손을 들 때까지 기다린다', effects: { bond: 3, mental: -1 }, result: '40초가 흘렀다. 가장 어린 선수가 손을 들었다. 넣었는지는 지금도 중요하지 않다고 말한다. 넣었다.' }
    ]);
  inSport('baseball', 'ct_sp_baseball', '마운드까지 열여덟 걸음',
    '7회, 점수를 하나도 주지 않은 투수가 흔들리기 시작했다. 바꾸러 마운드로 걸어갔다. 투수가 공을 등 뒤로 숨겼다. "하나만 더 잡을게요." 관중 만 명이 내 손을 보고 있었다.', [
      { label: '눈을 보고 맡긴다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 5, bond: 5, mental: 3 }, result: '공 세 개로 끝냈다. 돌아오면서 투수가 공을 내밀었다. "이제 드릴게요."' },
          onFail: { effects: { fame: -2, bond: 3, mental: -2 }, result: '다음 공이 담장을 넘었다. 투수가 고개를 숙였다. 기자들에게 말했다. "제 판단이었습니다." 정말 그랬다.' } } },
      { label: '공을 달라고 손을 내민다', effects: { mental: -1, study: 2 }, result: '투수는 공을 주고도 한참 마운드를 떠나지 않았다. 이겼다. 다음 날 투수가 말했다. "팔이 안 올라가요. 어제 알고 계셨어요?"' },
      { label: '가서 저녁 메뉴를 묻는다', effects: { bond: 3, mental: 2 }, result: '"…삼겹살이요?" "그래. 빨리 끝내고 가자." 투수의 어깨가 내려갔다. 중계에서는 심각한 작전 회의라고 했다.' }
    ]);
  inSport('basketball', 'ct_sp_basketball', '남은 시간 4초',
    '한 점 차로 지고 있었다. 남은 시간 4초. 마지막 작전 시간에 모두가 제일 잘하는 선수를 보았다. 상대 팀도 그 선수만 보고 있었다. 벤치 끝에서 오늘 한 번도 못 뛴 선수가 물병을 정리하고 있었다.', [
      { label: '제일 잘하는 선수를 미끼로 쓴다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { fame: 7, mental: 5, bond: 2 }, result: '다섯 명이 한 명에게 몰렸고 반대쪽이 텅 비었다. 물병을 정리하던 선수가 그 빈 곳에서 던졌다. 공이 들어갈 때까지 아무도 숨을 쉬지 않았다.' },
          onFail: { effects: { mental: -2, bond: 3 }, result: '공이 링을 두 바퀴 돌고 나왔다. 던진 선수를 제일 먼저 안아 준 사람은 미끼였던 선수였다.' } } },
      { label: '제일 잘하는 선수에게 맡긴다', effects: { fame: 2, mental: 1 }, result: '세 명을 달고 던졌다. 들어갔다. 작전은 없었다. 기자가 비결을 묻자 "잘하는 사람이 있어서요"라고 했다.' },
      { label: '"4초는 길다"라고 말한다', effects: { bond: 3, mental: 3 }, result: '다 같이 소리 내어 넷을 세었다. 정말 길었다. 침착하게 세 번 패스하고도 1초가 남았다.' }
    ]);
  inSport('volleyball', 'ct_sp_volleyball', '서브를 넣을 사람',
    '마지막 세트 14 대 14. 서브 순서가 오늘 세 번이나 실수한 선수에게 돌아왔다. 바꿀 수 있는 기회가 한 번 남아 있었다. 선수가 공을 안고 나를 보았다. 바꿔 달라는 눈 같기도 했고 바꾸지 말라는 눈 같기도 했다.', [
      { label: '고개를 한 번 끄덕인다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { fame: 5, bond: 5, mental: 4 }, result: '공이 네트 위를 타고 넘어가 떨어졌다. 아무도 받지 못했다. 선수가 울면서 달려왔다. "끄덕인 거 맞죠?" 맞았다.' },
          onFail: { effects: { bond: 3, mental: -3 }, result: '네 번째 실수였다. 다음 날 새벽 선수가 혼자 서브를 넣고 있었다. 나도 공을 주우러 나갔다. 약속한 적은 없었다.' } } },
      { label: '교체 카드를 든다', effects: { mental: -1, social: 1 }, result: '이겼다. 교체된 선수가 제일 크게 소리쳤다. 나중에 물어보았다. "바꿔 달라는 거였어?" "저도 몰랐어요."' },
      { label: '"아무 데나 넣어"라고 한다', effects: { bond: 2, mental: 2 }, result: '정말 아무 데나 넣었다. 상대가 더 놀랐다. 그날부터 우리 팀에는 "아무 데나"라는 작전이 생겼다.' }
    ]);

  // ════ 입시 체육학원 ════
  const pa = (...a) => add(['academy'], ...a);
  pa('pa_jump', '1센티미터', 22, 60, 18,
    '제자리멀리뛰기 줄자 앞에 학생이 엎드려 있었다. 석 달째 같은 숫자였다. 1센티미터가 늘지 않았다. "선생님, 저는 여기까지인가 봐요." 매트에 이마 자국이 났다.', [
      { label: '뛰기 전의 팔을 본다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { social: 2, bond: 2, mental: 2 }, result: '다리만 보던 석 달이었다. 팔을 조금 늦게 올리자 4센티미터가 늘었다. 학생이 줄자를 끌어안았다.' },
          onFail: { effects: { mental: -1 }, result: '팔을 생각하다 다리가 꼬였다. 3센티미터가 줄었다. 둘 다 잠깐 아무 말도 하지 않았다.' } } },
      { label: '일주일을 쉬게 한다', effects: { bond: 2, health: 1 }, result: '쉬라고 하면 다들 불안해한다. 일주일 뒤 첫 번째로 뛴 것이 최고 기록이었다. 쉬는 것도 훈련이라고 벽에 적었다.' },
      { label: '처음 온 날의 기록을 보여 준다', effects: { mental: 2, bond: 3 }, result: '38센티미터를 온 셈이었다. "석 달 동안 1센티미터"가 "1년 동안 38센티미터"가 되자 학생이 일어났다.' }
    ]);
  pa('pa_rate', '"합격률 100퍼센트"', 25, 56, 18,
    '현수막 업체에서 문구를 물었다. 지난해에는 열아홉 명 중 열한 명이 붙었다. 길 건너 학원의 현수막에는 "합격률 100퍼센트"라고 적혀 있었다. 업체 사장이 말했다. "다들 그렇게 해요."', [
      { label: '"열아홉 명 중 열한 명"이라고 적는다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 3, social: 2, mental: 3 }, result: '지나가던 보호자가 올라왔다. "여덟 명은 어떻게 됐어요?" 한 명씩 이야기해 드렸다. 그해 등록한 사람 대부분이 그 여덟 명 이야기를 듣고 왔다.' },
          onFail: { effects: { money: -200, mental: 1 }, result: '등록이 줄었다. 그래도 온 학생들은 이유가 같았다. "거짓말 안 할 것 같아서요."' } } },
      { label: '"100퍼센트"라고 적는다 (500만원)', setFlagAge: { paRateAt: 3 }, effects: { money: 500, mental: -2 }, result: '등록이 두 배로 늘었다. 떨어진 여덟 명 중 한 명이 현수막 아래를 지나가다 멈춰 서 있었다. 창문에서 보았다.' },
      { label: '학생들이 뛰는 사진만 건다', effects: { mental: 2, sense: 1 }, result: '글자가 하나도 없는 현수막이었다. 사진 속 학생들이 제일 좋아했다. 자기 얼굴을 보러 친구들을 데려왔다.' }
    ]);
  pa('pa_rate_after', '현수막의 숫자', 28, 62, 50,
    '상담실에 보호자 세 명이 앉아 있었다. 손에는 예전 현수막 사진이 있었다. 올해는 스물여섯 명 중 열두 명이 붙었다. "100퍼센트라면서요." 목소리는 크지 않았다. 그래서 더 잘 들렸다.', [
      { label: '처음부터 사실이 아니었다고 말한다', effects: { money: -600, mental: 2, bond: 2 }, milestone: { icon: '📄', text: '부풀린 합격률을 바로잡았다' }, result: '학원비 일부를 돌려드리고 그해의 진짜 숫자를 문에 붙였다. 절반이 떠났다. 한 보호자가 나가다 말했다. "내년엔 동생 보낼게요."' },
      { label: '떨어진 학생들의 다음 길을 끝까지 돕겠다고 한다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { bond: 5, mental: 3, health: -1 }, milestone: { icon: '📄', text: '떨어진 학생들의 다음 길을 함께 찾았다' }, result: '열네 명이 모두 무언가를 시작하기까지 1년 반이 걸렸다. 현수막에 적을 수 없는 숫자였다. 나만 알고 있다.' },
          onFail: { effects: { mental: -3, money: -400 }, result: '"이제 와서요?" 환불해 드리고 나서도 그 말이 남았다. 현수막은 그날 밤 직접 내렸다.' } } },
      { label: '"광고가 다 그렇죠"라고 한다', effects: { money: -800, mental: -4, fame: -3 }, result: '신고가 들어갔고 과태료가 나왔다. 동네 모임에서 내 이름이 한동안 오르내렸다. 길 건너 학원은 조용히 현수막을 바꿨다.' }
    ], { ageReached: 'paRateAt' });
  pa('pa_tab', '외상 장부', 25, 58, 17,
    '운동을 제일 열심히 하던 학생이 이번 달까지만 나온다고 했다. 이유를 묻자 신발만 보았다. 세 달 치 학원비가 밀려 있었다. 시험은 다섯 달 남았다.', [
      { label: '"장부에 적어 둘게. 나중에 갚아"라고 한다', setFlagAge: { paTabAt: 7 }, effects: { money: -200, bond: 4, mental: 2 }, result: '장부에 이름을 적고 금액 칸은 비워 두었다. 학생이 매일 30분 일찍 와서 매트를 깔았다.' },
      { label: '아침 청소를 맡기고 학원비를 빼 준다', effects: { bond: 3, money: -100 }, result: '학생은 구석까지 닦았다. 다른 학생들은 이유를 모르고 같이 닦기 시작했다. 바닥이 미끄러워서 한 명이 넘어졌다.' },
      { label: '교육비를 지원해 주는 곳을 함께 찾는다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 4, study: 2 }, result: '재단 두 곳에 편지를 썼다. 한 곳에서 답이 왔다. 학생은 추천서에 적힌 자기 이야기를 읽고 물었다. "이거 저예요?"' },
          onFail: { effects: { bond: 1, mental: -2 }, result: '지원 기간이 지난주에 끝났다고 했다. 내년 날짜를 달력에 적었다. 학생에게는 내년이 없었다.' } } }
    ]);
  pa('pa_tab_after', '장부의 마지막 줄', 32, 66, 50,
    '소방관 제복을 입은 사람이 매트 냄새를 맡으며 들어왔다. "아직도 이 냄새네요." 예전에 장부에 이름만 적어 둔 학생이었다. 봉투를 내밀었다. 금액 칸이 비어 있어서 자기가 계산했다고 했다.', [
      { label: '받아서 새 장부의 첫 줄에 적는다', effects: { money: 250, bond: 4, mental: 5 }, milestone: { icon: '🚒', text: '외상으로 가르친 학생이 소방관이 되어 왔다' }, result: '그 돈으로 이번 달 학원비가 밀린 학생의 칸을 채웠다. 누가 냈는지는 적지 않았다. 장부는 그렇게 계속되었다.' },
      { label: '돈 대신 학생들 앞에서 한번 뛰어 달라고 한다', effects: { bond: 5, social: 2, mental: 4 }, milestone: { icon: '🚒', text: '외상으로 가르친 학생이 소방관이 되어 왔다' }, result: '장비를 다 메고 계단을 뛰어올랐다. 학생들이 입을 벌렸다. 내려와서 숨을 고르며 말했다. "여기 매트 까는 게 더 힘들었어요."' },
      { label: '봉투를 돌려주고 밥을 얻어먹는다', effects: { bond: 5, mental: 3 }, result: '밥을 먹다가 출동 전화가 왔다. 뛰어나가는 자세가 완벽했다. 팔을 조금 늦게 올리는 버릇, 내가 가르친 것이었다.' }
    ], { ageReached: 'paTabAt' });
  pa('pa_rush', '수능 다음 날', 24, 62, 16,
    '수능 다음 날 아침, 학원 앞에 줄이 서 있었다. 실기까지 두 달이 남았다. 처음 보는 학생이 물었다. "운동은 안 해 봤는데요, 두 달이면 되나요?" 뒤에 열일곱 명이 더 있었다.', [
      { label: '안 되는 것과 되는 것을 나눠 말해 준다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { money: 300, social: 2, bond: 2 }, result: '"두 달에 달리기는 안 되고, 던지기는 돼." 할 수 있는 종목으로 학교를 골랐다. 열여덟 명 중 일곱 명이 붙었다.' },
          onFail: { effects: { mental: -1 }, result: '"옆 학원은 다 된다던데요." 줄의 절반이 길을 건너갔다.' } } },
      { label: '모두 받아 새벽반을 만든다 (500만원)', effects: { money: 500, health: -4 }, result: '하루에 세 번 준비운동을 했다. 두 달 뒤 학생들보다 내 종아리가 더 단단해졌다.' },
      { label: '열 명만 받는다', effects: { mental: 2, bond: 2, money: 150 }, result: '이름을 다 외울 수 있는 숫자가 열 명이었다. 돌려보낸 여덟 명에게는 혼자 하는 법을 적어 주었다.' }
    ]);
  pa('pa_beginner', '운동장 반 바퀴', 22, 62, 15,
    '새로 온 학생은 운동장 반 바퀴에서 주저앉았다. 평생 체육 시간마다 나무 그늘에 앉아 있었다고 했다. 그런데 꿈이 체육 선생님이라고 했다. "저 같은 애들 마음을 아는 선생님이 되고 싶어서요."', [
      { label: '반 바퀴부터 시작한다', effects: { bond: 4, mental: 3 }, result: '반 바퀴가 한 바퀴가 되는 데 한 달이 걸렸다. 한 바퀴가 열 바퀴가 되는 데는 두 달이면 되었다. 처음이 제일 길었다.' },
      { label: '잘하는 학생과 짝을 지어 준다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { social: 3, bond: 3 }, result: '잘하는 학생이 가르치다가 자기 자세를 처음 이해했다. 둘 다 기록이 늘었다. 누가 더 많이 배웠는지 지금도 다툰다.' },
          onFail: { effects: { mental: -2 }, result: '"그게 왜 안 돼?" 잘하는 학생은 정말 몰라서 물었다. 새 학생이 일주일 동안 오지 않았다.' } } },
      { label: '그 마음을 글로 써 보게 한다', effects: { study: 2, bond: 2 }, result: '면접에서 그 글을 말했다고 했다. 실기 점수는 제일 낮았고 면접 점수는 제일 높았다. 붙었다.' }
    ]);
  pa('pa_stopwatch', '0.1초의 친절', 23, 62, 15,
    '모의 실기 날이었다. 학생이 울 것 같은 얼굴로 결승선을 지났다. 초시계는 8초 1이었다. 목표는 8초 정각이었다. 학생이 물었다. "몇 초예요?" 나만 보이는 숫자였다.', [
      { label: '"8초 1"이라고 말한다', effects: { mental: 1, bond: 1 }, result: '학생은 울었고 다음 날 더 일찍 왔다. 시험 날 기계가 잰 기록은 7초 9였다. 기계는 친절하지 않다.' },
      { label: '"8초 정각"이라고 말한다', effects: { bond: 2, mental: -3 }, result: '환하게 웃었다. 시험 날 기계는 8초 1이라고 했다. "학원에서는 됐는데"라는 말을 듣고 고개를 들지 못했다.' },
      { label: '초시계를 학생에게 준다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { bond: 3, social: 2, mental: 2 }, result: '학생이 직접 남의 기록을 재 보게 했다. 출발이 늦는 것을 스스로 찾아냈다. 0.1초는 거기 있었다.' },
          onFail: { effects: { mental: -1 }, result: '학생이 숫자를 한참 보다가 초시계를 돌려주었다. "그냥 말해 주시지." 무엇이 친절인지 어려웠다.' } } }
    ]);
  pa('pa_ankle', '시험 열흘 전의 발목', 24, 62, 15,
    '시험 열흘 전, 학생의 발목이 꺾였다. 부어오르는 발목에 얼음을 대 주는데 학생이 말했다. "집에는 말하지 마세요. 뛸 수 있어요." 얼음보다 손이 더 차가웠다.', [
      { label: '집에 전화하고 병원에 같이 간다', effects: { bond: 3, mental: -1 }, result: '"뼈는 괜찮은데 2주는 쉬어야 해요." 학생은 나를 원망했다. 뛰지 않는 종목이 있는 학교로 원서를 바꿨고, 거기 붙었다.' },
      { label: '상체 종목만으로 준비를 바꾼다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { social: 2, bond: 4, mental: 3 }, result: '병원의 허락을 받고 앉아서 던지는 것만 열흘을 했다. 다른 종목의 점수를 던지기 하나가 메웠다. 학생이 깁스에 합격이라고 적었다.' },
          onFail: { effects: { mental: -3, bond: 1 }, result: '던지기도 결국 발로 하는 일이었다. 내년을 이야기하는 데 하루가 걸렸고, 학생이 고개를 끄덕이는 데는 한 달이 걸렸다.' } } },
      { label: '준비운동을 처음부터 다시 만든다', effects: { study: 3, health: 1 }, result: '그해 이후 우리 학원의 준비운동은 25분이 되었다. 다들 지루해했고 아무도 발목을 다치지 않았다.' }
    ]);
  pa('pa_study', '"공부 안 해도 되죠?"', 22, 60, 15,
    '학생들이 제일 좋아하는 질문이었다. "체대는 공부 안 해도 되죠?" 작년에 실기 만점을 받고도 떨어진 학생이 있었다. 그 학생의 기록은 아직 벽에 붙어 있었다.', [
      { label: '운동 전에 영어 단어 시험을 본다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { study: 3, social: 2 }, result: '틀린 개수만큼 팔굽혀펴기를 했다. 석 달 뒤 단어는 늘었고 팔굽혀펴기가 줄어서 다들 아쉬워했다. 거짓말이다.' },
          onFail: { effects: { mental: -1, health: 1 }, result: '아무도 외우지 않고 팔굽혀펴기를 했다. 팔만 굵어졌다. 나도 같이 했다.' } } },
      { label: '떨어진 그 학생을 불러 이야기를 듣게 한다', effects: { bond: 4, study: 1 }, result: '"몸은 다 준비됐는데 종이가 안 됐어." 짧은 말이었다. 다음 날 학원 구석에 책상이 네 개 생겼다.' },
      { label: '근처 공부방과 시간표를 맞춘다', effects: { social: 3, money: -50 }, result: '공부방 원장이 조건을 걸었다. "그쪽도 우리 애들 좀 뛰게 해 주세요." 두 학원의 아이들이 서로를 부러워했다.' }
    ]);
  pa('pa_again', '다시 온 학생', 24, 62, 14,
    '작년에 떨어진 학생이 다시 왔다. 후배들과 같은 줄에 섰다. 후배들이 어색하게 자리를 비켜 주었다. 학생은 맨 뒤로 갔다. 작년에는 맨 앞에 서던 학생이었다.', [
      { label: '준비운동을 이끌게 한다', effects: { bond: 4, social: 1 }, result: '첫 구호는 작았다. 둘째 주에는 나보다 컸다. 맨 앞이 다시 그 학생의 자리가 되었다.' },
      { label: '작년 영상을 함께 본다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { bond: 3, study: 2, mental: 2 }, result: '셋째 걸음에서 어깨가 올라가 있었다. "작년엔 왜 몰랐죠?" "나도 몰랐어." 둘이 같이 1년을 더 배운 셈이었다.' },
          onFail: { effects: { mental: -2 }, result: '학생은 화면을 끝까지 보지 못했다. 영상을 끄고 아이스크림을 먹으러 갔다.' } } },
      { label: '아무 일 없던 것처럼 이름을 부른다', effects: { bond: 3, mental: 1 }, result: '출석부의 원래 자리에 이름을 적어 두었다. 학생이 "네"라고 했다. 작년과 같은 목소리였다.' }
    ]);
  pa('pa_mat', '매트를 꿰매는 밤', 22, 64, 13,
    '학생들이 다 간 뒤 찢어진 매트를 꿰맸다. 새것은 한 장에 30만원이었다. 굵은 바늘에 낚싯줄을 꿰었다. 터진 틈에서 동전과 머리핀, 누군가의 수험표가 나왔다. 8년 전 것이었다.', [
      { label: '수험표의 주인에게 연락한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 4, mental: 4 }, result: '"그거 없어서 그날 시험장에서 울었는데!" 다시 발급받아 시험을 보았다고 했다. 지금은 중학교 체육 선생님이었다. 매트 두 장을 보내왔다.' },
          onFail: { effects: { mental: 1 }, result: '번호가 바뀌어 있었다. 수험표 속 얼굴이 잔뜩 긴장하고 있었다. 벽에 붙여 두었다.' } } },
      { label: '새 매트를 산다 (150만원)', effects: { money: -150, health: 1, bond: 2 }, result: '새 매트를 깐 날 다들 조심스럽게 걸었다. 하루뿐이었다.' },
      { label: '끝까지 꿰맨다', effects: { mental: 3, health: -1 }, result: '비뚤비뚤한 흉터가 생겼다. 학생들이 출발선으로 쓰기 시작했다. 줄자보다 정확하다고 우겼다.' }
    ]);
  pa('pa_down', '아래층의 전화', 28, 62, 15,
    '아래층은 조용한 사무실이었다. 점프할 때마다 전화가 왔다. "천장에서 가루가 떨어져요." 오늘은 스물두 명이 동시에 뛰는 날이었다. 전화벨이 울리기 전에 이미 손이 전화기에 가 있었다.', [
      { label: '떡을 들고 내려간다', check: { id: 'check_talk',
          onSuccess: { effects: { social: 3, bond: 2 }, result: '사무실 사람들이 점심시간을 앞당기고 우리는 그 시간에 뛰었다. 두 달 뒤 사무실 직원 셋이 저녁반에 등록했다.' },
          onFail: { effects: { mental: -2 }, result: '떡은 맛있게 드셨다. 전화는 계속 왔다. 다만 첫마디가 "떡은 잘 먹었는데요"로 바뀌었다.' } } },
      { label: '방음 바닥을 새로 깐다 (500만원)', effects: { money: -500, mental: 3, health: 1 }, result: '조용해지자 아래층에서 전화가 왔다. "오늘 쉬세요?" 조금 허전하다고 했다.' },
      { label: '점프는 건물 옥상에서 한다', effects: { health: 1, sense: 1, mental: 1 }, result: '노을을 보며 뛰었다. 기록이 다들 조금씩 늘었다. 비 오는 날이 문제였다.' }
    ]);
  pa('pa_heat', '에어컨이 멈춘 여름', 27, 64, 14,
    '한여름에 에어컨이 멈췄다. 지하의 온도계가 34도를 가리켰다. 수리 기사는 나흘 뒤에 온다고 했다. 학생들은 괜찮다고 했다. 얼굴이 괜찮지 않았다.', [
      { label: '나흘 동안 문을 닫고 학원비를 빼 준다', effects: { money: -150, bond: 3, mental: 1 }, result: '학생들이 단체 대화방에 물놀이 사진을 올렸다. 다들 나흘 치 탔다. 돌아와서 더 열심히 뛰었다.' },
      { label: '새벽 다섯 시 운동장에서 모인다', effects: { health: -1, bond: 4 }, result: '첫날 반이 졸면서 뛰었다. 나흘째에는 해 뜨는 걸 다 같이 보았다. 에어컨이 고쳐졌는데 새벽반이 남았다.' },
      { label: '실내에서 이론과 면접을 준비한다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { study: 2, social: 2 }, result: '근처 카페를 빌려 면접 연습을 했다. 다들 뛰는 것보다 말하는 것을 힘들어했다. 꼭 필요한 나흘이었다.' },
          onFail: { effects: { mental: -1 }, result: '가만히 앉아 있으니 5분 만에 모두 잠들었다. 그것도 휴식이라고 생각하기로 했다.' } } }
    ]);
  pa('pa_hire', '내가 주는 월급', 30, 62, 14,
    '처음으로 강사를 뽑았다. 예전 내 학생이었다. 월급날 통장에서 돈이 나가는 것을 보았다. 이번 달은 강사의 월급이 내 몫보다 많았다.', [
      { label: '먼저 보내고 문자를 남긴다', effects: { bond: 4, mental: 2, money: -100 }, result: '"잘 부탁합니다, 선생님." 답장이 왔다. "저 아직 학생 같은데요." 다음 날 강사는 나보다 먼저 와서 불을 켰다.' },
      { label: '반 하나를 통째로 맡긴다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 400, social: 2, health: 1 }, result: '강사의 반이 내 반보다 먼저 찼다. 조금 놀랐고 많이 기뻤다. 순서를 바꿔 말할 뻔했다.' },
          onFail: { effects: { mental: -2, money: -100 }, result: '첫 달에 학생 다섯 명이 나갔다. 강사가 사과했다. 나의 첫 달은 일곱 명이었다고 말해 주었다.' } } },
      { label: '장부를 함께 보며 사정을 이야기한다', effects: { bond: 3, study: 1 }, result: '"원장님, 이거 전기요금 두 번 내셨는데요." 강사를 뽑기 잘했다.' }
    ]);
  pa('pa_rival', '길 건너의 새 간판', 28, 60, 14,
    '길 건너에 더 큰 체육학원이 문을 열었다. 실내 트랙이 있다고 했다. 개업 기념으로 한 달이 무료였다. 우리 학생 두 명이 그 앞을 서성이다가 나와 눈이 마주쳤다.', [
      { label: '"가서 트랙 한번 뛰어 보고 와"라고 한다', effects: { bond: 4, mental: 1 }, result: '둘은 한 달 뒤에 돌아왔다. "거긴 제 이름을 몰라요." 트랙은 정말 좋았다고 했다. 부러웠다.' },
      { label: '그 학원 원장을 만나 본다', check: { id: 'check_talk',
          onSuccess: { effects: { social: 3, money: 200 }, result: '은퇴하고 처음 사업을 하는 사람이었다. 나는 장부 보는 법을, 그쪽은 트랙을 빌려주었다. 합동 모의고사가 동네 행사가 되었다.' },
          onFail: { effects: { mental: -2 }, result: '"경쟁이니까요." 악수가 짧았다. 손은 나처럼 굳은살이 많았다.' } } },
      { label: '학원비를 내린다', effects: { money: -300, mental: -2, bond: 1 }, result: '그쪽도 내렸다. 나도 또 내렸다. 석 달 만에 둘 다 짜장면만 먹고 있었다.' }
    ]);
  pa('pa_uniform', '서른 살의 수험생', 26, 64, 15,
    '서른 살의 학생이 등록했다. 낮에는 일하고 밤에 소방관 체력 시험을 준비한다고 했다. 네 번 떨어졌다고 했다. 열여덟 살들 사이에서 조용히 줄을 섰다. 번번이 악력에서 1점이 모자랐다.', [
      { label: '출퇴근길에 쥘 악력기를 건넨다', effects: { bond: 3, money: -2 }, result: '버스에서 하루에 천 번을 쥐었다. 다섯 번째 시험 뒤에 악력기가 돌아왔다. 손잡이가 닳아 있었고 쪽지가 있었다. "이제 호스를 쥡니다."' },
      { label: '어른들만의 밤 열 시 반을 만든다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { money: 300, social: 3, bond: 2 }, result: '경찰, 소방, 군무원을 준비하는 사람 아홉 명이 모였다. 운동이 끝나면 아무도 바로 가지 않았다. 말할 곳이 필요한 사람들이었다.' },
          onFail: { effects: { health: -2, mental: -1 }, result: '야근이 잦아 세 명이 번갈아 왔다. 어느 날은 나 혼자 준비운동을 하고 불을 껐다.' } } },
      { label: '열여덟 살들과 그대로 함께 둔다', effects: { bond: 3, mental: 2 }, result: '학생들이 "형님"이라고 부르며 숨을 헐떡였다. 네 번 떨어지고도 온다는 사실을 다들 말없이 배웠다.' }
    ]);
  pa('pa_grandma', '여든 살의 스쿼트', 26, 66, 14,
    '아침에는 학원이 비어 있었다. 동네 할머니 한 분이 계단을 천천히 내려오셨다. "여기서 다리 힘 좀 길러 주나? 손주가 5층에 살아. 승강기가 없어."', [
      { label: '5층까지 오르는 운동을 짠다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { bond: 5, mental: 4 }, result: '의자에서 일어나기부터 했다. 넉 달 뒤 전화가 왔다. 숨소리가 컸다. "나 지금 5층이야." 뒤에서 아이가 소리를 질렀다.' },
          onFail: { effects: { bond: 2 }, result: '3층까지 오르셨다. 손주가 3층까지 내려왔다. 둘이 계단에 앉아 귤을 먹었다고 했다.' } } },
      { label: '아침 어르신 반을 연다', effects: { money: 200, social: 3, bond: 2 }, result: '열두 명이 모였다. 준비운동보다 안부 묻는 시간이 길었다. 결석하면 서로 전화를 걸었다. 그것도 운동이었다.' },
      { label: '입시생들이 부축을 맡게 한다', effects: { bond: 4, social: 1 }, result: '할머니가 학생들의 자세를 지적하기 시작했다. "허리 펴." 나보다 잘 들었다.' }
    ]);
  pa('pa_fasting', '아침을 굶은 학생', 23, 62, 14,
    '학생이 달리다가 주저앉았다. 얼굴이 하얬다. 기록을 줄이려고 며칠째 거의 먹지 않았다고 했다. 인터넷에서 보았다고 했다. 손에 든 물병도 가득 차 있었다.', [
      { label: '운동을 멈추고 밥을 먹이러 간다', effects: { bond: 4, health: 1, money: -5 }, result: '죽부터 천천히 먹었다. 반 그릇을 비우고 학생이 말했다. "배고팠어요." 그 말을 하는 데 며칠이 걸린 것이었다.' },
      { label: '집과 병원에 함께 알린다', effects: { bond: 2, mental: -1, study: 1 }, result: '학생은 싫어했지만 검사를 받고 왔다. 의사가 적어 준 식단을 냉장고에 붙였다. 한 달 뒤 얼굴에 색이 돌아왔다.' },
      { label: '잘 먹은 날과 굶은 날의 기록을 비교하게 한다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { study: 2, social: 2, bond: 2 }, result: '숫자를 좋아하는 학생이었다. 몸이 나은 뒤 스스로 표를 그렸다. 밥이 이겼다. 표는 지금도 벽에 붙어 있다.' },
          onFail: { effects: { mental: -2 }, result: '"그래도 가벼워야 하잖아요." 생각은 하루에 바뀌지 않았다. 매일 도시락을 같이 먹기로 했다.' } } }
    ]);
  pa('pa_demo', '"원장님도 해 보세요"', 38, 66, 14,
    '학생이 물었다. "원장님은 지금 몇 미터 뛰세요?" 스무 개의 눈이 반짝였다. 마지막으로 힘껏 뛴 게 언제인지 생각나지 않았다. 줄자가 이미 펴져 있었다.', [
      { label: '뛴다', check: { id: 'check_rehab',
          onSuccess: { effects: { mental: 5, bond: 3, health: 1 }, result: '생각보다 멀리 갔다. 착지하고 나서 5초 동안 웃고 있었다. 사실 일어나지 못한 것이었다.' },
          onFail: { effects: { health: -3, bond: 3 }, result: '허리에서 소리가 났다. 학생들이 나를 매트에 눕히고 배운 대로 응급 처치를 했다. 순서가 완벽했다. 누운 채로 칭찬했다.' } } },
      { label: '"내 기록은 너희가 깨는 거야"라고 한다', effects: { mental: 1, social: 2 }, result: '"그러니까 몇 미턴데요?" 요즘 학생들은 끝까지 물었다.' },
      { label: '다음 달부터 같이 훈련한다', effects: { health: 4, mental: 2, bond: 2 }, result: '맨 뒤에서 뛰었다. 학생들이 내 속도에 맞춰 주려 하길래 화를 냈다. 숨이 차서 화내는 데 시간이 걸렸다.' }
    ]);
  pa('pa_wallside', '시험장의 담장', 24, 66, 16,
    '실기 시험 날, 강사와 보호자는 안에 들어갈 수 없었다. 담장 밖에서 까치발을 들었다. 출발 소리만 들렸다. 우리 학생이 몇 번째인지 소리로는 알 수 없었다. 옆에는 다른 학원 원장도 까치발을 들고 있었다.', [
      { label: '크게 이름을 부른다', effects: { bond: 4, mental: 1 }, result: '안에서 누가 손을 번쩍 들었다. 나중에 알고 보니 이름이 같은 다른 학교 학생이었다. 그 학생도 붙었다고 했다.' },
      { label: '다른 학원 원장과 번갈아 어깨를 빌려준다', effects: { social: 3, bond: 2, health: -1 }, result: '어깨 위에서 서로의 학생을 중계했다. "그쪽 학생 잘하는데요." "그쪽도요." 두 사람 다 목이 쉬었다.' },
      { label: '문 앞에서 따뜻한 물을 들고 기다린다', effects: { bond: 4, mental: 2 }, result: '학생이 나오며 고개를 저었다. 물을 건넸다. 아무것도 묻지 않았다. 두 주 뒤에 합격 문자가 왔다. 고개는 왜 저었냐고 그때 물었다. "추워서요."' }
    ]);
  pa('pa_changed', '없어진 종목', 26, 62, 14,
    '대학이 내년부터 실기 종목을 바꾼다고 했다. 우리가 제일 잘 가르치던 종목이 사라졌다. 창고에는 그 종목의 기구가 스무 개 있었다. 새 종목은 나도 해 본 적이 없었다.', [
      { label: '새 종목을 배우러 다닌다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { study: 3, social: 2, health: 1 }, result: '주말마다 다른 도시의 학원에 가서 학생이 되었다. 제일 못하는 학생의 마음이 오랜만에 생각났다. 그게 제일 큰 공부였다.' },
          onFail: { effects: { mental: -2, study: 1 }, result: '배운 대로 가르쳤는데 기록이 나오지 않았다. 학생이 영상을 하나 보여 주었다. "이분은 반대로 하시던데요."' } } },
      { label: '그 종목이 남아 있는 학교를 찾는다', effects: { study: 2, mental: 1 }, result: '전국에 다섯 곳이 있었다. 지도에 동그라미를 쳤다. 그해 다섯 곳에서 우리 학생들이 서로를 만났다.' },
      { label: '기구를 초등학교에 기부한다', effects: { bond: 4, mental: 2 }, result: '아이들이 기구를 거꾸로 뒤집어 성을 만들었다. 원래보다 잘 쓰고 있었다.' }
    ]);
  pa('pa_kid', '운동이 싫은 아이', 28, 60, 40,
    '우리 아이는 학원에 와도 구석에서 책만 읽었다. 학생들이 놀렸다. "원장님 애가 맞아요?" 아이가 책에서 눈을 떼지 않고 말했다. "우리 집은 한 사람만 땀 흘리면 돼."', [
      { label: '학원 구석에 책장을 놓아 준다', effects: { bond: 5, mental: 3 }, result: '땀을 식히는 학생들이 한 권씩 꺼내 읽기 시작했다. 아이가 도서 대출 장부를 만들었다. 연체료는 윗몸일으키기였다.' },
      { label: '하루에 한 번 같이 걷기만 한다', effects: { bond: 4, health: 2 }, result: '아이가 읽은 책 이야기를 했다. 이야기가 길어져서 점점 멀리 걸었다. 어느 날 재 보니 7킬로미터였다. 비밀로 했다.' },
      { label: '기초반에 넣어 본다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { bond: 2, health: 1, social: 1 }, result: '뜻밖에 철봉을 좋아했다. 거꾸로 매달려서 책을 읽었다.' },
          onFail: { effects: { bond: -2 }, result: '사흘 만에 편지가 왔다. 문 밑으로. "원장님께. 저는 이 학원을 그만두겠습니다." 환불도 요구했다.' } } }
    ], { kidAge: [7, 15] });
  pa('pa_wall', '벽의 손자국', 38, 68, 22,
    '벽을 새로 칠하려고 했다. 서전트 점프를 잴 때 찍은 분필 손자국이 천장 가까이까지 남아 있었다. 손자국마다 작은 이름과 날짜가 있었다. 페인트를 든 사람이 물었다. "여기도 칠할까요?"', [
      { label: '그 벽만 남긴다', effects: { mental: 5, bond: 2 }, result: '세 면은 하얗고 한 면만 얼룩덜룩한 학원이 되었다. 새로 온 학생들이 제일 먼저 자기 손을 대 보는 벽이었다.' },
      { label: '제일 낮은 손자국의 주인을 떠올린다', effects: { mental: 4, bond: 3 }, result: '마지막까지 제일 낮았던 학생이었다. 지금은 우리 동네에서 제일 환자가 많은 물리치료사다. 내 허리도 그 손이 고쳤다.' },
      { label: '옛 학생들을 불러 다시 찍게 한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 6, social: 2, mental: 3 }, result: '마흔 명이 왔다. 대부분 예전보다 한 뼘씩 낮게 찍혔다. 아이를 목말 태우고 최고 기록을 세운 사람이 우승했다.' },
          onFail: { effects: { bond: 2, health: -1 }, result: '여섯 명이 왔다. 세 명이 허리를 삐끗했다. 나까지 네 명이 나란히 누워서 천장을 보았다.' } } }
    ], { stageYears: { min: 12 } });
  pa('pa_last', '마지막 기록', 69, 69, 1,
    '학원의 마지막 날이었다. 초시계를 서랍에 넣으려는데 마지막 학생이 물었다. "선생님, 한 번만 더 재 주시면 안 돼요?" 불은 이미 반쯤 꺼져 있었다.', [
      { label: '불을 다시 켠다', effects: { mental: 6, bond: 3 }, milestone: { icon: '⏱️', text: '마지막 학생의 기록을 재고 학원 문을 닫았다' }, result: '학생이 뛰었다. 제일 좋은 기록이었다. 종이에 적어 주면서 글씨가 조금 흔들렸다. 학생은 추워서 그런 줄 알았다.' },
      { label: '초시계를 학생에게 준다', effects: { bond: 5, mental: 4 }, milestone: { icon: '⏱️', text: '초시계를 마지막 학생에게 주고 일을 마쳤다' }, result: '"이제 네가 재." 학생이 첫 번째로 잰 것은 내가 문까지 걸어가는 시간이었다. 11초 4. 천천히 걸었다.' },
      { label: '옛 학생들과 함께 매트를 걷는다', effects: { bond: 5, mental: 5 }, milestone: { icon: '⏱️', text: '옛 학생들과 매트를 걷으며 일을 마쳤다' }, result: '매트 밑에서 동전이 4,300원 나왔다. 그 돈으로 아이스크림을 나눠 먹었다. 바닥에 주저앉아서, 처음 문을 열던 날처럼.' }
    ], null, true);

  // ── 출신별 ──
  const from = (stage, key, id, title, ageMin, ageMax, weight, text, choices) => add(stage, id, title, ageMin, ageMax, weight, text, choices,
    key === 'player' ? { flags: { has: ['proPivot'], not: ['ldFrom', 'scFrom', 'inService'] } } : { flagIs: { ldFrom: key }, flags: { not: ['inService'] } });
  // 은퇴 선수
  from(STAFF, 'player', 'ct_pl_body', '"저는 그냥 됐는데요"', 24, 60, 22,
    '선수가 물었다. "코치님은 그거 어떻게 하셨어요?" 기억을 더듬었다. 어떻게 했는지 정말 몰랐다. 몸이 그냥 했다. 모두 공책을 펴고 기다리고 있었다.', [
      { label: '현역 때 영상을 돌려 보며 이유를 찾는다', effects: { study: 3, mental: 1 }, result: '왼발이 늘 반 박자 먼저 나가 있었다. 은퇴하고 나서야 내가 무엇을 했는지 알았다.' },
      { label: '"나도 몰라"라고 솔직히 말한다', effects: { bond: 4, mental: 2 }, result: '다들 웃으며 공책을 덮었다. 같이 찾아보기로 했다. 선수들이 나를 연구하기 시작했다.' },
      { label: '직접 보여 준다', check: { id: 'check_rehab',
          onSuccess: { effects: { fame: 3, mental: 4 }, result: '몸이 아직 기억하고 있었다. 체육관이 조용해졌다. 다음 날 온몸이 왜 그랬냐고 물었다.' },
          onFail: { effects: { health: -2, bond: 2 }, result: '절반쯤에서 무릎이 거절했다. 선수가 나를 부축하며 말했다. "아, 이렇게 하면 안 되는 거죠?"' } } }
    ]);
  from(STAFF, 'player', 'ct_pl_song', '응원가', 26, 64, 18,
    '경기 전, 관중석 한쪽에서 노래가 들렸다. 내가 뛰던 때의 응원가였다. 부르는 사람은 세 명뿐이었다. 지금 선수들은 무슨 노래인지 몰랐다.', [
      { label: '그쪽을 보고 모자를 벗는다', effects: { mental: 5, bond: 2 }, result: '세 사람이 벌떡 일어나 2절을 불렀다. 가사가 틀렸다. 나도 2절은 몰랐다.' },
      { label: '선수들에게 그 노래를 알려 준다', effects: { bond: 3, social: 1 }, result: '이긴 날 라커룸에서 다 같이 불렀다. 내 이름이 들어갈 자리에 그날의 주인공 이름을 넣었다.' },
      { label: '못 들은 척 작전판을 본다', effects: { mental: -1 }, result: '화살표가 자꾸 번졌다. 경기가 끝나고 그 자리에 가 보니 해바라기씨 껍질만 남아 있었다.' }
    ]);
  from(['academy'], 'player', 'pa_pl_photo', '현관의 유니폼', 24, 62, 22,
    '현관에 내 선수 시절 유니폼을 걸어 두었다. 학생들이 처음에는 사진을 찍었다. 요즘 학생들은 그냥 지나갔다. 한 학생이 물었다. "이 옷 파는 거예요?"', [
      { label: '"응, 8천만원"이라고 한다', effects: { mental: 3, social: 1 }, result: '"비싸네요." 다음 날 그 학생이 내 옛날 경기를 찾아보고 왔다. "8천만원 맞네요."' },
      { label: '유니폼을 내리고 학생들 사진을 건다', effects: { bond: 5, mental: 1 }, result: '현관이 환해졌다. 유니폼은 원장실로 옮겼다. 혼자 볼 때 더 잘 보였다.' },
      { label: '입어 본다', effects: { mental: 2, health: 1 }, result: '지퍼가 절반에서 멈췄다. 그날부터 학생들과 같이 뛰었다. 석 달 뒤 지퍼가 조금 더 올라갔다.' }
    ]);
  from(['academy'], 'player', 'pa_pl_dream', '선수가 되고 싶은 학생', 25, 62, 18,
    '체대 입시반 학생이 조용히 말했다. "저 사실은 선수가 되고 싶어요." 열여덟 살이었다. 늦었다는 걸 나는 누구보다 잘 알았다. 학생도 아는 얼굴이었다.', [
      { label: '있는 그대로 이야기해 준다', effects: { bond: 3, mental: -1 }, result: '확률, 부상, 은퇴한 다음 날의 아침. 다 듣고 학생이 물었다. "그래도 좋으셨어요?" 대답하는 데 시간이 걸렸다. "응."' },
      { label: '아는 팀에 테스트를 부탁한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { bond: 5, social: 1, mental: 3 }, result: '테스트에서 떨어졌다. 그런데 돌아오는 길에 학생이 제일 밝았다. "해 봤으니까 됐어요." 체대에 붙었고 지금은 그 팀의 트레이너다.' },
          onFail: { effects: { mental: -2, bond: 2 }, result: '"열여덟이면 좀…" 전화를 끊고 학생에게 무슨 말부터 해야 할지 한참 생각했다.' } } },
      { label: '주말마다 일대일로 가르친다', effects: { bond: 4, health: 1, sense: 1 }, result: '입시에 안 나오는 것들만 가르쳤다. 시간 가는 줄 몰랐다. 가르치는 쪽이 더 신나 있었다.' }
    ]);
  // 운동부 출신 코치
  from(STAFF, 'school', 'ct_sc_never', '프로였던 적이 없는 코치', 24, 58, 24,
    '새로 온 선수가 동료에게 속삭였다. "저 코치님은 어디서 뛰셨대?" "안 뛰셨대." 다 들렸다. 나는 열아홉 살에 유니폼을 개어 넣었다. 그 뒤로 뛴 적이 없었다.', [
      { label: '"그래서 왜 안 됐는지를 잘 알아"라고 한다', effects: { bond: 4, mental: 3 }, result: '라커룸이 조용해졌다가 누군가 물었다. "왜 안 됐는데요?" 그날 밤 이야기가 길었다. 다음 날부터 남아서 묻는 선수가 생겼다.' },
      { label: '훈련으로 보여 준다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { fame: 4, mental: 4 }, result: '한 달 뒤 그 선수의 기록이 올랐다. 다시 속삭이는 소리가 들렸다. "어디서 배우셨대?" "그러게."' },
          onFail: { effects: { mental: -2 }, result: '준비한 훈련이 어려워서 선수들이 헤맸다. 설명하는 내 목소리가 자꾸 작아졌다.' } } },
      { label: '못 들은 척 공을 나른다', effects: { mental: -1, health: 1 }, result: '공 자루가 유난히 무거웠다. 그 선수가 다가와 한쪽 끈을 들었다. 들린 줄 아는 얼굴이었다.' }
    ]);
  from(STAFF, 'school', 'ct_sc_uniform', '장롱 맨 아래 칸', 26, 62, 18,
    '본가에서 장롱을 정리하다가 예전 유니폼이 나왔다. 이름표가 손바느질로 달려 있었다. 다음 날 선발에서 떨어진 아이가 유니폼을 개고 있었다. 나와 똑같은 순서로 접고 있었다.', [
      { label: '옆에 앉아 같이 접는다', effects: { bond: 5, mental: 2 }, result: '"이거 버려야 해요?" "아니. 나도 안 버렸어." 다음 날 내 유니폼을 가져가 보여 주었다. 아이가 이름표를 오래 보았다.' },
      { label: '기록원으로 팀에 남겠냐고 묻는다', effects: { bond: 4, study: 1 }, result: '아이는 이틀을 생각하고 연필을 들고 왔다. 우리 팀의 기록지가 제일 깨끗해졌다.' },
      { label: '내 유니폼을 입고 훈련장에 간다', effects: { mental: 4, bond: 2 }, result: '어깨가 꽉 끼었다. 감독이 웃었다. "그거 아직도 있었냐." 처음으로 프로 구장 잔디를 그 옷을 입고 밟았다.' }
    ]);
  // 동호회
  from(STAFF, 'club', 'ct_cl_kimbap', '김밥 작전판', 24, 60, 24,
    '구단 회의실에는 커다란 화면이 있었다. 다들 화살표와 숫자로 이야기했다. 내 차례가 왔는데 화면이 켜지지 않았다. 가방에 김밥 두 줄이 있었다.', [
      { label: '김밥을 꺼낸다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { fame: 5, mental: 5, social: 2 }, result: '단무지가 우리 팀, 시금치가 상대 팀이었다. 감독이 턱을 괴고 보더니 시금치 하나를 집어 먹었다. "한 명 퇴장." 그 작전으로 이겼다.' },
          onFail: { effects: { bond: 2, mental: -1 }, result: '작전은 아무도 이해하지 못했다. 김밥은 다들 맛있다고 했다.' } } },
      { label: '화면 쓰는 법을 배운다', effects: { study: 3 }, result: '사흘이 걸렸다. 화살표가 저절로 움직이자 나도 박수를 쳤다. 그래도 속으로는 단무지라고 불렀다.' },
      { label: '선수들을 일으켜 세워 직접 서 보게 한다', effects: { bond: 3, social: 2 }, result: '회의실 의자를 다 밀었다. 선수가 말했다. "아, 여기 서니까 알겠네." 그 뒤로 회의실 의자는 벽에 붙어 있었다.' }
    ]);
  from(STAFF, 'club', 'ct_cl_sunday', '일요일 아침의 문자', 25, 64, 18,
    '동호회 대화방에 문자가 올라왔다. "이번 주 한 명 모자라요." 예전에는 내가 제일 먼저 손을 들었다. 요즘은 일요일에 늘 경기가 있었다. 한참 동안 아무도 답하지 않았다.', [
      { label: '월요일로 옮기자고 해서 같이 뛴다', effects: { health: 3, bond: 4, mental: 4 }, result: '여전히 다들 못했다. 헛발질에 넘어진 사람을 보고 배가 아프게 웃었다. 왜 이 일을 시작했는지 생각났다.' },
      { label: '선수 두 명을 몰래 데려간다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 5, social: 2 }, result: '모자를 눌러쓴 두 사람을 "사촌"이라고 소개했다. 첫 동작에서 들켰다. 상대 팀이 사인을 받느라 경기가 한 시간 멈췄다.' },
          onFail: { effects: { mental: 1 }, result: '"계약서에 일요일 김밥 경기는 안 된다고 되어 있대요." 정말 그렇게 적혀 있지는 않았을 것이다.' } } },
      { label: '새 사람을 소개해 준다', effects: { social: 2, bond: 1 }, result: '새로 온 사람이 작전을 잘 짰다. 이제 은박지 냄새는 그 사람에게서 났다.' }
    ]);
  // 해설위원
  from(STAFF, 'media', 'ct_me_mic', '혼잣말', 31, 64, 24,
    '경기 중에 나도 모르게 중계를 하고 있었다. "자, 여기서 왼쪽으로 가야 하는데요, 아…" 옆에 있던 선수들이 모두 나를 보았다. 상대 벤치에서도 보고 있었다.', [
      { label: '계속한다', check: { id: 'check_cast',
          onSuccess: { effects: { bond: 4, mental: 3 }, result: '벤치 선수들이 귀를 기울였다. 들어가기 전에 경기가 어떻게 흐르는지 아는 선수들이 되었다. 벤치가 제일 재미있는 자리라는 소문이 났다.' },
          onFail: { effects: { mental: -1 }, result: '우리 작전까지 말해 버렸다. 상대 감독이 고맙다고 눈인사를 했다.' } } },
      { label: '입에 사탕을 문다', effects: { mental: 1, health: -1 }, result: '한 경기에 사탕 여덟 개를 먹었다. 치과 의사가 직업을 물었다. "코치인데요, 말이 많아서요."' },
      { label: '경기 뒤 녹음을 글로 정리해 나눠 준다', effects: { study: 3, bond: 2 }, result: '선수들은 "오늘의 잔소리"라고 불렀다. 그러면서도 빠지는 날이 있으면 찾아왔다.' }
    ]);
  from(STAFF, 'media', 'ct_me_critic', '내가 깎아내린 선수', 32, 62, 18,
    '첫 훈련에서 한 선수가 인사를 받지 않았다. 예전 중계에서 내가 "왜 저기 있는지 모르겠다"라고 말했던 선수였다. 나는 잊고 있었다. 선수는 날짜까지 기억하고 있었다.', [
      { label: '그 영상을 함께 다시 본다', check: { id: 'check_cast_read',
          onSuccess: { effects: { bond: 5, study: 2, mental: 2 }, result: '가까이에서 보니 그 자리에 있던 이유가 있었다. 동료의 빈 곳을 막으러 간 것이었다. "내가 틀렸네." 선수가 처음으로 나를 보았다.' },
          onFail: { effects: { mental: -2 }, result: '다시 봐도 이상한 자리였다. 솔직히 말하자 선수가 일어나 나갔다. 다음 날 그 자리를 같이 연습했다.' } } },
      { label: '먼저 사과한다', effects: { bond: 4, mental: 1 }, result: '"위에서는 쉽게 보이더라. 내려와 보니 안 쉽네." 선수가 어깨를 으쓱했다. 다음 날에는 인사를 했다. 짧게.' },
      { label: '다음 경기 선발로 내보낸다', effects: { bond: 2, fame: 2 }, result: '그 선수가 제일 잘했다. 중계석에서 후배 해설이 말했다. "저 선수가 왜 저기 있을까요? 아, 정확한 자리네요."' }
    ]);
  // 입시 체육: 운동부 출신
  from(['academy'], 'prep', 'pa_pr_cousin', '첫 제자', 23, 60, 24,
    '제일 처음 가르친 사촌 동생이 체대를 졸업했다. 임용 시험을 볼지 학원에서 일할지 고민이라며 찾아왔다. 그러면서 매트 위에서 제자리멀리뛰기를 했다. 처음 잰 날보다 41센티미터를 더 뛰었다.', [
      { label: '같이 일하자고 한다', effects: { bond: 4, money: 200, mental: 2 }, result: '학생들에게 나를 이렇게 소개했다. "저를 만든 분입니다." 얼굴이 뜨거워졌다. 줄자를 정리하는 척했다.' },
      { label: '시험을 보라고 등을 떠민다', effects: { bond: 4, mental: 1 }, result: '3년이 걸렸다. 발령받은 학교의 학생들이 우리 학원에 왔다. 다들 팔을 조금 늦게 올렸다.' },
      { label: '같이 뛰어 본다', effects: { health: 1, bond: 3 }, result: '크게 졌다. 처음으로 진 날이었다. 이렇게 기분 좋게 진 적은 없었다.' }
    ]);
  from(['academy'], 'prep', 'pa_pr_coach', '"선수였어요?"', 24, 60, 18,
    '학생이 물었다. "선생님은 선수였어요?" 운동부였지만 프로는 되지 못했다. 물어볼 때마다 대답이 조금씩 달라졌다. 오늘은 무엇이라고 할지 생각했다.', [
      { label: '"아니, 떨어졌어"라고 한다', effects: { bond: 4, mental: 4 }, result: '학생이 가까이 다가와 앉았다. "떨어지면 어떻게 돼요?" 우리 학원에서 제일 쓸모 있는 수업이 그날 시작되었다.' },
      { label: '"선수였지"라고 한다', effects: { mental: -2, social: 1 }, result: '"어느 팀이요?" 물 마시러 갔다 온다고 하고 10분을 안 왔다.' },
      { label: '내 옛 기록표를 보여 준다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { bond: 3, study: 2, mental: 2 }, result: '떨어진 해의 기록까지 다 붙어 있었다. 학생이 자기 기록을 그 옆에 적기 시작했다. "저 선생님 이겼어요."' },
          onFail: { effects: { mental: -1 }, result: '"이 정도면 저희 반에도 있는데요." 사실이라서 할 말이 없었다.' } } }
    ]);
  // 새벽 체육관
  from(['academy'], 'gym', 'pa_gy_candy', '사탕의 주인', 24, 60, 24,
    '새벽 여섯 시 반의 문이 열리고 낯익은 사람이 들어왔다. 예전에 혼자 윗몸일으키기를 하던 그 학생이었다. 이제 교복이 아니라 경찰 근무복을 입고 있었다. 주머니에서 사탕을 꺼냈다. 같은 맛이었다.', [
      { label: '이제야 이름을 묻는다', effects: { bond: 5, mental: 4 }, result: '"저도 선생님 성함 모르는데요." 둘 다 크게 웃었다. 통성명을 하고 나서 예전처럼 발을 잡아 주었다. 예순두 개를 했다.' },
      { label: '학생들에게 한마디를 부탁한다', effects: { social: 3, bond: 2 }, result: '"저는 열다섯 개에서 멈추던 사람입니다." 그 한마디로 충분했다. 그날 다들 한 개씩 더 했다.' },
      { label: '사탕을 벽에 붙여 둔다', effects: { mental: 3, sense: 1 }, result: '아래에 "31개"라고 적었다. 무슨 숫자냐고 묻는 학생에게만 이야기해 주었다. 여름에 조금 녹았다.' }
    ]);
  from(['academy'], 'gym', 'pa_gy_paper', '자격증이라는 종이', 24, 56, 18,
    '상담하던 보호자가 물었다. "선생님은 체육을 전공하셨어요?" 아니었다. 새벽마다 운동하다가 여기까지 왔다. 보호자의 눈이 벽을 훑었다. 학생들 기록표만 붙어 있었다.', [
      { label: '생활 스포츠 지도사 시험을 본다 (100만원)', effects: { money: -100, study: 4, mental: 2 }, result: '필기에서 내가 하던 것들의 진짜 이름을 배웠다. 자격증을 벽에 걸었다. 기록표보다 조금 작게.' },
      { label: '기록표를 하나씩 설명한다', check: { id: 'check_talk',
          onSuccess: { effects: { social: 3, bond: 2, mental: 2 }, result: '"이 학생은 여기서 석 달을 멈췄고요, 이날 웃었어요." 보호자가 메모지를 넣었다. "우리 애도 여기 붙여 주세요."' },
          onFail: { effects: { mental: -2 }, result: '"열심히 하시는 건 알겠는데요." 뒷말은 듣지 않아도 알았다. 보호자가 나간 뒤 기록표를 바로 붙였다.' } } },
      { label: '새벽반에 하루만 와 보시라고 한다', effects: { bond: 3, health: 1 }, result: '보호자가 정말 여섯 시에 왔다. 아이보다 오래 다녔다.' }
    ]);
  // 코치·감독
  from(['academy'], 'coach', 'pa_co_soft', '"여기는 프로가 아니에요"', 37, 64, 24,
    '첫 주에 학생 여섯 명이 그만두었다. 남은 학생이 조심스럽게 말했다. "선생님, 저희는 프로가 아니에요." 나는 늘 하던 훈련의 절반만 시키고 있었다. 그 절반이 문제였다.', [
      { label: '학생들이 할 수 있는 양을 직접 적게 한다', effects: { bond: 4, social: 2 }, result: '다들 생각보다 많이 적었다. 내가 시킨 것보다 많이 적은 학생도 있었다. 시키는 것과 정하는 것은 달랐다.' },
      { label: '나간 여섯 명에게 전화한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 3, social: 2, money: 200 }, result: '네 명이 돌아왔다. 준비운동 때 노래를 틀어 달라는 조건이었다. 요즘 노래는 준비운동보다 빨랐다.' },
          onFail: { effects: { mental: -2 }, result: '"무서웠어요." 세 명이 같은 말을 했다. 거울 앞에서 웃는 연습을 했다. 더 무서웠다.' } } },
      { label: '선수들 이야기를 들려준다', effects: { mental: 1, social: 2 }, result: '"그 선수도 처음엔 매일 울었어." 학생들이 뛰는 것보다 듣는 것을 좋아했다. 쉬는 시간이 조금씩 길어졌다.' }
    ]);
  from(['academy'], 'coach', 'pa_co_197', '백아흔여덟 번째 아이', 38, 66, 18,
    '예전 구단에서 선발 테스트가 끝나는 날이면 우리 학원 문 앞에 아이들이 서 있었다. 후배 코치가 보낸 아이들이었다. 나갈 때 쪽지를 하나씩 준다고 했다. 쪽지에는 우리 학원 주소와 한 줄이 적혀 있었다. "여기 가면 다음이 있음."', [
      { label: '문을 열고 다 들어오게 한다', effects: { bond: 5, mental: 4, money: -50 }, result: '라면 서른한 개를 끓였다. 유니폼을 입은 채로 다들 국물까지 마셨다. 그날은 아무도 뛰지 않았다.' },
      { label: '학부모까지 부르는 설명회를 연다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { money: 400, social: 3, bond: 2 }, result: '선수 말고 할 수 있는 일을 서른두 가지 적어 보여 주었다. 뒤에 앉은 아이가 손을 들었다. "서른세 번째는요?" "네가 찾아서 알려 줘."' },
          onFail: { effects: { mental: -1, bond: 1 }, result: '"우리 애는 아직 포기 안 했어요." 맞는 말이었다. 포기라는 말을 자료에서 모두 지웠다.' } } },
      { label: '후배 코치에게 밥을 산다', effects: { bond: 4, mental: 2 }, result: '"선배가 나간 뒤로 저도 뒷모습을 못 보겠더라고요." 둘이 벤치에 있던 때보다 이야기가 잘 통했다.' }
    ]);
})(window.GAME_DATA.events);
