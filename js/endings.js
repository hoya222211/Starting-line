// 엔딩 판정과 출발선 기록
(function (root) {
  const LifeSim = root.LifeSim;

  // order 가 작은 엔딩부터 검사해 처음 맞는 것
  LifeSim.judgeEnding = function (state, endings) {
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
      ].concat(changes)
    };
  };
})(window);
