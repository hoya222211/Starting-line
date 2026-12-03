// 생계 루트 이벤트 (route: survival). 역전 이벤트를 반드시 둔다.
(function (E) {
  E.push({ id: 'sv_night_shift', title: '편의점 야간', ageMin: 19, ageMax: 35, route: ['survival'], condition: {}, weight: 8, once: true,
    text: '새벽 3시, 편의점 계산대. 술 취한 손님이 카드를 던지듯 내밀었다.',
    choices: [
      { label: '웃으며 계산한다', effects: { mental: -3, money: 100 }, result: '퇴근길 하늘이 파랗게 밝아 왔다.' },
      { label: '정중히 다시 달라고 한다', effects: { mental: 1, social: 1 }, result: '손님이 머쓱하게 다시 카드를 건넸다.' }
    ] });
  E.push({ id: 'sv_delivery', title: '배달 시작', ageMin: 21, ageMax: 45, route: ['survival'], condition: {}, weight: 7, once: true,
    text: '중고 오토바이를 샀다. 비 오는 날은 콜이 두 배였다.',
    choices: [
      { label: '비 오는 날에도 나간다', effects: { money: 400, health: -3 }, result: '헬멧 안으로 빗물이 스며들었다.' },
      { label: '안전이 먼저다', effects: { money: 150 }, result: '덜 벌었지만 무사히 집에 들어왔다.' }
    ] });
  E.push({ id: 'sv_contract', title: '계약 만료', ageMin: 25, ageMax: 55, route: ['survival'], condition: {}, weight: 6, once: true,
    text: '2년 계약이 끝났다. 팀장은 "다음에 좋은 자리 나면 꼭 연락하겠다"고 했다.',
    choices: [
      { label: '바로 다른 곳을 알아본다', effects: { mental: -3, money: 200 }, result: '일주일 만에 새 계약서에 사인했다.' },
      { label: '실업급여를 받으며 잠깐 쉰다', effects: { mental: 4, health: 2 }, result: '오랜만에 늦잠을 잤다.' }
    ] });
  E.push({ id: 'sv_certificate', title: '늦깎이 자격증', ageMin: 30, ageMax: 55, route: ['survival'], condition: {}, weight: 7, once: true,
    text: '퇴근길 지하철 광고판에 국비 지원 자격증 과정 안내가 붙어 있었다.',
    choices: [
      { label: '등록한다', effects: { study: 4, mental: -2, money: 800 }, setFlag: { certified: true },
        result: '쉰 명 중 가장 나이 많은 수강생이었지만, 합격자 명단에 이름이 있었다.' },
      { label: '지금은 여유가 없다', effects: {}, result: '광고판 사진만 찍어 두었다.' }
    ] });
  E.push({ id: 'sv_small_shop', title: '작은 가게', ageMin: 45, ageMax: 62, route: ['survival'], condition: { money: { min: -2000 } }, weight: 8, once: true,
    text: '오랫동안 모아 둔 돈과 손맛을 믿고, 골목 끝 작은 가게 자리를 보러 갔다.',
    choices: [
      { label: '분식집을 연다', check: { id: 'check_small_shop',
          onSuccess: { changeRoute: 'business', setFlag: { lateSuccess: true }, effects: { money: 6000, fame: 15, mental: 5 } },
          onFail: { effects: { money: -1500, mental: -5 } } } },
      { label: '지금 일을 계속한다', effects: { mental: 1 }, result: '가게 자리는 일주일 뒤 다른 사람이 계약했다.' }
    ] });
  E.push({ id: 'sv_old_friend', title: '오래된 친구의 연락', ageMin: 30, ageMax: 70, route: ['survival'], condition: {}, weight: 6, once: true,
    text: '십 년 넘게 연락이 끊겼던 중학교 친구에게서 메시지가 왔다. "잘 지내?"',
    choices: [
      { label: '만나서 소주 한잔 한다', effects: { bond: 8, mental: 4, money: -10 }, result: '새벽까지 이야기가 끊이지 않았다.' },
      { label: '"응, 잘 지내" 라고만 답한다', effects: { mental: -1 }, result: '대화는 거기서 끝났다.' }
    ] });
})(window.GAME_DATA.events);
