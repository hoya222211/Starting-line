// 게임 선수(pg_, 준프로 → 프로게이머 → 우승 스타)가 되는 새 길과 생활 (v1.64). 입단·승급·은퇴는 events_esports.js
// - 새 길 (플래그 pgFrom, 아카데미·혼자 연습으로 들어온 사람은 없음): 다섯 명의 예선(open) · 과 점퍼를 입은 결승(uni, 대학생) · 돌아온 마우스(back, 은퇴한 코치·스트리머·해설 → 바로 1군, 2년)
// - 이어지는 이야기: 편지에 답장하면 5년 뒤, 이상한 제안을 못 들은 척하면 3년 뒤 (은퇴해서 다른 게임 일을 해도 온다)
// - 금액·목표치는 모두 게임 값. 실제 게임·대회·선수·사건은 쓰지 않는다 (14장 규칙 5·8). 미성년 선수가 있어 술·도박 장면은 두지 않는다
(function (E) {
  const ES = window.GAME_DATA.pro.fields.esports;

  // ── 들어가는 길 ──
  const START = from => ({ retire: 'ownPath', startPro: { field: 'esports', stage: 'semi' }, setFlag: { pgFrom: from }, effects: { fame: 2, mental: 5 } });
  const TIED = ['proField', 'inService', 'musicTrainee', 'musicPivot', 'academy', 'retaking', 'examTrack', 'teacherTrack', 'publicCareer', 'medical', 'rotcPending'];
  // 게임에 진심인 사람: 20대 초반은 입시·입대·취업으로 자리가 없어서, 조건이 되면 한 번은 꼭 나온다
  const KEEN = [{ reflex: { min: 50 } }, { hiddenTalent: ['reflex'], reflex: { min: 40 } }, { flagIs: { esTried: 'solo' } }];
  E.push({ id: 'pg_in_open', title: '다섯 명의 예선', ageMin: 19, ageMax: 23, route: [], weight: 14, forced: true, once: true,
    condition: { jobKind: ['none', 'survival', 'company'], flags: { not: TIED.concat('university') }, anyOf: KEEN },
    text: '누구나 나갈 수 있는 아마추어 대회 공고가 떴다. 친구 넷은 모였는데 한 명이 모자랐다. "너 예전에 잘했잖아." 팀 이름은 이미 정해져 있었다. "야식은누가사".',
    choices: [
      { label: '다섯 번째가 된다', check: { id: 'check_es_tryout',
          onSuccess: Object.assign({ result: '중계진이 매 경기 "야식은누가사, 승리!"를 외쳤다. 4강까지 갔고, 대회장 뒤에서 프로팀 코치가 명함을 내밀었다. 야식은 코치가 샀다.' }, START('open')),
          onFail: { effects: { bond: 3, mental: -1 }, result: '첫 경기 23분 만에 졌다. 대회장까지 간 시간이 더 길었다. 야식은 내가 샀다.' } } },
      { label: '응원하러 간다', effects: { bond: 3 }, result: '종이에 "야식은 내가 산다"라고 써서 흔들었다. 넷이 그것만 보고 뛰었다고 했다.' }
    ] });
  E.push({ id: 'pg_in_uni', title: '과 점퍼를 입은 결승', ageMin: 19, ageMax: 23, route: [], weight: 16, forced: true, once: true,
    condition: { graduated: false, jobKind: ['none', 'survival'], flags: { has: ['university'], not: TIED }, anyOf: KEEN },
    text: '대학 대항 게임 리그 결승에 올랐다. 상대 학교는 유니폼을, 우리는 과 점퍼를 입었다. 관중석에서 교수님이 손을 흔들었다. 다음 주가 그 과목 시험이었다.',
    choices: [
      { label: '우승을 노린다', check: { id: 'check_es_tryout',
          onSuccess: Object.assign({ result: '우승하고 내려오는데 두 사람이 기다렸다. 프로팀 스카우터와 교수님이었다. 스카우터는 계약서를, 교수님은 재시험 날짜를 주었다.' }, START('uni')),
          onFail: { effects: { bond: 2, mental: -1 }, result: '준우승이었다. 교수님이 문자를 보냈다. "잘했네. 시험은 그대로 봅니다."' } } },
      { label: '적당히 즐기고 시험공부를 한다', effects: { study: 3 }, result: '대기실에서 요약본을 외웠다. 시험은 잘 봤다. 상대 팀도 요약본을 빌려 갔다.' }
    ] });
  E.push({ id: 'pg_in_back', title: '돌아온 마우스', ageMin: 24, ageMax: 30, route: ['esports'], weight: 18, forced: true, once: true,
    condition: { pro: { field: 'esports', stage: ['coach', 'streamer', 'caster'] }, flagIs: { proPivot: 'esports' }, stageYears: { min: 1 }, flags: { not: ['inService', 'unknown'] } },
    text: '옛 감독님이 전화했다. "주전 하나가 다쳤어. 두 시즌만 뛰어 줄 수 있니?" 은퇴 인터뷰에서 나는 "후회 없습니다"라고 말했다. 말하면서 손가락이 움직이던 것을 감독님만 본 모양이었다.',
    choices: [
      { label: '복귀 테스트를 본다', check: { id: 'check_es_pro',
          onSuccess: { proStage: 'pro', setFlag: { pgFrom: 'back' }, setFlagAge: { retireAt: 2 }, effects: { fame: 6, mental: 5 }, result: '반응은 느려졌는데 틀린 길을 안 갔다. 복귀 소식에 팬들이 옛 응원 도구를 꺼냈다. 건전지가 다 닳아 있었다.' },
          onFail: { effects: { mental: -2 }, result: '열여덟 살 선수에게 내리 졌다. 헤드셋을 벗으며 이번에는 정말로 말했다. "후회 없습니다."' } } },
      { label: '지금 자리를 지킨다', effects: { mental: 2, social: 1 }, result: '대신 다친 선수에게 전화했다. "천천히 나아. 그 의자, 어디 안 가."' }
    ] });

  // ── 공통 도우미 ── (선수 생활이 9년 남짓이라 비중을 두 배로)
  const at = stage => ({ pro: { field: 'esports', stage } });
  const SEMI = at(['semi']), PRO = at(['pro', 'star']), STAR = at(['star']);
  const NEW = { anyOf: [{ flags: { not: ['pgFrom'] } }, { flagIn: { pgFrom: ['open', 'uni'] } }] };   // 복귀한 선수에게는 '처음' 이야기가 나오지 않는다
  const pg = (id, title, ageMin, ageMax, weight, text, choices, cond, forced) => E.push({ id, title, ageMin, ageMax, route: ['esports'], weight: weight * 2, forced: !!forced, once: true, text, choices, parentWords: false,
    condition: Object.assign(at(ES.athleteStages), { flags: { not: ['inService'] } }, cond) });

  // ════ 모든 선수 ════
  pg('pg_nick', '열세 살에 지은 이름', 16, 26, 17,
    '선수 등록 서류의 마지막 칸은 닉네임이었다. 열세 살에 지은 이름은 "떡볶이도둑"이었다. 담당자가 물었다. "중계로 전국에 나갑니다. 바꾸실 거면 지금이에요."', [
      { label: '그대로 간다', effects: { fame: 4, mental: 2 }, result: '캐스터가 목이 터져라 외쳤다. "떡볶이도둑이 훔쳐 갑니다!" 다음 날 숙소로 떡볶이 스무 상자가 왔다.' },
      { label: '멋있는 영어 이름으로 바꾼다', effects: { mental: 1, social: 1 }, result: '아무도 발음을 맞히지 못했다. 팀원들은 끝까지 "떡볶이"라고 불렀다.' },
      { label: '"도둑"만 뺀다', effects: { bond: 2, mental: 1 }, result: '떡볶이가 되었다. 분식집 사장님이 경기장에 응원하러 왔다. 진짜였다.' }
    ], Object.assign({ jobYears: { max: 4 } }, NEW));
  pg('pg_dorm', '여섯 명과 화장실 하나', 16, 27, 16,
    '숙소에는 여섯 명이 살았고 화장실은 하나였다. 아침 연습 10분 전이면 문 앞에 줄이 생겼다. 경기에서는 0.1초를 다투는 사람들이 화장실에서는 30분씩 걸렸다.', [
      { label: '순서표를 만든다', check: { id: 'check_md_talk',
          onSuccess: { effects: { social: 3, bond: 2 }, result: '1인당 6분. 문 앞에 모래시계를 두었다. 그 주부터 팀 호흡이 맞기 시작했다. 감독님은 전술 덕분인 줄 알았다.' },
          onFail: { effects: { mental: -1 }, result: '순서표는 첫날 화장지 대신 쓰였다. 누가 썼는지는 아직도 모른다.' } } },
      { label: '한 시간 일찍 일어난다', effects: { health: 2, mental: 1 }, result: '아무도 없는 거실에 해가 들었다. 이 숙소에 아침이 있다는 것을 처음 알았다.' },
      { label: '가위바위보로 정한다', effects: { bond: 3, reflex: 1 }, result: '모두 반응이 너무 빨라서 늦게 내는 사람이 바로 들통났다. 비디오 판독까지 갔다.' }
    ]);
  pg('pg_sun', '한 달 만에 본 해', 17, 27, 16,
    '정오에 일어나 새벽 네 시에 잤다. 건강 검진 결과를 보던 의사가 물었다. "혹시 광산에서 일하세요?" 비타민 D가 바닥이었다. 마지막으로 해를 본 날이 언제인지 기억나지 않았다.', [
      { label: '팀에 오후 산책 시간을 만들자고 한다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { health: 4, bond: 3 }, result: '여섯 명이 눈을 찡그리고 공원을 돌았다. 비둘기가 우리를 피하지 않았다. 산책하며 나온 작전으로 두 경기를 이겼다.' },
          onFail: { effects: { health: 1, mental: -1 }, result: '첫날은 여섯 명, 둘째 날은 세 명, 셋째 날은 나와 비둘기였다.' } } },
      { label: '창가 자리로 옮긴다', effects: { health: 2 }, result: '화면에 햇빛이 비쳐 적이 보이지 않았다. 그래도 커튼은 반만 쳤다.' },
      { label: '영양제를 먹는다 (6만원)', effects: { money: -6, health: 1 }, result: '통에 "햇빛을 담았습니다"라고 적혀 있었다. 새벽 세 시에 햇빛을 두 알 먹었다.' }
    ]);
  pg('pg_patch', '새벽 여섯 시의 업데이트', 17, 27, 18,
    '업데이트 한 번에 내 주력 캐릭터가 쓸모없어졌다. 2년 동안 만 판을 넘게 했다. 변경 내역은 한 줄이었다. "이동 속도가 조금 감소합니다."', [
      { label: '아무도 안 쓰는 캐릭터를 판다', check: { id: 'check_pg_play',
          onSuccess: { effects: { reflex: 3, fame: 5 }, result: '3주 뒤 경기에서 꺼내자 해설진이 자료를 뒤졌다. 자료가 없었다. 다음 달에는 전 세계가 따라 했고, 그다음 업데이트에서 그 캐릭터도 느려졌다.' },
          onFail: { effects: { mental: -3 }, result: '아무도 안 쓰는 데에는 이유가 있었다. 3주 걸려 그 이유를 알아냈다.' } } },
      { label: '느려진 만큼 미리 움직이는 법을 익힌다', effects: { reflex: 2, study: 1, health: -1 }, result: '만 판을 했으니 상대가 어디로 올지 알았다. 느린 발로도 먼저 가 있을 수 있었다.' },
      { label: '하루만 그 캐릭터와 논다', effects: { mental: 4 }, result: '이기려고 하지 않고 지도 끝까지 걸어가 보았다. 만 판을 하면서 처음 보는 폭포가 있었다.' }
    ]);
  pg('pg_toxic', '나를 욕하는 아이', 17, 27, 16,
    '비공개 계정으로 연습하는데 같은 팀 한 명이 내내 욕을 했다. "님은 재능이 없음. 프로 경기 좀 보고 배우세요." 그러면서 참고하라고 영상을 보내 주었다. 내 경기였다.', [
      { label: '"잘 보고 배우겠습니다"라고 답한다', effects: { mental: 4 }, result: '영상 속의 나는 정말 잘했다. 배울 점이 많았다.' },
      { label: '정체를 밝힌다', check: { id: 'check_md_talk',
          onSuccess: { effects: { fame: 3, bond: 2 }, result: '3분 동안 아무 말이 없더니 긴 사과가 왔다. 그 뒤로 그 아이는 욕 대신 "나이스"를 치는 사람이 되었다고 했다.' },
          onFail: { effects: { mental: -1 }, result: '"ㅋㅋ 님이 그 선수면 나는 대통령임." 대통령과 두 판을 더 했다.' } } },
      { label: '신고하고 다음 판을 돌린다', effects: { mental: 1, reflex: 1 }, result: '다음 판에 또 만났다. 이번에는 적이었다. 조금 열심히 했다.' }
    ]);
  pg('pg_luggage', '도착하지 않은 마우스', 18, 27, 14,
    '해외 원정 공항에서 내 가방만 나오지 않았다. 가방에는 5년 쓴 마우스가 있었다. 경기는 내일이었다. 항공사 직원이 말했다. "마우스는 어디서나 파는데요."', [
      { label: '밤새 새 마우스에 손을 맞춘다', check: { id: 'check_pg_play',
          onSuccess: { effects: { reflex: 3, fame: 4 }, result: '새 마우스로 이겼다. 다음 날 가방이 왔다. 옛 마우스가 조금 서운해 보였다.' },
          onFail: { effects: { mental: -3 }, result: '감도가 손톱만큼 달랐고, 딱 손톱만큼 빗나갔다.' } } },
      { label: '팀 스태프와 함께 공항을 뒤진다', effects: { bond: 3, health: -1 }, result: '새벽 두 시, 스키 장비 사이에서 찾았다. 매니저가 마우스를 품에 안고 뛰었다.' },
      { label: '상대 팀에게 빌려 달라고 한다', effects: { social: 3, fame: 2 }, result: '같은 모델을 쓰던 상대 선수가 여분을 내주었다. 그 마우스로 그 팀을 이겼다. 돌려줄 때 과자를 한 상자 얹었다.' }
    ]);
  pg('pg_slump', '열한 번째 패배', 17, 27, 17,
    '열한 번을 내리 졌다. 숙소 냉장고 문에 누가 붙여 놓은 "할 수 있다"에서 "할 수"가 떨어지고 "있다"만 남았다. 무엇이 있는지 아무도 묻지 않았다.', [
      { label: '리플레이를 끄고 다 같이 밥을 한다', effects: { bond: 5, mental: 3 }, result: '카레를 만들었다. 감자를 써는 속도가 모두 비정상적으로 빨랐다. 열두 번째 경기는 이겼다. 카레 때문이라고 믿기로 했다.' },
      { label: '내 실수를 먼저 말한다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { bond: 4, social: 3 }, result: '"저 때문에 네 번 졌습니다." 옆에서 손이 올라왔다. "나는 다섯 번." 세어 보니 열한 번이 넘었다. 다들 웃었다.' },
          onFail: { effects: { mental: -3 }, result: '"맞아." 한 사람이 바로 동의했다. 회의가 길어졌다.' } } },
      { label: '냉장고에 "할 수"를 다시 붙인다', effects: { mental: 3 }, result: '테이프를 세 겹 감았다. 누가 지나가다 "있다"를 한 번 눌러 주었다.' }
    ]);
  pg('pg_letter', '야간 자습실에서 온 편지', 17, 25, 18,
    '팬 편지 상자에 공책을 찢은 종이가 있었다. "독서실에서 몰래 경기 봐요. 선수님이 지고도 일어나 인사하는 걸 보고, 저도 모의고사 망치고 인사했어요. 아무도 없는 데다가요."', [
      { label: '손으로 답장을 쓴다', setFlagAge: { pgLetterAt: 5 }, effects: { bond: 4, mental: 3 }, result: '글씨를 오랜만에 썼다. "저도 지면 울고 나서 인사해요. 순서는 비밀이에요."' },
      { label: '다음 경기에서 그 방향으로 인사한다', effects: { fame: 3, mental: 2 }, result: '카메라 쪽으로 한 번 더 숙였다. 해설진은 허리가 아픈가 보다고 걱정했다.' },
      { label: '모니터 옆에 붙여 둔다', effects: { mental: 4 }, result: '진 날마다 읽었다. 종이가 얇아져서 뒤의 수학 문제가 비쳤다. 답이 틀려 있었다.' }
    ]);
  pg('pg_letter_after', '순서는 비밀', 22, 40, 50,
    '손목이 아파 병원에 갔다. 물리치료실 선생님이 내 이름을 보더니 지갑을 꺼냈다. 코팅한 종이가 나왔다. 내 글씨였다. "순서는 비밀이에요." 그 문장이 반쯤 닳아 있었다.', [
      { label: '"요즘도 인사해요?"라고 묻는다', effects: { bond: 5, mental: 5 }, milestone: { icon: '✉️', text: '답장을 보냈던 팬을 5년 만에 만났다' }, result: '"그럼요. 환자분들 가시면 문에다가요." 치료가 끝나고 둘이 동시에 허리를 숙였다. 이마가 부딪칠 뻔했다.' },
      { label: '뒷면에 새 답장을 써 준다', effects: { bond: 4, health: 2, mental: 4 }, milestone: { icon: '✉️', text: '답장을 보냈던 팬을 5년 만에 만났다' }, result: '"이제 순서를 바꿨어요. 인사부터 해요." 선생님이 손목을 조금 더 오래 봐 주었다.' }
    ], { pro: { field: 'esports' }, ageReached: 'pgLetterAt' }, true);
  pg('pg_offer', '이상한 부탁', 17, 26, 16,
    '모르는 사람이 메시지를 보냈다. "다음 경기, 첫 5분만 천천히 해 주세요. 지라는 게 아니에요." 뒤에 적힌 금액은 내 한 해 수입이었다. 같은 메시지를 팀원 한 명도 받은 것 같았다. 그 친구가 내 눈을 피했다.', [
      { label: '바로 팀과 리그에 신고한다', effects: { fame: 2, social: 2, mental: 1 }, result: '조사가 석 달 걸렸다. 그 팀원이 먼저 와서 말했다. "나 답장하기 직전이었어." 둘이 한참 앉아 있었다.' },
      { label: '팀원에게 먼저 말을 건다', check: { id: 'check_md_talk',
          onSuccess: { effects: { bond: 4, mental: 2 }, result: '집에 빚이 있다고 했다. 함께 감독님을 찾아갔다. 신고도 하고, 구단이 급여를 당겨 주는 방법도 찾았다.' },
          onFail: { setFlagAge: { pgFixAt: 3 }, effects: { mental: -3 }, result: '"무슨 소리야. 난 안 받았어." 너무 빨리 나온 대답이었다. 더 묻지 못했다.' } } },
      { label: '지우고 못 본 것으로 한다', setFlagAge: { pgFixAt: 3 }, effects: { mental: -3 }, result: '내가 안 하면 되는 일이라고 생각했다. 다음 경기 첫 5분, 그 팀원이 이상하게 느렸다.' }
    ]);
  pg('pg_offer_after', '첫 5분', 20, 40, 50,
    '리그 조사관이 찾아왔다. 3년 전 경기들의 첫 5분을 모은 영상이었다. 그 팀원은 이미 조사를 받았다고 했다. 조사관이 물었다. "혹시 그때 아신 것이 있습니까?"', [
      { label: '아는 것을 모두 말한다', effects: { fame: -3, mental: 3, social: 2 }, result: '늦게 말한 것도 기사에 실렸다. 한동안 고개를 숙이고 다녔다. 다음 해, 리그에 선수가 익명으로 상담하는 전화가 생겼다. 내가 제안한 것이었다.' },
      { label: '그 친구를 먼저 만난다', effects: { bond: 3, mental: -2 }, result: '"네가 그때 한 번만 더 물어봐 주길 바랐어." 원망이 아니어서 더 오래 남았다. 다음 날 함께 조사실로 갔다.' },
      { label: '모른다고 한다', effects: { mental: -6, fame: -5 }, result: '메시지를 지운 기록이 남아 있었다. 조사관은 화를 내지 않고 날짜만 적었다.' }
    ], { pro: { field: 'esports' }, ageReached: 'pgFixAt' }, true);
  pg('pg_cook', '숙소 이모님의 국', 16, 27, 15,
    '숙소에서 밥을 해 주시는 이모님은 게임을 하나도 몰랐다. 대신 국그릇으로 알았다. "진 날은 국을 남기더라." 오늘은 이겼는데 내가 국을 남겼다. 이모님이 옆에 앉았다.', [
      { label: '사실은 불안하다고 말한다', effects: { mental: 5, bond: 3 }, result: '"이겼는데도?" "이겨서요." 이모님은 국을 데워 다시 떠 주었다. 그날은 바닥까지 먹었다.' },
      { label: '이모님께 게임을 가르쳐 드린다', effects: { bond: 5 }, result: '한 달 만에 이모님이 감독님께 말했다. "3번 애는 왜 자꾸 혼자 들어가?" 정확한 지적이었다.' },
      { label: '설거지를 맡는다', effects: { bond: 2, health: 1 }, result: '이모님이 먼저 퇴근하신 저녁, 냉장고에 쪽지가 있었다. "이긴 날 국: 두 번째 칸."' }
    ]);
  pg('pg_rival', '화면 너머의 그 사람', 18, 27, 16,
    '늘 결정적인 순간에 나를 막는 선수가 있었다. 경기장 복도 자판기 앞에서 마주쳤다. 둘 다 같은 음료를 눌렀다. 하나 남아 있었다.', [
      { label: '가위바위보를 하자고 한다', effects: { reflex: 1, bond: 3 }, result: '일곱 번을 비겼다. 서로 너무 잘 알았다. 여덟 번째에 졌다. 그 사람이 반을 따라 주었다.' },
      { label: '음료를 양보하고 경기에서 이긴다', check: { id: 'check_pg_play',
          onSuccess: { effects: { fame: 5, mental: 4 }, result: '악수할 때 그 사람이 말했다. "다음에는 제가 양보할게요." 다음부터 자판기 앞이 이상하게 치열해졌다.' },
          onFail: { effects: { mental: -2 }, result: '음료도 경기도 내주었다. 돌아오는 버스에서 목이 많이 말랐다.' } } },
      { label: '어떻게 매번 막는지 물어본다', effects: { reflex: 2, study: 1 }, result: '"오른쪽으로 가기 전에 꼭 한 번 멈추잖아요." 2년 동안 몰랐던 버릇이었다. 왜 알려 주느냐고 묻자 말했다. "재미없어서요."' }
    ]);
  pg('pg_relatives', '그래서 직업이 뭐라고?', 18, 27, 15,
    '명절에 큰아버지가 물었다. "그래서 요즘 뭐 하냐." "프로게이머요." "그래, 게임은 알겠고 직업은." 옆에서 초등학생 조카가 내 사인을 받으려고 접시를 들고 서 있었다.', [
      { label: '경기 영상을 보여 드린다', effects: { bond: 3, fame: 1 }, result: '관중 만 명이 함성을 질렀다. 큰아버지가 안경을 고쳐 썼다. "저 사람들이 다 게임을 보러 왔다고?" 그날 저녁 룰을 세 번 물어보셨다.' },
      { label: '접시에 사인을 해 준다', effects: { bond: 3, mental: 2 }, result: '전 접시였다. 조카는 기름을 닦고 액자처럼 세워 두었다. 그해 전은 쟁반에 담겼다.' },
      { label: '큰아버지께 바둑을 두자고 한다', check: { id: 'check_pg_play',
          onSuccess: { effects: { bond: 4, mental: 3 }, result: '열두 수를 내다보자 큰아버지가 돌을 놓았다. "이게 네 직업이구나." 그렇게 말해 준 어른은 처음이었다.' },
          onFail: { effects: { bond: 3 }, result: '처참하게 졌다. 큰아버지가 몹시 기뻐하셨다. "게임을 한다더니." 그것도 효도였다.' } } }
    ]);
  pg('pg_first', '1위라는 숫자', 17, 27, 15,
    '새벽 세 시 십칠 분, 순위표 맨 위에 내 이름이 올랐다. 전국 1위였다. 숙소는 모두 자고 있었다. 소리를 지를 수 없어서 물을 한 잔 마셨다.', [
      { label: '사진을 찍고 잔다', effects: { mental: 4, health: 1 }, result: '일어나니 14위였다. 사진 속의 1위는 그대로였다. 아홉 시간짜리 왕이었다.' },
      { label: '지키려고 한 판 더 한다', check: { id: 'check_pg_play',
          onSuccess: { effects: { fame: 5, reflex: 2, health: -2 }, result: '사흘을 지켰다. 순위표를 보는 시간이 게임하는 시간보다 길었다. 내려오고 나서야 푹 잤다.' },
          onFail: { effects: { mental: -3 }, result: '졌다. 새벽 세 시 사십 분, 2위였다. 23분은 생각보다 짧았다.' } } },
      { label: '자는 동기를 깨운다', effects: { bond: 4 }, result: '"축하해." 눈도 뜨지 않고 말하더니 이불을 들어 주었다. 이불 속에서 둘이 휴대폰 화면을 한참 보았다.' }
    ]);
  pg('pg_pcroom', '5번 자리의 초등학생', 17, 27, 14,
    '지방 피시방 행사에 갔다. 프로에게 도전하는 자리였다. 열 살 아이가 의자에 방석을 두 개 깔고 앉았다. 발이 바닥에 닿지 않았다. 그리고 내가 졌다.', [
      { label: '깨끗하게 졌다고 말한다', effects: { fame: 3, mental: 2 }, result: '아이가 마이크에 대고 말했다. "봐준 것 같아요." 아니었다. 정말 아니었다.' },
      { label: '한 판 더 하자고 한다', check: { id: 'check_pg_play',
          onSuccess: { effects: { reflex: 2, bond: 2 }, result: '이겼다. 너무 진심이라 관중석이 조용했다. 아이만 눈을 반짝였다. "진짜로 하니까 훨씬 재밌어요!"' },
          onFail: { effects: { mental: -2, fame: 2 }, result: '또 졌다. 매니저가 영상을 지워 달라고 부탁하러 다녔다. 이미 조회수가 올라가고 있었다.' } } },
      { label: '어떻게 했는지 배운다', effects: { reflex: 3 }, result: '"그냥 여기서 이렇게요." 설명이 하나도 없는데 다 맞았다. 다음 경기에서 써먹었다.' }
    ]);
  pg('pg_booth', '소리가 없는 함성', 17, 27, 15,
    '경기 부스는 소리가 완전히 막혀 있었다. 관중이 외치는 소리는 들리지 않고 책상만 조금 떨렸다. 책상이 떨리면 우리가 잘한 것이고, 떨리지 않으면 저쪽이 잘한 것이었다.', [
      { label: '경기가 끝나자마자 문을 연다', effects: { mental: 5 }, result: '문틈으로 한꺼번에 소리가 쏟아졌다. 만 명이 부르는 내 이름은 이렇게 생긴 소리였다.' },
      { label: '떨림에 귀를 기울이며 집중한다', check: { id: 'check_pg_play',
          onSuccess: { effects: { reflex: 2, fame: 4 }, result: '책상이 크게 떨린 순간 상대가 뒤로 돌아온 것을 알았다. 나중에 규칙이 바뀌어 책상 밑에 고무가 깔렸다.' },
          onFail: { effects: { mental: -2 }, result: '떨린 것은 내 다리였다.' } } },
      { label: '끝나고 관중석 맨 끝까지 가 본다', effects: { bond: 4, sense: 1 }, result: '맨 뒷줄에서 보면 내 자리는 손톱만 했다. 그 손톱을 보려고 다섯 시간을 온 사람이 있었다.' }
    ]);
  pg('pg_ai', '지치지 않는 상대', 19, 27, 14,
    '구단이 인공지능 연습 상대를 들였다. 새벽 네 시에도 실수가 없고 지치지 않았다. 쉰일곱 판을 지고 처음 이겼다. 상대는 아무 말도 하지 않았다. 다음 판 시작 단추만 떴다.', [
      { label: '백 판을 채운다', effects: { reflex: 4, mental: -2, health: -1 }, result: '아흔 판째에는 나도 말이 없어졌다. 이긴 판이 여섯으로 늘었다. 하나도 기쁘지 않아서 껐다.' },
      { label: '자는 후배를 깨워 한 판 한다', effects: { bond: 4, mental: 3 }, result: '후배는 하품하며 실수를 열두 번 했다. 다 웃겼다. 게임을 왜 좋아했는지 생각났다.' },
      { label: '일부러 말도 안 되는 수를 둔다', check: { id: 'check_pg_play',
          onSuccess: { effects: { reflex: 3, fame: 2 }, result: '인공지능이 3초를 멈췄다. 그 3초를 경기에서 썼다. 사람도 똑같이 멈췄다.' },
          onFail: { effects: { mental: -1 }, result: '말도 안 되는 수에는 그만한 이유가 있었다. 41초 만에 졌다. 신기록이었다.' } } }
    ]);
  pg('pg_women', '"여자치고"', 17, 27, 26,
    '첫 경기에서 이겼다. 댓글 창에 같은 말이 줄지어 있었다. "여자치고 잘하네." 대기실에는 여자 선수용 유니폼이 없어서 제일 작은 남자 것을 입고 있었다. 소매가 손등을 덮었다.', [
      { label: '구단에 맞는 유니폼과 방을 요구한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { social: 3, mental: 3 }, result: '다음 경기에는 소매가 손목에서 끝났다. 이듬해 들어온 후배는 처음부터 자기 치수를 입었다. 그게 특별한 일인 줄도 몰랐다.' },
          onFail: { effects: { mental: -2 }, result: '"예산이 정해져 있어서요." 직접 소매를 줄였다. 바느질 자국을 팬이 먼저 알아보고 다음 주에 유니폼을 만들어 왔다.' } } },
      { label: '인터뷰에서 그 말을 돌려준다', effects: { fame: 5, mental: 2 }, result: '"오늘 상대 선수, 사람치고 잘하시던데요." 그 한마디가 응원 문구가 되었다. "사람치고 잘한다!"' },
      { label: '다음 경기도 이긴다', effects: { reflex: 3, mental: 1 }, result: '다섯 번째 승리부터 그 말이 사라졌다. 여섯 번째에는 그냥 "잘하네"였다. 두 글자가 떨어지는 데 넉 달이 걸렸다.' }
    ], { gender: 'f' });
  pg('pg_quit_mate', '빈 침대', 18, 27, 15,
    '옆 침대 동료가 짐을 싸고 있었다. "나 그만두려고. 이제 게임이 안 재밌어." 스물한 살이었다. 우리는 재미있어서 시작한 사람들이었다. 창밖이 밝아 오고 있었다.', [
      { label: '짐 싸는 것을 돕는다', effects: { bond: 5, mental: -1 }, result: '양말을 접으며 처음 만난 날 이야기를 했다. 문 앞에서 그 친구가 말했다. "너는 재밌을 때까지만 해."' },
      { label: '아무 게임이나 한 판 하자고 한다', effects: { bond: 4, mental: 2 }, result: '어릴 때 하던 낚시 게임이었다. 둘이 붕어 한 마리에 소리를 질렀다. 친구는 그래도 떠났다. 웃으면서 떠났다.' },
      { label: '쉬었다가 다시 이야기하자고 한다', check: { id: 'check_md_talk',
          onSuccess: { effects: { bond: 4, social: 2 }, result: '감독님과 상의해 한 달을 쉬었다. 돌아온 친구는 선수 대신 분석을 맡았다. "이게 더 재밌네." 침대는 비지 않았다.' },
          onFail: { effects: { mental: -3 }, result: '"미안." 다음 날 침대에는 반듯하게 접힌 이불만 있었다. 그 친구가 이불을 접은 것은 처음이었다.' } } }
    ]);
  pg('pg_last_seat', '의자의 높이', 18, 40, 1,
    '마지막 경기가 끝나고 부스에 혼자 남았다. 의자는 늘 내 키에 맞춰져 있었다. 다음 주부터 여기 앉을 신인은 나보다 한 뼘 작았다. 헤드셋을 벗자 처음으로 바깥 소리가 끝까지 들렸다.', [
      { label: '의자를 신인의 높이로 맞춰 둔다', effects: { bond: 5, mental: 4 }, next: 'es_pivot', milestone: { icon: '🪑', text: '다음 선수의 키에 의자를 맞춰 두고 부스를 나왔다' }, result: '한 뼘을 내렸다. 등받이에 쪽지를 붙였다. "허리 펴."' },
      { label: '키보드의 닳은 글쇠 하나를 빼 간다', effects: { mental: 5 }, next: 'es_pivot', milestone: { icon: '⌨️', text: '글자가 지워진 글쇠 하나를 들고 부스를 나왔다' }, result: '글자가 지워진 글쇠였다. 어떤 글자였는지는 내 손가락만 안다.' },
      { label: '불을 끄러 온 분과 한 판 한다', effects: { bond: 4, mental: 4 }, next: 'es_pivot', milestone: { icon: '🎮', text: '마지막 한 판은 경기장 청소하는 분과 했다' }, result: '12년째 이 경기장을 청소한 분이었다. "맨날 닦기만 했지 앉아 보긴 처음이네." 내 마지막 상대는 이기고 나서 의자를 닦았다.' }
    ], { flags: { has: ['proPivotNow'], not: ['inService'] } });

  // ════ 준프로 ════
  pg('pg_eleven', '관중 열한 명', 16, 27, 34,
    '2군 리그 경기장은 상가 3층이었다. 관중은 열한 명, 그중 넷은 상대 선수의 가족이고 하나는 에어컨을 고치러 온 분이었다. 그래도 불이 켜지자 손에 땀이 났다.', [
      { label: '열한 명에게 모두 인사한다', effects: { bond: 4, fame: 2 }, result: '에어컨 기사님은 끝까지 보고 갔다. 다음 주에 고칠 것이 없는데도 왔다. 열두 명이 되었다.' },
      { label: '만 명이 있다고 생각하고 뛴다', check: { id: 'check_pg_play',
          onSuccess: { effects: { reflex: 3, mental: 3 }, result: '이기고 두 팔을 번쩍 들었다. 열한 명이 만 명처럼 소리를 질렀다. 3층이라 아래층 학원에서 항의가 왔다.' },
          onFail: { effects: { mental: -2 }, result: '만 명을 상상하니 만 명 앞에서처럼 떨렸다. 열한 명이 괜찮다고 해 주었다.' } } }
    ], SEMI);
  pg('pg_firstpay', '첫 월급 봉투', 16, 24, 34,
    '첫 월급이 들어왔다. 게임으로 번 돈이었다. "게임이 밥 먹여 주냐"는 말을 들은 지 정확히 5년 만이었다. 그 말을 한 사람들의 얼굴이 차례로 떠올랐다.', [
      { label: '그 말을 한 사람들에게 밥을 산다', effects: { money: -20, bond: 5 }, result: '갈비를 시켰다. "게임이 사는 밥입니다." 다들 조용히, 그리고 많이 먹었다.' },
      { label: '전부 저금한다', effects: { money: 60, mental: 1 }, result: '은행 직원이 직업란을 보고 물었다. "무슨 게임이에요? 우리 애가요……" 번호표가 네 번 지나가도록 상담을 해 주었다.' },
      { label: '좋은 의자를 산다 (45만원)', effects: { money: -45, health: 3 }, result: '하루 열두 시간을 앉는 사람에게 의자는 신발이었다. 허리가 먼저 고맙다고 했다.' }
    ], Object.assign({ jobYears: { max: 3 } }, SEMI));
  pg('pg_mimic', '오늘은 네가 그 선수', 16, 27, 34,
    '1군이 큰 경기를 앞두고 있었다. 코치가 말했다. "오늘은 네가 상대 에이스야. 똑같이 해 봐." 일주일 동안 내 이름 대신 그 선수의 이름으로 불렸다. 내 방식으로 움직이면 혼이 났다.', [
      { label: '완벽하게 흉내 낸다', effects: { reflex: 4, mental: -1 }, result: '1군이 이겼다. 인터뷰에서 주장이 말했다. "연습 때가 더 힘들었어요." 이름은 나오지 않았지만 내 이야기였다.' },
      { label: '한 번만 내 방식으로 해 본다', check: { id: 'check_pg_play',
          onSuccess: { effects: { reflex: 3, fame: 3 }, result: '1군 주장이 당했다. 연습실이 조용해졌다. 코치가 수첩을 꺼냈다. "방금 그거, 네 거야?"' },
          onFail: { effects: { mental: -3 }, result: '"누가 네 게임 하래." 다시 남의 이름으로 돌아갔다. 밤에 혼자 내 이름으로 몇 판 했다.' } } }
    ], SEMI);
  pg('pg_peer_up', '먼저 올라간 동기', 17, 27, 34,
    '같은 날 들어온 동기가 1군에 올라갔다. 숙소 문 앞에서 짐을 옮겨 주었다. 1군 숙소는 바로 위층이었다. 계단이 열네 칸이었다. 그날부터 천장에서 발소리가 들렸다.', [
      { label: '열네 칸을 같이 올라가 짐을 내려 준다', effects: { bond: 5, mental: -1 }, result: '돌아서는데 동기가 말했다. "빨리 와. 여기 라면 맛없어." 내려올 때는 열네 칸이 조금 짧았다.' },
      { label: '그날 밤부터 연습 시간을 늘린다', effects: { reflex: 4, health: -2 }, result: '새벽에 발소리가 멈추면 나도 멈췄다. 발소리가 늦어질수록 나도 늦어졌다. 위에서도 내 의자 소리를 듣고 있었다고 했다.' },
      { label: '부럽다고 솔직하게 말한다', effects: { mental: 4, bond: 2 }, result: '"나는 네가 부러웠는데. 너는 져도 잘 자잖아." 처음 듣는 이야기였다. 그날은 정말 잘 잤다.' }
    ], SEMI);
  pg('pg_graduation', '졸업식과 경기가 겹친 날', 18, 20, 40,
    '고등학교 졸업식과 경기가 같은 날이었다. 출석을 겨우 채운 학교였다. 친구가 문자를 보냈다. "네 이름 불리면 내가 대신 대답할까, 말까?"', [
      { label: '졸업식에 들렀다가 뛰어간다', check: { id: 'check_pg_play',
          onSuccess: { effects: { bond: 5, mental: 3 }, result: '유니폼 위에 교복을 입고 상장을 받았다. 교복 위로 꽃다발을 안고 경기장에 들어갔다. 이긴 뒤 꽃은 감독님이 들고 계셨다.' },
          onFail: { effects: { bond: 4, mental: -2 }, result: '경기 5분 전에 도착했다. 숨이 차서 첫 세트를 내주었다. 졸업장은 의자 밑에 있었다.' } } },
      { label: '경기에 나간다', effects: { fame: 2, bond: -1, reflex: 1 }, result: '친구들이 강당에서 경기를 틀었다. 내 이름이 불리자 졸업생 삼백 명이 "네!"라고 대신 대답했다고 한다.' }
    ], Object.assign({}, SEMI, { flags: { not: ['inService', 'pgFrom'] } }));
  pg('pg_borrowed', '빌려 입은 유니폼', 17, 27, 32,
    '1군 원정에 물과 간식을 나르는 사람으로 따라갔다. 유니폼이 모자라 다른 선수 이름이 적힌 것을 입었다. 경기장 앞에서 꼬마가 달려왔다. "사인해 주세요!" 등에 적힌 이름을 보고 온 것이었다.', [
      { label: '내 이름으로 사인해 준다', effects: { mental: 3, fame: 1 }, result: '꼬마가 이름을 읽더니 물었다. "누구예요?" "곧 알게 될 사람." 말해 놓고 귀가 뜨거웠다.' },
      { label: '진짜 선수를 데려와 준다', effects: { bond: 4, social: 2 }, result: '꼬마는 사인을 받고 나에게도 종이를 내밀었다. "형아도 해 주세요. 데려와 준 사람." 그 종이에는 두 이름이 나란히 있다.' }
    ], SEMI);

  // ════ 1군부터 ════
  pg('pg_debut_booth', '첫 1군 경기', 17, 27, 40,
    '1군 첫 경기였다. 부스에 앉아 헤드셋을 쓰는데 손이 차가웠다. 옆자리 주장이 손난로를 밀어 주었다. "나도 첫 경기 때 마우스를 거꾸로 잡았어." 내 손을 보니 나도 거꾸로 잡고 있었다.', [
      { label: '바로 잡고 하던 대로 한다', check: { id: 'check_pg_play',
          onSuccess: { effects: { fame: 5, mental: 4 }, result: '첫 5분은 기억이 없다. 정신을 차리니 상대 진영에 서 있었고, 책상이 떨리고 있었다.' },
          onFail: { effects: { mental: -2, reflex: 1 }, result: '42초 만에 첫 실수를 했다. 짧은 영상으로 돌아다녔다. 제목은 "42초의 사나이"도 아니고 그냥 "아이고"였다.' } } },
      { label: '주장에게 신호를 맡긴다', effects: { bond: 3, reflex: 2 }, result: '"지금." "지금." "기다려." 그 말만 따라갔다. 이기고 나서야 주장의 목이 다 쉰 것을 알았다.' }
    ], Object.assign({ jobYears: { max: 6 } }, at(['pro']), NEW));
  pg('pg_interview', '"어, 그…… 네"', 17, 27, 20,
    '이긴 날 단독 인터뷰를 했다. 손은 세상에서 제일 빠른데 입은 아니었다. "오늘 소감이 어떠세요?" "어, 그…… 네." "승리 비결은요?" "네, 그…… 이겨서요."', [
      { label: '다음부터 답을 적어 간다', effects: { social: 3 }, result: '카드 다섯 장을 준비했다. 순서가 섞여서 "이긴 비결은요?"에 "부모님께 감사합니다"라고 답했다. 틀린 말은 아니었다.' },
      { label: '말 잘하는 동료에게 배운다', check: { id: 'check_md_talk',
          onSuccess: { effects: { social: 4, fame: 3 }, result: '"질문을 한 번 따라 말하면서 생각해." 다음 인터뷰에서 처음으로 3분을 채웠다. 진행자가 울 뻔했다.' },
          onFail: { effects: { mental: -1, fame: 2 }, result: '여전히 "어, 그…… 네"였다. 팬들이 티셔츠를 만들었다. 제일 많이 팔렸다.' } } },
      { label: '그냥 나답게 한다', effects: { mental: 3, fame: 2 }, result: '진행자도 짧게 물었다. "좋아요?" "네." 역대 제일 짧고 제일 사랑받은 인터뷰가 되었다.' }
    ], PRO);
  pg('pg_noodle', '스물여섯 그릇째의 라면', 17, 27, 20,
    '컵라면 광고를 찍었다. "정말 맛있다는 표정으로요." 스물여섯 번째 컵이었다. 이제 라면이 나를 보는 것 같았다. 감독이 말했다. "아까 첫 번째가 제일 좋았네요."', [
      { label: '끝까지 웃는다 (1,200만원)', effects: { money: 1200, health: -2, fame: 3 }, result: '광고는 온 나라에 나왔다. 숙소 창고가 라면으로 찼다. 여섯 달 동안 라면 냄새가 나면 자동으로 웃었다.' },
      { label: '평소 연습 끝에 먹듯이 먹겠다고 한다', effects: { money: 1000, fame: 4, mental: 2 }, result: '화면에서 눈을 떼지 않고 한 손으로 먹었다. 뚜껑 위에는 마우스가 있었다. 연습생들이 말했다. "저거 진짜다."' },
      { label: '남은 라면을 2군 숙소로 보낸다', effects: { money: 1000, bond: 4 }, result: '스물여섯 상자가 갔다. 답장이 왔다. "선배님, 혹시 다른 맛은 안 찍으세요?"' }
    ], PRO);
  pg('pg_replay_me', '모두가 아는 실수', 17, 27, 20,
    '진 경기를 다 같이 돌려 보았다. 화면이 멈췄다. 내가 혼자 뛰어 들어간 자리였다. 아무도 말하지 않았다. 말하지 않는 것이 더 크게 들렸다.', [
      { label: '"제 욕심이었어요"라고 말한다', effects: { bond: 4, mental: -1, social: 2 }, result: '코치가 화면을 앞으로 돌렸다. "그 전에 여기서 아무도 너한테 말을 안 했지." 다섯 명의 실수였다. 목록이 다섯 줄이 되었다.' },
      { label: '왜 들어갔는지 설명한다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { fame: 3, reflex: 2 }, result: '내가 본 틈을 그려 보이자 다들 화면 앞으로 모였다. "이거 다 같이 들어가면 되겠는데?" 다음 경기의 첫 작전이 되었다.' },
          onFail: { effects: { bond: -2, mental: -2 }, result: '설명이 길어질수록 변명처럼 들렸다. 실은 나도 왜 들어갔는지 몰랐다.' } } }
    ], PRO);
  pg('pg_sub', '내 자리에 앉은 열일곱 살', 21, 30, 24,
    '구단이 열일곱 살 신인을 데려왔다. 자리는 나와 같았다. 다음 경기 명단에 우리 둘의 이름이 나란히 있고, 물음표가 하나 있었다. 신인이 내 옆에 와서 말했다. "선배님 보고 시작했어요."', [
      { label: '실력으로 자리를 지킨다', check: { id: 'check_pg_play',
          onSuccess: { effects: { reflex: 3, fame: 4 }, result: '물음표가 지워졌다. 신인은 벤치에서 내 손만 보고 있었다. 숨기고 싶었는데, 숨기지 않았다.' },
          onFail: { effects: { mental: -3 }, result: '신인이 나갔고 이겼다. 박수를 쳤다. 손바닥이 아플 만큼 쳤다. 진심이 되는 데 세 경기가 걸렸다.' } } },
      { label: '아는 것을 다 가르쳐 준다', effects: { bond: 6, mental: 2 }, result: '신인의 움직임에서 내가 보였다. 그런데 나보다 반 박자 빨랐다. 내가 빨라진 것 같아 묘하게 기뻤다.' },
      { label: '번갈아 나가자고 제안한다', effects: { social: 3, fame: 2 }, result: '상대 팀은 매번 누가 나올지 몰라 두 배로 준비했다. 우리는 밥을 두 배로 시켰다.' }
    ], PRO);
  pg('pg_reverse', '세트 스코어 0 대 2', 17, 27, 20,
    '다섯 세트 중 두 세트를 먼저 내주었다. 쉬는 시간 7분. 대기실에서 아무도 말이 없었다. 막내가 갑자기 배에서 꼬르륵 소리를 냈다. 아주 길었다.', [
      { label: '웃음을 터뜨린다', check: { id: 'check_pg_play',
          onSuccess: { effects: { fame: 7, bond: 4, mental: 4 }, result: '세 세트를 내리 이겼다. 역전의 비결을 묻는 기자에게 다섯 명이 막내의 배를 가리켰다.' },
          onFail: { effects: { bond: 3, mental: -2 }, result: '한 세트를 따라갔지만 거기까지였다. 그래도 웃으면서 진 것은 처음이었다. 다 같이 밥을 먹으러 갔다.' } } },
      { label: '준비한 적 없는 작전을 꺼낸다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { fame: 6, social: 3 }, result: '"이거 연습 안 했잖아." "그러니까 쟤네도 모르지." 정말 몰랐다. 우리도 절반은 몰랐다.' },
          onFail: { effects: { mental: -3 }, result: '연습 안 한 작전은 연습 안 한 것처럼 되었다. 0 대 3이었다.' } } }
    ], PRO);
  pg('pg_asiad', '태극마크를 단 손목', 18, 27, 24,
    '아시안게임 e스포츠 대표로 뽑혔다. 선수촌 식당에서 역도 선수가 내 식판을 보고 물었다. "그거 먹고 힘이 나요?" 내 손목을 보더니 자기 손목 보호대를 풀어 주었다. 두 바퀴가 감겼다.', [
      { label: '금메달에 도전한다', check: { id: 'check_pg_asiad',
          onSuccess: { milExempt: true, effects: { fame: 14, mental: 6, money: 1000 }, milestone: { icon: '🥇', text: '아시안게임 e스포츠 금메달' }, result: '시상대에서 애국가를 들었다. 방에 돌아와 보호대를 돌려주자 역도 선수가 메달을 들어 보며 말했다. "이건 좀 무겁네."' },
          onFail: { effects: { fame: 5, mental: -2 }, milestone: { icon: '🥈', text: '아시안게임 e스포츠 은메달' }, result: '은메달이었다. 식당에서 역도 선수가 말없이 고기를 두 점 얹어 주었다. 그날은 다 먹었다.' } } },
      { label: '소속팀 경기에 집중하겠다고 사양한다', effects: { reflex: 2, bond: 2 }, result: '내 자리에 간 친구를 새벽 중계로 응원했다. 이길 때마다 숙소 전등을 껐다 켰다.' }
    ], PRO);
  pg('pg_kids_class', '하루만 바꾼 부모 참관', 19, 27, 14,
    '팬 행사에 온 한 아버지가 말했다. "우리 애가 게임만 해서 따라와 봤습니다. 솔직히 말리려고요." 아이는 고개를 숙이고 있었다. 아버지의 손에는 내 하루 일정이 적힌 행사 안내문이 있었다.', [
      { label: '하루 일정을 그대로 설명한다', effects: { social: 3, bond: 2 }, result: '열두 시간 연습, 회의, 운동, 또 회의. 아버지가 물었다. "이걸 매일요?" 아이가 먼저 말했다. "아빠, 나 그냥 취미로 할래." 둘이 손을 잡고 갔다.' },
      { label: '아버지와 아이를 한 팀으로 붙여 준다', check: { id: 'check_md_talk',
          onSuccess: { effects: { bond: 5, fame: 2 }, result: '아버지는 8분 동안 벽을 보고 뛰었다. 아이가 배를 잡고 웃으며 말했다. "아빠, 뒤로 도는 건 이거야." 오래된 것 같은 웃음이었다.' },
          onFail: { effects: { mental: -1, bond: 1 }, result: '아버지가 멀미를 했다. 아이가 물을 떠다 주었다. 그것도 나쁘지 않은 장면이었다.' } } }
    ], PRO);

  // ════ 우승 스타 ════
  pg('pg_skin', '게임 속에 들어간 나', 18, 30, 30,
    '우승 기념으로 게임 속에 내 의상이 만들어졌다. 제작사가 물었다. "선수님만의 동작을 하나 넣을게요. 뭘로 할까요?" 전 세계 사람들이 그 동작을 하게 된다고 했다.', [
      { label: '손목 돌리는 스트레칭을 넣는다', effects: { fame: 6, health: 2 }, result: '수백만 명이 이기고 나서 손목을 돌렸다. 병원에서 감사 편지가 왔다. 진짜였다.' },
      { label: '숙소 이모님께 배운 춤을 넣는다', effects: { fame: 7, bond: 4 }, result: '외국 팬들이 "코리안 이모 댄스"라고 불렀다. 이모님은 저작료로 국그릇을 새로 샀다.' },
      { label: '지고 나서 하는 인사를 넣는다', effects: { fame: 5, mental: 5 }, result: '이긴 사람도 진 사람도 그 동작을 했다. 게임이 끝나면 화면 가득 고개를 숙인 캐릭터들이 있었다.' }
    ], STAR);
  pg('pg_seat5', '고향 피시방의 그 자리', 18, 30, 28,
    '어릴 때 다니던 피시방에 갔다. 내가 앉던 자리에 줄이 쳐져 있었다. "전설의 자리. 시간당 500원 추가." 사장님이 나를 알아보고 얼른 줄을 걷었다. "너는 그냥 앉아."', [
      { label: '500원을 내고 앉는다', effects: { mental: 4, bond: 3 }, result: '의자가 여전히 왼쪽으로 기울었다. 그래서 내가 늘 왼쪽을 먼저 보는 것이었다. 세계 대회 분석팀도 몰랐던 이유였다.' },
      { label: '그날 피시방의 요금을 모두 낸다 (40만원)', effects: { money: -40, bond: 5, fame: 2 }, result: '아이들이 환호했다. 사장님은 옛 장부를 꺼냈다. "너 중학교 때 외상 3,200원 있다." 그것도 냈다.' },
      { label: '의자를 바꿔 드린다 (200만원)', effects: { money: -200, bond: 4 }, result: '새 의자 스무 개가 왔다. 내 자리만은 그대로 두셨다. "전설은 원래 삐걱거려."' }
    ], STAR);
  pg('pg_cousin', '갑자기 생긴 사촌들', 19, 30, 28,
    '우승 상금 기사가 나간 뒤 전화가 늘었다. 투자, 건물, 카페, 코인. 이름도 모르는 사촌이 셋 생겼다. 다들 같은 말로 시작했다. "너니까 말해 주는 건데."', [
      { label: '구단이 소개한 세무사와 상의한다 (100만원)', effects: { money: -100, mental: 3, study: 1 }, result: '세무사가 첫날 말했다. "일단 아무것도 하지 마세요." 제일 비싸고 제일 좋은 조언이었다.' },
      { label: '한 곳에 넣어 본다 (3,000만원)', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 1500, mental: -1 }, result: '계약서를 다시 써서 조금 벌고 나왔다. 넣어 둔 일 년 동안 경기보다 그쪽을 더 자주 보았다. 다시는 안 하기로 했다.' },
          onFail: { effects: { money: -3000, mental: -5 }, result: '사촌의 번호가 없는 번호가 되었다. 열여덟부터 스물둘까지 번 돈의 어느 한 달이 통째로 사라졌다.' } } },
      { label: '"저도 너니까 말해 주는 건데요"라고 한다', effects: { mental: 4 }, result: '"저 돈 관리 안 해요. 이모가 하세요." 전화가 바로 끊겼다. 숙소 이모님은 이 일을 모른다.' }
    ], STAR);
  pg('pg_fake_me', '나를 사칭하는 나', 18, 30, 26,
    '내 이름과 사진을 쓴 계정이 팬들에게 돈을 빌리고 있었다. 말투까지 비슷했다. "어, 그…… 네"도 잘 썼다. 한 팬이 용돈 20만원을 보냈다고 했다. 열네 살이었다.', [
      { label: '바로 방송을 켜서 알리고 신고한다', effects: { fame: 3, social: 2 }, result: '"저는 여러분께 절대 돈을 빌리지 않습니다. 떡볶이는 받습니다." 그날 신고가 서른 건 모였고 석 달 뒤 계정 주인이 잡혔다.' },
      { label: '그 팬에게 직접 연락한다', effects: { money: -20, bond: 5 }, result: '20만원을 돌려주었다. 팬은 내 연락도 가짜인 줄 알고 세 번 차단했다. 잘 배운 것이라고 칭찬해 주었다.' }
    ], STAR);
  pg('pg_grew_up', '"보고 자랐어요"', 20, 30, 28,
    '결승 상대 팀의 에이스가 악수하며 말했다. "초등학교 때부터 보고 자랐어요." 나는 스물 몇 살이었다. 거울을 보았다. 아직 여드름이 하나 있었다.', [
      { label: '"그럼 이 기술도 봤겠네?" 하고 보여 준다', check: { id: 'check_pg_play',
          onSuccess: { effects: { fame: 6, mental: 4 }, result: '그 선수가 초등학교 때 본 바로 그 기술로 이겼다. 지고도 웃고 있었다. "직접 맞아 보니까 더 좋네요."' },
          onFail: { effects: { mental: -2, bond: 2 }, result: '그 기술을 그 선수가 나보다 잘했다. 거울을 보는 것 같았다. 거울이 이겼다.' } } },
      { label: '유니폼을 바꿔 입자고 한다', effects: { bond: 5, fame: 2 }, result: '그 선수의 유니폼은 나에게 조금 작았다. 등에 적힌 이름을 한참 보았다. 다음 해 우승자의 이름이었다.' },
      { label: '"나도 아직 자라는 중이야"라고 한다', effects: { mental: 5 }, result: '그해 겨울 정말로 키가 5밀리미터 컸다. 자세가 좋아진 것이라고 했지만 우겼다.' }
    ], STAR);
  pg('pg_trophy', '트로피는 어디에 둘까', 18, 30, 26,
    '우승 트로피의 복제품을 한 사람에 하나씩 받았다. 실제 크기였다. 내 방은 다섯 걸음이면 끝났다. 트로피를 놓자 네 걸음이 되었다.', [
      { label: '2군 연습실에 둔다', effects: { bond: 5, mental: 2 }, result: '아이들이 지나갈 때마다 한 번씩 만졌다. 1년이 지나자 손잡이만 반짝거렸다.' },
      { label: '숙소 이모님께 드린다', effects: { bond: 5, mental: 3 }, result: '이모님은 국자를 꽂아 두었다. "이거 딱 맞네." 세상에서 제일 바쁜 트로피가 되었다.' },
      { label: '끌어안고 잔다', effects: { mental: 5, health: -1 }, result: '새벽에 차가워서 깼다. 꿈이 아니라는 것을 확인하기에는 제일 좋은 방법이었다. 목이 사흘 아팠다.' }
    ], STAR);

  // ════ 어떤 길로 왔는지에 따라 ════ (academy: 아카데미·혼자 연습으로 들어온 사람)
  const from = (key, id, title, ageMin, ageMax, text, choices, cond) => pg(id, title, ageMin, ageMax, 30, text, choices,
    Object.assign(key === 'academy' ? { flags: { not: ['inService', 'pgFrom'] } } : { flagIs: { pgFrom: key } }, cond));
  from('academy', 'pg_ac_classmate', '교실의 빈자리', 17, 23,
    '중학교 때 짝을 길에서 만났다. "너 수업 시간마다 손가락 움직이던 거, 그게 이거였구나." 친구는 재수 중이라고 했다. 가방이 내 장비 가방보다 무거워 보였다.', [
      { label: '경기 표를 준다', effects: { bond: 4 }, result: '친구는 관중석에서 단어장을 폈다가 덮었다. 나중에 문자가 왔다. "너 틀린 거 바로 잊더라. 그거 배워 간다."' },
      { label: '서로 하루 일정을 비교해 본다', effects: { bond: 3, mental: 3 }, result: '열두 시간 대 열세 시간. 친구가 이겼다. 둘 다 허리가 아프고 둘 다 결과는 아직 몰랐다. 파스를 반씩 나누었다.' }
    ]);
  from('academy', 'pg_ac_failed', '그날 옆자리', 17, 26,
    '입단 테스트 날 내 옆자리에 앉았던 아이를 기억한다. 나보다 잘했는데 마지막 판에 손을 떨었다. 편의점에서 삼각김밥을 고르는데 계산대 직원이 그 아이였다. 우리는 동시에 서로의 손을 보았다.', [
      { label: '끝나는 시간을 묻고 기다린다', effects: { bond: 5, mental: 1 }, result: '새벽 피시방에서 둘이 한 편이 되었다. 그 아이는 이제 손을 떨지 않았다. "안 붙어도 되니까 되게 잘되네." 그날 한 판도 지지 않았다.' },
      { label: '팀에 연습 상대로 추천한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { bond: 5, social: 2 }, result: '석 달 연습 상대로 왔다가 다른 팀 2군에 들어갔다. 첫 경기 상대가 우리였다. 이번에는 내가 손을 떨었다.' },
          onFail: { effects: { mental: -1, bond: 2 }, result: '자리가 없다고 했다. 그 아이는 괜찮다며 1+1 음료 하나를 내 쪽으로 밀었다.' } } }
    ]);
  from('academy', 'pg_ac_military', '굳은 손가락', 21, 27,
    '전역하고 연습실로 돌아왔다. 컴퓨터를 켜자 업데이트가 두 시간 걸렸다. 지도가 바뀌고, 이름이 바뀌고, 모르는 선수가 내 자리에 앉아 있었다. 삽을 잡던 손가락이 마우스 위에서 두꺼웠다.', [
      { label: '처음 배우는 사람처럼 시작한다', effects: { reflex: 4, mental: 2 }, result: '초보자용 연습부터 했다. 안내 음성이 "잘하셨어요!"라고 말해 주었다. 아무도 그렇게 말해 주지 않던 게임이었다.' },
      { label: '달라진 것을 표로 정리한다', effects: { study: 2, reflex: 2 }, result: '2년의 변화가 석 장이 되었다. 달라지지 않은 것은 한 줄이었다. "먼저 보는 쪽이 이긴다."' },
      { label: '복무 때 익힌 기상 시간을 지킨다', effects: { health: 4, mental: 2 }, result: '아침 여섯 시 반에 혼자 이불을 갰다. 숙소 사람들이 무서워했다. 한 달 뒤에는 세 명이 같이 갰다.' }
    ], { gender: 'm', flags: { has: ['served'], not: ['inService', 'pgFrom', 'milExempt'] } });
  from('open', 'pg_op_team', '야식은누가사', 19, 28,
    '아마추어 때 함께한 친구 넷이 경기장에 왔다. 응원 문구는 "야식은 네가 사"였다. 나만 프로가 되고 넷은 회사와 학교로 돌아갔다. 그런데 넷이 입은 옷은 아직도 그때 맞춘 팀 티셔츠였다.', [
      { label: '경기 뒤에 야식을 산다', effects: { money: -8, bond: 6 }, result: '족발 앞에서 그날의 경기를 처음부터 다시 했다. 말로 했는데 이번에는 우리가 우승했다.' },
      { label: '티셔츠를 유니폼 안에 입고 뛴다', effects: { mental: 5, fame: 1 }, result: '더웠다. 이기고 지퍼를 내리자 관중석 네 자리가 뒤집어졌다. 중계진은 새 협찬사인 줄 알았다.' }
    ]);
  from('open', 'pg_op_late', '스무 살의 막내', 19, 28,
    '팀에서 나이는 많은 편인데 경력은 제일 짧았다. 열일곱 살 선배가 물었다. "아카데미 어디 나오셨어요?" "나는 동네 피시방." 선배가 고개를 끄덕였다. "거기 커리큘럼이 어때요?"', [
      { label: '진지하게 커리큘럼을 설명한다', effects: { social: 3, mental: 3 }, result: '"라면 먹으면서 한 손으로 하기, 시간 5분 남았을 때 이기기." 다음 날 선배가 라면을 들고 왔다. "첫 수업이요."' },
      { label: '모르는 용어를 전부 물어본다', effects: { reflex: 3, study: 1 }, result: '수첩 한 권이 찼다. 석 달 뒤 신입 연습생들이 그 수첩을 돌려 보았다. 표지에 "피시방 출신용"이라고 적혀 있었다.' }
    ]);
  from('uni', 'pg_un_leave', '휴학계의 사유', 19, 26,
    '휴학계를 냈다. 사유 칸은 군대, 질병, 창업, 기타였다. 학과 조교가 물었다. "기타에 뭐라고 쓸까요?" 뒤에 줄이 길었다. 다들 듣고 있었다.', [
      { label: '"프로게이머"라고 쓴다', effects: { fame: 2, mental: 3 }, result: '줄 뒤쪽에서 누가 박수를 쳤다. 다음 학기부터 사유 칸에 "e스포츠"가 생겼다. 체크한 사람은 아직 나 하나다.' },
      { label: '휴학하지 않고 한 과목만 듣는다', check: { id: 'check_md_care',
          onSuccess: { effects: { study: 5, health: -1 }, result: '원정 버스에서 과제를 냈다. 확률 과목이었다. 경기에서 쓸 데가 생각보다 많았다. A를 받았다.' },
          onFail: { effects: { study: 1, mental: -2 }, result: '시험 날이 결승 날이었다. 교수님이 답안지 대신 신문 기사를 붙여 두셨다. 성적은 그대로였다.' } } }
    ]);
  from('uni', 'pg_un_theory', '논문을 읽는 선수', 20, 28,
    '연습 시간에 논문을 읽는다고 별명이 "교수님"이 되었다. 휴식 시간과 집중력에 관한 연구였다. 감독님이 물었다. "그래서 결론이 뭐야?" "더 쉬어야 합니다." 연습실이 술렁였다.', [
      { label: '한 달만 실험해 보자고 한다', check: { id: 'check_ct_lead',
          onSuccess: { effects: { health: 4, reflex: 3, social: 2 }, result: '하루 두 시간을 줄였다. 승률이 올랐다. 다른 팀에서 비결을 물었다. "낮잠입니다"라고 하자 아무도 믿지 않았다.' },
          onFail: { effects: { mental: -2 }, result: '첫 주에 두 경기를 졌다. 실험은 여드레 만에 끝났다. 표본이 부족하다고 말했지만 듣는 사람이 없었다.' } } },
      { label: '혼자만 조용히 쉰다', effects: { health: 3, mental: 1 }, result: '50분마다 일어나 창밖을 봤다. 며칠 뒤 내 옆에 한 명이 더 서 있었다. 그다음 주에는 세 명이었다.' }
    ]);
  from('back', 'pg_bk_name', '두 번째 데뷔', 24, 32,
    '복귀전 선수 소개에서 캐스터가 잠시 말을 멈췄다. "이 이름을 다시 부르게 될 줄 몰랐습니다." 관중석에 옛 유니폼이 드문드문 보였다. 몇 사람은 이제 아이를 안고 있었다.', [
      { label: '옛날 방식으로 첫 수를 둔다', check: { id: 'check_pg_play',
          onSuccess: { effects: { fame: 7, mental: 5 }, result: '오래전에 사라진 수였다. 어린 상대가 처음 보는 표정을 지었다. 옛 유니폼들이 일제히 일어났다. 아이들은 왜 우는지 몰랐다.' },
          onFail: { effects: { mental: -2, bond: 2 }, result: '사라진 데는 이유가 있었다. 그래도 옛 유니폼들은 일어났다. "그거 보러 왔어요!"' } } },
      { label: '아이를 안은 팬에게 다가간다', effects: { bond: 5, mental: 3 }, result: '"이 사람이 엄마가 좋아하던 선수야." 아이가 나를 보더니 내 손가락을 꽉 쥐었다. 반응이 빨랐다.' }
    ]);
  from('back', 'pg_bk_hours', '선수의 여덟 시간', 24, 32,
    '코치와 방송을 해 본 눈으로 보니 선수들의 하루가 다르게 보였다. 예전의 나처럼 다들 아픈 것을 숨기고 있었다. 손목 보호대가 서랍마다 있었다. 말하면 자리를 잃을까 봐서였다.', [
      { label: '먼저 "나 손목 아파"라고 말한다', effects: { bond: 5, health: 2 }, result: '한 명, 두 명, 다섯 명이 손을 들었다. 감독님이 의무실 예약표를 만들었다. 다들 아픈데 이상하게 연습실이 밝아졌다.' },
      { label: '구단에 재활 선생님을 요청한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { health: 4, social: 3 }, result: '일주일에 두 번 선생님이 왔다. 내가 다시 은퇴한 뒤에도 그 선생님은 남았다. 이번 복귀에서 제일 잘한 일이었다.' },
          onFail: { effects: { mental: -1, health: 1 }, result: '"예산을 보고요." 그동안은 내가 아는 스트레칭을 가르쳤다. 다섯 명이 줄지어 팔을 돌리는 모습이 조금 웃겼다.' } } }
    ]);

  // 콜업·결승·이적·국제 대회·입단 뒤에는 선수 생활의 한 장면이 이어진다 (반드시 오는 일이 자리를 다 써서 생활이 안 보였다)
  const scenes = E.filter(e => /^pg_/.test(e.id) && !e.forced && !/^pg_(in_|last_seat)/.test(e.id)).map(e => e.id);
  for (const e of E) if (/^es_(debut|star|offer|world|comments|wrist)$|^pg_in_/.test(e.id)) e.then = scenes;
})(window.GAME_DATA.events);
