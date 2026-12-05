// 아동 보호 이벤트 (기획서 7-7, v0.8): 플레이어는 알아채는 어른의 자리에 선다.
// - 실제 사건·실제 아이·특정할 수 있는 내용은 쓰지 않는다.
// - 폭력을 묘사하지 않는다. 정황(계절에 맞지 않는 옷, 잦은 결석, 소매로 가린 멍)만 담담하게.
// - 형편 조건을 두지 않는다 (가난한 부모에 대한 편견을 만들지 않기 위해).
// - 이벤트 뒤에 공식 통계와 신고 방법(112)을 보여준다.
(function (E) {
  const S = window.GAME_DATA.stats.childAbuse;
  const INFO = ` ℹ️ ${S.year - 1}년 한 해 학대로 사망한 아동은 ${S.deaths}명입니다 (${S.source}, ${S.year}). `
    + '아동학대가 의심되면 누구나 112에 신고할 수 있습니다.';

  // 선택지는 두 장면이 같이 쓴다. 5년 뒤(cpFollowAt) 소식이 이어진다.
  const choices = [
    { label: '112에 신고한다', setFlag: { cpSeen: true }, setFlagAge: { cpFollowAt: 5 },
      check: { id: 'check_child_report',
        onSuccess: { setFlag: { cpOutcome: 'helped' }, effects: { mental: -1 }, result: INFO },
        onFail: { setFlag: { cpOutcome: 'late' }, effects: { mental: -3 }, result: INFO } } },
    { label: '아이에게 먼저 말을 걸어 본다', setFlag: { cpSeen: true }, setFlagAge: { cpFollowAt: 5 },
      check: { id: 'check_child_talk',
        onSuccess: { setFlag: { cpOutcome: 'helped' }, effects: { bond: 2 }, result: '그날 저녁, 아이와 함께 112에 전화했다.' + INFO },
        onFail: { setFlag: { cpOutcome: 'late' }, effects: { mental: -2 }, result: '다음 날 혼자 112에 전화했다.' + INFO } } },
    { label: '내 일이 아니라고 생각한다', setFlag: { cpSeen: true, cpOutcome: 'ignored' }, setFlagAge: { cpFollowAt: 5 },
      effects: { mental: -2 }, result: '그날 밤, 벽 너머가 조용한지 자꾸 귀를 기울이게 되었다.' + INFO }
  ];

  E.push({ id: 'cp_neighbor', title: '옆집 아이', ageMin: 25, ageMax: 60, route: [], weight: 5, once: true,
    condition: { flags: { not: ['cpSeen'] }, counters: { childCount: { max: 0 } } },
    text: '한겨울인데 옆집 아이가 반팔 차림으로 계단에 앉아 있었다. 요즘 학교에도 잘 안 가는 것 같았다. '
      + '눈이 마주치자 아이는 소매를 끌어내려 팔을 가렸다.',
    choices });
  E.push({ id: 'cp_classmate', title: '아이 반 친구', ageMin: 25, ageMax: 60, route: [], weight: 5, once: true,
    condition: { flags: { not: ['cpSeen'] }, counters: { childCount: { min: 1 } } },
    text: '아이 반 친구가 하원 시간이 한참 지나도록 놀이터에 혼자 남아 있었다. '
      + '"집에 가기 싫어요." 큰 소리가 나자 아이가 움찔 어깨를 웅크렸다.',
    choices });

  // 5년 뒤: 그 아이의 소식 (신고와 판정 결과에 따라 다르다)
  E.push({ id: 'cp_later', title: '그 아이의 소식', ageMin: 30, ageMax: 70, route: [], forced: true, weight: 1, once: true,
    condition: { flags: { has: ['cpSeen'] }, ageReached: 'cpFollowAt' },
    text: '몇 년이 흘렀다. 문득 그 아이가 떠올랐다.',
    choices: [
      { label: '도착한 편지를 연다', showIf: { flagIs: { cpOutcome: 'helped' } }, effects: { bond: 5, mental: 5 },
        milestone: { icon: '✉️', text: '그 아이에게서 편지가 왔다' },
        result: '고등학생이 된 그 아이가 짧은 편지를 보냈다. "그때 전화해 주셔서 고맙습니다. 저 잘 지내요."' },
      { label: '전해 들은 이야기를 떠올린다', showIf: { flagIs: { cpOutcome: 'late' } }, effects: { mental: 1 },
        result: '아이는 보호기관을 거쳐 다른 동네로 이사했다고 했다. 잘 지내는지는 알 수 없었지만, 그 집에 더는 머물지 않았다.' },
      { label: '뉴스를 끈다', showIf: { flagIs: { cpOutcome: 'ignored' } }, effects: { mental: -4 },
        result: '저녁 뉴스에 아동학대 신고가 늦었다는 소식이 짧게 지나갔다. 그 아이였는지는 알 수 없었다.' },
      // 결과 기록이 없을 때 (옛 저장 등)
      { label: '창밖을 본다', showIf: { flags: { not: ['cpOutcome'] } }, effects: { mental: 1 },
        result: '그 아이도 어딘가에서 어른이 되어 가고 있을 것이다.' }
    ] });
})(window.GAME_DATA.events);
