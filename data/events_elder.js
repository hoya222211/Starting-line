// 관계가 이끄는 노년 (v0.65): 관계가 높으면 함께하는 장면, 낮으면 혼자 남는 장면. 치매도 여기서.
// 확률 배율·목표치·금액은 모두 게임 값이다. 통계는 data/stats.js elder 에 출처와 함께.
// 존엄 원칙: 치매·고독은 담담하게. 겁주거나 놀리지 않는다.
(function (E) {
  const ST = window.GAME_DATA.stats.elder;
  // 가족이 있다 = 배우자나 자녀가 있다 (가족이 없으면 '돌봄 의논'·'생신상' 같은 장면이 나오지 않는다)
  const FAMILY = { anyOf: [{ flags: { has: ['married'] } }, { counters: { childCount: { min: 1 } } }] };
  const KIDS = { counters: { childCount: { min: 1 } } };

  // ── 치매 (해마다 확률은 js/game.js, 배율은 data/life.js health.dementia) ──
  E.push({ id: 'hl_dementia', title: '자꾸 잊어버리는 것들', ageMin: 60, ageMax: 120, route: [], forced: true, weight: 1, once: true,
    condition: { flags: { has: ['dementiaFound'] } },
    text: `가스 불을 켜 둔 채 외출한 게 이번 달에만 두 번째였다. 냉장고에는 같은 두부가 세 모 들어 있었다. (65세 이상 치매 유병률 ${ST.dementia.rate65}%, 85세 이상 ${ST.dementia.rate85}% — ${ST.dementia.source})`,
    choices: [
      { label: '치매안심센터에서 검사를 받는다', setFlag: { dementia: true, dementiaCare: true }, effects: { mental: -2 },
        result: '보건소 2층에서 검사를 받았다. 일찍 알았으니 약으로 늦출 수 있다고 했다.' },
      { label: '가족에게 먼저 털어놓는다', showIf: FAMILY, setFlag: { dementia: true, dementiaCare: true }, effects: { bond: 4, mental: -1 },
        result: '말을 꺼내자 식탁이 조용해졌다. 그날 밤 아이가 검사 예약을 잡아 주었다.' },
      { label: '나이 탓이라고 넘긴다', setFlag: { dementia: true }, effects: { mental: 1 },
        result: '메모지를 냉장고에 붙이기 시작했다. 메모지가 점점 늘었다.' }
    ] });
  E.push({ id: 'hl_dementia_later', title: '이름이 떠오르지 않는 날', ageMin: 62, ageMax: 120, route: [], weight: 10, once: true,
    condition: { flags: { has: ['dementia'] } },
    text: '오래 알던 얼굴이 웃으며 인사했다. 반가운데, 이름이 떠오르지 않았다.',
    choices: [
      { label: '솔직하게 "이름이 기억나지 않는다"고 말한다', effects: { mental: 1, social: -1 }, result: '상대가 먼저 손을 잡아 주었다. 이름은 몰라도 그 손은 낯설지 않았다.' },
      { label: '가족이 정리해 준 사진첩을 함께 본다', showIf: FAMILY, effects: { bond: 3, mental: 2 }, result: '사진 아래 적힌 이름을 하나씩 소리 내어 읽었다.' },
      { label: '그냥 웃으며 고개를 끄덕인다', effects: { mental: -1 }, result: '돌아오는 길, 그 사람의 목소리만 오래 남았다.' }
    ] });

  // ── 100세: 청려장 (v0.67) ── 노인의 날(10월 2일)에 그해 100세가 된 어르신께 대통령 명의 장수 지팡이와 축하 카드
  E.push({ id: 'el_cheongryeojang', title: '청려장', ageMin: 100, ageMax: 100, route: [], forced: true, priority: 1, weight: 1, once: true,
    condition: {},
    text: `노인의 날 아침, 주민센터 직원이 길쭉한 상자를 들고 찾아왔다. 대통령 명의의 장수 지팡이 '청려장'과 축하 카드였다. 명아주 줄기로 만들었다는 지팡이는 생각보다 가벼웠다. (${ST.cheongryeojang.year}년 청려장을 받은 100세 어르신 ${ST.cheongryeojang.count} — ${ST.cheongryeojang.source})`,
    choices: [
      { label: '가족과 함께 기념사진을 찍는다', showIf: FAMILY, effects: { bond: 4, mental: 4, fame: 1 },
        milestone: { icon: '🦯', text: '100세, 청려장을 받았다' },
        result: '증손주가 지팡이를 들어 보겠다고 졸랐다. 사진 속 모두가 웃고 있었다.' },
      { label: '지팡이를 짚고 동네를 한 바퀴 돈다', effects: { mental: 4, social: 2, fame: 1 },
        milestone: { icon: '🦯', text: '100세, 청려장을 받았다' },
        result: '경로당 어르신들이 차례로 지팡이를 만져 보았다. "나도 받을 때까지 살아야지" 하는 말에 다 같이 웃었다.' },
      { label: '축하 카드를 액자에 넣어 걸어 둔다', effects: { mental: 3 },
        milestone: { icon: '🦯', text: '100세, 청려장을 받았다' },
        result: '카드에 적힌 내 이름을 한참 들여다보았다. 백 년이 이 한 줄에 들어 있었다.' }
    ] });

  // ── 관계가 높을 때 (60 이상) ──
  E.push({ id: 'el_hospital_company', title: '같이 가 준 사람', ageMin: 65, ageMax: 100, route: [], weight: 8, once: true,
    condition: Object.assign({ bond: { min: 60 } }, FAMILY),
    text: '정기 검진 날, 혼자 가겠다고 했는데 현관 앞에 이미 차가 서 있었다.',
    choices: [
      { label: '못 이기는 척 같이 간다', effects: { bond: 2, mental: 2, health: 2 }, result: '대기실에서 순서를 기다리는 동안 옛날이야기를 했다. 결과지도 같이 읽었다.' },
      { label: '이번엔 혼자 다녀오겠다고 한다', effects: { mental: 1 }, result: '돌아오는 길에 "괜찮대"라고 문자를 보냈다. 답장이 바로 왔다.' }
    ] });
  E.push({ id: 'el_birthday', title: '생신상', ageMin: 65, ageMax: 100, route: [], weight: 8, once: true,
    condition: Object.assign({ bond: { min: 60 } }, KIDS),
    text: '생일 아침, 거실이 북적였다. 미역국 냄새와 아이들 목소리가 한꺼번에 들어왔다.',
    choices: [
      { label: '케이크 촛불을 끈다', effects: { bond: 3, mental: 3 }, result: '초가 너무 많아 두 번에 나눠 불었다. 다들 웃었다.' },
      { label: '"이런 거 안 해도 된다"며 쑥스러워한다', effects: { bond: 2, mental: 2 }, result: '말은 그렇게 했지만 사진은 다 받아 두었다.' }
    ] });
  // 돌봄 의논: 가족(배우자·자녀)이 있고 관계가 좋을 때만. 몸이 약해졌을 때
  E.push({ id: 'el_care_talk', title: '돌봄 의논', ageMin: 75, ageMax: 110, route: [], weight: 12, once: true,
    condition: Object.assign({ bond: { min: 50 }, health: { max: 40 } }, FAMILY),
    text: '가족들이 식탁에 모였다. 누가 먼저 말을 꺼낼지 서로 눈치를 보다가, 결국 내가 말했다. "이제 도움이 좀 필요하다."',
    choices: [
      { label: '가족이 번갈아 돌봐 주기로 한다', setFlag: { careTalked: true }, effects: { bond: 4, mental: 3 },
        result: '냉장고에 요일별 당번표가 붙었다. 수요일 칸에는 손주 이름도 있었다.' },
      { label: '방문요양 서비스를 함께 알아본다', setFlag: { careTalked: true }, effects: { bond: 2, mental: 2, health: 2, money: -300 },
        result: '요양보호사 선생님이 오는 날이면 가족 단톡방에 사진이 올라왔다.' },
      { label: '"짐이 되기 싫다"며 혼자 해 보겠다고 한다', setFlag: { careTalked: true }, effects: { mental: -1, health: -1 },
        result: '가족들은 그 말을 이기지 못했다. 대신 전화가 하루 두 번으로 늘었다.' }
    ] });

  // ── 관계가 낮을 때 (20 미만) ──
  E.push({ id: 'el_silent_phone', title: '조용한 전화기', ageMin: 65, ageMax: 100, route: [], weight: 10, once: false,
    condition: { bond: { max: 19 } },
    text: ['휴대폰이 마지막으로 울린 게 언제였는지 기억나지 않았다. 광고 문자만 쌓여 있었다.',
      '주말 내내 한마디도 하지 않았다는 걸 월요일 아침에야 알았다.'],
    choices: [
      { label: '복지관 프로그램에 등록한다', effects: { social: 2, bond: 4, mental: 2, money: -30 },
        result: '노래 교실 옆자리 어르신이 다음 주에도 오냐고 물었다.' },
      { label: '오래 연락 못 한 사람에게 먼저 전화한다', check: { id: 'check_reach_out',
          onSuccess: { effects: { bond: 8, mental: 3 } },
          onFail: { effects: { mental: -2 } } } },
      { label: '주민센터에 안부 확인 서비스를 신청한다', setFlag: { welfareCheck: true }, effects: { bond: 2, mental: 1 },
        result: '이틀에 한 번, 담당자가 전화해 "식사하셨어요?" 하고 물었다.' },
      { label: '그냥 지낸다', effects: { mental: -1 }, result: '텔레비전 소리를 조금 더 키웠다.' }
    ] });
})(window.GAME_DATA.events);
