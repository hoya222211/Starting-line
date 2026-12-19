// e스포츠 해설의 생활 (v1.42). 프로게이머 은퇴 뒤 26~69세까지 머무는 자리인데 직업 이벤트가 하나도 없었다.
// - 첫 시즌(첫 중계·말버릇·틀린 예측) → 자리 잡기(친정 팀·새벽 중계·계약) → 사람들(선수·가족) → 오래 하기(눈·새 얼굴·다큐멘터리) → 마지막 중계.
// - 이어지는 이야기: 이상한 경기를 덮으면 2년 뒤부터 '그날의 경기', 지망생을 가르치면 8년 뒤부터 '옆자리의 제자'.
// - 금액·목표치는 모두 게임 값. 리그·게임·사람 이름은 쓰지 않고, 실제 중계의 유명한 말도 가져오지 않는다 (14장 규칙 5).
(function (E) {
  // 게임 해설일 때만, 군 복무 중에는 나오지 않는다
  const add = (id, title, ageMin, ageMax, weight, text, choices, cond, forced) => {
    E.push({ id, title, ageMin, ageMax, route: ['esports'], weight, forced: !!forced, once: true, text, choices,
      condition: Object.assign({ pro: { field: 'esports', stage: ['caster'] }, flags: { not: ['inService'] } }, cond) });
  };

  // ── 첫 시즌 ──
  add('ec_first_cast', '첫 생중계', 18, 34, 18,
    '헤드셋에서 "10초 전"이 들렸다. 선수석에서는 한 번도 떨지 않았는데, 중계석에서는 물컵을 든 손이 떨렸다.', [
      { label: '아는 것을 모두 쏟아 낸다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 4, mental: 3 }, result: '경기가 끝나고 보니 물컵이 그대로였다. 세 시간 동안 한 모금도 마시지 않았다.' },
          onFail: { effects: { mental: -3 }, result: '다시 들어 보니 숨 쉬는 곳이 없었다. 듣는 사람도 숨이 찼을 것 같았다.' } } },
      { label: '캐스터가 묻는 말에만 짧게 답한다', effects: { social: 2, fame: 1 }, result: '"말을 아끼는 해설"이라는 평이 나왔다. 사실은 할 말이 생각나지 않았다.' },
      { label: '준비한 공책을 보며 또박또박 읽는다', effects: { study: 3, mental: 1 }, result: '공책은 반도 쓰지 못했다. 경기는 한 번도 공책대로 흘러가지 않았다.' }
    ]);
  add('ec_habit', '"사실상" 마흔일곱 번', 18, 42, 12,
    '누군가 내 중계를 듣고 말버릇을 세어 표로 올렸다. "사실상" 47회, "이게 지금" 31회. 생각보다 정확했다.', [
      { label: '녹음을 들으며 한 달 동안 고친다', effects: { study: 2, social: 2, mental: -1 }, result: '말이 막히는 순간마다 "사실상"이 나왔다. 그 자리를 비워 두는 연습을 했다.' },
      { label: '방송에서 먼저 이야기하며 웃는다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 4, mental: 2 }, result: '시청자들이 "사실상" 빙고판을 만들었다. 다음 중계는 빙고 때문에 보는 사람도 있었다.' },
          onFail: { effects: { mental: -2 }, result: '농담이 길어지는 사이에 중요한 장면을 놓쳤다.' } } },
      { label: '표를 만든 사람에게 자료를 부탁한다', effects: { bond: 3, study: 1 }, result: '알고 보니 매 경기를 기록하는 통계학과 학생이었다. 그 뒤로 중계 자료를 함께 만들었다.' }
    ]);
  add('ec_wrong_call', '"이건 끝났습니다"', 18, 60, 11,
    '내가 "이건 끝났습니다"라고 말하고 4분 뒤, 지고 있던 팀이 경기를 뒤집었다. 그 장면은 내 목소리와 함께 저장되었다.', [
      { label: '바로 "제가 틀렸습니다"라고 말한다', effects: { fame: 3, mental: 1 }, result: '역전한 팀의 선수가 인터뷰에서 말했다. "해설님이 끝났다고 하셔서 더 열심히 했어요."' },
      { label: '왜 뒤집혔는지 끝까지 설명한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, study: 1 }, result: '9분 전의 작은 선택 하나를 짚었다. 상대 팀 코치가 그 부분을 선수들에게 보여 줬다고 했다.' },
          onFail: { effects: { mental: -2 }, result: '설명이 길어질수록 변명처럼 들렸다.' } } },
      { label: '다음부터 단정하는 말을 쓰지 않는다', effects: { study: 1, fame: -1 }, result: '"아직 모릅니다"를 너무 자주 하자 이번에는 그것이 말버릇이 되었다.' }
    ]);
  add('ec_first_comment', '게임은 알고 하는 말이냐', 18, 45, 14,
    '중계가 끝나고 올라온 첫 댓글은 "여자가 게임은 알고 하는 말이냐"였다. 나는 그 게임으로 프로 생활을 했다.', [
      { label: '다음 중계에서 분석으로 답한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 5, mental: 3 }, result: '선수들이 무엇을 노리는지 10초 먼저 말했다. 그날 첫 댓글은 "소름"이었다.' },
          onFail: { effects: { mental: -3 }, result: '잘하려는 마음이 앞서 선수 이름 하나를 잘못 불렀다. 댓글은 그 하나를 골라냈다.' } } },
      { label: '방송국에 댓글 관리 기준을 요구한다', effects: { social: 3, mental: 1 }, result: '회의에는 같은 일을 겪은 진행자와 기자가 있었다. 셋이 함께 쓴 기준이 다음 시즌부터 적용되었다.' },
      { label: '댓글 창을 닫고 다음 경기를 준비한다', effects: { study: 2, mental: -1 }, result: '자료를 한 장 더 만들었다. 남들보다 한 장 더 만드는 습관은 오래 남았다.' }
    ], { gender: 'f' });

  // ── 자리 잡기 ──
  add('ec_partner', '말이 겹치는 사람', 18, 50, 11,
    '새 캐스터와 자꾸 말이 겹쳤다. 내가 숨을 들이쉬면 그 사람도 숨을 들이쉬었다. 둘 다 "먼저 하세요"라고 말했다.', [
      { label: '경기 없는 날 둘이서 연습 중계를 한다', effects: { bond: 3, social: 2, health: -1 }, result: '옛날 결승을 틀어 놓고 열 번을 다시 중계했다. 열한 번째에는 눈짓만으로 말이 넘어갔다.' },
      { label: '책상 아래로 손 신호를 정한다', effects: { social: 2, mental: 1 }, result: '손가락 하나는 "나", 둘은 "너". 시청자는 아무도 몰랐고, 카메라 감독만 웃었다.' },
      { label: '제작진에게 짝을 바꿔 달라고 한다', effects: { mental: 1, bond: -3 }, result: '다음 짝과는 잘 맞았다. 복도에서 예전 캐스터를 만나면 둘 다 휴대폰을 보았다.' }
    ]);
  add('ec_old_team', '친정 팀 경기', 18, 48, 12,
    '내가 뛰던 팀의 경기를 맡았다. 지고 있었다. 목소리에서 응원이 새어 나갈까 봐 마이크를 조금 멀리 밀었다.', [
      { label: '상대 팀의 잘한 점부터 말한다', effects: { fame: 3, mental: -1 }, result: '"친정이라 편들 줄 알았는데"라는 댓글이 달렸다. 옛 감독님에게서는 "섭섭하다"는 문자가 왔다. 웃는 표시와 함께.' },
      { label: '시작할 때 먼저 밝히고 중계한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 3, bond: 2 }, result: '"제가 이 팀에서 뛰었습니다. 그래서 더 엄격하게 보겠습니다." 실제로 제일 엄격했다.' },
          onFail: { effects: { fame: -2, mental: -1 }, result: '역전의 순간에 소리를 질러 버렸다. 그 소리만 따로 편집되어 돌아다녔다.' } } },
      { label: '다른 해설과 경기를 바꾼다', effects: { mental: 2 }, result: '집에서 유니폼을 꺼내 입고 소리를 지르며 보았다. 오랜만에 팬이었다.' }
    ]);
  add('ec_patch', '모두 바뀐 밤', 18, 62, 10,
    '대규모 업데이트가 올라왔다. 바뀐 점만 예순두 쪽이었다. 사흘 뒤 개막전은 어제까지 알던 게임이 아닐 것이다.', [
      { label: '사흘 밤을 새워 직접 해 본다', effects: { health: -3 }, check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, reflex: 1 }, result: '개막전에서 아무도 쓰지 않던 조합이 나왔다. 중계석에서 나만 이름을 알고 있었다.' },
          onFail: { effects: { mental: -1, reflex: 1 }, result: '예순두 쪽을 다 외웠는데, 경기에서는 예순세 번째 쪽 같은 일이 벌어졌다.' } } },
      { label: '현역 선수들에게 물어보러 다닌다', effects: { social: 3, bond: 1 }, result: '"비밀인데요"로 시작하는 이야기를 잔뜩 들었다. 방송에서는 한마디도 하지 않았다.' },
      { label: '모르는 것은 시청자와 같이 배운다', effects: { mental: 2, fame: 1 }, result: '"저도 처음 봅니다"라고 말하자 채팅창이 더 활발해졌다. 다들 처음이었다.' }
    ]);
  add('ec_dawn_cast', '시차 여덟 시간', 20, 56, 10,
    '해외 대회 중계는 새벽 세 시에 시작했다. 스튜디오 창밖은 깜깜한데, 화면 속 경기장은 초저녁이었다.', [
      { label: '3주 동안 밤낮을 바꿔 산다', effects: { health: -4, fame: 3, money: 500 }, result: '아침 여덟 시에 하루를 마쳤다. 편의점 직원이 "출근하세요?"라고 물었다.' },
      { label: '현지에 직접 가서 중계한다 (200만원)', effects: { money: -200, fame: 4, sense: 2 }, result: '의자가 울릴 만큼 큰 함성이었다. 선수 때는 헤드셋 때문에 듣지 못했던 소리였다.' },
      { label: '다른 해설과 나눠 맡는다', effects: { health: 1, bond: 2 }, result: '교대하는 새벽 다섯 시, 컵라면 두 개를 나란히 놓고 먹었다.' }
    ]);
  add('ec_pause', '멈춘 화면 세 시간', 18, 66, 10,
    '장비 문제로 경기가 멈췄다. "잠시 후 다시 시작됩니다"가 화면에 뜬 지 40분째. 제작진이 손을 돌렸다. 계속 말하라는 뜻이었다.', [
      { label: '선수 시절 이야기를 꺼낸다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 5, social: 1 }, result: '세 시간을 말했다. 경기보다 그 세 시간의 다시보기 조회수가 더 높았다.' },
          onFail: { effects: { mental: -2 }, result: '한 시간 만에 이야기가 바닥났다. 캐스터와 점심 메뉴를 두 번 이야기했다.' } } },
      { label: '처음 보는 사람을 위해 규칙을 설명한다', effects: { social: 3, bond: 1 }, result: '"옆에서 보던 우리 이모가 드디어 이해했대요." 그날 새로 온 사람이 꽤 있었다.' },
      { label: '관중석에 마이크를 넘긴다', effects: { bond: 3, fame: 1 }, result: '첫차를 타고 온 팬이 마이크를 잡고 자기 팀 자랑을 10분 했다. 그날 제일 좋은 해설이었다.' }
    ]);
  add('ec_catchphrase', '내가 한 말', 20, 58, 9,
    '결승전에서 나도 모르게 튀어나온 한마디가 유행어가 되었다. 편의점 계산대에서도, 뉴스 자막에서도 그 말이 보였다.', [
      { label: '그 말로 광고를 찍는다 (800만원)', effects: { money: 800, fame: 4, mental: -1 }, result: '같은 말을 예순 번 했다. 마지막에는 그 말의 뜻이 기억나지 않았다.' },
      { label: '정말 필요한 순간까지 아껴 둔다', effects: { fame: 2, mental: 2 }, result: '2년 뒤 결승에서 한 번 더 했다. 경기장이 같이 외쳤다.' },
      { label: '경기마다 한 번씩 넣는다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 5 }, result: '시청자들은 오늘은 몇 분에 나올지 맞히기 시작했다.' },
          onFail: { effects: { fame: -2, mental: -1 }, result: '3주 만에 "이제 그만"이라는 댓글이 달렸다.' } } }
    ]);
  add('ec_contract', '시즌 계약직', 22, 60, 12,
    '해설 계약은 늘 한 시즌짜리였다. 겨울마다 전화를 기다렸다. 올해는 12월이 끝나 가는데 연락이 없었다.', [
      { label: '여러 해 계약을 먼저 제안한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 1500, mental: 5 }, milestone: { icon: '🎙️', text: '처음으로 여러 해짜리 해설 계약을 했다' }, result: '3년 계약. 은행에서 처음으로 "직장이 어디세요"에 막히지 않고 대답했다.' },
          onFail: { effects: { mental: -3 }, result: '"일단 봄까지만요." 달력에 봄이라고 적었다.' } } },
      { label: '다른 방송사에도 시연 영상을 보낸다', effects: { social: 2, money: 400, mental: -1 }, result: '작은 대회 세 개를 맡았다. 수요일마다 다른 도시에 있었다.' },
      { label: '전화가 올 때까지 기다린다', effects: { mental: -4 }, result: '1월 9일에 전화가 왔다. "당연히 하시는 줄 알고 연락을 안 드렸어요."' }
    ]);
  add('ec_budget', '스튜디오 불이 꺼지던 날', 26, 62, 9,
    '중계권 협상이 깨졌다. 2부 리그는 다음 시즌부터 중계하지 않는다고 했다. 내가 처음 마이크를 잡은 리그였다.', [
      { label: '집에서 혼자라도 중계한다 (200만원)', effects: { money: -200, bond: 4, fame: 2 }, result: '시청자는 이백 명 남짓이었다. 대부분 선수들의 가족과 친구였다.' },
      { label: '후원사를 찾아다닌다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { fame: 4, social: 3 }, milestone: { icon: '🏟️', text: '2부 리그 중계를 지켜 냈다' }, result: '치킨집, 안경점, PC방. 간판 세 개가 화면 아래에 나란히 붙었다. 중계는 계속됐다.' },
          onFail: { effects: { mental: -3 }, result: '서른 곳에 제안서를 냈다. 답장은 네 곳, 모두 "죄송합니다"로 시작했다.' } } },
      { label: '1부 리그 중계에 집중한다', effects: { money: 300, mental: -1 }, result: '시즌 첫날, 2부 리그가 열리던 시간에 저절로 시계를 보았다.' }
    ]);
  add('ec_other_game', '처음 보는 종목', 24, 55, 9,
    '새로 생긴 대회에서 해설을 맡아 달라고 했다. 문제는 내가 한 번도 해 본 적 없는 게임이라는 것이었다. 개막까지 두 달.', [
      { label: '두 달 동안 새로 배운다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 3, money: 800, study: 2 }, result: '"이 게임 선수 출신인 줄 알았다"는 말을 들었다. 손가락에 새 굳은살이 생겼다.' },
          onFail: { effects: { mental: -2, study: 1 }, result: '기술 이름을 두 번 틀렸다. 팬들이 친절하게 정정 목록을 만들어 주었다.' } } },
      { label: '그 게임을 잘 아는 사람을 추천한다', effects: { bond: 3, social: 1 }, result: '추천받은 사람이 첫 출연료로 밥을 샀다. 비싼 집은 아니었고 맛있었다.' },
      { label: '전문 해설 옆에서 진행을 맡는다 (400만원)', effects: { social: 3, money: 400 }, result: '모르는 사람 자리에서 질문을 했다. 시청자가 궁금해하던 것과 거의 같았다.' }
    ]);

  // ── 경기장의 사람들 ──
  add('ec_rookie_error', '열아홉 살의 실수', 22, 64, 11,
    '데뷔전 신인의 실수로 팀이 졌다. 화면에 그 선수의 얼굴이 크게 잡혔다. 내가 무언가 말해야 하는 차례였다.', [
      { label: '왜 나온 실수인지 차분히 설명한다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 3, bond: 2 }, result: '"팀을 살리려고 먼저 움직인 겁니다." 그날 댓글은 조금 덜 사나웠다.' },
          onFail: { effects: { mental: -1 }, result: '설명이 채 끝나기 전에 광고로 넘어갔다. 하고 싶던 말은 뒤쪽에 있었다.' } } },
      { label: '내 데뷔전 이야기를 한다', effects: { bond: 4, mental: 1 }, result: '"저는 데뷔전에서 첫 실수까지 4분 걸렸습니다." 몇 달 뒤 그 선수가 와서 꾸벅 인사했다.' },
      { label: '있는 그대로 지적한다', effects: { fame: 2, bond: -2 }, result: '틀린 말은 아니었다. 다만 그 장면 밑에 내 말이 자막으로 계속 따라다녔다.' }
    ]);
  add('ec_odd_match', '이상한 경기', 24, 58, 9,
    '중계 화면을 돌려 보다 손이 멈췄다. 하부 리그 선수 하나가 일부러 지는 것처럼 보였다. 나만 알아챈 것 같았다.', [
      { label: '리그 사무국에 신고한다', effects: { mental: 2, social: 1 }, result: '조사가 시작되었다. 협박을 받던 선수였다. 사무국은 그 선수부터 보호했다.' },
      { label: '그 선수를 따로 만나 본다', check: { id: 'check_cast',
          onSuccess: { effects: { bond: 4, mental: 2 }, result: '오래 말이 없던 선수가 휴대폰의 협박 문자를 보여 주었다. 함께 신고하러 갔다.' },
          onFail: { effects: { mental: -2 }, result: '"컨디션이 안 좋았어요"라는 말만 돌아왔다. 그날 밤 사무국에 메일을 썼다.' } } },
      { label: '확실하지 않으니 말하지 않는다', setFlagAge: { ecOddAt: 2 }, effects: { mental: -3 }, result: '영상을 껐다. 그 장면만 자꾸 다시 떠올랐다.' }
    ]);
  add('ec_odd_after', '그날의 경기', 26, 68, 50,
    '승부조작 조사 결과가 발표되었다. 명단에 그날의 선수가 있었다. 기자가 물었다. "중계하실 때 이상한 점은 없으셨나요?"', [
      { label: '알고도 말하지 않았다고 인정한다', effects: { fame: -4, mental: 4, social: 1 }, result: '한 달 동안 중계를 쉬었다. 돌아온 날 첫 순서로 신고 방법을 안내했다.' },
      { label: '선수 상담 창구를 만드는 일에 나선다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { fame: 2, bond: 3, mental: 2 }, milestone: { icon: '🛡️', text: '선수들을 위한 익명 상담 창구를 만들었다' }, result: '익명 상담 창구가 생겼다. 첫 달에 전화가 열한 통 왔다.' },
          onFail: { effects: { mental: -2 }, result: '회의만 네 번 열렸다. 다섯 번째 회의를 내가 잡았다.' } } },
      { label: '몰랐다고 대답한다', effects: { mental: -7 }, result: '기사는 한 줄로 끝났다. 그 한 줄을 오래 기억한 사람은 나였다.' }
    ], { ageReached: 'ecOddAt' });
  add('ec_letter', '선수 누나의 편지', 22, 66, 8,
    '방송국으로 손편지가 왔다. "제 동생 경기를 중계해 주셔서 고맙습니다. 저희 식구는 게임을 몰라서, 해설님 목소리로 동생이 잘하고 있는지 알아요."', [
      { label: '답장을 쓴다', effects: { bond: 4 }, result: '"동생분은 팀이 질 때 제일 침착한 선수입니다." 세 번 고쳐 쓴 문장이었다.' },
      { label: '중계에서 쉬운 말을 늘린다', effects: { social: 3, fame: 1 }, result: '줄임말을 풀어서 말하기 시작했다. 말은 조금 느려졌고, 듣는 사람은 조금 늘었다.' },
      { label: '편지를 대본 사이에 끼워 둔다', effects: { mental: 4 }, result: '지친 날마다 대본을 넘기다 그 편지가 나왔다.' }
    ]);
  add('ec_taxi', '라디오처럼 듣는 사람', 24, 66, 9,
    '택시를 탔다. 기사님이 내 중계를 라디오처럼 틀어 놓고 있었다. 뒷자리의 목소리를 듣더니 룸미러를 보았다.', [
      { label: '내릴 때까지 다음 경기를 예측한다', effects: { bond: 3, mental: 2 }, result: '기사님은 요금을 안 받겠다고 했고, 나는 말렸다. 결국 요금에 사인 한 장을 얹기로 했다.' },
      { label: '소리만 들을 때 불편한 점을 묻는다', effects: { study: 1, social: 3 }, result: '"누가 이기는지를 자주 좀 말해 줘요." 다음 중계부터 5분마다 점수를 불렀다.' },
      { label: '아닌 척하고 조용히 간다', effects: { mental: 1 }, result: '"목소리 좋으시네. 해설 하셔도 되겠어." 내릴 때 기사님이 웃었다. 아는 얼굴이었다.' }
    ]);
  add('ec_student', '중계석의 견학생', 28, 56, 12,
    '해설 지망생이 자기 중계를 녹음해 왔다. 내 말투를 똑같이 따라 하고 있었다. 내 나쁜 버릇까지.', [
      { label: '매주 한 시간씩 가르친다', setFlagAge: { ecStudentAt: 8 }, effects: { bond: 3, health: -1 }, result: '첫 수업의 숙제는 "나처럼 말하지 않기"였다.' },
      { label: '고칠 점을 적어 보낸다', effects: { social: 2 }, result: '세 줄만 쓰려던 메일이 두 쪽이 되었다. 마지막 줄은 "목소리가 좋습니다"였다.' },
      { label: '이 일의 어려운 점부터 말한다', effects: { mental: 1, study: 1 }, result: '한 시즌짜리 계약과 새벽 중계 이야기를 했다. 그 학생은 그것까지 받아 적었다.' }
    ]);
  const SIDE = { icon: '🎙️', text: '가르치던 제자와 나란히 중계석에 앉았다' };
  add('ec_student_back', '옆자리의 제자', 36, 68, 50,
    '새 시즌 중계 명단에서 내 이름 옆에 예전 그 학생의 이름이 있었다. 첫 회의에 들고 온 공책 표지에는 "나처럼 말하지 않기"라고 적혀 있었다.', [
      { label: '중요한 장면을 먼저 맡긴다', effects: { bond: 5, mental: 3 }, milestone: SIDE, result: '결정적인 순간에 제자가 나와 다른 말을 했다. 그 말이 더 좋았다.' },
      { label: '봐주지 않고 겨룬다', milestone: SIDE, check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, bond: 2 }, result: '서로 다른 예측을 내놓았다. 이번에는 내가 맞았고, 커피는 제자가 샀다.' },
          onFail: { effects: { fame: 2, bond: 3 }, result: '제자의 예측이 맞았다. 분한데 자꾸 웃음이 나왔다.' } } }
    ], { ageReached: 'ecStudentAt' });

  // ── 집과 중계석 사이 ──
  add('ec_party', '잔칫날과 결승전', 36, 42, 13,
    '부모님 칠순 잔치 날짜가 결승전과 겹쳤다. 열 달 전에 잡은 잔치였고, 오래 기다려 처음 맡은 결승이었다.', [
      { label: '결승을 다른 해설에게 넘긴다', effects: { bond: 6, fame: -2 }, result: '사촌 동생이 식당 구석에서 결승을 몰래 틀었다. 상 하나가 전부 그쪽으로 모였다.' },
      { label: '낮에 잔치에 갔다가 경기장으로 달려간다', effects: { bond: 3, health: -2, fame: 2 }, result: '한복 바지에 재킷만 갈아입고 중계석에 앉았다. 카메라가 허리 위만 잡아서 다행이었다.' },
      { label: '결승을 중계한다', effects: { fame: 4, bond: -4, money: 300 }, result: '잔치 사진에 내 자리는 비어 있었다. 대신 벽 텔레비전에 내 얼굴이 작게 찍혀 있었다.' }
    ], { parentsAlive: true });
  add('ec_kid_cast', '거실의 중계', 30, 58, 14,
    '아이가 장난감 자동차를 굴리며 중계를 하고 있었다. "아, 이게 지금! 사실상 역전입니다!" 내 말투였다.', [
      { label: '옆에 앉아 캐스터를 맡는다', effects: { bond: 5 }, result: '빨간 자동차가 우승했다. 인터뷰 질문은 "저녁은 무엇을 먹고 싶으십니까"였다.' },
      { label: '녹음해서 몰래 저장한다', effects: { bond: 2, mental: 3 }, result: '출장지 숙소에서 세 번 들었다. 해설이 나보다 시원시원했다.' },
      { label: '"사실상"은 빼고 하자고 가르친다', effects: { social: 1, bond: 2 }, result: '아이가 물었다. "그럼 왜 맨날 해?" 사실상 할 말이 없었다.' }
    ], { kidAge: [4, 11] });
  add('ec_voice', '나오지 않는 목소리', 26, 64, 11,
    '결승 나흘 전, 아침에 일어나니 목소리가 나오지 않았다. 병원에서는 성대를 쉬게 하라고 했다. 말하는 것이 일인 사람에게.', [
      { label: '나흘 동안 한마디도 하지 않는다', effects: { health: 3, mental: 1 }, result: '모든 대화를 쪽지로 했다. 결승날 첫마디가 또렷하게 나왔다.' },
      { label: '약을 먹고 예정대로 연습한다', effects: { health: -4, fame: 2 }, result: '결승은 무사히 마쳤다. 그 뒤로 높은 소리가 예전처럼 올라가지 않았다.' },
      { label: '발성 수업을 등록한다 (150만원)', effects: { money: -150, health: 2, social: 2 }, result: '선생님의 첫마디는 "숨부터 다시 배웁시다"였다. 숨 쉬는 법을 배우는 데 석 달이 걸렸다.' }
    ]);

  // ── 오래 하기 ──
  add('ec_ai_cast', '목이 쉬지 않는 해설', 30, 62, 9,
    '방송국에서 인공지능 해설을 시연했다. 선수 기록을 1초 만에 불러오고 목도 쉬지 않았다. 회의실이 조용해졌다.', [
      { label: '기록은 맡기고 나는 이야기를 한다', effects: { social: 3, fame: 2 }, result: '기계가 승률을 말하면 나는 그 선수가 어제 왜 잠을 못 잤는지 말했다.' },
      { label: '공개 대결을 제안한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 5, mental: 3 }, result: '정확도는 지고 시청자 투표는 이겼다. "기계는 같이 소리를 질러 주지 않는다"는 것이 이유였다.' },
          onFail: { effects: { mental: -3, fame: 1 }, result: '정확도도 투표도 졌다. 기계는 승리 소감까지 정확했다.' } } },
      { label: '중계가 없는 경기에 먼저 쓰자고 한다', effects: { bond: 1, social: 2 }, result: '해설이 없던 하위 리그 경기들에 처음으로 목소리가 생겼다. 선수들은 어색한 억양도 좋아했다.' }
    ]);
  add('ec_farewell', '후배의 은퇴 인터뷰', 34, 64, 10,
    '내가 데뷔전을 중계했던 선수가 은퇴했다. 마지막 인터뷰를 내가 맡았다. 질문지의 첫 줄에서 눈이 멈췄다.', [
      { label: '질문지를 접고 데뷔전 이야기를 한다', effects: { bond: 4, fame: 2 }, result: '"그날 해설님이 제 이름 틀리셨어요." 둘이 웃다가 둘 다 말이 막혔다.' },
      { label: '은퇴 뒤의 시간에 대해 말해 준다', effects: { bond: 3, mental: 2 }, result: '방송이 끝나고도 한참 앉아 있었다. 첫 1년은 아침에 일어나는 이유를 새로 만들어야 한다고 말했다.' },
      { label: '끝까지 담담하게 진행한다', effects: { mental: -1, social: 2 }, result: '인터뷰를 마치고 세면대 앞에 오래 서 있었다. 옷깃의 마이크가 아직 켜져 있었다.' }
    ]);
  add('ec_book', '열한 권의 공책', 38, 66, 9,
    '책장을 정리하다 경기를 기록한 공책을 찾았다. 열한 권이었다. 출판사에 다니는 시청자가 책으로 묶자고 했다.', [
      { label: '1년 동안 글을 쓴다', effects: { health: -1 }, check: { id: 'check_cast_read',
          onSuccess: { effects: { money: 700, fame: 4, sense: 2 }, milestone: { icon: '📚', text: '중계석에서 쓴 공책이 책으로 나왔다' }, result: '서점의 "스포츠" 칸에 꽂혔다. 게임 책이 그 칸에 있는 것을 한참 보았다.' },
          onFail: { effects: { mental: -1, sense: 2 }, result: '세 번째 장에서 멈췄다. 말로 하던 것을 글로 옮기니 목소리가 빠져 있었다.' } } },
      { label: '스캔해서 누구나 보게 올린다', effects: { bond: 3, fame: 2 }, result: '어느 팬이 손글씨를 모두 옮겨 적어 주었다. 커피 자국이 생긴 날짜까지 추리해 두었다.' },
      { label: '다시 책장에 꽂아 둔다', effects: { mental: 3 }, result: '그리고 열두 번째 공책을 샀다.' }
    ]);
  add('ec_small_map', '흐릿한 지도', 46, 64, 14,
    '화면 구석의 작은 지도가 흐릿했다. 눈을 비볐다. 캐스터가 먼저 본 움직임을 나는 2초 늦게 보았다.', [
      { label: '안경을 맞춰 쓰고 중계한다 (40만원)', effects: { money: -40, mental: 2, fame: 1 }, result: '"안경 쓰니까 교수님 같다"는 댓글이 달렸다. 다음 날 별명이 교수님이 되었다.' },
      { label: '장면보다 흐름을 말하는 해설로 바꾼다', check: { id: 'check_cast_read',
          onSuccess: { effects: { fame: 4, study: 2 }, result: '2초 늦게 보는 대신 2분 앞을 말했다. 오래 본 사람만 할 수 있는 일이었다.' },
          onFail: { effects: { mental: -2 }, result: '흐름을 말하는 사이에 결정적인 장면이 지나갔다.' } } },
      { label: '중계석 화면을 큰 것으로 바꿔 달라고 한다', effects: { social: 2, health: 1 }, result: '다음 주에 큰 화면이 들어왔다. 젊은 캐스터가 작게 말했다. "사실 저도 안 보였어요."' }
    ]);
  add('ec_young_voice', '수요일 경기', 44, 62, 12,
    '개막전 해설 명단에 내 이름이 없었다. 대신 얼마 전 은퇴한 스물여섯 살의 이름이 있었다. 나는 수요일 경기로 옮겨져 있었다.', [
      { label: '수요일을 나만의 중계로 만든다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 4, mental: 4 }, result: '"수요일 해설"이라는 말이 생겼다. 수요일만 챙겨 보는 사람들이 있었다.' },
          onFail: { effects: { mental: -3 }, result: '수요일은 여전히 수요일이었다. 관중석의 빈자리가 세어졌다.' } } },
      { label: '새 해설에게 내가 배운 것을 전한다', effects: { bond: 4, social: 1 }, result: '"첫 시즌에는 물 마시는 걸 잊지 마세요." 개막전 화면을 보니 책상에 물컵이 두 개 있었다.' },
      { label: '대본 쓰는 일도 함께 맡는다 (400만원)', effects: { money: 400, study: 2, mental: 1 }, result: '내가 쓴 문장을 다른 사람이 읽었다. 이상하게도 떨리는 것은 똑같았다.' }
    ]);
  add('ec_documentary', '화면 속의 열아홉 살', 47, 66, 13,
    '리그의 역사를 담는 다큐멘터리 팀이 찾아왔다. 편집실에서 선수 시절의 나를 보았다. 화면 속의 나는 카메라를 한 번도 보지 않았다.', [
      { label: '그 경기를 지금의 내가 해설한다', check: { id: 'check_cast',
          onSuccess: { effects: { fame: 6, mental: 5 }, milestone: { icon: '🎞️', text: '선수 시절의 나를 내가 해설했다' }, result: '"저 선수는 지금 무서운 겁니다. 그래도 앞으로 갑니다." 편집실이 조용해졌다.' },
          onFail: { effects: { mental: 2 }, result: '첫 문장에서 목이 메었다. 감독은 그 부분을 그대로 썼다.' } } },
      { label: '함께 뛰었던 동료들을 불러 모은다', effects: { bond: 6 }, result: '다섯 명이 한 소파에 앉았다. 각자 기억하는 점수가 모두 달랐다.' },
      { label: '이름 없이 떠난 선수들도 담아 달라고 한다', effects: { social: 3, mental: 3 }, result: '마지막 자막에 이름 백여든 개가 올라갔다. 하나하나 읽을 수 있을 만큼 느렸다.' }
    ]);
  // 일은 70세에 끝난다 (data/career.js survivalUntil) → 그 직전 해에 반드시
  add('ec_last_cast', '마지막 중계', 69, 69, 1,
    '헤드셋에서 "10초 전"이 들렸다. 수천 번 들은 말이었다. 오늘은 그 10초가 유난히 길었고, 물컵을 든 손은 떨리지 않았다.', [
      { label: '평소와 똑같이 중계한다', effects: { mental: 5, bond: 2 }, milestone: { icon: '🎙️', text: '마지막 중계를 평소처럼 마쳤다' }, result: '"오늘도 시청해 주셔서 감사합니다." 늘 하던 인사였다. 헤드셋을 벗자 관중석이 모두 일어나 있었다.' },
      { label: '마지막 3분을 아무 말 없이 들려준다', effects: { sense: 3, mental: 4, fame: 2 }, milestone: { icon: '🎙️', text: '마지막 3분을 함성으로 채우고 마이크를 내려놓았다' }, result: '함성만 나갔다. 선수 때는 듣지 못했고, 해설할 때는 덮어 버렸던 소리였다.' },
      { label: '새 해설에게 마지막 말을 맡긴다', effects: { bond: 5, social: 2 }, milestone: { icon: '🎙️', text: '후배에게 마지막 말을 맡기고 중계석을 떠났다' }, result: '후배는 준비한 말을 잊고 "내일 뵙겠습니다"라고 했다. 좋은 마지막 말이었다.' }
    ], null, true);
})(window.GAME_DATA.events);
