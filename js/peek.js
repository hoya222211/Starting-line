// 남의 인생 엿보기 (기획서 3-9, v0.13): 한 인생을 화면 없이 끝까지 자동으로 살아 본다.
// 계획은 기본 계획, 이벤트는 열린 선택지 중 무작위. 결과는 '가상의 인생'으로만 보여준다.
(function (root) {
  const LifeSim = root.LifeSim;

  LifeSim.simulateLife = function (seed, data) {
    let s = LifeSim.newGame(seed, data);
    const rng = LifeSim.createRng((seed * 7 + 1) >>> 0);
    for (let guard = 0; guard < 400 && s.alive; guard++) {
      const r = LifeSim.advanceYear(s, data, rng);
      s = r.state;
      if (r.needPlan) {
        const def = LifeSim.getPlans(s, data).find(p => p.plan.default);
        s = LifeSim.setPlan(s, def.plan.id, data, { isChange: false });
        continue;
      }
      if (r.died) break;
      if (r.event) {
        const open = LifeSim.visibleChoices(r.event, s).filter(c => !c.locked);
        s = LifeSim.applyChoice(s, r.event, rng.pick(open).index, data, rng).state;
      }
    }
    return { state: s, ending: LifeSim.judgeEnding(s, data.endings) };
  };
})(window);
