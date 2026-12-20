// 생활 설정: 운동·야식·돈 굴리기·소비·사는 곳·기부 (기획서 3-6)
(function (root) {
  const LifeSim = root.LifeSim;

  LifeSim.getLifeOptions = function (state, data) {
    const L = data.life;
    return L.groups.map(g => {
      const over = g.toAge != null && state.age >= g.toAge;   // 이 나이부터는 닫힌다 (청약, v0.49)
      const unlocked = state.age >= g.fromAge && !over;
      const why = over ? g.toAgeReason.replace('{n}', g.toAge) : L.lockedAgeReason.replace('{n}', g.fromAge);
      const options = (g.options || []).map(o => {
        const locked = !unlocked || (o.minMoney != null && state.stats.money < o.minMoney) ||
          (o.needsHome && !(state.owned && state.owned.home));
        return { id: o.id, label: o.label, locked, reason: locked ? (unlocked ? o.lockedReason : why) : null };
      });
      return { key: g.key, label: g.label, toggle: !!g.toggle, unlocked,
        reason: unlocked ? null : why, value: state.life[g.key], options };
    });
  };

  // 바꿀 수 없는 값(잠김)이면 그대로 둔다. 바꾸는 데 대가는 없다.
  LifeSim.setLife = function (state, key, value, data) {
    const g = LifeSim.getLifeOptions(state, data).find(x => x.key === key);
    if (!g || !g.unlocked) return state;
    if (!g.toggle) {
      const o = g.options.find(x => x.id === value);
      if (!o || o.locked) return state;
    }
    const s = LifeSim.clone(state);
    s.life[key] = g.toggle ? !!value : value;
    return s;
  };

  // 실제로 사는 곳 (v0.77로 따로 뺌): 부모님이 모두 돌아가셨으면 부모님 집 대신, 집이 없으면 내 집 대신 월세로 본다
  LifeSim.housingNow = function (s, data) {
    let housing = s.life.housing;
    const fam = s.family;
    if (housing === 'parents' && fam && !fam.father.alive && !fam.mother.alive) housing = 'monthly';
    if (housing === 'own' && !(s.owned && s.owned.home)) housing = 'monthly';
    if (!data.life.housing[housing]) housing = 'monthly';
    return housing;
  };

  // 1년치 생활 설정 적용. income 은 올해 계획·직장에서 들어온 수입(이미 money 에 더해짐)
  // extraSpend 는 수입이 늘어 함께 는 씀씀이 (직장 연봉의 일부, 게임 값)
  // ownCosts: 상점·청약에서 이미 나간 돈의 설명 (js/shop.js ownedYear)
  LifeSim.applyLifeYear = function (state, data, rng, income, extraSpend, ownCosts, pensions) {
    const L = data.life;
    const s = LifeSim.clone(state);
    const flow = { income: income || 0, living: 0, invest: 0, donate: 0 };
    const parts = [];
    if (s.age >= 8) {
      const eff = { health: L.exerciseHealth[s.life.exercise] || 0 };
      if (s.life.lateSnack) { eff.health += L.lateSnack.health; eff.mental = L.lateSnack.mental; }
      LifeSim.applyEffects(s, eff, data);
    }
    if (s.age < 20) return { state: s, line: null, flow };

    const housing = LifeSim.housingNow(s, data);
    const H = L.housing[housing];
    const SP = L.spending[s.life.spending];
    flow.living = Math.round((L.baseLiving + H.cost + (extraSpend || 0)) * SP.mult);
    if (s.flags.inService) flow.living = 0;   // 복무 중엔 생활비가 들지 않는다 (게임 단순화)
    s.stats.money -= flow.living;
    LifeSim.applyEffects(s, H.effects, data);
    LifeSim.applyEffects(s, SP.effects, data);
    // 관계는 챙기지 않으면 멀어진다 (게임 값)
    if (L.bondFade) {
      const fam = s.flags.married || Number(s.flags.childCount || 0) > 0;
      const pl = s.plan && data.plans.find(p => p.id === s.plan);
      const mul = pl && pl.bondFadeMul != null ? pl.bondFadeMul : 1;   // v0.64: 가족·관계 계획은 덜 멀어진다
      const fade = Math.round((fam ? L.bondFade.family : L.bondFade.alone) * mul);
      if (fade) LifeSim.applyEffects(s, { bond: -fade }, data);
    }

    if (s.life.donate && flow.income > 0) {
      flow.donate = Math.max(1, Math.round(flow.income * L.donate.rate));
      s.stats.money -= flow.donate;
      s.flags.donateYears = Number(s.flags.donateYears || 0) + 1;
      s.flags.donatedTotal = Number(s.flags.donatedTotal || 0) + flow.donate;
      if (s.flags.donateYears >= L.donate.fameAfterYears) LifeSim.applyEffects(s, { fame: 1 }, data);
    }

    // 실손보험 보험료 (v0.29)
    if (s.life.insurance && L.insurance) {
      flow.insurance = (L.insurance.premium.find(p => s.age >= p.from) || {}).cost || 0;
      s.stats.money -= flow.insurance;
    }

    // 남은 돈이 있을 때만 굴린다 (빚에는 수익도 손실도 붙이지 않는다)
    const T = L.flowText;
    let investText;
    if (s.stats.money > 0) {
      const R = L.returns[s.life.invest] || L.returns.deposit;   // 옛 저장의 '청약'은 예금으로
      const rate = R.rate != null ? R.rate : R.min + rng.next() * (R.max - R.min);
      flow.invest = Math.round(s.stats.money * rate);
      s.stats.money += flow.invest;
      investText = `${T.invest} ${rate >= 0 ? '+' : ''}${(rate * 100).toFixed(1)}% (${flow.invest >= 0 ? '+' : ''}${LifeSim.won(flow.invest)})`;
    } else {
      investText = T.nothingToInvest;
    }
    // 스타트업 초기처럼 수입이 마이너스일 수도 있다
    // v1.51: 연금은 수입에서 떼어 종류별로 보여 준다
    const earned = flow.income - (pensions || []).reduce((a, p) => a + p.amount, 0);
    if (earned) parts.push(`${T.income} ${earned > 0 ? '+' : ''}${LifeSim.won(earned)}`);
    for (const p of pensions || []) parts.push(`${p.name} +${LifeSim.won(p.amount)}`);
    parts.push(`${T.living} -${LifeSim.won(flow.living)}`);
    if (flow.donate) parts.push(`${T.donate} -${LifeSim.won(flow.donate)}`);
    if (flow.insurance) parts.push(`${T.insurance} -${LifeSim.won(flow.insurance)}`);
    for (const c of ownCosts || []) parts.push(c);
    parts.push(investText);
    return { state: s, line: `💰 ${parts.join(' / ')}`, flow };
  };
})(window);
