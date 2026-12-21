// 체육 해설위원이 되는 길과 생활 (v1.47). 예전엔 은퇴 선수만 될 수 있었고(무작위 2,000판 중 5판) 전용 이벤트가 없었다.
// - 들어가는 길: 은퇴 선수(events_sports.js sp_pivot, scFrom 없음) · 코치·감독(coach) · 기록을 모으던 사람(data) · 학교 운동부 출신(school)
// - 기록·운동부 출신은 인터넷 중계(unknown)로 시작해 3년마다 '정규 중계석' 판정. 이름·수입은 data/pro.js caster.unknown
// - 이어지는 이야기: 끝까지 이름이 불리지 않은 아이를 기억해 주면 5년 뒤부터 '그 이름', 다친 걸음을 못 본 척하면 3년 뒤부터 '그날의 무릎'
// - 금액·목표치는 모두 게임 값. 실제 구단·선수·경기·중계의 유명한 말은 쓰지 않는다 (14장 규칙 5·8). e스포츠 해설은 events_caster.js
(function (E) {
  const FREE = window.GAME_DATA.freeAdult;   // events_showbiz.js
  const ADULT = [{ gender: 'f' }, { gender: 'm', flags: { has: ['served'] } }];
  const CASTER = { pro: { field: 'sports', stage: ['caster'] } };
  const AGAIN = { breakAt: 3 };

  // ── 들어가는 길 ──
  const rookie = (from, sport) => ({ startPro: { field: 'sports', stage: 'caster' }, setFlag: Object.assign({ scFrom: from, unknown: true }, sport ? { sport } : {}), setFlagAge: AGAIN, effects: { mental: 4, fame: 2 } });
  const notebook = (label, sport, win) => ({ label, check: { id: 'check_sc_net',
    onSuccess: Object.assign({ result: win }, rookie('data', sport)),
    onFail: { effects: { mental: -2 }, result: '아는 것을 다 말하려다 경기가 먼저 끝났다. 공책은 다시 가방에 들어갔다.' } } });
  E.push({ id: 'sc_in_data', title: '기록을 모으는 사람', ageMin: 22, ageMax: 34, route: [], weight: 18, once: true,
    condition: Object.assign({}, FREE, { anyOf: ADULT.flatMap(a => [{ hiddenTalent: ['math', 'speech'], study: { min: 40 } }, { study: { min: 60 } }].map(w => Object.assign({}, a, w))) }),
    text: '몇 년째 경기 기록을 정리해 인터넷에 올리고 있었다. 어느 날 작은 인터넷 중계팀에서 쪽지가 왔다. "선수 출신은 아니시죠? 그래도 이렇게 설명하는 분은 처음 봐요. 해설 한번 해 보실래요?" 내가 기록하던 종목은…',
    choices: [
      notebook('축구였다. 해 본다', 'soccer', '첫 중계의 시청자는 41명이었다. 끝날 때는 63명이었다. 그 숫자도 공책에 적었다.'),
      notebook('야구였다. 해 본다', 'baseball', '투수가 다음에 던질 공을 세 번 맞혔다. 시청자 마흔 명이 동시에 물음표를 쳤다.'),
      notebook('농구였다. 해 본다', 'basketball', '작전 시간 30초 안에 설명을 끝내는 데 성공했다. 혼자 주먹을 쥐었다.'),
      notebook('배구였다. 해 본다', 'volleyball', '세터의 손목을 보라고 말했다. 다음 공이 정말 그쪽으로 갔다.'),
      { label: '지금처럼 취미로 남긴다', effects: { study: 2, mental: 2 }, result: '공책은 스무 권째가 되었다. 아무도 안 볼 것 같던 글에 "잘 봤습니다"가 하나 달렸다.' }
    ] });
  E.push({ id: 'sc_in_school', title: '체육관의 마이크', ageMin: 21, ageMax: 34, route: [], weight: 22, once: true,
    // 어른이 되어 동호회에서 시작한 사람(clubSport)은 학교 때 뛴 적이 없다
    condition: Object.assign({}, FREE, { anyOf: ADULT.map(a => a.flags ? { gender: 'm', flags: { has: ['served', 'sport'], not: ['clubSport'] } } : { gender: 'f', flags: { has: ['sport'], not: ['clubSport'] } }) }),
    text: '학교 다닐 때 뛰던 종목의 동호회 대회에 심판 보조로 나갔다. 진행자가 늦자 누군가 내게 마이크를 쥐여 주었다. "그냥 보이는 대로 말하면 돼요."',
    choices: [
      { label: '보이는 대로 말한다', check: { id: 'check_sc_net',
          onSuccess: Object.assign({ result: '그만둔 뒤로 처음 경기장이 무섭지 않았다. 영상을 본 인터넷 중계팀이 다음 주에도 와 달라고 했다.' }, rookie('school')),
          onFail: { effects: { mental: -1 }, result: '"아… 네… 좋습니다"를 열아홉 번 했다. 진행자가 뛰어 들어왔다.' } } },
      { label: '마이크를 넘기고 같이 뛴다', effects: { health: 3, bond: 2 }, result: '20분 만에 숨이 찼다. 몸은 자리를 기억했고 다리는 기억하지 못했다.' }
    ] });
  E.push({ id: 'sc_in_coach', title: '중계석에서 온 전화', ageMin: 38, ageMax: 62, route: ['sports'], weight: 14, once: true,
    condition: { pro: { field: 'sports', stage: ['coach', 'manager'] }, stageYears: { min: 3 }, flags: { not: ['inService', 'unknown'] } },
    text: '방송국에서 전화가 왔다. "경기 중에 작전판 앞에서 하시는 말씀을 시청자들도 들었으면 해서요." 벤치를 떠나 중계석으로 오라는 이야기였다.',
    choices: [
      { label: '중계석으로 간다', check: { id: 'check_caster',
          onSuccess: { proStage: 'caster', setFlag: { scFrom: 'coach' }, effects: { fame: 5, mental: 2 }, result: '늘 올려다보던 유리창 안에 앉았다. 벤치가 생각보다 작았다.' },
          onFail: { effects: { mental: -1 }, result: '시험 중계에서 자꾸 선수 이름을 부르며 화를 냈다. 벤치로 돌아왔다.' } } },
      { label: '쉬는 날 한 경기만 해 본다', effects: { fame: 2, social: 1 }, result: '위에서 보니 우리 팀의 빈 곳이 다 보였다. 다음 날 훈련이 길어졌다.' },
      { label: '벤치에 남는다', effects: { bond: 3, mental: 1 }, result: '선수들은 모르는 척했지만 그날따라 다들 인사가 컸다.' }
    ] });

  // ── 인터넷 중계: 3년마다 정규 중계석의 기회가 온다 ──
  E.push({ id: 'sc_break', title: '정규 중계석', ageMin: 20, ageMax: 68, route: ['sports'], forced: true, weight: 1, once: false,
    condition: Object.assign({}, CASTER, { ageReached: 'breakAt', flags: { has: ['unknown'], not: ['inService'] } }),
    text: ['방송국 해설위원 한 명이 시즌 도중 자리를 비웠다. 대신할 사람을 찾는다는 연락이 인터넷 중계팀까지 왔다. 시험 중계는 한 경기였다.',
      '다시 빈자리가 났다. 담당자는 지난번 시험 중계를 기억하고 있었다. "그때보다 얼마나 짧아졌는지 들어 볼게요."',
      '이번에는 내가 먼저 지원서를 냈다. 경력란에 적을 경기가 어느새 수백 경기였다.'],
    choices: [
      { label: '한 경기에 모두 건다', setFlagAge: AGAIN, check: { id: 'check_caster',
          onSuccess: { setFlag: { unknown: false }, effects: { fame: 10, mental: 6 }, milestone: { icon: '🎙️', text: '정규 중계석에 앉았다' }, result: '경기가 끝나고 캐스터가 말했다. "내일도 같은 시간이에요." 헤드셋을 벗는 것을 잊고 한참 앉아 있었다.' },
          onFail: { effects: { mental: -3 }, result: '선수 출신 해설위원이 뽑혔다. 집에 와서 그 경기를 처음부터 다시 봤다.' } } },
      { label: '인터넷 중계를 더 늘린다 (400만원)', setFlagAge: AGAIN, effects: { money: 400, social: 2, health: -1 }, result: '고등학교 대회까지 맡아 한 달에 서른 경기를 했다. 꿈에서도 점수를 불렀다.' },
      { label: '여기까지 하고 다른 일을 찾는다', changeRoute: 'survival', setFlag: { unknown: false }, effects: { mental: -2 }, result: '마지막 중계를 마치고 시청자 이름을 하나씩 불렀다. 다 부를 수 있는 숫자였다.' }
    ] });

  // ── 공통. KNOWN: 정규 중계석에 앉은 뒤에만 ──
  const KNOWN = ['sc_owner', 'sc_finals', 'sc_game_voice', 'sc_anniversary', 'sc_old_stadium', 'sc_father_son'];
  const add = (id, title, ageMin, ageMax, weight, text, choices, cond, forced) => E.push({ id, title, ageMin, ageMax, route: ['sports'], weight, forced: !!forced, once: true, text, choices,
    condition: Object.assign({}, CASTER, { flags: { not: KNOWN.includes(id) ? ['inService', 'unknown'] : ['inService'] } }, cond) });

  add('sc_off_record', '경기 두 시간 전', 22, 62, 15,
    '경기 전에 감독을 만났다. 이야기를 나누다 감독이 목소리를 낮췄다. "오늘 주전 한 명 빼요. 이건 방송에서는 좀." 중계가 시작되자 캐스터가 물었다. "오늘 변수가 있을까요?"', [
      { label: '약속을 지킨다', effects: { social: 3, bond: 2 }, result: '"지켜보시죠"라고만 했다. 감독은 그 뒤로 내게 더 많은 것을 말해 주었고, 나는 더 많은 것을 말하지 못했다.' },
      { label: '말하지 않고도 알 수 있게 힌트를 준다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 4, social: 1 }, result: '"벤치를 한번 봐 주시면 재미있을 겁니다." 카메라가 벤치를 비췄다. 감독도 웃었다.' },
          onFail: { effects: { bond: -3, mental: -1 }, result: '힌트가 너무 쉬웠다. 다음 경기 전, 감독은 날씨 이야기만 했다.' } } },
      { label: '아예 사전 만남을 하지 않기로 한다', effects: { study: 2, social: -1 }, result: '아는 것이 줄자 보는 것이 늘었다. 경기만 보고 말하는 해설이 되었다.' }
    ]);
  add('sc_name', '이름 부르는 법', 21, 58, 13,
    '새로 온 외국인 선수의 이름을 방송마다 다르게 불렀다. 우리는 세 번째 방법으로 부르고 있었다. 선수가 통역에게 물었다고 한다. "저 사람은 누구를 부르는 거예요?"', [
      { label: '직접 찾아가 발음을 배운다', effects: { bond: 3, social: 2 }, result: '선수가 내 입 모양을 보며 다섯 번 고쳐 주었다. 그날 중계에서 이름을 부르자 관중석의 가족이 손을 흔들었다.' },
      { label: '통역에게 녹음을 부탁한다', effects: { study: 2 }, result: '"그런데 사실 저도 헷갈려요"라는 말이 녹음 끝에 붙어 있었다.' },
      { label: '선수가 좋아하는 별명을 묻는다', effects: { fame: 2, bond: 2 }, result: '어린 시절 할머니가 부르던 별명이라고 했다. 한 달 뒤 경기장에 그 별명이 적힌 종이가 가득했다.' }
    ]);
  add('sc_radio', '그림을 말로', 22, 64, 13,
    '라디오 중계를 맡았다. 첫 5분 동안 나는 "저기 보시면"을 여섯 번 말했다. 아무도 저기를 볼 수 없었다.', [
      { label: '눈을 감고 듣는 연습을 한다', effects: { sense: 3, study: 1 }, result: '공이 왼쪽에 있는지, 해가 지고 있는지, 관중이 일어섰는지. 말할 것이 이렇게 많은 줄 몰랐다.' },
      { label: '경기장의 냄새와 바람까지 말한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 4, sense: 2 }, result: '"지금 오징어 굽는 냄새가 올라옵니다." 그날 경기장에 오징어를 사러 온 사람이 있었다고 한다.' },
          onFail: { effects: { mental: -1 }, result: '바람을 설명하는 사이에 점수가 났다. 청취자들은 바람의 방향만 알았다.' } } },
      { label: '텔레비전 중계에만 집중한다', effects: { mental: 2 }, result: '"저기 보시면"을 마음껏 말했다. 저기가 보인다는 것은 고마운 일이었다.' }
    ]);
  add('sc_dialect', '사투리', 21, 48, 12,
    '방송국에서 사투리를 고쳐 달라고 했다. 평소에는 괜찮은데 점수가 나면 고향 말이 튀어나왔다. 이번 시즌에는 점수가 많이 났다.', [
      { label: '발음 수업을 받는다 (80만원)', effects: { money: -80, social: 2 }, result: '석 달 만에 평소 말투가 깨끗해졌다. 점수가 나면 여전히 고향에 있었다.' },
      { label: '"이게 제 목소리입니다"라고 한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 5, mental: 3 }, result: '고향 사투리로 외친 한마디가 응원가가 되었다. 방송국은 다음 시즌 홍보 영상에 그 목소리를 썼다.' },
          onFail: { effects: { mental: -2 }, result: '"개성은 좋은데 자막이 필요해서요." 정말로 자막이 달렸다.' } } },
      { label: '점수가 날 때는 말을 아낀다', effects: { sense: 2 }, result: '관중의 함성이 그대로 나갔다. 조용한 것이 제일 잘 들린다는 걸 배웠다.' }
    ], { region: ['metro', 'rural'] });
  add('sc_undrafted', '불리지 않은 이름', 23, 60, 18,
    '신인 드래프트 중계를 했다. 마지막 순서가 끝나고 카메라가 꺼졌다. 객석에 한 아이가 그대로 앉아 있었다. 끝까지 이름이 불리지 않은 아이였다. 무릎 위에 새 양복 상의가 접혀 있었다.', [
      { label: '내려가서 이름을 묻고 공책에 적는다', setFlagAge: { undrafted: 5 }, effects: { bond: 4 }, result: '"제 이름을 왜요?" "언젠가 중계할 때 틀리면 안 되니까." 아이가 처음으로 웃었다.' },
      { label: '아는 실업팀에 연락해 준다', check: { id: 'check_cast',
          onSuccess: { setFlagAge: { undrafted: 5 }, effects: { bond: 4, social: 2 }, result: '입단 테스트 날짜가 잡혔다. 아이는 새 양복 대신 헌 운동화를 들고 갔다. 나는 그 이름을 공책에 적어 두었다.' },
          onFail: { effects: { mental: -2 }, result: '세 곳 모두 자리가 없다고 했다. 아이에게 전할 말을 고르는 데 하루가 걸렸다.' } } },
      { label: '조용히 불을 하나 남겨 두라고 부탁한다', effects: { mental: 1, bond: 1 }, result: '아이는 20분을 더 앉아 있다가 나갔다. 의자를 제자리에 밀어 넣고 갔다.' }
    ]);
  add('sc_undrafted_back', '그 이름', 28, 68, 50,
    '경기 후반, 교체 선수가 들어왔다. 신고 선수로 시작해 오늘이 첫 경기라고 했다. 화면에 뜬 이름이 낯익었다. 오래전 공책에 적어 둔 이름이었다.', [
      { label: '또박또박 이름을 부른다', effects: { mental: 5, fame: 3 }, milestone: { icon: '📓', text: '이름이 불리지 않던 아이의 첫 경기를 중계했다' }, result: '한 글자도 틀리지 않았다. 경기가 끝나고 선수가 중계석을 올려다보며 손을 들었다.' },
      { label: '그날의 이야기를 시청자에게 들려준다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 6, bond: 3 }, result: '접힌 양복 상의 이야기를 했다. 다음 경기부터 그 이름이 적힌 종이가 객석에 보였다.' },
          onFail: { effects: { mental: 2 }, result: '목이 메어 말이 끊겼다. 캐스터가 광고를 불러 주었다.' } } },
      { label: '경기가 끝나고 공책을 보여 준다', effects: { bond: 6 }, result: '선수는 자기 이름 옆의 날짜를 한참 보았다. "저도 그날 안 잊었어요."' }
    ], { ageReached: 'undrafted' });
  add('sc_limp', '절뚝이는 걸음', 22, 60, 16,
    '한 선수가 왼발을 아주 조금 끌고 있었다. 벤치는 모르는 것 같았다. 선수는 나와 눈이 마주치자 고개를 저었다. 계약이 걸린 시즌이었다.', [
      { label: '방송에서 걸음을 짚는다', effects: { fame: 3, bond: -2, mental: 1 }, result: '다음 날 검사에서 이상이 나왔다. 선수는 한 달을 쉬었고 나를 피했다. 시즌이 끝나고 "그때 고마웠다"는 문자가 왔다.' },
      { label: '쉬는 시간에 팀 트레이너에게 알린다', check: { id: 'check_cast',
          onSuccess: { effects: { bond: 4, mental: 2 }, result: '"컨디션 조절"이라는 이유로 조용히 교체되었다. 아무도 몰랐고, 그래서 다행이었다.' },
          onFail: { effects: { mental: -2 }, result: '"본인이 괜찮다고 했어요." 트레이너는 바빴고 선수는 끝까지 뛰었다.' } } },
      { label: '못 본 것으로 한다', setFlagAge: { limpAt: 3 }, effects: { mental: -3 }, result: '"오늘 움직임이 좋네요"라고 말했다. 말하고 나서 물을 마셨다.' }
    ]);
  add('sc_limp_after', '그날의 무릎', 25, 66, 50,
    '그때 걸음을 끌던 선수가 일찍 은퇴했다. 은퇴 기사에 이렇게 적혀 있었다. "그날 멈췄어야 했다." 그날은 내가 중계한 날이었다.', [
      { label: '찾아가서 그날 보았다고 말한다', effects: { bond: 3, mental: 3 }, result: '"저도 해설님이 보신 거 알았어요." 한참 뒤에 덧붙였다. "제가 고개를 저었잖아요." 둘이 식은 커피를 다 마셨다.' },
      { label: '부상을 말할 수 있는 기준을 만들자고 한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 4, social: 3, mental: 2 }, milestone: { icon: '🩹', text: '중계 중 부상 알림 기준을 함께 만들었다' }, result: '중계석에서 의무팀으로 바로 연결되는 전화가 생겼다. 첫해에 아홉 번 울렸다.' },
          onFail: { effects: { mental: -2 }, result: '회의에서는 좋은 이야기라고 했다. 회의록에는 "추후 논의"라고 적혔다.' } } },
      { label: '그 경기 영상을 다시 본다', effects: { mental: -3, study: 2 }, result: '"움직임이 좋네요." 내 목소리였다. 그 뒤로 나는 공보다 발을 먼저 보게 되었다.' }
    ], { ageReached: 'limpAt' });
  add('sc_empty', '관중 312명', 22, 62, 14,
    '최하위가 정해진 두 팀의 시즌 마지막 경기였다. 관중은 312명, 시청률은 소수점 아래였다. 제작진이 말했다. "오늘은 편하게 하시죠."', [
      { label: '결승전처럼 준비한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, mental: 3 }, result: '은퇴를 앞둔 선수와 첫 경기인 선수가 한 화면에 있었다. 그 장면을 말한 사람은 나뿐이었다.' },
          onFail: { effects: { mental: 1, health: -1 }, result: '자료 마흔 장을 준비했다. 경기가 40분 일찍 끝난 것처럼 느껴졌다.' } } },
      { label: '관중 한 사람 한 사람을 이야기한다', effects: { sense: 3, bond: 1 }, result: '맨 윗줄에서 도시락을 먹는 부부, 혼자 북을 치는 아저씨. 312명은 이야기하기에 딱 좋은 숫자였다.' },
      { label: '정말 편하게 한다', effects: { mental: 2 }, result: '캐스터와 둘이 저녁 메뉴를 정했다. 나중에 보니 그 부분이 제일 많이 재생되었다.' }
    ]);
  add('sc_percent', '97퍼센트', 24, 64, 13,
    '화면 구석에 승리 확률이 뜨기 시작했다. 97퍼센트. 캐스터가 물었다. "이 정도면 거의 끝난 거죠?" 나는 지고 있는 쪽 벤치를 보고 있었다.', [
      { label: '"3퍼센트가 남았습니다"라고 말한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 5, mental: 2 }, result: '3퍼센트가 이겼다. 그날 이후 그 숫자가 뜨면 사람들이 내 이름을 먼저 쳤다.' },
          onFail: { effects: { fame: 1 }, result: '97퍼센트가 이겼다. 대개는 그런 법이었다.' } } },
      { label: '그 숫자가 어떻게 나오는지 설명한다', effects: { study: 3, fame: 1 }, result: '"비슷한 경기 백 번 중 아흔일곱 번"이라고 풀었다. 오늘이 그 백 번 중 하나라는 것도 말했다.' },
      { label: '숫자를 가리고 중계하자고 제안한다', effects: { social: 2, mental: 1 }, result: '한 경기만 해 보기로 했다. 시청자들이 그날은 끝까지 채널을 돌리지 않았다.' }
    ]);
  add('sc_biased', '한쪽만 응원하는 중계', 22, 52, 13,
    '한 팀의 팬만 듣는 중계를 맡아 달라고 했다. 요청서 첫 줄에는 "공정하지 않게 부탁드립니다"라고 적혀 있었다.', [
      { label: '목이 쉬도록 편을 든다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 5, mental: 2, health: -1 }, result: '상대의 득점에는 "네, 뭐"라고만 했다. 팬들이 그 두 글자로 옷을 만들었다.' },
          onFail: { effects: { mental: -2 }, result: '상대의 멋진 장면에서 나도 모르게 "와"라고 했다. 채팅창이 얼어붙었다.' } } },
      { label: '상대 팀 해설과 나란히 앉자고 한다', effects: { bond: 3, fame: 3 }, result: '둘이 세 시간 동안 다투었다. 경기가 끝나고 같이 국밥을 먹는 장면까지 방송되었다.' },
      { label: '정중히 거절한다', effects: { mental: 2 }, result: '평생 공평해지려고 애썼는데 갑자기 풀려니 잘 되지 않았다. 집에서는 마음껏 편을 들었다.' }
    ]);
  add('sc_girls_final', '중계가 없는 결승', 24, 62, 14,
    '여고부 전국 결승이 열리는 날이었다. 중계는 없었다. 선수들의 가족이 휴대폰을 들고 서로 다른 각도에서 찍고 있었다.', [
      { label: '내 휴대폰을 세워 놓고 중계한다', effects: { bond: 4, fame: 3 }, milestone: { icon: '📱', text: '중계가 없던 전국 결승을 혼자 중계했다' }, result: '시청자 900명이 모였다. 선수들은 자기 이름이 해설 속에 나오는 것을 처음 들었다고 했다.' },
      { label: '방송국에 편성을 요청한다', check: { id: 'check_cast',
          onSuccess: { effects: { social: 3, bond: 3 }, result: '이듬해부터 결승 한 경기가 편성되었다. 첫해 시청률이 같은 시간대 재방송보다 높았다.' },
          onFail: { effects: { mental: -1, bond: 1 }, result: '"수요가 있을까요?" 가족들이 찍은 영상의 조회수를 모아 다시 보내기로 했다.' } } },
      { label: '관중석에서 손뼉을 친다', effects: { mental: 3, health: 1 }, result: '마이크 없이 보는 경기는 오랜만이었다. 손바닥이 빨개졌다.' }
    ]);
  add('sc_toilet', '네 시간 십이 분', 24, 66, 12,
    '경기가 끝날 줄을 몰랐다. 네 시간째였다. 시작 전에 마신 커피 두 잔이 생각났다. 광고는 60초, 화장실까지는 왕복 80초였다.', [
      { label: '뛴다', check: { id: 'check_live',
          onSuccess: { effects: { mental: 3, health: 1 }, result: '58초. 개인 기록이었다. 숨을 고르며 말했다. "네, 지금 선수들도 지쳤을 겁니다."' },
          onFail: { effects: { fame: 2, mental: -1 }, result: '캐스터가 20초 동안 혼자 말했다. "해설위원께서 깊이 생각 중이십니다."' } } },
      { label: '참는다', effects: { health: -1, study: 1 }, result: '그날의 해설은 유난히 짧고 정확했다는 평을 받았다.' },
      { label: '다음부터 커피를 끊는다', effects: { health: 3, mental: -1 }, result: '경기 전 커피 대신 사탕 하나. 20년 동안 지킨 유일한 결심이 되었다.' }
    ]);
  add('sc_road', '출장 지도', 23, 60, 12,
    '한 해의 절반을 전국의 경기장에서 보냈다. 숙소는 달라도 천장은 비슷했다. 가방 주머니에서 도시마다 다른 식당 영수증이 쏟아졌다.', [
      { label: '경기장 근처 밥집 지도를 만들어 올린다', effects: { fame: 3, social: 2 }, result: '해설보다 지도가 더 유명해졌다. "국밥집 추천하신 분 맞죠?"' },
      { label: '매일 저녁 집에 전화한다', effects: { bond: 5 }, result: '할 말이 없는 날은 점심 메뉴를 말했다. 끊고 나면 그 방이 조금 덜 비어 있었다.' },
      { label: '아침마다 낯선 동네를 달린다', effects: { health: 4 }, result: '강이 있는 도시는 달리기 좋았다. 길을 잃은 덕에 시장도 세 곳 알게 되었다.' }
    ]);
  add('sc_umpire', '심판의 문자', 26, 62, 13,
    '느린 화면으로 보니 오심이었다. 나는 본 대로 말했다. 다음 날 그 심판에게서 문자가 왔다. "맞습니다. 제가 틀렸습니다. 다만 저는 그걸 한 번, 0.3초 동안 봅니다."', [
      { label: '다음 중계에서 그 0.3초를 보여 준다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, bond: 3 }, result: '같은 장면을 느리게 하지 않고 한 번만 틀었다. 채팅창의 답이 반으로 갈렸다.' },
          onFail: { effects: { mental: -1 }, result: '설명하는 사이에 또 애매한 장면이 나왔다. 그날은 나도 틀렸다.' } } },
      { label: '심판 교육장에 가서 직접 서 본다', effects: { study: 2, health: 1, social: 2 }, result: '열 번 중 네 번을 틀렸다. 그 뒤로 "명백한"이라는 말을 쓰지 않았다.' },
      { label: '"말할 것은 말해야 합니다"라고 답한다', effects: { mental: 1, fame: 2 }, result: '"그럼요. 그러셔야죠." 둘 다 자기 일을 하고 있었다.' }
    ]);
  add('sc_local', '조기회 결승전', 26, 64, 12,
    '동네 조기회 회장님이 결승전 해설을 부탁했다. 평균 나이 쉰여섯. 출전 선수 중에는 우리 동네 치과 원장님과 두부 가게 사장님이 있었다.', [
      { label: '국가대표 경기처럼 해설한다', check: { id: 'check_talk',
          onSuccess: { effects: { bond: 5, mental: 4 }, result: '"두부 사장님, 오늘 판단이 단단합니다!" 우승 팀은 그 영상을 가게마다 틀어 놓았다.' },
          onFail: { effects: { bond: 3 }, result: '너무 정확하게 지적했다. 치과 예약이 이상하게 두 달 밀렸다.' } } },
      { label: '마이크를 놓고 선수로 뛴다', effects: { health: 2, bond: 3 }, result: '말로는 늘 되던 것이 몸으로는 되지 않았다. 다음 날 계단을 옆으로 내려왔다.' },
      { label: '음료수를 보내고 쉰다', effects: { money: -5, mental: 2 }, result: '경기 결과를 단체 대화방 사진 이백 장으로 알았다.' }
    ]);
  add('sc_owner', '모기업의 부탁', 28, 62, 14,
    '중계를 맡은 방송국의 모회사가 구단을 가지고 있었다. 회의가 끝나고 누군가 따라 나와 말했다. "우리 팀 이야기는 조금만 부드럽게요. 다들 식구잖아요."', [
      { label: '하던 대로 한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 5, mental: 3 }, result: '그 팀 감독이 먼저 말했다. "쓴소리가 제일 도움이 됩니다." 아무도 더 따라 나오지 않았다.' },
          onFail: { effects: { money: -400, mental: -1, fame: 2 }, result: '다음 달 배정된 경기가 절반으로 줄었다. 이유를 말해 준 사람은 없었다.' } } },
      { label: '다른 구단 경기만 맡겠다고 한다', effects: { mental: 2, money: -100 }, result: '이동 거리가 늘고 마음은 가벼워졌다. 그 팀 이야기는 집에서만 했다.' },
      { label: '부드럽게 말한다', effects: { money: 300, mental: -4, fame: -2 }, result: '"아쉽지만 좋은 시도였습니다"를 아홉 번 말했다. 시청자들은 세고 있었다.' }
    ]);
  add('sc_finals', '아무 말도 하지 않은 11초', 27, 64, 14,
    '국제 대회 결승. 마지막 순간 대표팀이 이겼다. 캐스터가 나를 보았다. 머릿속에 준비한 문장이 있었다. 화면에는 선수가 바닥에 엎드려 울고 있었다.', [
      { label: '준비한 문장을 말한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 8, mental: 4 }, milestone: { icon: '🥇', text: '온 국민이 본 우승의 순간을 해설했다' }, result: '짧은 문장이었다. 다음 날 신문의 제목이 되었고, 나는 그 문장을 다시 쓰지 않았다.' },
          onFail: { effects: { fame: 2, mental: -2 }, result: '문장의 가운데에서 목소리가 갈라졌다. 어떤 사람들은 그게 더 좋았다고 했다.' } } },
      { label: '아무 말도 하지 않는다', effects: { fame: 5, sense: 3, mental: 3 }, milestone: { icon: '🥇', text: '우승의 순간에 말을 아꼈다' }, result: '11초 동안 선수의 울음과 함성만 나갔다. 내가 한 가장 긴 해설이었다.' },
      { label: '선수 한 명 한 명의 이름을 부른다', effects: { bond: 4, fame: 4 }, milestone: { icon: '🥇', text: '우승한 선수들의 이름을 모두 불렀다' }, result: '벤치에만 있던 선수의 이름까지 불렀다. 그 선수의 할머니가 방송국에 떡을 보냈다.' }
    ]);
  add('sc_game_voice', '3천 명의 이름', 28, 58, 12,
    '스포츠 게임에 들어갈 해설을 녹음했다. 선수 이름만 3천 개였다. 이름마다 "기쁘게, 보통으로, 아쉽게" 세 번씩 불러야 했다.', [
      { label: '9천 번을 모두 부른다 (900만원)', effects: { money: 900, health: -2, fame: 2 }, result: '7,200번째쯤부터 모든 이름이 아쉽게 들렸다. 녹음 감독은 그게 더 진짜 같다고 했다.' },
      { label: '은퇴한 선수들도 넣자고 제안한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 700, bond: 4, fame: 2 }, result: '"추억의 팀"이 생겼다. 옛 선수들이 아이들에게 처음으로 자기 이름이 나오는 게임을 보여 주었다.' },
          onFail: { effects: { money: 600, mental: -1 }, result: '"일정이 빠듯해서요." 내 목록에는 이름 서른 개가 남았다.' } } },
      { label: '목을 생각해 거절한다', effects: { health: 2, mental: 1 }, result: '후배가 대신 녹음했다. 게임을 켜니 후배가 아주 아쉽게 이름을 부르고 있었다.' }
    ]);
  add('sc_anniversary', '결혼기념일과 7차전', 27, 60, 30,
    '우승이 걸린 마지막 경기가 결혼기념일에 잡혔다. 작년에도 그랬다. 재작년에는 생일이었다.', [
      { label: '경기장으로 초대한다', effects: { bond: 5, mental: 2 }, result: '제일 좋은 자리를 구했다. 배우자는 경기 대신 유리창 안의 나를 보았다고 했다. "일하는 얼굴 처음 봤네."' },
      { label: '중계를 바꾸고 저녁을 먹는다', effects: { bond: 6, fame: -2 }, result: '식당의 모든 손님이 경기를 보고 있었다. 우리 둘만 서로를 보았다. 가끔 나도 화면을 보았다.' },
      { label: '"내년엔 꼭"이라고 한다', effects: { fame: 3, bond: -4 }, result: '역사에 남을 경기였다. 집에 오니 케이크가 한 조각만 남아 있었다.' }
    ], { flags: { has: ['married'], not: ['inService', 'unknown'] } });
  add('sc_kid_rival', '다른 팀을 응원하는 아이', 28, 58, 40,
    '아이가 응원하는 팀이 생겼다. 하필 내가 어제 중계에서 "수비가 허술하다"고 말한 팀이었다. 아이는 아침부터 나와 말을 하지 않았다.', [
      { label: '아이에게 반론을 듣는다', effects: { bond: 5, study: 1 }, result: '아이가 그림을 그려 가며 설명했다. 세 가지 중 하나는 정말 내가 놓친 것이었다. 다음 중계에서 정정했다.' },
      { label: '그 팀의 경기를 함께 보러 간다', effects: { bond: 6, money: -10 }, result: '나란히 앉아 같은 모자를 썼다. 그 팀은 졌고 수비는 정말 허술했다. 그 말은 하지 않았다.' },
      { label: '일과 응원은 다르다고 가르친다', effects: { bond: 1, mental: 1 }, result: '아이가 고개를 끄덕이고 말했다. "그럼 집에서는 우리 편 해."' }
    ], { kidAge: [6, 15] });
  add('sc_released', '방출된 후배의 전화', 30, 62, 14,
    '밤늦게 전화가 왔다. 시즌이 끝나고 팀을 나온 선수였다. 스물일곱이었다. "해설은 어떻게 하는 거예요?" 다음 말까지 한참 걸렸다. "사실 뭘 해야 할지 모르겠어요."', [
      { label: '만나서 밥을 먹으며 듣는다', effects: { bond: 5, money: -5 }, result: '세 시간 동안 경기 이야기는 한마디도 하지 않았다. 헤어질 때 후배가 말했다. "밥이 오랜만에 맛있었어요."' },
      { label: '은퇴 선수 취업 과정을 함께 알아본다', effects: { social: 3, bond: 3 }, result: '지도자, 트레이너, 전력 분석. 종이 한 장이 칸으로 채워졌다. 후배는 맨 아래 빈칸에 "빵"이라고 적었다. 지금 빵집을 한다.' },
      { label: '중계 자료 만드는 일을 맡겨 본다', check: { id: 'check_cast_read',
          onSuccess: { effects: { bond: 4, fame: 2 }, result: '선수만 볼 수 있는 것을 적어 왔다. 그해 내 해설이 부쩍 좋아졌다는 말을 들었다. 내 공이 아니었다.' },
          onFail: { effects: { bond: 2, mental: -1 }, result: '후배는 한 달 만에 그만두었다. 경기를 보는 것이 아직 힘들다고 했다.' } } }
    ]);
  add('sc_auto_judge', '기계가 부르는 판정', 34, 66, 12,
    '판정의 일부를 기계가 하게 되었다. 애매한 장면이 사라졌고, 애매한 장면을 설명하던 내 말도 절반쯤 사라졌다.', [
      { label: '남은 절반을 더 깊이 준비한다', effects: { study: 3, fame: 1 }, result: '판정 대신 선택을 이야기했다. 왜 거기로 갔는지는 기계가 알려 주지 않았다.' },
      { label: '기계의 기준을 공부해 알려 준다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, study: 2 }, result: '경계선이 몇 센티미터인지, 왜 그렇게 정했는지. 선수들도 그 방송을 보고 배웠다고 했다.' },
          onFail: { effects: { mental: -1 }, result: '설명서가 140쪽이었다. 139쪽에서 기준이 바뀌었다.' } } },
      { label: '심판들의 이야기를 들려준다', effects: { bond: 3, sense: 2 }, result: '평생 욕을 먹던 사람들의 이야기였다. 한 심판이 말했다. "이제 조용해서 좀 심심합니다."' }
    ]);
  add('sc_my_days', '"우리 때는"', 42, 64, 15,
    '내 입에서 "예전에는"이라는 말이 나올 때마다 채팅창에 시계 그림이 올라왔다. 오늘은 열여덟 개였다.', [
      { label: '시계가 뜰 때마다 요즘 선수의 장점을 말한다', effects: { fame: 4, social: 2 }, result: '시계가 줄었다. 마지막 경기에서는 시청자들이 일부러 시계를 보내 장점을 들었다.' },
      { label: '젊은 해설과 짝을 이룬다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 5, bond: 3 }, result: '"선배님 때는 공이 나무였죠?" "가죽이었다, 이 사람아." 그 조합이 몇 년을 갔다.' },
          onFail: { effects: { mental: -2 }, result: '서로 예의를 지키느라 세 시간이 조용했다.' } } },
      { label: '옛이야기만 모은 방송을 따로 만든다', effects: { mental: 3, bond: 2 }, result: '시계를 찬 사람들이 모였다. 다들 예전에는 어땠는지 하고 싶은 말이 많았다.' }
    ]);
  add('sc_old_stadium', '철거되는 경기장', 44, 66, 14,
    '가장 오래된 경기장의 마지막 경기를 맡았다. 중계석 벽에 여러 해 동안의 해설위원들이 연필로 적어 둔 낙서가 있었다. "여기 겨울에 추움." "의자 조심."', [
      { label: '낙서를 하나씩 읽어 준다', effects: { sense: 3, fame: 4, mental: 2 }, result: '마지막 10분을 낙서로 채웠다. 관중들이 휴대폰 불빛을 켰다. 의자는 끝까지 삐걱거렸다.' },
      { label: '맨 아래에 한 줄을 보탠다', effects: { mental: 4 }, result: '"마지막 날, 안 추웠음." 벽의 그 부분만 떼어 박물관에 갔다.' },
      { label: '관중의 첫 기억을 모아 들려준다', check: { id: 'check_cast',
          onSuccess: { effects: { bond: 5, fame: 4 }, result: '"할아버지 어깨 위에서 봤어요"가 제일 많았다. 어깨를 내주던 할아버지도 한 분 전화를 걸었다.' },
          onFail: { effects: { bond: 2 }, result: '사연이 4천 통이 왔다. 다 읽지 못한 것이 오래 마음에 남았다.' } } }
    ]);
  add('sc_numbers', '8번인지 3번인지', 50, 66, 15,
    '멀리 있는 선수의 등번호가 8인지 3인지 보이지 않았다. 달리는 모습으로 3번이라고 생각했다. 맞았다. 다음은 자신이 없었다.', [
      { label: '안경을 맞추고 화면을 하나 더 놓는다 (60만원)', effects: { money: -60, mental: 2, health: 1 }, result: '세상이 또렷했다. 이제 보니 중계석 유리가 꽤 더러웠다.' },
      { label: '달리는 모습으로 모두 외운다', check: { id: 'check_cast_read',
          onSuccess: { effects: { study: 3, fame: 3 }, result: '번호가 안 보여도 어깨로, 발끝으로 알았다. 선수가 다친 것도 남들보다 먼저 알아보았다.' },
          onFail: { effects: { mental: -2 }, result: '쌍둥이 형제가 같은 팀에 있다는 것을 잊고 있었다.' } } },
      { label: '캐스터에게 솔직히 부탁한다', effects: { bond: 4 }, result: '캐스터가 책상을 한 번 두드리면 3번, 두 번 두드리면 8번. 둘만 아는 신호가 또 하나 늘었다.' }
    ]);
  add('sc_father_son', '같은 성, 같은 버릇', 46, 67, 16,
    '새로 올라온 신인이 공을 기다리며 왼쪽 어깨를 두 번 털었다. 나는 그 버릇을 알고 있었다. 20년 전에 내가 중계하던 선수의 버릇이었다. 명단을 보니 성이 같았다.', [
      { label: '"이 장면, 예전에도 본 적이 있습니다"라고 말한다', effects: { fame: 5, sense: 2, mental: 3 }, result: '예전 영상과 나란히 나갔다. 같은 어깨, 같은 두 번. 두 사람을 다 중계한 해설은 나뿐이었다.' },
      { label: '이름으로만 불러 준다', effects: { bond: 5 }, result: '누구의 아들이라는 말을 한 번도 하지 않았다. 시즌이 끝나고 신인이 와서 고맙다고 했다.' },
      { label: '옛 선수에게 전화를 건다', effects: { bond: 4, mental: 2 }, result: '"텔레비전 소리를 꺼 놓고 봐요. 떨려서." 그날은 전화기로 그 한 사람에게만 중계를 해 주었다.' }
    ], { stageYears: { min: 20 } });
  // 일은 70세에 끝난다 (data/career.js survivalUntil) → 그 직전 해에 반드시
  add('sc_last', '마지막 경기', 69, 69, 1,
    '마지막으로 맡은 경기였다. 특별한 경기는 아니었다. 중간 순위 두 팀의 평일 저녁 경기. 헤드셋의 귀덮개가 내 귀 모양으로 닳아 있었다.', [
      { label: '평소와 똑같이 한다', effects: { mental: 5 }, milestone: { icon: '🎙️', text: '평소와 똑같이 마지막 경기를 해설했다' }, result: '"오늘도 수고하셨습니다." 늘 하던 말로 끝났다. 헤드셋을 벗자 경기장 소리가 유리창 너머에서 그대로 들려왔다.' },
      { label: '마지막 5분을 후배에게 넘긴다', effects: { bond: 5, mental: 3 }, milestone: { icon: '🎙️', text: '마지막 5분을 후배에게 넘겼다' }, result: '옆에서 듣는 중계는 처음이었다. 내 말버릇이 두 개 들렸다.' },
      { label: '경기장으로 내려가서 본다', effects: { health: 1, mental: 5, bond: 2 }, milestone: { icon: '🎙️', text: '경기장에 내려가 마지막 경기를 마쳤다' }, result: '가까이서 보니 선수들은 생각보다 컸고 생각보다 어렸다. 관중 한 명이 자리를 비켜 주며 말했다. "여기 앉아서 보세요."' }
    ], null, true);

  // ── 종목마다 하나 ──
  const sport = (s, ...a) => add(...a, { flagIs: { sport: s } });
  sport('soccer', 'sc_sp_soccer', '영 대 영', 22, 62, 20,
    '90분 동안 한 골도 나지 않았다. 유효 슈팅은 두 팀을 합쳐 세 개였다. 캐스터가 물었다. "오늘 경기, 어떻게 보셨습니까?"', [
      { label: '"수비가 아름다웠습니다"라고 한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, study: 1 }, result: '막는 움직임만 모아 그려 보였다. 중앙 수비수의 아내가 남편이 처음으로 주인공이었다고 글을 남겼다.' },
          onFail: { effects: { mental: -1 }, result: '아무도 믿지 않았다. 사실 나도 조금 졸렸다.' } } },
      { label: '"솔직히 지루했습니다"라고 한다', effects: { fame: 3, social: 1 }, result: '3초 뒤 채팅창이 가장 빠르게 올라갔다. 다음 경기는 네 골이 났다.' },
      { label: '잔디 관리인을 칭찬한다', effects: { bond: 3, mental: 2 }, result: '그날 그라운드에서 제일 잘한 사람이었다. 관리인이 잔디 한 줌을 선물로 주었다.' }
    ]);
  sport('baseball', 'sc_sp_baseball', '비 오는 두 시간', 22, 62, 20,
    '6회에 비가 쏟아져 경기가 멈췄다. 방송은 멈추지 않았다. 화면에는 방수포와 빗줄기뿐이었고, 두 시간을 말로 채워야 했다.', [
      { label: '시청자의 질문을 모두 받는다', check: { id: 'check_talk',
          onSuccess: { effects: { fame: 5, social: 2 }, result: '"벤치에 있는 해바라기씨는 누가 사요?"부터 시작했다. 비가 그치자 다들 아쉬워했다.' },
          onFail: { effects: { mental: -2 }, result: '질문이 세 개 왔다. 하나는 "언제 끝나요?"였다.' } } },
      { label: '방수포를 까는 사람들을 소개한다', effects: { bond: 4, sense: 1 }, result: '열네 명의 이름을 모두 물어 왔다. 그중 한 명은 경력이 나보다 길었다.' },
      { label: '빗소리를 그대로 내보내자고 한다', effects: { mental: 3, fame: 2 }, result: '5분 동안 빗소리만 나갔다. 잠이 잘 온다며 그 부분만 찾아 듣는 사람들이 생겼다.' }
    ]);
  sport('basketball', 'sc_sp_basketball', '0.4초', 22, 62, 20,
    '남은 시간 0.4초, 1점 차. 공을 던져 넣는 순간 부저가 울렸다. 들어갔는데, 손에서 떠난 것이 먼저인지 부저가 먼저인지 아무도 몰랐다. 심판들이 화면 앞에 모였다.', [
      { label: '"들어갔습니다"라고 먼저 말한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 5, mental: 2 }, result: '손끝과 공 사이의 빈틈을 짚었다. 2분 뒤 판정도 같았다. 캐스터가 내 쪽으로 몸을 돌리고 손뼉을 쳤다.' },
          onFail: { effects: { mental: -2 }, result: '판정은 반대였다. 0.4초 차이로 말이 빨랐다.' } } },
      { label: '0.4초 동안 할 수 있는 일을 설명한다', effects: { study: 3, fame: 2 }, result: '눈 한 번 깜빡이는 시간이었다. 시청자들이 집에서 눈을 깜빡여 보았다고 했다.' },
      { label: '공을 던진 선수의 얼굴을 이야기한다', effects: { sense: 3, bond: 1 }, result: '선수는 화면을 보지 않고 천장을 보고 있었다. 결과보다 그 얼굴이 오래 기억에 남았다.' }
    ]);
  sport('volleyball', 'sc_sp_volleyball', '서른여섯 대 서른넷', 22, 62, 20,
    '25점이면 끝나는 세트가 끝나지 않았다. 30 대 30, 33 대 33. 점수판이 바뀔 때마다 내 목소리도 한 음씩 올라갔다.', [
      { label: '끝까지 함께 소리친다', check: { id: 'check_live',
          onSuccess: { effects: { fame: 5, mental: 3, health: -1 }, result: '36 대 34. 마지막 공이 떨어지는 순간의 내 목소리가 휴대폰 알림음으로 돌아다녔다.' },
          onFail: { effects: { health: -2, mental: -1 }, result: '35 대 34에서 목소리가 사라졌다. 마지막 점수는 입 모양으로만 중계했다.' } } },
      { label: '공을 건져 낸 선수만 이야기한다', effects: { bond: 3, study: 1, fame: 2 }, result: '바닥에 열한 번 몸을 던진 선수였다. 점수 칸에는 0이라고 적혀 있었다.' },
      { label: '선수들의 숨소리를 들려 달라고 한다', effects: { sense: 3 }, result: '마이크가 네트 앞으로 내려갔다. 점수보다 그 숨소리가 더 큰 이야기였다.' }
    ]);

  // ── 출신별 ──
  const from = (key, id, title, ageMin, ageMax, weight, text, choices) => add(id, title, ageMin, ageMax, weight, text, choices,
    key === 'player' ? { flags: { has: ['proPivot'], not: ['scFrom', 'inService'] } } : { flagIs: { scFrom: key } });
  // 은퇴 선수
  from('player', 'sc_pl_teammate', '"저 선수는 제가 잘 압니다"', 22, 44, 22,
    '작년까지 같은 방을 쓰던 동료가 큰 실수를 했다. 캐스터가 물었다. "함께 뛰셨는데, 어떻게 보셨나요?" 동료의 휴대폰이 어디 있는지까지 나는 알고 있었다.', [
      { label: '실수는 실수라고 말한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 5, bond: 2 }, result: '무엇이 잘못이었고 왜 그랬는지까지 말했다. 밤에 문자가 왔다. "정확해서 화도 못 내겠다."' },
          onFail: { effects: { bond: -4, mental: -2 }, result: '말이 생각보다 세게 나갔다. 동료의 결혼식 청첩장은 다른 사람에게 들었다.' } } },
      { label: '그 순간의 부담을 설명한다', effects: { bond: 4, sense: 1 }, result: '4만 명이 동시에 조용해지는 소리를 들어 본 사람만 할 수 있는 이야기였다.' },
      { label: '잠깐 말을 고른다', effects: { sense: 2, mental: -1 }, result: '2초의 침묵이 길게 느껴졌다. 캐스터가 다음 장면으로 넘겨 주었다.' }
    ]);
  from('player', 'sc_pl_body', '일어서는 버릇', 21, 48, 20,
    '중요한 순간마다 나도 모르게 의자에서 일어섰다. 오른발이 먼저 움직였다. 방송국 사람이 조심스럽게 말했다. "화면에 자꾸 배만 나와요."', [
      { label: '의자를 치우고 서서 한다', effects: { health: 3, fame: 2 }, result: '서서 하는 해설이 되었다. 세 시간을 서 있는 것쯤은 예전 일에 비하면 아무것도 아니었다.' },
      { label: '아침마다 혼자 운동장을 뛴다', effects: { health: 4, mental: 3 }, result: '이길 사람도 질 사람도 없는 달리기였다. 중계석에서 오른발이 조용해졌다.' },
      { label: '카메라를 올려 달라고 한다', effects: { social: 2, mental: 1 }, result: '"벌떡 해설"이라는 별명이 생겼다. 내가 일어서면 시청자들도 일어선다고 했다.' }
    ]);
  from('player', 'sc_pl_comeback', '한 시즌만 더', 22, 37, 18,
    '꿈에서 또 경기를 뛰었다. 깨어나니 다리가 움찔거리고 있었다. 마침 부상 선수가 많은 팀에서 농담처럼 물었다. "아직 뛸 수 있죠?"', [
      { label: '하루만 같이 훈련해 본다', effects: { mental: 4, health: -2 }, result: '40분은 예전 같았고 41분부터는 아니었다. 후배들이 박수를 쳐 주었다. 그날 밤 꿈 없이 잤다.' },
      { label: '"이제는 말로 뛰어요"라고 답한다', effects: { mental: 4, fame: 1 }, result: '말하고 나서야 정말 그렇다는 걸 알았다. 은퇴는 그날 한 번 더 했다.' },
      { label: '아무에게도 말하지 않는다', effects: { mental: -2, sense: 2 }, result: '유니폼을 꺼냈다가 다시 개어 넣었다. 조금 작아진 것 같기도 했다.' }
    ]);
  // 코치·감독
  from('coach', 'sc_co_shout', '"거기 비었잖아!"', 38, 60, 24,
    '생방송 중에 나도 모르게 소리를 질렀다. "거기 비었잖아!" 벤치에서 20년 넘게 하던 말이었다. 유리창 너머 선수는 당연히 듣지 못했다.', [
      { label: '왜 비었는지 바로 설명한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 5, study: 1 }, result: '"감독의 눈"이라는 코너가 생겼다. 소리는 여전히 질렀고, 이제는 뒤에 설명이 붙었다.' },
          onFail: { effects: { mental: -1 }, result: '설명하는 사이에 정말 그쪽으로 골이 들어갔다. 다들 나보다 더 소리를 질렀다.' } } },
      { label: '사과하고 물을 마신다', effects: { social: 2 }, result: '"죄송합니다, 제가 아직 퇴근을 못 했습니다." 그 말이 더 많이 퍼졌다.' },
      { label: '종이에 적으며 참는다', effects: { study: 2, mental: -1 }, result: '경기가 끝나고 보니 작전판이 다섯 장 그려져 있었다. 버리지 못하고 가져왔다.' }
    ]);
  from('coach', 'sc_co_pupil', '제자의 작전', 40, 66, 24,
    '내가 가르친 선수가 감독이 되어 첫 경기를 치렀다. 결정적인 순간에 예전의 내 작전이 나왔다. 그런데 조금 달랐다. 더 좋았다.', [
      { label: '"저보다 낫습니다"라고 말한다', effects: { bond: 6, mental: 4 }, result: '경기가 끝나고 제자가 중계석까지 올라왔다. 작전판을 들고 있었다. "여기, 선생님이 틀리셨던 부분이요."' },
      { label: '어디가 달라졌는지 그려 보인다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, bond: 3 }, result: '두 작전을 나란히 놓았다. 10년이라는 시간이 선 하나에 들어 있었다.' },
          onFail: { effects: { mental: 1 }, result: '그리다 보니 내 작전이 왜 그랬는지 나도 설명할 수 없었다. 웃고 넘어갔다.' } } },
      { label: '아는 사이라고 말하지 않는다', effects: { mental: 2, sense: 1 }, result: '공평하게 하려고 애썼다. 칭찬을 세어 보니 상대 팀보다 하나 많았다.' }
    ]);
  from('coach', 'sc_co_offer', '비어 있는 감독석', 40, 58, 20,
    '시즌 중반에 한 구단이 감독을 내보냈다. 단장의 전화가 왔다. "남은 시즌만 맡아 주시면." 중계석 유리창 아래로 빈 감독석이 보였다.', [
      { label: '돌아간다', proStage: 'manager', effects: { fame: 4, health: -2, mental: -1 }, result: '헤드셋을 벗고 계단을 내려갔다. 위에서 보던 빈 곳이 내려오니 다시 보이지 않았다.' },
      { label: '중계석에 남는다', effects: { mental: 4 }, result: '처음으로 잠을 잘 자던 해였다. 이겨도 져도 밥이 맛있었다.' },
      { label: '후배 코치를 추천한다', effects: { bond: 4, social: 2 }, result: '후배는 남은 시즌에 절반을 이겼다. 이긴 날마다 문자가 왔고 진 날에는 내가 먼저 보냈다.' }
    ]);
  // 기록을 모으던 사람
  from('data', 'sc_da_never', '"안 해 보셨잖아요"', 22, 48, 24,
    '선수 출신 해설위원이 방송 중에 웃으며 말했다. "그건 기록으로는 그런데, 안 해 보셨잖아요." 스튜디오가 잠깐 조용했다.', [
      { label: '"그래서 더 많이 봤습니다"라고 답한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 5, mental: 3 }, result: '지난 3년 동안 같은 장면이 214번 있었고 그중 190번의 결과를 말했다. 다음 회의부터 그 해설위원이 내 옆에 앉았다.' },
          onFail: { effects: { mental: -3 }, result: '숫자 하나를 잘못 말했다. 집에 오는 길에 맞는 숫자가 떠올랐다.' } } },
      { label: '"그럼 어떤 느낌인가요?" 하고 묻는다', effects: { bond: 3, social: 2 }, result: '그가 신이 나서 20분을 이야기했다. 그 느낌과 내 숫자를 붙이니 처음 보는 설명이 나왔다.' },
      { label: '직접 배워 보러 간다 (50만원)', effects: { money: -50, health: 2, study: 1 }, result: '공이 이렇게 빠르다는 것은 공책에 적혀 있지 않았다. 다음 중계에서 "쉬운 공"이라는 말을 뺐다.' }
    ]);
  from('data', 'sc_da_notebook', '스물세 번째 공책', 23, 54, 20,
    '구단에서 연락이 왔다. 내 공책의 기록을 사고 싶다고 했다. 대신 앞으로는 다른 곳에 공개하지 않는 조건이었다. 고등학생 때부터 적어 온 것이었다.', [
      { label: '판다 (1,200만원)', effects: { money: 1200, mental: -2 }, result: '공책 자리가 비었다. 빈 책꽂이를 보다가 새 공책을 한 권 샀다. 1권이라고 적었다.' },
      { label: '공개하는 조건으로 함께 일하자고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 600, fame: 4, social: 2 }, result: '시즌이 끝나면 누구나 볼 수 있게 하기로 했다. 전국의 고등학생들이 틀린 곳을 찾아 보내왔다.' },
          onFail: { effects: { mental: -1 }, result: '구단은 다른 자료를 샀다. 공책은 스물네 권이 되었다.' } } },
      { label: '인터넷에 모두 올린다', effects: { fame: 4, bond: 3 }, result: '첫 댓글은 이랬다. "이거 보고 학교 숙제 했어요." 값은 그걸로 충분했다.' }
    ]);
  from('data', 'sc_da_family', '"그게 직업이 되니?"', 22, 46, 18,
    '명절에 친척이 물었다. "아직도 운동 경기 보고 그거 적니?" 나는 이제 그게 일이라고 말했다. 친척은 한참 생각하더니 말했다. "그럼 공짜로 들어가니?"', [
      { label: '다음 경기에 친척들을 초대한다', effects: { bond: 5, money: -20 }, result: '열한 명이 왔다. 경기보다 중계석의 나를 더 많이 찍었다. "공짜 맞네"라는 말을 들었다.' },
      { label: '공책을 꺼내 보여 준다', effects: { bond: 2, mental: 2 }, result: '사촌 동생이 공책을 놓지 않았다. 설이 끝나고 공책 한 권이 없어졌다. 사촌의 글씨로 채워져 돌아왔다.' },
      { label: '웃고 전을 하나 더 먹는다', effects: { mental: 2, health: -1 }, result: '맞는 말이었다. 공짜로 들어간다. 생각할수록 좋은 직업이었다.' }
    ]);
  // 학교 운동부 출신
  from('school', 'sc_sc_bench', '벤치를 아는 사람', 21, 50, 24,
    '카메라는 득점한 선수를 비추고 있었다. 나는 벤치 끝에서 수건을 개고 있는 선수를 보고 있었다. 학교 다닐 때 내 자리가 거기였다.', [
      { label: '벤치 끝의 선수를 이야기한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 5, bond: 3 }, result: '카메라가 벤치 끝으로 갔다. 선수가 놀라 수건을 떨어뜨렸다. 다음 주, 그 선수의 첫 응원 종이가 생겼다.' },
          onFail: { effects: { mental: -1 }, result: '말하는 사이에 또 점수가 났다. 벤치 끝의 선수가 제일 먼저 일어나 박수를 쳤다.' } } },
      { label: '경기가 끝나고 수건 개는 법을 묻는다', effects: { bond: 4, mental: 1 }, result: '"세 번 접으면 빨리 집어요." 나와 같은 방법이었다. 둘이 잠깐 웃었다.' },
      { label: '혼자 그 이름을 적어 둔다', effects: { sense: 2, study: 1 }, result: '공책 뒷장은 벤치의 이름들이다. 해마다 한두 명은 앞장으로 옮겨 적는다.' }
    ]);
  from('school', 'sc_sc_friend', '프로가 된 친구', 22, 42, 22,
    '중학교 때 나란히 뛰던 친구의 경기를 중계하게 되었다. 친구는 그라운드에 있었고 나는 작은 화면 앞에 있었다. 그때는 내가 더 잘했다.', [
      { label: '중학생 때 이야기를 하나 들려준다', effects: { fame: 4, bond: 3 }, result: '"저 선수, 예전에 신발을 짝짝이로 신고 왔습니다." 친구가 인터뷰에서 되받았다. "그때 빌려준 게 걔예요."' },
      { label: '친구의 지금만 말한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, mental: 3 }, result: '부러움이 한마디도 섞이지 않은 해설이었다. 다 듣고 나서 내가 제일 놀랐다.' },
          onFail: { effects: { mental: -3 }, result: '"저 정도는"이라는 말이 나왔다. 바로 고쳤지만 내 귀에 남았다.' } } },
      { label: '경기 뒤에 만나 떡볶이를 먹는다', effects: { bond: 5, mental: 2 }, result: '그 집은 아직 있었다. 친구가 말했다. "나는 너처럼 말 못 해." 나는 매운 척하며 물을 마셨다.' }
    ]);
  from('school', 'sc_sc_coach', '그만두던 날의 감독님', 24, 56, 20,
    '고교 대회를 중계하러 갔다가 예전 감독님을 만났다. 내가 운동부를 그만두던 날 아무 말도 하지 않던 분이었다. 감독님이 이어폰을 빼며 말했다. "네 중계 듣고 있었다."', [
      { label: '그날 왜 아무 말도 안 하셨는지 묻는다', effects: { bond: 4, mental: 4 }, result: '"붙잡으면 네가 남을까 봐." 오래 묵은 대답이었다. 감독님은 이어폰 한쪽을 내게 건넸다.' },
      { label: '중계석으로 모신다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 4, bond: 4 }, result: '감독님은 마이크 앞에서도 호통을 쳤다. 시청자들은 좋아했고 나는 나도 모르게 허리를 폈다.' },
          onFail: { effects: { bond: 3 }, result: '감독님은 마이크 앞에서 굳어 "네"만 여섯 번 했다. 처음으로 내가 감독님을 도와드렸다.' } } },
      { label: '꾸벅 인사하고 하던 일을 한다', effects: { mental: 2 }, result: '그날 중계는 평소보다 목소리가 컸다. 어디선가 듣고 있을 사람이 있어서였다.' }
    ]);
})(window.GAME_DATA.events);
