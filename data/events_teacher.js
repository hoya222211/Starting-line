// 교대 → 임용시험 → 초등교사 (v1.08). 교원 갈래는 공직 루트(data/public.js teacher)를 쓴다.
// 목표치·금액은 모두 게임 값. 교권 문제는 실제 사건을 떠올리지 않게 장면만 담담하게 (14장 규칙 8).
(function (E) {
  const TEACH = { getJob: { kind: 'public', branch: 'teacher', rank: 0 }, effects: { mental: 8, bond: 3 } };
  // 졸업하면 해마다 임용시험 (떨어지면 다음 해에 다시)
  E.push({ id: 'tc_exam', title: '임용시험', ageMin: 22, ageMax: 45, route: [], forced: true, priority: 1, weight: 1, once: false,
    condition: { graduated: true, jobKind: ['none', 'survival'], flags: { has: ['kyodae'], not: ['inService'] },
      anyOf: [{ flags: { not: ['tcExamAt'] } }, { ageReached: 'tcExamAt' }] },
    text: ['임용시험 날 아침. 교생 실습 때 아이들이 써 준 편지를 가방 안쪽에 넣었다.',
      '두 번째 임용시험. 수업 시연 연습을 하느라 거울 앞에서 혼자 판서를 했다.',
      '또 한 번의 임용시험. 동기들 단톡방에는 벌써 담임 반 사진이 올라오고 있었다.'],
    choices: [
      { label: '임용시험을 본다', incFlag: { tcTries: 1 }, setFlagAge: { tcExamAt: 1 },
        check: { id: 'check_teacher_exam', onSuccess: TEACH, onFail: { effects: { mental: -4 } } } },
      { label: '기간제 교사로 일하면서 시험을 본다', showIf: { counters: { tcTries: { min: 1 } } }, incFlag: { tcTries: 1 }, setFlagAge: { tcExamAt: 1 },
        effects: { money: 1500, mental: -2, social: 1 },
        check: { id: 'check_teacher_exam', bonus: [{ label: '기간제로 쌓은 수업 경험', value: 1 }], onSuccess: TEACH, onFail: { effects: { mental: -3 } } } },
      { label: '교사의 길을 접고 다른 일을 찾는다', showIf: { counters: { tcTries: { min: 2 } } },
        setFlag: { kyodae: false, teacherQuit: true }, changeRoute: 'study', effects: { mental: 2 },
        result: '지도서와 교구를 후배에게 물려주었다. 다른 길도 결국 사람을 가르치는 일일지 모른다고 생각했다.' }
    ] });

  const T = { route: ['public'], condition: { branch: ['teacher'] } };
  const ev = (o) => E.push(Object.assign({ weight: 16, once: true, ageMin: 23, ageMax: 59 }, T, o));
  ev({ id: 'tc_first_class', title: '첫 담임', forced: true, ageMax: 45,
    text: '3월 2일, 교실 문 앞에 서서 숨을 한 번 골랐다. 스물몇 개의 이름표가 책상 위에 놓여 있었다.',
    choices: [
      { label: '아이들 이름을 하루 만에 다 외운다', effects: { social: 3, mental: -1 }, result: '둘째 날 아침, 이름을 불러 주자 맨 뒷자리 아이가 놀란 얼굴로 웃었다.' },
      { label: '학급 규칙을 아이들과 같이 정한다', effects: { social: 2, mental: 2 }, result: '1번 규칙은 "급식 먼저 먹으려고 뛰지 않기"로 정해졌다.' }
    ] });
  ev({ id: 'tc_summer', title: '여름방학',
    text: '"선생님은 방학이 있어서 좋겠다"는 말을 올해도 들었다. 책상 위에는 연수 일정표가 먼저 와 있었다.',
    choices: [
      { label: '직무 연수를 듣는다', effects: { study: 3, mental: -1 }, result: '연수원 강당 에어컨 아래서 2학기 수업 아이디어를 노트 한 권에 채웠다.' },
      { label: '가족과 여행을 간다', effects: { bond: 4, mental: 4, money: -200 }, result: '바닷가 숙소에서 처음으로 알림을 끄고 잤다.' },
      { label: '교실을 정리하고 2학기를 준비한다', effects: { social: 1, mental: 1 }, result: '아무도 없는 교실에서 게시판을 새로 붙였다. 매미 소리가 수업 종소리보다 컸다.' }
    ] });
  ev({ id: 'tc_winter', title: '겨울방학과 새 학년',
    text: '생활기록부 마감을 끝낸 저녁, 새 학년 담임 희망서를 받았다.',
    choices: [
      { label: '아이들이 어린 1학년을 맡겠다고 쓴다', effects: { mental: -2, social: 2, bond: 1 }, result: '3월 첫 주, 신발주머니를 잃어버린 아이가 열한 명이었다.' },
      { label: '익숙한 학년을 다시 맡는다', effects: { mental: 2 }, result: '지난해 수업 자료를 다시 꺼내니 손에 맞았다.' },
      { label: '방학 내내 쉰다', effects: { mental: 4, health: 1 }, result: '2월 마지막 주에야 학교 메신저를 다시 켰다.' }
    ] });
  ev({ id: 'tc_parents', title: '학부모 상담 주간',
    text: '상담 시간표가 15분 단위로 빼곡했다. 마지막 상담은 퇴근 시간을 훌쩍 넘겨 있었다.',
    choices: [
      { label: '아이의 좋은 점부터 이야기한다', effects: { social: 3, mental: -1 }, result: '한 어머니가 "집에서는 이런 말을 못 들어 봤다"며 한참 웃었다.' },
      { label: '걱정되는 점을 솔직하게 말한다', check: { id: 'check_teacher_talk',
          onSuccess: { effects: { social: 3, mental: 2 } }, onFail: { effects: { mental: -3 } } } }
    ] });
  ev({ id: 'tc_sports_day', title: '운동회',
    text: '운동회 날 아침, 운동장에 만국기를 다느라 사다리를 세 번 옮겼다.',
    choices: [
      { label: '반 계주를 같이 뛴다', effects: { health: 2, social: 2, bond: 1 }, result: '아이들이 "선생님 꼴찌!"라고 외치며 박수를 쳤다.' },
      { label: '본부석에서 방송을 맡는다', effects: { social: 1, mental: 1 }, result: '마이크를 잡자 목소리가 운동장 끝 담장까지 닿았다.' }
    ] });
  ev({ id: 'tc_alone_kid', title: '늘 혼자인 아이',
    text: '쉬는 시간마다 창가 자리에서 혼자 그림을 그리는 아이가 있었다.',
    choices: [
      { label: '그림을 보여 달라고 말을 건다', effects: { social: 2, bond: 2 }, result: '공책 한 권이 전부 공룡이었다. 다음 날 그 공책이 반에서 돌려 읽혔다.' },
      { label: '모둠 활동 짝을 바꿔 준다', effects: { social: 2 }, result: '어색하던 짝꿍 둘이 학기 말엔 같이 하교했다.' },
      { label: '상담 선생님과 의논한다', effects: { mental: 1, study: 1 }, result: '"혼자가 편한 아이일 수도 있어요." 그 말을 듣고 한동안 지켜보기로 했다.' }
    ] });
  ev({ id: 'tc_complaint', title: '밤 11시의 메시지', ageMin: 24,
    text: '밤 11시, 휴대폰에 학부모의 긴 메시지가 왔다. 오늘 교실에서 있었던 일을 전혀 다르게 알고 있었다.',
    choices: [
      { label: '학교에 알리고 교권보호위원회에 도움을 청한다', check: { id: 'check_teacher_protect',
          onSuccess: { effects: { mental: 3 } }, onFail: { effects: { mental: -5 } } } },
      { label: '다음 날 학교에서 차분히 만나 이야기한다', effects: { social: 2, mental: -3 }, result: '면담은 한 시간 넘게 이어졌다. 끝나고 빈 교실에 한참 앉아 있었다.' },
      { label: '혼자 삭인다', effects: { mental: -6 }, result: '답장을 쓰다 지우기를 반복하다가 새벽이 되었다.' }
    ] });
  ev({ id: 'tc_head', title: '업무 분장', ageMin: 32,
    text: '새 학년 업무 분장표에 "부장" 칸이 비어 있었다. 교감 선생님이 커피를 한 잔 건넸다.',
    choices: [
      { label: '부장을 맡는다', effects: { social: 3, mental: -3 }, result: '공문 결재 칸에 내 도장이 하나 더 들어갔다. 대신 퇴근은 한 시간 늦어졌다.' },
      { label: '담임에 집중하겠다고 말한다', effects: { mental: 2, bond: 1 }, result: '교감 선생님은 "그것도 중요하지요"라며 고개를 끄덕였다.' }
    ] });
  ev({ id: 'tc_alumni', title: '졸업한 제자', ageMin: 35,
    text: '모르는 번호로 문자가 왔다. "선생님, 저 기억하세요? 저 이번에 취직했어요."',
    choices: [
      { label: '밥 한번 먹자고 답한다', effects: { bond: 3, mental: 4 }, result: '식당에서 마주 앉은 어른의 얼굴 위로 열두 살 아이 얼굴이 겹쳐 보였다.' },
      { label: '축하 답장을 길게 쓴다', effects: { mental: 3 }, result: '답장을 보내고 옛 학급 사진을 한참 찾아봤다.' }
    ] });
})(window.GAME_DATA.events);
