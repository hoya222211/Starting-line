// 장사·창업 루트 이벤트 (기획서 7-5, v0.9)
// bizMult: 이익 배율을 더하고 뺀다, bizStage: 단계(2호점·프랜차이즈·성장·상장), bizClose: 폐업, bizSell: 매각
// 결과는 하나로 정해지지 않는다: 같은 사건도 선택과 판정으로 갈린다 (2장 원칙 1)
(function (E) {
  const SHOP = ['shop', 'shop2', 'franchise'];
  const ANY = { jobKind: ['business'] };
  const shopCond = (extra) => Object.assign({ bizStage: SHOP }, extra || {});

  // ── 가게 이야기 (한 판에 한 번씩) ──
  E.push({ id: 'bz_marketing', title: 'SNS 마케팅', ageMin: 20, ageMax: 69, route: ['business'], weight: 14, once: true,
    condition: shopCond(),
    text: '단골손님 딸이 "사장님, 요즘은 영상 하나면 돼요"라며 휴대폰을 내밀었다.',
    choices: [
      { label: '짧은 영상을 직접 찍어 올린다', effects: { mental: -1 }, check: { id: 'check_marketing',
          onSuccess: { bizMult: 0.25, effects: { fame: 3 }, result: '주말 웨이팅 줄이 골목 끝까지 이어졌다.' },
          onFail: { bizMult: -0.05, result: '촬영하느라 점심 장사를 놓쳤다.' } } },
      { label: '광고 대행사에 맡긴다', effects: { money: -500 }, check: { id: 'check_marketing', bonus: [{ label: '대행사', value: 2 }],
          onSuccess: { bizMult: 0.2 },
          onFail: { result: '보고서에는 숫자가 많았는데 손님은 그대로였다.' } } },
      { label: '맛으로만 승부한다', effects: { sense: 1 }, result: '입소문은 느렸지만 오래갔다.' }
    ] });
  E.push({ id: 'bz_tv', title: '맛집 방송 섭외', ageMin: 20, ageMax: 69, route: ['business'], weight: 10, once: true,
    condition: shopCond({ bizMult: { min: 0.8 } }),
    text: '방송국 작가라는 사람이 전화를 걸어 왔다. "사장님 가게를 꼭 소개하고 싶어서요."',
    choices: [
      { label: '출연한다', check: { id: 'check_marketing', bonus: [{ label: '방송', value: 3 }],
          onSuccess: { bizMult: 0.35, effects: { fame: 8, health: -2 }, result: '방송 다음 날, 재료가 오후 2시에 다 떨어졌다.' },
          onFail: { bizMult: -0.1, effects: { mental: -3 }, result: '편집된 화면 속 나는 퉁명스러운 사장님이었다.' } } },
      { label: '"출연료가 있다"는 말에 수상해서 거절한다', effects: { mental: 1 }, result: '나중에 들으니 돈을 받고 소개하는 곳이었다.' }
    ] });
  E.push({ id: 'bz_rent', title: '임대료 인상', ageMin: 20, ageMax: 69, route: ['business'], weight: 12, once: true,
    condition: shopCond(),
    text: '건물주가 바뀌었다. 새 건물주는 계약 갱신 전에 월세를 30% 올리겠다고 했다.',
    choices: [
      { label: '협상해 본다', check: { id: 'check_negotiate',
          onSuccess: { bizMult: -0.05, result: '인상 폭을 절반으로 줄였다.' },
          onFail: { bizMult: -0.2, effects: { mental: -3 } } } },
      { label: '그대로 받아들인다', bizMult: -0.15, effects: { mental: -2 }, result: '계산기를 몇 번이고 다시 두드렸다.' },
      { label: '골목 안쪽으로 가게를 옮긴다', effects: { money: -800 }, check: { id: 'check_marketing',
          onSuccess: { bizMult: 0.05, result: '단골들이 새 자리까지 찾아왔다.' },
          onFail: { bizMult: -0.25, result: '새 자리는 지나가는 사람이 거의 없었다.' } } }
    ] });
  E.push({ id: 'bz_rival', title: '옆 가게', ageMin: 20, ageMax: 69, route: ['business'], weight: 12, once: true,
    condition: shopCond(),
    text: '바로 옆에 같은 메뉴를 파는 대형 체인점이 문을 열었다. 개업 기념 반값 행사 현수막이 걸렸다.',
    choices: [
      { label: '가격을 내린다', bizMult: -0.1, effects: { mental: -2 }, result: '손님은 지켰지만 남는 게 없었다.' },
      { label: '메뉴로 차별화한다', check: { id: 'check_marketing',
          onSuccess: { bizMult: 0.15, effects: { sense: 2 }, result: '새 메뉴가 그 동네 명물이 되었다.' },
          onFail: { bizMult: -0.15, result: '새 메뉴는 석 달 만에 메뉴판에서 내려갔다.' } } },
      { label: '단골에게 더 잘한다', effects: { social: 2, bond: 1 }, bizMult: -0.05, result: '단골 이름을 하나씩 외웠다. 몇 명은 끝까지 남았다.' }
    ] });
  E.push({ id: 'bz_staff', title: '직원 문제', ageMin: 20, ageMax: 69, route: ['business'], weight: 12, once: true,
    condition: shopCond(),
    text: '3년을 함께한 직원이 그만두겠다고 했다. 옆 동네 가게가 월급을 더 준다고 했다.',
    choices: [
      { label: '월급을 올려 붙잡는다', bizMult: -0.05, effects: { bond: 3 }, result: '"사장님 때문에 남는 거예요." 그 말이 오래 남았다.' },
      { label: '보내 주고 새 사람을 뽑는다', bizMult: -0.1, effects: { mental: -2 }, result: '새 직원에게 처음부터 다시 가르쳤다.' },
      { label: '당분간 혼자 버틴다', effects: { health: -4, money: 300 }, result: '가게 문을 닫고 나면 손목이 시큰거렸다.' }
    ] });
  E.push({ id: 'bz_invest', title: '투자 제안', ageMin: 25, ageMax: 65, route: ['business'], weight: 10, once: true,
    condition: { bizStage: ['shop2', 'franchise'] },
    text: '외식 사업을 한다는 사람이 명함을 내밀었다. "지분 30%만 주시면 돈은 넉넉히 넣겠습니다."',
    choices: [
      { label: '투자를 받는다', bizMult: -0.15, effects: { money: 4000, mental: 2 }, result: '통장에 처음 보는 자릿수가 찍혔다. 대신 회의가 늘었다.' },
      { label: '조건을 바꿔 협상한다', check: { id: 'check_negotiate',
          onSuccess: { bizMult: -0.05, effects: { money: 3000 }, result: '지분 15%로 합의했다.' },
          onFail: { result: '상대는 웃으며 다른 가게로 갔다.' } } },
      { label: '거절한다', effects: { mental: 1 }, result: '"내 가게는 내가 한다." 혼잣말을 했다.' }
    ] });

  // ── 확장: 2호점 → 프랜차이즈 ──
  E.push({ id: 'bz_expand', title: '2호점', ageMin: 22, ageMax: 60, route: ['business'], forced: true, weight: 1, once: true,
    condition: { bizStage: ['shop'], jobYears: { min: 3 }, bizMult: { min: 1.0 } },
    text: '장사가 자리를 잡았다. 단골손님이 "옆 동네에도 하나 내 줘요"라고 했다.',
    choices: [
      { label: '2호점을 낸다', effects: { money: -4000 }, check: { id: 'check_expand',
          onSuccess: { bizStage: 'shop2', effects: { mental: 4 } },
          onFail: { bizMult: -0.25, effects: { mental: -4 }, result: '두 가게 모두 손이 모자라 맛이 흔들렸다.' } } },
      { label: '한 가게를 제대로 지킨다', bizMult: 0.05, effects: { mental: 2 }, result: '욕심을 접으니 저녁이 생겼다.' }
    ] });
  E.push({ id: 'bz_franchise', title: '가맹 문의', ageMin: 25, ageMax: 62, route: ['business'], forced: true, weight: 1, once: true,
    condition: { bizStage: ['shop2'], jobYears: { min: 6 }, bizMult: { min: 1.0 } },
    text: '"이 가게, 프랜차이즈 안 하세요?" 이번 달에만 세 번째 듣는 질문이었다.',
    choices: [
      { label: '가맹 사업을 시작한다', effects: { money: -6000 }, check: { id: 'check_franchise',
          onSuccess: { bizStage: 'franchise', effects: { fame: 12, mental: 5 } },
          onFail: { bizMult: -0.3, effects: { mental: -6 } } } },
      { label: '두 가게로 충분하다', effects: { mental: 2, bond: 2 }, result: '주말 하루는 가게 문을 닫기로 했다.' }
    ] });

  // ── 위기 ──
  E.push({ id: 'bz_recession', title: '경기 침체', ageMin: 20, ageMax: 69, route: ['business'], weight: 10, once: true,
    condition: shopCond(),
    text: '뉴스마다 소비가 얼어붙었다고 했다. 점심시간에도 빈 테이블이 보였다.',
    choices: [
      { label: '배달을 시작한다', check: { id: 'check_marketing',
          onSuccess: { bizMult: 0.05, effects: { health: -2 }, result: '배달 주문이 홀 손님 자리를 채웠다.' },
          onFail: { bizMult: -0.2, result: '배달 수수료를 빼니 남는 게 없었다.' } } },
      { label: '메뉴를 줄이고 버틴다', bizMult: -0.15, effects: { mental: -2 }, result: '버티는 것도 장사라는 말을 처음 이해했다.' },
      { label: '영업시간을 늘린다', bizMult: -0.05, effects: { health: -4 }, result: '새벽 두 시에 셔터를 내렸다.' }
    ] });
  // 이익 배율이 바닥나면 폐업 위기 (반드시)
  E.push({ id: 'bz_crisis', title: '폐업 위기', ageMin: 20, ageMax: 69, route: ['business'], forced: true, weight: 1, once: false,
    condition: { bizStage: SHOP, bizMult: { max: 0.5 } },
    // v0.47: 실제 폐업 통계를 함께 보여 준다 (data/stats.js society.closures)
    text: (C => `세 달째 월세가 밀렸다. 가게 앞에 "임대 문의" 종이를 붙이는 꿈을 꿨다. (${C.year}년 폐업 사업자 ${C.count}, 그중 ${C.slump}%가 '사업 부진' — ${C.source})`)(window.GAME_DATA.stats.society.closures),
    choices: [
      { label: '가게를 정리하고 다른 일을 찾는다', bizClose: true, changeRoute: 'survival', effects: { mental: -5 },
        result: '마지막 영업 날, 단골들이 가게 사진을 찍어 갔다.' },
      { label: '대출을 받아 다시 일으킨다', effects: { money: -3000, mental: -3 }, check: { id: 'check_marketing',
          onSuccess: { bizMult: 0.5, result: '바닥에서 다시 올라왔다. 이번엔 조금 더 단단했다.' },
          onFail: { bizClose: true, changeRoute: 'survival', effects: { mental: -5 }, result: '대출 이자만 남기고 가게 문을 닫았다.' } } }
    ] });
  // 나이가 들면 가게를 넘길지
  E.push({ id: 'bz_sell', title: '가게를 넘길까', ageMin: 58, ageMax: 69, route: ['business'], forced: true, weight: 1, once: true,
    condition: shopCond({ jobYears: { min: 5 } }),
    text: '오랜 단골이 조심스레 물었다. "사장님, 이 가게 저한테 넘기실 생각 없으세요?"',
    choices: [
      { label: '가게를 넘기고 쉰다', bizSell: true, effects: { mental: 5, bond: 3 }, result: '가게 열쇠를 건네고, 손님으로 다시 들렀다.' },
      { label: '몸이 허락할 때까지 한다', effects: { health: -2, mental: 2 }, result: '셔터를 올리는 소리로 하루를 시작했다.' }
    ] });

  // ── 스타트업: 창업 → 투자 유치 → 성장 → 상장 ──
  E.push({ id: 'bz_startup_idea', title: '창업 아이템', ageMin: 24, ageMax: 45, route: [], weight: 4, once: true,
    condition: { jobKind: ['company', 'none'], social: { min: 40 }, flags: { not: ['inService', 'musicTrainee', 'academy', 'examTrack'] },
      anyOf: [{ graduated: true, flags: { has: ['university'] } }, { flags: { has: ['employed'] } }] },
    text: '퇴근길에 떠오른 아이디어를 메모장에 적었다. 밤새 생각해도 말이 되는 것 같았다.',
    choices: [
      { label: '회사를 나와 창업한다', retire: 'ownPath', getJob: { kind: 'business', stage: 'startup' }, effects: { mental: 3, money: -1000 },
        setFlagAge: { pitchAt: 1 }, result: '공유 오피스 책상 하나를 빌렸다. 명함에 "대표"라고 적었다.' },
      { label: '메모장을 닫는다', effects: { mental: -1 }, result: '그 아이디어는 2년 뒤 다른 회사의 광고에서 봤다.' }
    ] });
  E.push({ id: 'bz_pitch', title: '투자 설명회', ageMin: 25, ageMax: 60, route: ['business'], forced: true, weight: 1, once: false,
    then: ['su_ramen', 'su_garage', 'su_pivot', 'su_investor_dog', 'su_promise', 'su_first_user', 'su_bug', 'su_gr_name', 'su_gr_early'],   // v1.62: 설명회 뒤에는 회사의 한 장면이 이어진다
    condition: { bizStage: ['startup'], ageReached: 'pitchAt' },
    text: ['발표 순서는 열두 팀 중 열한 번째였다. 심사역들의 표정이 지쳐 보였다.',
      '다시 투자 설명회. 지난번 받은 질문들에 대한 답을 자료 맨 뒤에 붙여 두었다.',
      '이번엔 첫 번째 순서였다. 심사역들이 아직 커피를 다 마시지도 않았다.'],
    choices: [
      { label: '발표한다', showIf: { counters: { pitchTries: { max: 3 } } }, incFlag: { pitchTries: 1 }, setFlagAge: { pitchAt: 1 }, check: { id: 'check_pitch',
          onSuccess: { bizStage: 'growth', setFlagAge: { ipoAt: 4 }, effects: { money: 3000, mental: 5, fame: 5 } },
          onFail: { effects: { mental: -4 } } } },
      { label: '접고 회사로 돌아간다', showIf: { counters: { pitchTries: { min: 1 } } }, bizClose: true, check: { id: 'check_job_move',
          onSuccess: { getJob: { kind: 'company', size: 'small', role: 'planning' }, result: '창업 경험을 반겨 주는 회사가 있었다.' },
          onFail: { changeRoute: 'survival', effects: { mental: -3 }, result: '창업하며 보낸 시간을 이력서 한 줄로 설명하기 어려웠다.' } } }
    ] });
  E.push({ id: 'bz_ipo', title: '상장 심사', ageMin: 28, ageMax: 65, route: ['business'], forced: true, weight: 1, once: false,
    then: ['su_gr_early', 'su_gr_offer', 'su_gr_layoff', 'su_li_price', 'su_li_meeting', 'su_li_empty', 'su_li_kids'],
    condition: { bizStage: ['growth'], ageReached: 'ipoAt', counters: { ipoTries: { max: 1 } } },
    text: '증권사 사람들이 사무실에 상주하기 시작했다. 서류 더미가 천장까지 닿을 것 같았다.',
    choices: [
      { label: '상장에 도전한다', incFlag: { ipoTries: 1 }, setFlagAge: { ipoAt: 2 }, check: { id: 'check_ipo',
          onSuccess: { bizStage: 'listed', setFlag: { ipo: true }, effects: { money: 30000, fame: 25, mental: 6 } },
          onFail: { effects: { mental: -4 } } } },
      { label: '회사를 대기업에 매각한다', bizSell: true, effects: { money: 8000, mental: 3 }, result: '인수 계약서에 서명하는 손이 가벼웠다.' }
    ] });
  E.push({ id: 'bz_listed_crisis', title: '무리한 확장', ageMin: 30, ageMax: 69, route: ['business'], weight: 14, once: true,
    condition: { bizStage: ['listed'] },
    text: '이사회에서 해외 진출 안건이 올라왔다. 주가는 연일 최고치였다.',
    choices: [
      { label: '해외로 크게 나간다', check: { id: 'check_ipo',
          onSuccess: { bizMult: 0.4, effects: { fame: 10 }, result: '해외 매출이 국내를 넘어섰다.' },
          onFail: { bizClose: true, changeRoute: 'survival', effects: { money: -60000, fame: -10, mental: -10 }, result: '확장은 무너졌다. 회사도, 이름도 남지 않았다. 대리운전 일을 시작했다.' } } },
      { label: '지금 규모를 지킨다', effects: { mental: 2 }, result: '"겁쟁이"라는 기사도 났지만 회사는 무사했다.' }
    ] });
  E.push({ id: 'bz_startup_night', title: '스타트업의 밤', ageMin: 24, ageMax: 60, route: ['business'], weight: 12, once: true,
    condition: { bizStage: ['startup', 'growth'] },
    text: '새벽 3시 사무실. 개발자 한 명이 의자 세 개를 붙여 잠들어 있었다.',
    choices: [
      { label: '담요를 덮어 주고 같이 밤을 새운다', effects: { health: -3, social: 2, bond: 1 }, result: '아침 해가 뜰 때 서버 장애가 풀렸다.' },
      { label: '모두 집에 보낸다', effects: { mental: 2 }, bizMult: -0.05, result: '출시는 일주일 미뤄졌지만 아무도 그만두지 않았다.' }
    ] });
})(window.GAME_DATA.events);
