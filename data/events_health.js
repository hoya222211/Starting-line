// 병과 치료비 (v0.29). 체력이 낮고 나이가 많을수록 잘 생긴다.
// - 암: 해마다 발견될 확률은 국가암정보센터 연령군별 암발생률(data/stats.js cancer)을 그대로 쓰고, 체력 보정만 게임 값이다 (js/game.js).
//   발견되면 cancerFound 플래그 → 아래 hl_cancer 가 반드시 나온다. 치료 판정 목표치는 5년 상대생존율에 맞춘 값 (data/checks.js).
// - 관절·만성질환·심장/뇌혈관·낙상: 발생 조건과 확률(weight), 치료비는 모두 게임 값이다.
// - 치료비 선택지에 medical: true 가 있으면 실손보험이 일부를 돌려준다 (data/life.js insurance).
// 존엄 원칙: 병은 담담하게. 치료의 고통이나 자극적인 장면은 쓰지 않는다.
(function (E) {
  const ST = window.GAME_DATA.stats;
  const CA = ST.cancer, CH = ST.chronic;
  const cancerNote = `(기대수명까지 살면 남자 ${CA.lifetime.m}%, 여자 ${CA.lifetime.f}%가 암에 걸린다. 5년 생존율은 ${CA.survival5y.all}% — ${CA.source})`;
  const chronicNote = `(19세 이상 고혈압 유병률 남자 ${CH.hypertension.m}%·여자 ${CH.hypertension.f}%, 당뇨병 남자 ${CH.diabetes.m}%·여자 ${CH.diabetes.f}% — ${CH.source})`;

  // ── 암 (발견되면 반드시) ──
  const CURED = { setFlag: { cancerDone: true, cancerSurvivor: true }, effects: { health: -10, mental: -3, bond: 3 },
    milestone: { icon: '🎗️', text: '암을 이겨냈다' },
    result: '5년 뒤, 의사가 "이제 정기 검진만 오시면 됩니다"라고 말했다.' };
  const NOT_CURED = { setFlag: { cancerDone: true }, setFlagAge: { cancerEndAge: 2 }, effects: { health: -20, mental: -5 },
    result: '의사는 남은 시간이 길지 않을 수 있다고 했다. 창밖 나무가 유난히 또렷하게 보였다.' };
  const treat = (bonus) => ({ id: 'check_cancer', bonus, onSuccess: CURED, onFail: NOT_CURED });
  E.push({ id: 'hl_cancer', title: '진단', ageMin: 20, ageMax: 120, route: [], forced: true, priority: 1, weight: 1, once: true,
    condition: { flags: { has: ['cancerFound'], not: ['cancerDone'] } },
    text: `재검 결과를 들으러 간 날, 의사가 모니터를 한참 보다가 의자를 돌려 앉았다. 암이었다. ${cancerNote}`,
    choices: [
      { label: '큰 병원에서 수술과 치료를 받는다 (조기 발견) · 2,000만원', showIf: { flags: { has: ['healthCheck'] } }, medical: true,
        effects: { money: -2000 }, check: treat([{ label: '검진으로 일찍 찾음', value: 3 }]) },
      { label: '큰 병원에서 수술과 치료를 받는다 · 2,000만원', showIf: { flags: { not: ['healthCheck'] } }, medical: true,
        effects: { money: -2000 }, check: treat([]) },
      { label: '집 가까운 병원에서 치료한다 · 800만원', medical: true,
        effects: { money: -800 }, check: treat([{ label: '치료 여건', value: -2 }]) },
      { label: '치료를 미룬다', effects: { mental: -3 }, check: treat([{ label: '치료를 미룸', value: -6 }]) }
    ] });
  // 치료가 듣지 않았을 때: 남은 시간을 어떻게 보낼지 (다음 해, 반드시)
  E.push({ id: 'hl_last_time', title: '남은 시간', ageMin: 20, ageMax: 120, route: [], forced: true, weight: 1, once: true,
    condition: { flags: { has: ['cancerEndAge'], not: ['lastTimeDone'] } },
    text: '달력을 한 장 넘기다가 손을 멈췄다. 하고 싶은 것과 해야 할 것을 공책에 나눠 적었다.',
    choices: [
      { label: '가족과 시간을 보낸다', setFlag: { lastTimeDone: true }, effects: { bond: 8, mental: 4 },
        result: '저녁마다 식탁에 오래 앉아 있었다. 옛날이야기에 다들 자주 웃었다.' },
      { label: '가 보고 싶던 곳에 다녀온다', setFlag: { lastTimeDone: true }, effects: { money: -300, mental: 6 },
        result: '바다가 보이는 창가에 앉아, 오래 미뤄 둔 엽서를 썼다.' },
      { label: '주변을 정리한다', setFlag: { lastTimeDone: true }, effects: { mental: 3, bond: 3 },
        result: '서랍과 통장을 정리하고, 고마운 사람들에게 짧은 편지를 썼다.' }
    ] });

  // ── 관절 (허리·무릎) ──
  E.push({ id: 'hl_joint', title: '허리와 무릎', ageMin: 40, ageMax: 85, route: [], weight: 7, once: true,
    condition: { health: { max: 45 } },
    text: '아침에 일어나 양말을 신다가 허리가 굳어 버렸다. 병원에서는 디스크라고 했다.',
    choices: [
      { label: '수술을 받는다 · 500만원', medical: true, effects: { money: -500, health: 5, mental: -1 },
        result: '한 달 뒤, 허리를 펴고 걷는 게 이렇게 편한 일인 줄 처음 알았다.' },
      { label: '물리치료를 다닌다 · 100만원', medical: true, effects: { money: -100 },
        check: { id: 'check_physio', onSuccess: { effects: { health: 4 } }, onFail: { effects: { health: -2, mental: -1 } } } },
      { label: '참고 지낸다', effects: { health: -4, mental: -2 }, result: '파스 냄새가 방에 배었다.' }
    ] });

  // ── 고혈압·당뇨 ──
  E.push({ id: 'hl_chronic', title: '혈압과 혈당', ageMin: 40, ageMax: 85, route: [], weight: 7, once: true,
    condition: { health: { max: 40 } },
    text: `건강검진 결과지에 혈압과 혈당 수치가 빨간 글씨로 찍혀 있었다. ${chronicNote}`,
    choices: [
      { label: '약을 먹으며 관리한다 · 100만원', medical: true, setFlag: { chronicCare: true }, effects: { money: -100, health: 3 },
        result: '아침마다 약 봉투를 뜯는 게 습관이 되었다.' },
      { label: '운동과 식단으로 관리해 본다',
        check: { id: 'check_chronic', onSuccess: { setFlag: { chronicCare: true }, effects: { health: 6, mental: 2 } },
          onFail: { setFlag: { chronicIgnored: true }, effects: { health: -3 } } } },
      { label: '바빠서 미룬다', setFlag: { chronicIgnored: true }, effects: { health: -4 },
        result: '결과지는 다른 서류 사이에 끼워졌다.' }
    ] });

  // ── 심장·뇌혈관 (응급) ── 체력이 아주 낮거나, 혈압·혈당 관리를 미뤘을 때
  const ER = { id: 'check_emergency',
    onSuccess: { effects: { health: -5, mental: -2 }, result: '퇴원하는 날, 의사가 "운이 좋으셨어요"라고 했다.' },
    onFail: { effects: { health: -20, mental: -5 }, result: '목숨은 건졌지만 한쪽 손에 힘이 잘 들어가지 않았다.' } };
  E.push({ id: 'hl_emergency', title: '한밤의 응급실', ageMin: 55, ageMax: 95, route: [], weight: 6, once: true,
    condition: { anyOf: [{ health: { max: 25 } }, { flags: { has: ['chronicIgnored'] } }] },
    text: '새벽에 가슴이 조여 오고 식은땀이 흘렀다. 숨이 잘 쉬어지지 않았다.',
    choices: [
      { label: '바로 119에 전화한다 · 1,500만원', medical: true, effects: { money: -1500 }, check: Object.assign({ bonus: [] }, ER) },
      { label: '조금 쉬면 괜찮아지겠지 · 그래도 1,500만원', medical: true, effects: { money: -1500 },
        check: Object.assign({ bonus: [{ label: '병원에 늦게 감', value: -6 }] }, ER) }
    ] });

  // ── 낙상·골절 ──
  E.push({ id: 'hl_fall', title: '빙판길', ageMin: 75, ageMax: 120, route: [], weight: 7, once: true,
    condition: { health: { max: 40 } },
    text: '얼어붙은 골목에서 발이 미끄러졌다. 일어나려는데 다리에 힘이 들어가지 않았다.',
    choices: [
      { label: '수술을 받는다 · 600만원', medical: true, effects: { money: -600, health: -3 },
        result: '병실 창밖으로 눈이 녹는 걸 지켜보았다. 봄에 다시 걸었다.' },
      { label: '집에서 천천히 회복한다 · 100만원', medical: true, effects: { money: -100 },
        check: { id: 'check_fall', onSuccess: { effects: { health: 2 } }, onFail: { effects: { health: -8, mental: -3 } } } }
    ] });
})(window.GAME_DATA.events);
