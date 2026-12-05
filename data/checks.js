// 주사위 판정 정의 (기획서 6장). 목표치·보정은 게임 밸런스 값.
(function (C) {
  C.push({
    id: 'check_suneung', name: '수능', base: 14, stat: 'study', talent: 'math',
    planBonus: ['hi_academy', 'hi_self'], planLabel: '수험 생활',
    wealthMod: { rich: 0, normal: 2, poor: 5 },
    wealthReason: { normal: '인강 하나로 버텼다', poor: '학원 대신 알바를 해야 했다' },
    extraMods: [{ if: { region: ['rural'] }, add: 1, reason: '입시 정보가 늘 한 박자 늦게 도착했다' }],
    successText: ['성적표를 받은 날, 엄마가 처음으로 먼저 울었다.', '원하던 대학 합격 문자가 새벽에 도착했다.'],
    failText: ['성적표를 접어 주머니에 넣고 한참을 걸었다.', '합격자 명단에 이름이 없었다. 몇 번을 새로고침해도.']
  });

  C.push({
    id: 'check_job_large', name: '대기업 공채', base: 16, stat: 'study', talent: 'speech',
    planBonus: ['yo_study'], planLabel: '취업 준비',
    wealthMod: { rich: 0, normal: 1, poor: 3 },
    wealthReason: { normal: '스터디 회비도 아껴 써야 했다', poor: '면접 정장을 빌려 입고 갔다' },
    extraMods: [
      { if: { flagIs: { uniTier: 'regional' } }, add: 2, reason: '지방대 출신이라 서류 통과가 어려웠다' },
      { if: { flagIs: { uniTier: 'college' } }, add: 4, reason: '전문대 졸업장으로는 공채 문턱이 높았다' }
    ],
    successText: ['최종 합격 메일 제목을 다섯 번 읽었다.', '사원증 사진을 몇 번이나 다시 찍었다.'],
    failText: ['"귀하의 뛰어난 역량에도 불구하고" 로 시작하는 메일이 왔다.', '최종 면접에서 마지막 질문에 말이 막혔다.']
  });

  C.push({
    id: 'check_job_small', name: '중소기업 취업', base: 9, stat: 'social',
    planBonus: ['yo_work', 'yo_study'], planLabel: '구직 활동',
    wealthMod: { rich: 0, normal: 0, poor: 1 },
    wealthReason: { poor: '면접 보러 갈 교통비도 계산해야 했다' },
    successText: ['작은 회사였지만 첫 월급이 들어왔다.', '사장님이 직접 전화를 걸어 합격을 알려 주었다.'],
    failText: ['연락을 주겠다던 회사는 끝내 연락이 없었다.', '이력서를 서른 군데 넘게 냈다.']
  });

  C.push({
    id: 'check_small_shop', name: '작은 가게 열기', base: 13, stat: 'social', talent: 'business',
    costly: true, debtReason: '대출 이자가 매달 발목을 잡았다',
    wealthMod: { rich: 0, normal: 1, poor: 2 },
    wealthReason: { normal: '권리금을 깎느라 자리가 조금 외졌다', poor: '보증금이 부족해 골목 안쪽에 자리를 잡았다' },
    successText: ['점심시간마다 가게 앞에 줄이 생겼다.', '단골손님이 다른 단골손님을 데려왔다.'],
    failText: ['개업 떡을 돌린 지 일 년 만에 임대 문의 종이를 붙였다.', '장사는 생각보다 훨씬 어려웠다.']
  });

  C.push({
    id: 'check_marriage', name: '인연', base: 11, stat: 'social', talent: 'speech',
    wealthMod: { rich: 0, normal: 0, poor: 1 },
    wealthReason: { poor: '데이트 비용을 늘 먼저 계산했다' },
    successText: ['두 번째 만남은 세 번째, 네 번째로 이어졌다.', '헤어질 때마다 다음 약속을 먼저 잡았다.'],
    failText: ['답장이 점점 늦어지더니 끊겼다.', '좋은 사람이었지만, 타이밍이 맞지 않았다.']
  });

  C.push({
    id: 'check_music_audition', name: '음악 오디션', base: 15, stat: 'sense', talent: 'pitch',
    planBonus: ['music_lesson', 'hi_music'], planLabel: '연습',
    costly: true, debtReason: '빚 독촉 전화가 연습을 끊었다',
    wealthMod: { rich: 0, normal: 2, poor: 5 },
    wealthReason: { normal: '레슨은 주 1회가 한계였다', poor: '레슨을 받을 형편이 아니었다' },
    successText: ['심사위원 한 명이 펜을 내려놓고 박수를 쳤다.', '연습생 계약서를 받아 든 손이 떨렸다.'],
    failText: ['실패. 심사위원은 "가능성은 보인다"고 했다. 그 말을 들은 날 밤에도 편의점 야간 근무가 있었다.',
      '대기실에서 들은 다른 참가자의 노래가 자꾸 귀에 맴돌았다.']
  });
})(window.GAME_DATA.checks);
