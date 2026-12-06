// 남의 인생 엿보기 (기획서 3-9, v0.13): 한 인생을 화면 없이 끝까지 자동으로 살아 본다.
// 계획과 이벤트 선택지는 열린 것 중 무작위. 결과는 '가상의 인생'으로만 보여준다.
(function (root) {
  const LifeSim = root.LifeSim;

  LifeSim.simulateLife = function (seed, data) {
    let s = LifeSim.newGame(seed, data);
    const rng = LifeSim.createRng((seed * 7 + 1) >>> 0);
    for (let guard = 0; guard < 400 && s.alive; guard++) {
      const r = LifeSim.advanceYear(s, data, rng);
      s = r.state;
      if (r.needPlan) {
        const open = LifeSim.getPlans(s, data).filter(p => !p.locked);
        s = LifeSim.setPlan(s, rng.pick(open).plan.id, data, { isChange: false });
        continue;
      }
      if (r.died) break;
      // 선택 결과로 바로 이어지는 이벤트(예: 진학 → 학과 선택, 공채 → 지원서)까지 따라간다
      let ev = r.event;
      for (let chain = 0; ev && chain < 10; chain++) {
        const open = LifeSim.visibleChoices(ev, s).filter(c => !c.locked);
        s = LifeSim.applyChoice(s, ev, rng.pick(open).index, data, rng).state;
        ev = s.pendingEventId && data.events.find(e => e.id === s.pendingEventId);
      }
    }
    return { state: s, ending: LifeSim.judgeEnding(s, data.endings) };
  };
})(window);
