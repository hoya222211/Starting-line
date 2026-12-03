// 엔딩 (기획서 9장). order 가 작은 것부터 검사해 처음 맞는 엔딩을 쓴다.
// quiet: true 인 엔딩은 "다음 생에는…" 문구를 붙이지 않는다.
(function (E) {
  E.push({
    id: 'early_end', order: 0, title: '🕊️ 너무 이른 작별', quiet: true,
    condition: { ageMax: 19 },
    scene: [
      '그 아이의 시간은 다른 아이들보다 훨씬 짧았다.',
      '방에는 다 쓰지 못한 공책과 작아지지 않은 신발이 남았다.',
      '가족들은 오랫동안 그 아이의 생일을 기억했다.'
    ],
    summary: '짧았지만, 분명히 사랑받은 삶.'
  });
  E.push({
    id: 'blaze', order: 1, title: '🔥 불꽃처럼 살다 간 사람',
    condition: { flags: { has: ['ipo'] }, money: { max: -1 } },
    scene: [
      '상장 첫날의 신문 기사는 액자에 넣어 벽에 걸려 있었다.',
      '그 아래 서랍에는 갚지 못한 어음이 겹겹이 쌓여 있었다.',
      '장례식장에는 그를 원망하는 사람과 그리워하는 사람이 함께 왔다.'
    ],
    summary: '가장 높이 올랐고, 가장 크게 떨어졌다.'
  });
  E.push({
    id: 'endless_exam', order: 2, title: '📚 끝나지 않은 시험',
    condition: { counters: { examTries: { min: 10 } } },
    scene: [
      '그의 방 달력은 그 시험 날짜에 동그라미가 쳐진 채였다.',
      '책상 위 수험표들은 해마다 사진 속 얼굴만 조금씩 달랐다.',
      '마지막까지 펼쳐져 있던 문제집에는 연필 자국이 선명했다.'
    ],
    summary: '합격 대신, 끝까지 포기하지 않은 기록을 남겼다.'
  });
  E.push({
    id: 'late_bloom', order: 3, title: '🌱 늦게 핀 꽃',
    condition: { flags: { has: ['lateSuccess'] } },
    scene: [
      '사람들은 그가 쉰이 넘어서야 빛을 봤다고 말했다.',
      '그는 그 전의 시간도 전부 자기 삶이었다고 답했다.',
      '마지막 봄, 그가 심은 화분에 처음으로 꽃이 피었다.'
    ],
    summary: '늦었지만, 늦지 않았다.'
  });
  E.push({
    id: 'dragon', order: 4, title: '🐉 개천에서 난 용',
    condition: { birthWealth: ['poor'], anyOf: [{ fame: { min: 70 } }, { money: { min: 100000 } }] },
    scene: [
      '그가 자란 동네의 낡은 놀이터는 이제 없어졌다.',
      '인터뷰마다 기자들은 "노력의 비결"을 물었다.',
      '그는 매번 "운도 좋았다"고, 그리고 "모두에게 같은 기회가 있진 않았다"고 덧붙였다.'
    ],
    summary: '가장 낮은 출발선에서 가장 멀리 간 사람.'
  });
  E.push({
    id: 'icon', order: 5, title: '🏆 시대의 아이콘',
    condition: { fame: { min: 90 }, bond: { min: 60 } },
    scene: [
      '그의 이름은 한 시대를 설명하는 단어가 되었다.',
      '그래도 그가 가장 자주 꺼내 본 건 가족사진이었다.',
      '추모 행렬은 사흘 동안 이어졌다.'
    ],
    summary: '모두가 알았고, 곁의 사람들이 더 잘 알았다.'
  });
  E.push({
    id: 'lonely_success', order: 6, title: '💼 성공했지만 혼자였다',
    condition: { anyOf: [{ fame: { min: 70 } }, { money: { min: 100000 } }], bond: { max: 29 } },
    scene: [
      '넓은 거실에는 시계 소리만 크게 울렸다.',
      '휴대폰 연락처에는 수백 명이 있었지만, 대부분 거래처였다.',
      '그의 부고는 경제면 한구석에 짧게 실렸다.'
    ],
    summary: '모든 것을 가졌지만, 함께할 사람이 없었다.'
  });
  E.push({
    id: 'ordinary_happy', order: 7, title: '🏡 평범해서 다행이었다',
    condition: { money: { min: 0, max: 30000 }, bond: { min: 70 } },
    scene: [
      '특별한 일은 별로 없었다.',
      '대신 주말마다 북적이는 식탁이 있었다.',
      '마지막 날에도 누군가 그의 손을 잡고 있었다.'
    ],
    summary: '크게 이룬 건 없지만, 외롭지 않았던 삶.'
  });
  E.push({
    id: 'unknown_end', order: 8, title: '🌙 아무도 모르는 마지막',
    condition: { route: ['survival'], bond: { max: 19 } },
    scene: [
      '작은 방의 우편함에는 고지서가 쌓여 있었다.',
      '편의점 사장님은 요즘 그 손님이 안 보인다고만 생각했다.',
      '창가의 화분은 그래도 꽤 오래 살아 있었다.'
    ],
    summary: '조용히 버텼고, 조용히 떠났다.'
  });
  E.push({
    id: 'default', order: 9, title: '🕯️ 그럭저럭 살았다',
    condition: {},
    scene: [
      '좋은 날도 있었고, 힘든 날도 있었다.',
      '돌이켜 보면 대부분은 그냥 평범한 날이었다.',
      '그 평범함을 지키는 것도 쉽지는 않았다.'
    ],
    summary: '그럭저럭, 하지만 끝까지 살아낸 삶.'
  });
})(window.GAME_DATA.endings);
