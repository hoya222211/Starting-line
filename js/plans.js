// 시기별 계획: 잠금 판정, 선택, 1년치 성장
(function (root) {
  const LifeSim = root.LifeSim;

  // 상태를 깊게 복사한다 (로직은 원본을 바꾸지 않는다)
  LifeSim.clone = LifeSim.clone || function (s) { return JSON.parse(JSON.stringify(s)); };

  // 조건 객체(lockedIf 등)가 현재 상태에 해당하는지
  LifeSim.matchesLock = function (cond, state) {
    if (!cond) return false;
    const b = state.birth;
    if (cond.wealth && cond.wealth.includes(b.wealth)) return true;
    if (cond.debt === true && b.debt) return true;
    if (cond.gender && cond.gender === b.gender) return true;
    if (cond.region && cond.region.includes(b.region)) return true;
    return false;
  };

  LifeSim.getPlans = function (state, data) {
    return data.plans
      .filter(p => p.periods.includes(state.periodId))
      .map(plan => {
        const locked = !plan.default && LifeSim.matchesLock(plan.lockedIf, state);
        return { plan, locked, lockedReason: locked ? plan.lockedReason || null : null };
      });
  };

  LifeSim.setPlan = function (state, planId, data, opts) {
    const s = LifeSim.clone(state);
    s.plan = planId;
    if (opts && opts.isChange) s.stats.mental = LifeSim.clamp(s.stats.mental - 5, 0, 100);
    return s;
  };

  // 숨겨진 재능 중 이 스탯과 연결된 것이 있는지 (공개 여부와 무관)
  function talentBoosts(state, stat, data) {
    return data.birth.talents.some(t => t.stat === stat && state.birth.talents.includes(t.id));
  }

  // 스탯 변화를 적용하고 화면용 "학업 +4" 조각을 만든다
  LifeSim.applyEffects = function (state, effects, data) {
    const parts = [];
    for (const [k, v] of Object.entries(effects || {})) {
      if (!v) continue;
      if (k === 'money') {
        state.stats.money = Math.round(state.stats.money + v);
      } else {
        state.stats[k] = LifeSim.clamp(state.stats[k] + v, 0, 100);
      }
      const label = data.statLabels[k] || k;
      parts.push(k === 'money' ? `${label} ${v > 0 ? '+' : ''}${v}만원` : `${label} ${v > 0 ? '+' : ''}${v}`);
    }
    return parts;
  };

  LifeSim.applyPlanGrowth = function (state, data, rng) {
    const s = LifeSim.clone(state);
    const plan = data.plans.find(p => p.id === s.plan);
    if (!plan) return { state: s, line: '', revealedTalent: null };

    // 성장치 계산: 재능 분야 양의 성장은 1.5배 반올림
    // 스탯이 70 이상이면 성장이 절반(올림)으로 줄어든다 (너무 일찍 100에 닿지 않게)
    const effects = {};
    for (const [k, v] of Object.entries(plan.growth)) {
      let g = (k !== 'money' && v > 0 && talentBoosts(s, k, data)) ? Math.round(v * 1.5) : v;
      if (k !== 'money' && g > 0 && s.stats[k] >= 70) g = Math.ceil(g / 2);
      effects[k] = g;
    }
    // 20세 미만의 계획 비용은 부모님이 낸다 (형편은 잠긴 계획으로 이미 드러난다)
    if (plan.cost && s.age >= 20) effects.money = (effects.money || 0) - plan.cost;
    const parts = LifeSim.applyEffects(s, effects, data);

    let text = plan.yearText && plan.yearText.length ? rng.pick(plan.yearText) : '';

    // 재능 발견
    let revealedTalent = null;
    const hint = plan.talentHint;
    if (hint && s.birth.talents.includes(hint.talent) && !s.talentsKnown.includes(hint.talent)) {
      if (rng.next() < hint.chance) {
        revealedTalent = hint.talent;
        s.talentsKnown.push(hint.talent);
        text = hint.text;
      }
    }
    return { state: s, line: [text, parts.join(', ')].filter(Boolean).join(' '), revealedTalent };
  };
})(window);
