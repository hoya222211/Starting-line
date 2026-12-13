// 가족 이벤트: 형편 변화, 부모님 빚, 연애·결혼·출산, 상속 (기획서 4-5)
// wealthShift: 지금 형편 한 단계 변화, wealthNote: 출발선 기록에 남는 문장
// 형편 변화 이벤트는 한 인생에 한 번만 (counters.wealthShifts) — 너무 잦으면 현실감이 떨어진다
(function (E) {
  // ── 형편이 나빠지는 일 ──
  E.push({ id: 'fam_job_loss', title: '아버지의 실직', ageMin: 8, ageMax: 24, route: [], weight: 1, once: true,
    condition: { parentsAlive: true, wealth: ['rich', 'normal'], counters: { wealthShifts: { max: 0 } } },
    text: '아버지가 평소보다 일찍 들어오셨다. 회사 구조조정 명단에 이름이 있었다고 했다.',
    choices: [
      { label: '아무렇지 않은 척 저녁을 먹는다', wealthShift: -1, wealthNote: '아버지 실직으로 형편이 어려워짐', effects: { bond: 2, mental: -3 },
        result: '그날 저녁 식탁은 유난히 조용했다.' },
      { label: '용돈을 줄여도 된다고 말한다', wealthShift: -1, wealthNote: '아버지 실직으로 형편이 어려워짐', effects: { bond: 5, mental: -1 },
        result: '아버지는 대답 대신 머리를 한 번 쓰다듬었다.' },
      { label: '방에 들어가 문을 닫는다', wealthShift: -1, wealthNote: '아버지 실직으로 형편이 어려워짐', effects: { mental: -4 },
        result: '문 너머로 부모님의 낮은 목소리가 오래 들렸다.' }
    ] });
  E.push({ id: 'fam_shop_close', title: '가게 문을 닫던 날', ageMin: 8, ageMax: 24, route: [], weight: 1, once: true,
    condition: { parentsAlive: true, parent: ['business'], counters: { wealthShifts: { max: 0 } } },
    text: '부모님 가게 유리창에 "임대 문의" 종이가 붙었다.',
    choices: [
      { label: '마지막 날 가게 정리를 돕는다', wealthShift: -1, wealthNote: '부모님 가게 폐업으로 형편이 어려워짐', effects: { bond: 4, social: 1 },
        result: '단골손님들이 하나둘 들러 인사를 했다.' },
      { label: '아무 말도 하지 못한다', wealthShift: -1, wealthNote: '부모님 가게 폐업으로 형편이 어려워짐', effects: { mental: -3 },
        result: '간판 불이 꺼지는 걸 멀리서 봤다.' }
    ] });
  E.push({ id: 'fam_parent_ill', title: '어머니의 입원', ageMin: 10, ageMax: 40, route: [], weight: 1, once: true,
    condition: { parentsAlive: true, wealth: ['normal', 'poor'], counters: { wealthShifts: { max: 0 } } },
    text: '어머니가 큰 수술을 받게 되었다. 병원비 이야기가 오가는 동안 아무도 눈을 마주치지 않았다.',
    choices: [
      { label: '병원에 자주 들른다', wealthShift: -1, wealthNote: '어머니 투병으로 형편이 어려워짐', effects: { bond: 6, mental: -3 },
        result: '어머니는 늘 괜찮다고만 했다.' },
      { label: '돈을 보태려고 일을 늘린다', wealthShift: -1, wealthNote: '어머니 투병으로 형편이 어려워짐', effects: { money: 300, health: -2, bond: 2 },
        result: '병원비 영수증을 지갑에 접어 넣고 다녔다.' }
    ] });

  // ── 형편이 나아지는 일 ──
  E.push({ id: 'fam_promotion', title: '아버지의 승진', ageMin: 8, ageMax: 24, route: [], weight: 1, once: true,
    condition: { parentsAlive: true, wealth: ['normal', 'poor'], counters: { wealthShifts: { max: 0 } } },
    text: '아버지가 오랜만에 케이크를 사 들고 들어오셨다. 이번에 승진했다고 했다.',
    choices: [
      { label: '같이 축하한다', wealthShift: 1, wealthNote: '아버지 승진으로 형편이 나아짐', effects: { bond: 4, mental: 2 },
        result: '그날은 늦게까지 거실 불이 켜져 있었다.' }
    ] });
  E.push({ id: 'fam_business_up', title: '장사가 잘된다', ageMin: 8, ageMax: 24, route: [], weight: 1, once: true,
    condition: { parentsAlive: true, parent: ['business'], wealth: ['normal', 'poor'], counters: { wealthShifts: { max: 0 } } },
    text: '부모님 가게 앞에 줄이 생기기 시작했다. 동네 맛집으로 소문이 났다고 한다.',
    choices: [
      { label: '주말마다 일손을 돕는다', wealthShift: 1, wealthNote: '부모님 가게가 잘되어 형편이 나아짐', effects: { social: 2, bond: 2 },
        result: '계산대 뒤에서 "어서 오세요"가 입에 붙었다.' },
      { label: '공부에 집중한다', wealthShift: 1, wealthNote: '부모님 가게가 잘되어 형편이 나아짐', effects: { study: 2 },
        result: '처음으로 학원비 걱정 없이 학원에 다녔다.' }
    ] });

  // ── v0.98 한부모 가정 ({with}: 함께 사는 부모, {apart}: 따로 사는 부모) ──
  const SP = window.GAME_DATA.stats.singleParent;
  E.push({ id: 'fam_single', title: '따로 살게 된 날', ageMin: 3, ageMax: 12, route: [], forced: true, weight: 1, once: true,
    condition: { ageReached: 'singleAt', flags: { not: ['singleParent'] } },
    text: '부모님이 식탁에 마주 앉아 나를 불렀다. 앞으로는 따로 살게 되었다고 했다. 이삿짐이 나가던 날, {apart}는 내 키에 맞춰 무릎을 굽히고 오래 안아 주었다.',
    choices: [
      { label: '괜찮다고 말한다', singleParent: true, effects: { mental: -3, bond: 2 }, result: '{with}는 내 말을 듣고 한참 창밖을 봤다.' },
      { label: '왜냐고 묻는다', singleParent: true, effects: { bond: 3, mental: -1 }, result: '{with}는 "어른들 사이의 일이고, 네 잘못은 하나도 없다"고 했다.' },
      { label: '방에 들어가 그림을 그린다', singleParent: true, effects: { sense: 2, mental: -2 }, result: '그날 그린 그림에는 사람이 셋이었다.' }
    ] });
  E.push({ id: 'fam_child_aid', title: '주민센터 서류', ageMin: 8, ageMax: 17, route: [], weight: 12, once: true,
    condition: { wealth: ['normal', 'poor'], flags: { has: ['singleParent'] } },
    text: `{with}가 주민센터에서 받아 온 서류를 식탁에 펼쳤다. 한부모가족 아동양육비, 자녀 한 명에 한 달 ${SP.aid}만원. 한부모 가족이 키우는 아이 한 명에 드는 돈은 한 달 평균 ${SP.childCost}만원이었다. (${SP.source})`,
    choices: [
      { label: '서류 챙기는 걸 돕는다', check: { id: 'check_child_aid',
        onSuccess: { setFlag: { childAid: true }, effects: { mental: 2, bond: 3 }, result: '석 달 뒤 통장에 첫 지원금이 들어왔다. {with}는 그날 저녁 치킨을 시켰다.' },
        onFail: { effects: { mental: -1, bond: 2 }, result: '{with}는 "그래도 알아본 게 어디냐"며 서류를 서랍에 넣었다.' } } },
      { label: '할머니 댁에 도움을 청하자고 한다', setFlag: { childAid: true }, effects: { bond: 3, social: 1 }, result: '주말마다 할머니 댁에서 반찬통을 한가득 받아 왔다.' },
      { label: '용돈은 줄여도 괜찮다고 말한다', effects: { bond: 4, mental: -1 }, result: '{with}는 대답 대신 내 머리를 한 번 쓰다듬었다.' }
    ] });
  E.push({ id: 'fam_apart_call', title: '오랜만의 문자', ageMin: 25, ageMax: 60, route: [], weight: 5, once: true,
    condition: { apartAlive: true, flags: { has: ['singleParent'] } },
    text: '몇 년 만에 {apart}에게서 문자가 왔다. "잘 지내니. 시간 되면 밥 한번 먹자."',
    choices: [
      { label: '만나러 간다', effects: { bond: 4, mental: 1 }, result: '마주 앉으니 {apart}의 손등에 주름이 많았다. 이야기는 생각보다 길어졌다.' },
      { label: '짧게 답장한다', effects: { bond: 1 }, result: '"응, 잘 지내"라고 보냈다. 며칠 뒤 답이 왔다. "그래, 다행이다."' },
      { label: '답하지 않는다', effects: { mental: 1 }, result: '문자는 그대로 남아 있었다. 지우지도 않았다.' }
    ] });

  // ── 부모님 빚 (20세 전후, 빚 있는 집) ──
  E.push({ id: 'fam_parents_debt', title: '부모님의 빚', ageMin: 20, ageMax: 23, route: [], weight: 6, once: true,
    condition: { debt: true, parentsAlive: true },
    text: '부모님이 조심스럽게 이야기를 꺼냈다. 갚아야 할 돈이 아직 많이 남아 있다고 했다.',
    choices: [
      { label: '같이 갚는다', clearDebt: true, effects: { money: -1500, bond: 6, mental: -3 },
        result: '매달 월급의 일부가 부모님 통장으로 갔다.' },
      { label: '내 삶부터 챙기겠다고 말한다', effects: { bond: -5, mental: -2 },
        result: '어머니는 "그래, 그게 맞다"고 했지만 목소리가 떨렸다.' }
    ] });

  // ── 연애·결혼·출산 ──
  E.push({ id: 'fam_meet', title: '인연', ageMin: 24, ageMax: 38, route: [], weight: 25, once: false,
    condition: { flags: { not: ['dating', 'married'] } },
    text: ['친구의 소개로 만난 사람과 이상하게 대화가 잘 통했다.',
      '동호회에서 늘 옆자리에 앉던 사람이 커피를 마시자고 했다.',
      '일 때문에 몇 번 연락하던 사람과 어느새 사적인 이야기를 나누고 있었다.',
      '비 오는 날 우산을 같이 쓰게 된 사람과 연락처를 주고받았다.'],
    choices: [
      { label: '다시 만나자고 한다', check: { id: 'check_marriage',
          onSuccess: { setFlag: { dating: true }, effects: { mental: 3 } },
          onFail: { effects: { mental: -2 } } } },
      { label: '지금은 혼자가 편하다', effects: { mental: 1 }, result: '집에 돌아와 라면을 끓였다. 나쁘지 않았다.' }
    ] });
  E.push({ id: 'fam_marriage', title: '결혼 이야기', ageMin: 26, ageMax: 45, route: [], weight: 8, once: true, forced: true,
    condition: { flags: { has: ['dating'], not: ['married'] } },
    text: '오래 만난 사람이 조심스럽게 물었다. "우리, 같이 살래?"',
    choices: [
      { label: '결혼한다', marry: true, effects: { bond: 10, money: -1000, mental: 3 }, result: '작은 결혼식이었지만 모두가 웃었다.' },
      { label: '아직은 아니라고 한다', setFlag: { dating: false }, effects: { bond: -3, mental: -2 }, result: '그 뒤로 연락이 조금씩 뜸해졌다.' }
    ] });
  // 누구에게나 한 번은 오는 인연의 기회 (v0.8: 결혼이 너무 드물어서). 거절해도 된다.
  E.push({ id: 'fam_blind_date', title: '소개팅', ageMin: 29, ageMax: 34, route: [], forced: true, weight: 1, once: true,
    condition: { flags: { not: ['dating', 'married'] } },
    text: '"진짜 괜찮은 사람이야, 한 번만 만나 봐." 친구가 세 번째로 같은 말을 했다.',
    choices: [
      { label: '만나 본다', check: { id: 'check_marriage',
          onSuccess: { setFlag: { dating: true }, effects: { mental: 3 } },
          onFail: { effects: { mental: -2 } } } },
      { label: '정중히 거절한다', effects: { mental: 1 }, result: '혼자 보는 영화도 괜찮았다.' }
    ] });
  // 결혼하고 처음 한 번은 아이 이야기를 꼭 나눈다 (v0.8). 둘째는 아래 fam_child.
  E.push({ id: 'fam_first_child', title: '아이 이야기', ageMin: 28, ageMax: 42, route: [], forced: true, weight: 1, once: true,
    condition: { flags: { has: ['married'] }, counters: { childCount: { max: 0 } } },
    text: '신혼집 거실에서 배우자가 조카 사진을 한참 들여다보았다. "우리도… 생각해 볼까?"',
    choices: [
      { label: '아이를 갖는다', haveChild: true, effects: { bond: 6, mental: -1 }, result: '아기 침대를 조립하느라 주말 하루가 다 갔다.' },
      { label: '둘이서 지내기로 한다', effects: { mental: 1, bond: 1 }, result: '둘이서 떠나는 여행 계획을 세웠다.' }
    ] });
  E.push({ id: 'fam_child', title: '아이', ageMin: 28, ageMax: 44, route: [], weight: 14, once: false,
    condition: { flags: { has: ['married'] }, counters: { childCount: { max: 1 } } },
    text: '저녁 식탁에서 배우자가 아이 이야기를 꺼냈다.',
    choices: [
      { label: '아이를 갖는다', haveChild: true, effects: { bond: 6, mental: -1 }, result: '집 안의 모든 모서리에 쿠션을 붙였다.' },
      { label: '지금은 아니라고 한다', effects: { mental: 1 }, result: '둘이서 보내는 저녁도 나쁘지 않았다.' }
    ] });

  // ── 육아 (v0.48): 아이가 생긴 뒤 한 번. 통계는 data/stats.js society.births ──
  E.push({ id: 'fam_childcare', title: '어린이집 대기 번호', parentWords: false, ageMin: 28, ageMax: 48, route: [], weight: 25, once: true,
    condition: { counters: { childCount: { min: 1 } } },
    text: (B => `어린이집 대기 명단에 우리 아이는 서른일곱 번째였다. 복직은 석 달 뒤였다. (${B.year}년 합계출산율 ${B.tfr}, 출생아 ${B.births} — ${B.source})`)(window.GAME_DATA.stats.society.births),
    choices: [
      { label: '둘 다 일하며 자리를 기다린다', check: { id: 'check_daycare',
          onSuccess: { effects: { mental: 2 } },
          onFail: { effects: { money: -400, mental: -3 } } } },
      { label: '한 사람이 육아휴직을 쓴다', effects: { money: -600, bond: 5, mental: 1 }, result: '통장은 가벼워졌지만, 아이의 첫걸음을 직접 봤다.' },
      { label: '부모님께 도움을 청한다', showIf: { parentsAlive: true }, effects: { money: -100, bond: 2, mental: 1 }, result: '할머니 집 냉장고에 아이 사진이 하나둘 붙었다.' }
    ] });

  // ── 빚 상속 ──
  E.push({ id: 'fam_inherit_debt', title: '남겨진 빚', ageMin: 0, ageMax: 120, route: [], weight: 1, once: true, forced: true,
    condition: { flags: { has: ['inheritDebt'] } },
    text: '부모님이 남긴 것을 정리하다 보니, 갚지 못한 빚이 남아 있었다.',
    choices: [
      { label: '상속을 포기한다', setFlag: { inheritDebt: false }, clearDebt: true, effects: { mental: -2 },
        result: '서류에 도장을 찍는 손이 무거웠다.' },
      { label: '빚도 함께 물려받는다', setFlag: { inheritDebt: false }, clearDebt: true, effects: { money: -3000, bond: 3, mental: -4 },
        result: '부모님이 지고 가던 짐을 대신 지기로 했다.' }
    ] });
})(window.GAME_DATA.events);
