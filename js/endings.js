// 엔딩 판정과 출발선 기록
(function (root) {
  const LifeSim = root.LifeSim;

  // order 가 작은 엔딩부터 검사해 처음 맞는 것
  // 돈 조건은 순자산(내 돈 + 집 + 청약 통장 − 대출)으로 본다 (v0.11)
  LifeSim.judgeEnding = function (state, endings) {
    if (LifeSim.netWorth && state.owned) {
      state = Object.assign({}, state, { stats: Object.assign({}, state.stats, { money: LifeSim.netWorth(state) }) });
    }
    const sorted = endings.slice().sort((a, b) => a.order - b.order);
    return sorted.find(e => LifeSim.matchesCondition(e.condition, state)) || sorted[sorted.length - 1];
  };

  // 인생 평가 카드의 "출발선 기록"
  LifeSim.buildStartRecord = function (state, data) {
    const b = data.birth;
    const label = (list, id) => (list.find(x => x.id === id) || {}).label || id;
    const born = [
      b.wealthLabels[state.birth.wealth],
      label(b.genders, state.birth.gender),
      `${label(b.regions, state.birth.region)}에서 태어남`
    ].join(' · ');
    const changes = (state.record.wealthChanges || []).map(c =>
      `${c.age}세, ${c.note} (${b.wealthLabels[c.from]} → ${b.wealthLabels[c.to]})`);
    return {
      lines: [
        state.birth.debt ? `${born} (빚 있음)` : born,
        `잠겨 있던 계획 ${state.record.lockedPlanCount}개`,
        `형편 때문에 오른 목표치 합계 +${state.record.wealthPenaltyTotal}`
      ].concat(state.birth.multi ? [LifeSim.landWords(data.family.multi.record, state, data)] : []).concat(changes).concat(state.record.singleAt != null && state.birth.single ? [`${state.record.singleAt}세, ${data.family.single.record.replace('{with}', data.family.who[state.birth.single])}`] : [])
    };
  };

  // 칭호 (v0.23): 조건에 맞는 칭호를 등급 높은 순으로. 첫째가 대표 칭호, 다음 3개가 배지.
  // 돈 조건은 엔딩처럼 순자산으로 본다.
  LifeSim.lifeTitles = function (state, data) {
    if (LifeSim.netWorth && state.owned) {
      state = Object.assign({}, state, { stats: Object.assign({}, state.stats, { money: LifeSim.netWorth(state) }) });
    }
    const got = (data.titles || []).filter(t => LifeSim.matchesCondition(t.condition, state))
      .sort((a, b) => b.rank - a.rank);   // sort 는 안정 정렬이라 같은 등급은 목록 순서를 지킨다
    return { main: got[0] || null, badges: got.slice(1, 4), all: got };
  };

  // 게임 중 칭호 알림 (v1.21): 한 번 얻으면 사라지지 않는 칭호만 (플래그·계급·횟수·나이).
  // 순자산·스탯·'없어야 하는' 조건은 나중에 바뀔 수 있어 엔딩에서만 보여 준다.
  const lasting = c => {
    const keys = Object.keys(c || {});
    return keys.length > 0 && keys.every(k =>
      (k === 'flags' && !(c.flags.not || []).length) || k === 'flagIn' || k === 'counters' || k === 'ageMin' ||
      (k === 'anyOf' && c.anyOf.every(lasting)));
  };
  LifeSim.titleLasting = lasting;
  // 새로 얻은 칭호를 등급 높은 순으로 돌려주고, 본 것으로 적고 인생 핀을 남긴다
  LifeSim.newTitles = function (state, data) {
    const got = (data.titles || []).filter(t => lasting(t.condition) && LifeSim.matchesCondition(t.condition, state));
    if (!state.titlesSeen) { state.titlesSeen = got.map(t => t.id); return []; }   // 예전 저장본: 이미 가진 것은 조용히
    const fresh = got.filter(t => !state.titlesSeen.includes(t.id)).sort((a, b) => b.rank - a.rank);
    const C = data.titleText && data.titleText.card;
    for (const t of fresh) {
      state.titlesSeen.push(t.id);
      if (C && state.milestones) state.milestones.push({ age: state.age, icon: '🏷️', text: C.pin.replace('{name}', t.name) });
    }
    return fresh;
  };

  // 끝내 몰랐던 것 (v0.22): 발견하지 못한 재능과, 형편 때문에 잠겨 있던 계획
  LifeSim.missedThings = function (state, data) {
    const M = data.missed;
    const fill = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
    const planOf = id => data.plans.find(p => p.id === id);
    const locked = (state.record.wealthLocked || []).map(x => ({ ...x, plan: planOf(x.id) })).filter(x => x.plan);
    const talents = state.birth.talents || [];
    const hidden = talents.filter(t => !state.talentsKnown.includes(t));
    const lines = hidden.map(t => {
      const name = (data.birth.talents.find(x => x.id === t) || {}).label || t;
      // 이 재능을 알아볼 수 있던 계획 중 형편 때문에 잠겼던 것
      const doors = locked.filter(x => x.plan.talentHint && x.plan.talentHint.talent === t).map(x => `${x.plan.emoji || ''} ${x.plan.label}`.trim());
      return doors.length ? fill(M.talentLocked, { talent: name, plans: doors.join(', ') }) : fill(M.talent, { talent: name });
    });
    if (!talents.length) lines.push(M.noTalent);
    else if (!hidden.length) lines.push(M.allFound);
    return {
      talentLines: lines,
      lockedLines: locked.map(x => fill(M.lockedLine, { age: x.age, name: `${x.plan.emoji || ''} ${x.plan.label}`.trim(), reason: x.plan.lockedReason || '' }))
    };
  };
})(window);
