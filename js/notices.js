// 한 해 중 랜덤 알림과 "올해 일정" (기획서 3-7)
// 로직은 시간을 모른다: 어느 달에 무엇이 뜰지만 정하고, 실제 재생은 ui.js 가 한다.
(function (root) {
  const LifeSim = root.LifeSim;
  const RECENT = 20;   // 최근 알림 20개는 다시 고르지 않는다 (대략 5년)

  // 알림이 지금 상태와 그 달에 맞는지
  LifeSim.noticeFits = function (n, state, month) {
    const c = n.cond || {};
    if (c.months && !c.months.includes(month)) return false;
    if (c.housing && !(state.age >= 20 && state.life && c.housing.includes(state.life.housing))) return false;
    // parentsAlive: false → 두 분 모두 돌아가신 뒤에만
    if (c.parentsAlive === false) {
      const f = state.family;
      if (!f || f.father.alive || f.mother.alive) return false;
    }
    const rest = Object.assign({}, c);
    delete rest.months;
    delete rest.housing;
    if (rest.parentsAlive === false) delete rest.parentsAlive;
    return LifeSim.matchesCondition(rest, state);
  };

  // 올해 알림 3~5개(서로 다른 달)와 이벤트가 뜰 달(2~11월)을 정한다
  LifeSim.planYear = function (state, data, rng, hasEvent) {
    const pool = data.notices || [];
    const recent = state.recentNotices || [];
    const want = rng.int(3, 5);
    // 1~12월을 섞어 앞에서부터 알림을 붙여 본다
    const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    for (let i = months.length - 1; i > 0; i--) {
      const j = rng.int(0, i);
      [months[i], months[j]] = [months[j], months[i]];
    }
    const used = new Set();
    const notices = [];
    for (const month of months) {
      if (notices.length >= want) break;
      const seasonUsed = [...used].some(id => id.startsWith('season_'));   // 계절 알림은 1년에 1개
      const cands = pool.filter(n => !used.has(n.id) && !recent.includes(n.id) && !(seasonUsed && n.id.startsWith('season_')) && LifeSim.noticeFits(n, state, month));
      const n = rng.weighted(cands, x => x.weight || 1);
      if (!n) continue;
      used.add(n.id);
      notices.push({ month, id: n.id, text: n.text, effects: n.effects });
    }
    notices.sort((a, b) => a.month - b.month);
    return { notices, eventMonth: hasEvent ? rng.int(2, 11) : null };
  };

  // 알림 하나를 적용한다. 20세 미만의 지출은 부모님 몫이라 내 돈에서 빠지지 않는다.
  LifeSim.applyNotice = function (state, notice, data) {
    const s = LifeSim.clone(state);
    let effects = notice.effects;
    if (effects && s.age < 20 && effects.money < 0) {
      effects = Object.assign({}, effects);
      delete effects.money;
    }
    const parts = LifeSim.applyEffects(s, effects, data);
    s.recentNotices = (s.recentNotices || []).concat([notice.id]).slice(-RECENT);
    return { state: s, text: [LifeSim.parentWords(notice.text, s, data), parts.join(', ')].filter(Boolean).join(' ') };
  };
})(window);
