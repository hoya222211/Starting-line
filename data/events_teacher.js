// 교대 → 임용시험 → 초등교사 (v1.08), 사범대 → 중등 임용시험 → 중·고등 교사 (v1.09). 교원 갈래는 공직 루트(data/public.js teacher)를 쓴다.
// 목표치·금액은 모두 게임 값. 교권 문제는 실제 사건을 떠올리지 않게 장면만 담담하게 (14장 규칙 8).
(function (E) {
  const TEACH = { getJob: { kind: 'public', branch: 'teacher', rank: 0 }, effects: { mental: 8, bond: 3 } };
  const TEACH2 = { getJob: { kind: 'public', branch: 'teacherSec', rank: 0 }, effects: { mental: 8, bond: 3 } };
  const S = { flags: { has: ['sabeom'] } };
  // 졸업하면 해마다 임용시험 (떨어지면 다음 해에 다시)
  const TX = window.GAME_DATA.stats.teacherExam;
  const tx = (t) => t + ' (2027학년도 경쟁률 ' + TX.elem + ', ' + TX.sec + ' — ' + TX.source + ')';
  // 붙을 때까지 해마다 다시 본다 (나이 제한 없음, 게임은 55세까지). 접는 길은 세 번 떨어진 뒤에야 보인다 (v1.10)
  E.push({ id: 'tc_exam', title: '임용시험', ageMin: 22, ageMax: 55, route: [], forced: true, priority: 1, weight: 1, once: false,
    // teacherTrack: 교대·사범대 모두 (진로 결정·학과 고르기에서 켜진다)
    condition: { graduated: true, jobKind: ['none', 'survival'], flags: { has: ['teacherTrack'], not: ['inService'] },
      anyOf: [{ flags: { not: ['tcExamAt'] } }, { ageReached: 'tcExamAt' }] },
    text: ['임용시험 날 아침. 교생 실습 때 아이들이 써 준 편지를 가방 안쪽에 넣었다.',
      '두 번째 임용시험. 수업 시연 연습을 하느라 거울 앞에서 혼자 판서를 했다.',
      '또 한 번의 임용시험. 동기들 단톡방에는 벌써 담임 반 사진이 올라오고 있었다.',
      '올해도 임용시험. 기출문제집 귀퉁이가 다 닳아 있었다. 이번엔 될 것 같은 날도, 아닐 것 같은 날도 있었다.',
      '몇 번째인지 세지 않기로 한 임용시험. 시험장 복도에서 처음 보는 스물두 살 수험생이 길을 물었다.'].map(tx),
    choices: [
      { label: '초등 임용시험을 본다', showIf: { flags: { not: ['sabeom'] } }, incFlag: { tcTries: 1 }, setFlagAge: { tcExamAt: 1 },
        check: { id: 'check_teacher_exam', onSuccess: TEACH, onFail: { effects: { mental: -4 } } } },
      { label: '중등 임용시험을 본다', showIf: S, incFlag: { tcTries: 1 }, setFlagAge: { tcExamAt: 1 },
        check: { id: 'check_teacher_sec', onSuccess: TEACH2, onFail: { effects: { mental: -4 } } } },
      { label: '기간제 교사로 일하면서 시험을 본다', showIf: { flags: { has: ['kyodae'] }, counters: { tcTries: { min: 1 } } }, incFlag: { tcTries: 1 }, setFlagAge: { tcExamAt: 1 },
        effects: { money: 1500, mental: -2, social: 1 },
        check: { id: 'check_teacher_exam', bonus: [{ label: '기간제로 쌓은 수업 경험', value: 1 }], onSuccess: TEACH, onFail: { effects: { mental: -3 } } } },
      { label: '기간제 교사로 일하면서 시험을 본다', showIf: { flags: { has: ['sabeom'] }, counters: { tcTries: { min: 1 } } }, incFlag: { tcTries: 1 }, setFlagAge: { tcExamAt: 1 },
        effects: { money: 1500, mental: -2, social: 1 },
        check: { id: 'check_teacher_sec', bonus: [{ label: '기간제로 쌓은 수업 경험', value: 1 }], onSuccess: TEACH2, onFail: { effects: { mental: -3 } } } },
      { label: '교사의 길을 접고 다른 일을 찾는다', showIf: { counters: { tcTries: { min: 3 } } },
        setFlag: { kyodae: false, sabeom: false, teacherTrack: false, teacherQuit: true }, changeRoute: 'study', effects: { mental: 2 },
        result: '지도서와 교구를 후배에게 물려주었다. 다른 길도 결국 사람을 가르치는 일일지 모른다고 생각했다.' }
    ] });

  // ev: 초등·중고등 공통, el: 초등만, sc: 중·고등만
  const mk = (br) => (o) => E.push(Object.assign({ weight: 16, once: true, ageMin: 23, ageMax: 59, route: ['public'], condition: { branch: br } }, o));
  const ev = mk(['teacher', 'teacherSec']), el = mk(['teacher']), sc = mk(['teacherSec']);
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
  el({ id: 'tc_winter', title: '겨울방학과 새 학년',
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
  el({ id: 'tc_sports_day', title: '운동회',
    text: '운동회 날 아침, 운동장에 만국기를 다느라 사다리를 세 번 옮겼다.',
    choices: [
      { label: '반 계주를 같이 뛴다', effects: { health: 2, social: 2, bond: 1 }, result: '아이들이 "선생님 꼴찌!"라고 외치며 박수를 쳤다.' },
      { label: '본부석에서 방송을 맡는다', effects: { social: 1, mental: 1 }, result: '마이크를 잡자 목소리가 운동장 끝 담장까지 닿았다.' }
    ] });
  el({ id: 'tc_alone_kid', title: '늘 혼자인 아이',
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
  el({ id: 'tc_alumni', title: '졸업한 제자', ageMin: 35,
    text: '모르는 번호로 문자가 왔다. "선생님, 저 기억하세요? 저 이번에 취직했어요."',
    choices: [
      { label: '밥 한번 먹자고 답한다', effects: { bond: 3, mental: 4 }, result: '식당에서 마주 앉은 어른의 얼굴 위로 열두 살 아이 얼굴이 겹쳐 보였다.' },
      { label: '축하 답장을 길게 쓴다', effects: { mental: 3 }, result: '답장을 보내고 옛 학급 사진을 한참 찾아봤다.' }
    ] });

  // 교원 정년 62세 (v1.10, 교육공무원법)
  E.push({ id: 'tc_retire', title: '정년 퇴임', ageMin: 62, ageMax: 70, route: [], forced: true, weight: 1, once: true,
    condition: { branch: ['teacher', 'teacherSec'] },
    text: '마지막 종례. 칠판에 "그동안 고마웠다"고 쓰고, 지우개를 들었다가 그냥 내려놓았다.',
    choices: [
      { label: '퇴직금을 받고 쉰다', retire: true, effects: { mental: 4, bond: 2 }, result: '다음 날 아침 8시 40분, 습관처럼 시계를 봤다.' },
      { label: '방과후 강사로 아이들을 계속 만난다', retire: true, changeRoute: 'survival', effects: { social: 2 }, result: '출석부 대신 이름표 스티커를 챙겼다. 아이들은 여전히 "선생님"이라고 불렀다.' }
    ] });

  // ── 중·고등 교사 (v1.09) ──
  sc({ id: 'ts_class', title: '5교시 수업',
    text: '점심 먹고 난 5교시. 교과서를 펴자 교실 절반이 책상에 엎드렸다.',
    choices: [
      { label: '창문을 열고 짧은 퀴즈를 낸다', effects: { social: 2, mental: 1 }, result: '틀린 답에 반 전체가 웃음이 터졌고, 그 뒤로는 아무도 엎드리지 않았다.' },
      { label: '진도를 그대로 나간다', effects: { study: 1, mental: -2 }, result: '종이 울리자 엎드렸던 아이 하나가 "선생님 수고하셨습니다" 하고 일어났다.' }
    ] });
  sc({ id: 'ts_counsel', title: '진학 상담',
    text: '고3 담임을 맡았다. 상담실 책상 위에 생활기록부와 모의고사 성적표가 나란히 놓였다.',
    choices: [
      { label: '아이가 하고 싶은 것부터 묻는다', check: { id: 'check_teacher_talk',
          onSuccess: { effects: { social: 3, bond: 2 } }, onFail: { effects: { mental: -2 } } } },
      { label: '배치표대로 현실적인 학교를 권한다', effects: { study: 1, mental: -1 }, result: '아이는 고개를 끄덕였지만 상담실을 나가는 어깨가 조금 처져 있었다.' }
    ] });
  sc({ id: 'ts_night', title: '야간 자율학습 감독',
    text: '밤 10시, 복도 끝까지 불 켜진 교실이 이어졌다. 오늘은 내 감독 차례였다.',
    choices: [
      { label: '교실을 돌며 질문을 받아 준다', effects: { social: 2, health: -1 }, result: '수학 문제 하나를 세 아이에게 다른 방법으로 설명했다.' },
      { label: '교무실에서 수업 준비를 한다', effects: { study: 2 }, result: '내일 수업 자료를 다 만들고 나니 교문 밖 학원 차들이 줄지어 서 있었다.' }
    ] });
  sc({ id: 'ts_trip', title: '수학여행',
    text: '수학여행 둘째 날 밤, 숙소 복도에서 이불 끄는 소리가 났다.',
    choices: [
      { label: '못 본 척 한 번 넘어간다', effects: { bond: 2, mental: 1 }, result: '다음 날 아침, 아이들이 유난히 일찍 줄을 섰다.' },
      { label: '방마다 돌며 인원을 확인한다', effects: { health: -2, social: 1 }, result: '새벽 2시 점호가 끝나고 숙소 계단에 앉아 컵라면을 먹었다.' }
    ] });
  sc({ id: 'ts_suneung', title: '수능 감독', ageMin: 25,
    text: '수능 감독 차출 공문이 왔다. 구두 대신 소리 안 나는 운동화를 챙겼다.',
    choices: [
      { label: '하루 종일 서서 감독한다', effects: { health: -2, mental: -1, social: 1 }, result: '마지막 교시 종이 울리고 나서야 다리가 저린 걸 알았다.' },
      { label: '시험장 앞에서 제자들을 응원한다', effects: { bond: 3, mental: 2 }, result: '새벽 교문 앞에서 핫팩을 쥐여 주자 한 아이가 울 것 같은 얼굴로 웃었다.' }
    ] });
  sc({ id: 'ts_alumni', title: '졸업한 제자', ageMin: 35,
    text: '스승의 날, 교무실로 택배가 왔다. "선생님 덕분에 저도 선생님이 됐어요."',
    choices: [
      { label: '전화를 걸어 축하한다', effects: { bond: 3, mental: 4 }, result: '수화기 너머 목소리가 열여덟 살 때와 똑같이 들떠 있었다.' },
      { label: '답장을 손편지로 쓴다', effects: { mental: 3 }, result: '편지 끝에 "첫 담임 반은 평생 기억난다"고 적었다.' }
    ] });
})(window.GAME_DATA.events);
