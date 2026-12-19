// 시기별 계획: 잠금 판정, 선택, 1년치 성장
(function (root) {
  const LifeSim = root.LifeSim;

  // 상태를 깊게 복사한다 (로직은 원본을 바꾸지 않는다)
  LifeSim.clone = LifeSim.clone || function (s) { return JSON.parse(JSON.stringify(s)); };

  // 조건 객체(lockedIf 등)가 현재 상태에 해당하는지
  LifeSim.matchesLock = function (cond, state) {
    if (!cond) return false;
    const b = state.birth;
    // 잠금은 '지금 형편'을 따른다 (출생 형편은 출발선 기록용)
    const wealth = state.wealthNow || b.wealth;
    const debt = state.debtNow != null ? state.debtNow : b.debt;
    if (cond.wealth && cond.wealth.includes(wealth)) return true;
    if (cond.debt === true && debt) return true;
    if (cond.gender && cond.gender === b.gender) return true;
    if (cond.region && cond.region.includes(b.region)) return true;
    if (cond.noRetries && state.retriesLeft <= 0) return true;
    if (cond.plan && cond.plan.includes(state.plan)) return true;   // 지금 계획 (v0.57)
    // 집 계약금이 모자라다 (v0.11, 'sub' 또는 집 id)
    if (cond.cantAfford && LifeSim.homeDownShort && LifeSim.homeDownShort(state, root.GAME_DATA, cond.cantAfford) > 0) return true;
    if (cond.musicStage && state.job && state.job.kind === 'music' && cond.musicStage.includes(state.job.stage)) return true;   // v0.83
    if (cond.pro && LifeSim.matchesCondition({ pro: cond.pro }, state)) return true;   // v1.45
    if (cond.flagIs && Object.entries(cond.flagIs).every(([k, v]) => state.flags && state.flags[k] === v)) return true;
    return false;
  };

  LifeSim.getPlans = function (state, data) {
    return data.plans
      .filter(p => p.periods.includes(state.periodId))
      // showIf: 조건이 맞을 때만 보이는 계획 (예: 직장 계획은 직업이 있을 때만)
      .filter(p => !p.showIf || !LifeSim.matchesCondition || LifeSim.matchesCondition(p.showIf, state))
      .map(plan => {
        const locked = !plan.default && LifeSim.matchesLock(plan.lockedIf, state);
        return { plan, locked, lockedReason: locked ? plan.lockedReason || null : null };
      });
  };

  // 지금 형편을 한 단계 올리거나(+1) 내린다(-1). 출발선 기록과 타임라인에 남긴다.
  LifeSim.shiftWealth = function (state, delta, note, data) {
    data = data || root.GAME_DATA;
    const s = LifeSim.clone(state);
    const order = data.birth.wealthOrder;
    const from = s.wealthNow;
    const i = LifeSim.clamp(order.indexOf(from) + delta, 0, order.length - 1);
    const to = order[i];
    if (to === from) return s;
    s.wealthNow = to;
    s.flags.wealthShifts = Number(s.flags.wealthShifts || 0) + 1;
    s.record.wealthChanges.push({ age: s.age, from, to, note });
    const L = data.birth.wealthLabels;
    s.milestones.push({ age: s.age, icon: delta < 0 ? '📉' : '📈', text: `${note} (${L[from]} → ${L[to]})` });
    return s;
  };

  // 지금 계획을 바꾸면 줄어드는 멘탈 (0 이면 무료)
  LifeSim.planChangeCost = function (state, data) {
    const PC = data.planChange;
    if (!PC) return 0;
    return state.flags && state.flags.planChangedIn === state.periodId ? PC.mental : 0;
  };

  LifeSim.setPlan = function (state, planId, data, opts) {
    const s = LifeSim.clone(state);
    s.plan = planId;
    // 계획이 남기는 표시 (예: 입시 미술 → 미대 지원 가능, v0.40)
    const p = data.plans.find(x => x.id === planId);
    if (p && p.setFlag) Object.assign(s.flags, p.setFlag);
    // 바꾸기: 한 시기에 한 번은 무료, 그다음부터 멘탈 대가 (v0.60)
    if (opts && opts.isChange) {
      const cost = LifeSim.planChangeCost(state, data);
      if (cost) s.stats.mental = LifeSim.clamp(s.stats.mental - cost, 0, 100);
      s.flags.planChangedIn = state.periodId;
    }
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
      parts.push(k === 'money' ? `${label} ${v > 0 ? '+' : ''}${LifeSim.won(v)}` : `${label} ${v > 0 ? '+' : ''}${v}`);
    }
    return parts;
  };

  // 올해의 컨디션을 뽑는다 (기획서 3-5)
  LifeSim.rollMood = function (state, data, rng) {
    const M = data.moods;
    const w = Object.assign({}, M.weights);
    if (state.stats.mental < 30) { w.slump += M.lowMentalSlumpBonus; w.normal -= M.lowMentalSlumpBonus; }
    if (state.birth.parent === 'warm' || state.birth.rare === 'iron_mental') {
      w.slump -= M.calmSlumpReduce; w.normal += M.calmSlumpReduce;
    }
    const items = Object.keys(w).map(k => ({ k, w: Math.max(0, w[k]) }));
    return rng.weighted(items, it => it.w).k;
  };

  // 최근에 쓴 문장을 피해 하나 고른다.
  // candidates 는 문장 배열 또는 [우선 풀, 대체 풀, …]. 모두 최근에 썼다면 가장 오래전에 쓴 문장을 고른다.
  LifeSim.pickFresh = function (state, candidates, rng) {
    const recent = state.recentLines || [];
    const pools = Array.isArray(candidates[0]) ? candidates : [candidates];
    let text = null;
    for (const pool of pools) {
      const fresh = pool.filter(t => !recent.includes(t));
      if (fresh.length) { text = rng.pick(fresh); break; }
    }
    if (text == null) {
      const first = pools[0];
      text = first.slice().sort((a, b) => recent.indexOf(a) - recent.indexOf(b))[0];
    }
    state.recentLines = recent.filter(t => t !== text).concat([text]).slice(-8);
    return text;
  };

  // 계획의 주 스탯: 돈이 아닌 첫 번째 양의 성장 (없으면 money)
  function mainStat(plan) {
    const k = Object.keys(plan.growth).find(k => k !== 'money' && plan.growth[k] > 0);
    return k || 'money';
  }

  // opts: { mood, jitter } — 테스트에서 컨디션·흔들림을 고정할 때만 쓴다
  LifeSim.applyPlanGrowth = function (state, data, rng, opts) {
    const s = LifeSim.clone(state);
    const plan = data.plans.find(p => p.id === s.plan);
    if (!plan) return { state: s, line: '', text: '', mood: 'normal', revealedTalent: null };
    const mood = (opts && opts.mood) || LifeSim.rollMood(s, data, rng);
    const main = mainStat(plan);

    const effects = {};
    // 멘탈이 낮은 해에는 성장이 절반 (기획서 7-3-3)
    const MP = data.mentalPenalty;
    const tired = MP && s.stats.mental <= MP.growthMax;
    for (const [k, v] of Object.entries(plan.growth)) {
      // 수입은 컨디션과 무관. 직업이 있으면 연봉이 대신하므로 계획의 수입은 쓰지 않는다.
      if (k === 'money') { if (!s.job || v < 0) effects[k] = v; continue; }
      let g = (v > 0 && talentBoosts(s, k, data)) ? Math.round(v * 1.5) : v;
      // 스탯이 70 이상이면 성장이 절반(올림)으로 줄어든다 (너무 일찍 100에 닿지 않게)
      if (g > 0 && s.stats[k] >= 70) g = Math.ceil(g / 2);
      if (g > 0) {
        if (mood === 'good') g = Math.round(g * 1.5);
        else if (mood === 'idle') g = Math.floor(g / 3);
        else if (mood === 'slump') g = (k === main) ? -1 : 0;
        else {
          const j = opts && opts.jitter != null ? opts.jitter : rng.int(-1, 1);
          g = Math.max(0, g + j);
        }
        if (tired && k !== 'mental' && g > 0) g = Math.floor(g / 2);
      }
      effects[k] = g;
    }
    // 20세 미만의 계획 비용은 부모님이 낸다 (형편은 잠긴 계획으로 이미 드러난다)
    if (plan.cost && s.age >= 20) effects.money = (effects.money || 0) - plan.cost;
    let parts = LifeSim.applyEffects(s, effects, data);
    // 성인의 수입·지출은 '올해 돈의 흐름'에서 보여주므로 성장 줄에는 적지 않는다
    if (s.age >= 20) parts = parts.filter(p => !p.startsWith(data.statLabels.money));

    // 문장 고르기 (v0.27): 복무 중 → 55세 이상 → 20세 이상(현역 선수 나이는 빼고) → 일반 순서로 맞는 것을 쓴다
    const MD = data.moods;
    const svc = s.flags.inService && MD.serviceLines && MD.serviceLines[mood];
    const A = svc
      || (s.age >= 55 && MD.seniorLines && MD.seniorLines[mood] && MD.seniorLines[mood][main] && MD.seniorLines[mood][main].concat(
        Number(s.flags.childCount || 0) > 0 && MD.seniorKidLines && MD.seniorKidLines[mood] && MD.seniorKidLines[mood][main] || []))
      || (s.age >= 20 && !(s.flags.proField && s.age < 35) && MD.adultLines && MD.adultLines[mood] && MD.adultLines[mood][main]);
    const office = s.job && ['company', 'public', 'medical'].includes(s.job.kind);   // 회사·공직·전문직 문장
    const pool = svc ? svc : mood === 'normal'
      ? (plan.yearText || []).concat(office ? plan.officeText || [] : [], A || data.moods.lines.normal[main] || [])
      : (A || data.moods.lines[mood][main] || data.moods.lines[mood].mental);
    let text = LifeSim.pickFresh(s, pool, rng);

    // 재능 발견 (의욕·평범한 해에만)
    let revealedTalent = null;
    const hint = plan.talentHint;
    if (hint && (mood === 'good' || mood === 'normal') && s.birth.talents.includes(hint.talent) && !s.talentsKnown.includes(hint.talent)) {
      if (rng.next() < hint.chance) {
        revealedTalent = hint.talent;
        LifeSim.revealTalent(s, hint.talent, data);
        text = hint.text;
      }
    }
    const emoji = data.moods.emoji[mood];
    const line = [emoji, text, parts.join(', '), tired ? MP.growthNote : ''].filter(Boolean).join(' ');
    return { state: s, line, text, mood, revealedTalent };
  };
})(window);
