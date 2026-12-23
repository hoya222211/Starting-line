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


  // ── v1.03 다문화 가정 ({country}·{lang}: 어머니의 나라와 말) ──
  // 원칙: 편견은 상황으로만, 결과는 선택과 판정으로. 어머니의 나라와 말은 자산으로 그린다.
  const MC = window.GAME_DATA.stats.multicultural;
  E.push({ id: 'mc_lullaby', title: '두 개의 자장가', ageMin: 1, ageMax: 4, route: [], weight: 9, once: true, parentWords: false,
    condition: { multicultural: true, motherHome: true },
    text: '잠들기 전, 어머니는 {lang}로 된 자장가를 불러 주었다. 아버지는 같은 곡조에 한국어 가사를 붙여 따라 불렀다.',
    choices: [
      { label: '{lang} 자장가를 따라 흥얼거린다', effects: { sense: 2, bond: 2 }, revealTalent: 'pitch', result: '처음 따라 부른 말이 {lang}였다. 어머니가 영상을 찍어 {country}의 할머니에게 보냈다.' },
      { label: '두 노래를 번갈아 조른다', effects: { study: 1, bond: 2 }, revealTalent: 'language', result: '"하나 더!"를 두 나라 말로 할 줄 알게 되었다.' }
    ] });
  E.push({ id: 'mc_two_lang', title: '엄마 나라 말 해 봐', ageMin: 6, ageMax: 10, route: [], weight: 9, once: true, parentWords: false,
    condition: { multicultural: true },
    text: '쉬는 시간, 짝꿍이 어머니가 {country} 사람이라는 걸 알고 눈을 반짝였다. "{lang}로 내 이름 말해 봐!"',
    choices: [
      { label: '자랑스럽게 말해 준다', effects: { social: 3, mental: 1 }, revealTalent: 'language', result: '반 아이들이 줄을 섰다. 그날 나는 우리 반 통역사였다.' },
      { label: '부끄러워 모른다고 한다', effects: { mental: -2 }, result: '집에 와서 어머니에게 물었다. "엄마 나라 말, 나 계속 배워도 돼?" 어머니는 오래 웃었다.' }
    ] });
  E.push({ id: 'mc_notice', title: '가정통신문', ageMin: 8, ageMax: 12, route: [], weight: 7, once: true, parentWords: false,
    condition: { multicultural: true, motherHome: true },
    text: '학교 가정통신문에 어려운 한자어가 가득했다. 식탁에서 어머니가 번역기를 켰다가 끄고, 나를 쳐다봤다.',
    choices: [
      { label: '한 줄씩 쉬운 말로 읽어 드린다', effects: { study: 2, bond: 3 }, result: '"현장 체험 학습 동의서"는 "소풍 가도 돼요?"라는 뜻이었다. 어머니가 웃으며 서명했다.' },
      { label: '다문화가족지원센터의 통역 서비스를 알려 드린다', effects: { social: 2, bond: 1 }, result: '센터 선생님이 {lang}로 설명해 주었다. 어머니는 그곳 한국어 반에도 등록했다.' }
    ] });
  E.push({ id: 'mc_question', title: '"너 외국인이야?"', ageMin: 9, ageMax: 15, route: [], weight: 8, once: true, parentWords: false,
    condition: { multicultural: true },
    text: '새 학기, 뒷자리 아이가 수업 시간 내내 내 얼굴을 보더니 물었다. "너 외국인이야? 한국말 잘하네."',
    choices: [
      { label: '웃으며 차근차근 이야기한다', check: { id: 'check_mc_talk',
        onSuccess: { effects: { social: 3, mental: 2 }, result: '"나 여기서 태어났어. 엄마는 {country}에서 오셨고." 그 아이는 다음 날 {country} 음식이 뭐가 맛있냐고 물어 왔다.' },
        onFail: { effects: { mental: -2 }, result: '말을 다 하기도 전에 그 아이는 다른 친구에게 고개를 돌렸다. 집에 오는 길이 조금 길었다.' } } },
      { label: '선생님께 이야기한다', effects: { mental: 1, social: 1 }, result: '다음 주, 반 전체가 세계 여러 나라 음식을 소개하는 수업을 했다. {country} 음식 차례에 모두 나를 쳐다봤다.' },
      { label: '대꾸하지 않는다', effects: { mental: -2, sense: 1 }, result: '그날 일기장에 한 줄을 적었다. "나는 한국 사람이고, 엄마 나라도 좋아한다."' }
    ] });
  E.push({ id: 'mc_motherland', title: '어머니의 고향', ageMin: 8, ageMax: 16, route: [], weight: 7, once: true, parentWords: false,
    condition: { multicultural: true, motherHome: true },
    text: '방학이다. 어머니가 {country}의 외가에 다녀오자고 했다. 항공권 가격을 보던 어머니의 손이 잠깐 멈췄다.',
    choices: [
      { label: '외가에서 한 달을 보낸다', lockedIf: { wealth: ['poor'] }, lockedReason: '네 식구 항공권 값이 몇 달 치 생활비였다',
        effects: { sense: 2, bond: 4, social: 1 }, result: '처음 보는 사촌들이 내 이름을 {lang}로 불렀다. 돌아오는 비행기에서 어머니는 창밖만 봤다.' },
      { label: '영상 통화로 외가 식구들과 인사한다', effects: { bond: 3 }, result: '화면 너머 할머니가 내 키를 재는 시늉을 했다. 다음엔 꼭 오라고 했다.' }
    ] });
  E.push({ id: 'mc_work', title: '두 언어를 하는 사람', ageMin: 22, ageMax: 45, route: [], weight: 6, once: true, parentWords: false,
    condition: { multicultural: true },
    text: '{country} 쪽과 일하게 된 팀에서 {lang}를 하는 사람을 급히 찾았다. 누군가 내 이름을 말했다.',
    choices: [
      { label: '손을 든다', check: { id: 'check_mc_bilingual',
        onSuccess: { effects: { fame: 4, social: 2, money: 300 }, result: '첫 화상 회의에서 상대 쪽 대표가 내 발음을 듣고 웃음을 터뜨렸다. "고향 사람 같네요." 그 일은 내 이름으로 기억되었다.' },
        onFail: { effects: { mental: -1, study: 2 }, result: '집에서 쓰던 말과 일하는 말은 달랐다. 그날 밤부터 어머니에게 업무 용어를 배우기 시작했다.' } } },
      { label: '"생활 회화 정도예요"라며 사양한다', effects: { mental: 1 }, result: '대신 통역 업체 연락처를 넘겨주었다. 퇴근길에 어머니에게 전화해 {lang}로 수다를 떨었다.' }
    ] });
  E.push({ id: 'mc_vote', title: '어머니의 첫 투표', ageMin: 20, ageMax: 50, route: [], weight: 5, once: true,
    condition: { multicultural: true, motherHome: true }, parentWords: false,
    text: '귀화하고 처음 맞는 선거 날, 어머니가 신분증을 몇 번이나 확인하고 현관을 나섰다. 나도 따라나섰다.',
    choices: [
      { label: '투표소 앞에서 사진을 찍어 드린다', effects: { bond: 4, mental: 2 }, result: '어머니는 그 사진을 {country}의 가족 단톡방에 올렸다. 답장이 백 개 넘게 달렸다.' },
      { label: '같이 국밥을 먹으며 누구를 뽑았는지 묻는다', effects: { bond: 3, social: 1 }, result: '"비밀투표야." 어머니는 한국 사람보다 더 단호하게 말했다.' }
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
  // v1.57: 예전엔 '둘이서 지내기로'를 고르면 사실상 끝이었다. 미루면 3년 뒤(게임 값) 다시 묻고, 원하면 그만 물을 수 있다.
  // childAskAt: 다시 물을 나이 (아이를 가지면 비운다), childDone: 더 묻지 않기로 함
  const NOT_YET = { childAskAt: 3 };
  const ASK = [{ flags: { not: ['childAskAt'] } }, { ageReached: 'childAskAt' }];
  const STOP = { label: '이 이야기는 이제 그만하기로 한다 (다시 묻지 않음)', showIf: { ageReached: 'childAskAt' }, setFlag: { childDone: true }, effects: { mental: 2, bond: 1 } };
  E.push({ id: 'fam_first_child', title: '아이 이야기', ageMin: 28, ageMax: 44, route: [], forced: true, weight: 1, once: false,
    condition: { flags: { has: ['married'], not: ['childDone'] }, counters: { childCount: { max: 0 } }, anyOf: ASK },
    text: ['신혼집 거실에서 배우자가 조카 사진을 한참 들여다보았다. "우리도… 생각해 볼까?"',
      '마트에서 배우자가 아주 작은 양말 앞에 멈춰 섰다. 몇 해 전에 미뤄 둔 이야기가 다시 나왔다.',
      '친구네 돌잔치에서 돌아오는 길이었다. "우리, 그때랑 생각이 같아?" 신호등이 바뀔 때까지 둘 다 창밖을 보았다.',
      '작은방에는 아직 상자가 쌓여 있었다. 배우자가 말했다. "저 방, 뭐로 쓸지 이제 정할까?"'],
    choices: [
      { label: '아이를 갖는다', haveChild: true, setFlag: { childAskAt: null }, effects: { bond: 6, mental: -1 }, result: '아기 침대를 조립하느라 주말 하루가 다 갔다.' },
      { label: '지금은 둘이서 지내기로 한다', setFlagAge: NOT_YET, effects: { mental: 1, bond: 1 }, result: '둘이서 떠나는 여행 계획을 세웠다. 이 이야기는 몇 해 뒤에 다시 하기로 했다.' },
      Object.assign({}, STOP, { result: '작은방은 둘의 서재가 되었다. 책상 두 개가 나란히 놓였다.' })
    ] });
  E.push({ id: 'fam_child', title: '아이', ageMin: 28, ageMax: 44, route: [], weight: 14, once: false,
    condition: { flags: { has: ['married'], not: ['childDone'] }, counters: { childCount: { max: 1 } }, anyOf: ASK },
    text: '저녁 식탁에서 배우자가 아이 이야기를 꺼냈다.',
    choices: [
      { label: '아이를 갖는다', haveChild: true, setFlag: { childAskAt: null }, effects: { bond: 6, mental: -1 }, result: '집 안의 모든 모서리에 쿠션을 붙였다.' },
      { label: '지금은 아니라고 한다', setFlagAge: NOT_YET, effects: { mental: 1 }, result: '지금 이대로의 저녁도 나쁘지 않았다. 나중에 다시 이야기하기로 했다.' }
    ] });
  // 둘째를 미뤘으면 3년 뒤에 꼭 다시 (v1.57)
  E.push({ id: 'fam_child_again', title: '둘째 이야기', ageMin: 28, ageMax: 44, route: [], forced: true, weight: 1, once: false,
    condition: { flags: { has: ['married'], not: ['childDone'] }, counters: { childCount: { min: 1, max: 1 } }, ageReached: 'childAskAt' },
    text: ['아이가 물었다. "나는 왜 동생 없어?" 배우자와 눈이 마주쳤다. 미뤄 둔 이야기였다.',
      '작아진 아이 옷을 정리하다가 둘 다 손을 멈췄다. 버릴지 남길지 정해야 했다.'],
    choices: [
      { label: '둘째를 갖는다', haveChild: true, setFlag: { childAskAt: null }, effects: { bond: 6, mental: -2 }, result: '버리려던 아기 옷 상자를 다시 열었다.' },
      { label: '조금 더 생각해 보기로 한다', setFlagAge: NOT_YET, effects: { mental: 1 }, result: '옷 상자는 옷장 위로 올라갔다.' },
      Object.assign({}, STOP, { result: '아기 옷은 이웃집으로 갔다. 셋이서 찍은 사진을 현관에 걸었다.' })
    ] });

  // ── 육아 (v0.48): 아이가 생긴 뒤 한 번. 통계는 data/stats.js society.births ──
  E.push({ id: 'fam_childcare', title: '어린이집 대기 번호', parentWords: false, ageMin: 28, ageMax: 48, route: [], weight: 25, once: true,
    condition: { counters: { childCount: { min: 1 } }, kidAge: [0, 5] },   // v1.57: 다 큰 아이에게 나오지 않게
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
