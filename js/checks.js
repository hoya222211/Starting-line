// 주사위 판정: 주사위(1~20) + 보정치 ≥ 목표치
(function (root) {
  const LifeSim = root.LifeSim;

  function talentLabel(id, data) {
    const t = data.birth.talents.find(x => x.id === id);
    return t ? t.label : id;
  }

  // extra: 선택지가 주는 보너스 [{label, value}] (예: 재수 학원 +2)
  LifeSim.resolveCheck = function (check, state, rng, data, extra) {
    data = data || root.GAME_DATA;
    const roll = rng.int(1, 20);

    // ── 보정치 (재능과 노력) ──
    const mods = [];
    if (check.stat) {
      const v = Math.floor((state.stats[check.stat] || 0) / 20);
      mods.push({ label: data.statLabels[check.stat] || check.stat, value: v });
    }
    if (check.talent && state.birth.talents.includes(check.talent)) {
      mods.push({ label: `${talentLabel(check.talent, data)} 재능`, value: 3 });
    }
    // 함께 보는 재능 (v0.42 아이돌: 외모·춤). 재능 하나마다 value
    for (const x of check.extraTalents || []) {
      if (state.birth.talents.includes(x.talent)) mods.push({ label: `${talentLabel(x.talent, data)} 재능`, value: x.value });
    }
    const plans = [].concat(check.planBonus || []);
    if (state.plan && plans.includes(state.plan)) {
      // v0.64: 계획이 가점 크기·이름을 정할 수 있다 (일에 몰두 +3, 자기계발 +2)
      const pl = (data.plans || []).find(p => p.id === state.plan) || {};
      mods.push({ label: pl.bonusLabel || check.planLabel || '계획', value: pl.checkBonus || 2 });
    }
    for (const e of extra || []) mods.push({ label: e.label, value: e.value });
    // 학과 가점: 지원한 직무에 내 학과가 주는 가점 (data/majors.js jobBonus)
    if (check.roleBonus && state.flags.major && state.flags.jobRole && data.majors) {
      const m = data.majors.list.find(x => x.id === state.flags.major);
      const v = m && m.jobBonus && m.jobBonus[state.flags.jobRole];
      if (v) mods.push({ label: `${m.name} 학과 가점`, value: v });
    }
    // 과학기술원 출신 (v1.07): 연구·개발·생산 직무 가점
    const sci = check.roleBonus && state.flags.sciInst && state.flags.jobRole && data.majors && data.majors.sciInst && data.majors.sciInst[state.flags.sciInst];
    if (sci && sci.jobBonus[state.flags.jobRole]) mods.push({ label: sci.label, value: sci.jobBonus[state.flags.jobRole] });
    if (check.majorBonus && state.flags.major && check.majorBonus[state.flags.major]) {
      const mj = data.majors && data.majors.list.find(x => x.id === state.flags.major);
      mods.push({ label: mj ? `${mj.name} 전공` : '전공', value: check.majorBonus[state.flags.major] });
    }

    // ── 목표치 (출발선) ──
    const targetMods = [];
    const w = state.wealthNow || state.birth.wealth;   // 지금 형편 기준
    const wv = (check.wealthMod && check.wealthMod[w]) || 0;
    // 이유 문장은 지금 계획·상황에 맞는 것을 먼저 (v0.57: 학원 다니는데 '인강 하나로' 가 나오지 않게)
    const alt = (check.wealthReasonIf || []).find(x => x[w] && LifeSim.matchesLock(x.if, state));
    targetMods.push({ reason: (alt && alt[w]) || (check.wealthReason && check.wealthReason[w]) || data.birth.wealthLabels[w], value: wv, type: 'wealth' });
    if (check.costly && (state.debtNow != null ? state.debtNow : state.birth.debt)) {
      targetMods.push({ reason: check.debtReason || '빚 걱정이 늘 따라다녔다', value: 2, type: 'debt' });
    }
    for (const m of check.extraMods || []) {
      if (LifeSim.matchesLock(m.if, state)) targetMods.push({ reason: m.reason, value: m.add, type: 'extra' });
    }
    // 멘탈이 낮으면 불리하다 (기획서 7-3-3)
    const MP = data.mentalPenalty;
    if (MP && !check.noMental) {
      const lv = MP.checks.find(l => state.stats.mental <= l.max);
      if (lv) targetMods.push({ reason: lv.reason, value: lv.add, type: 'mental' });
    }

    const cleanMods = mods.filter(m => m.value !== 0);
    const cleanTarget = targetMods.filter(m => m.value !== 0);
    // 승진·진급 심사는 지금 직급(계급)에 따라 목표치가 다르다 (data/career.js·data/public.js promoBase)
    let base = check.base;
    const ranks = check.rankBase && LifeSim.rankList ? LifeSim.rankList(state.job, data) : null;
    if (ranks) base = ranks[state.job.rank].promoBase || base;
    const total = roll + cleanMods.reduce((a, m) => a + m.value, 0);
    const target = base + cleanTarget.reduce((a, m) => a + m.value, 0);
    // 실력 기준 (v0.15): 스탯이 minStat 아래면 주사위가 아무리 높아도 붙지 못한다 (운만으로는 넘을 수 없는 자리)
    const statValue = check.stat ? (state.stats[check.stat] || 0) : null;
    const statLabel = check.stat ? (data.statLabels[check.stat] || check.stat) : null;
    const short = check.minStat && statValue < check.minStat ? { label: statLabel, need: check.minStat, have: statValue } : null;
    const success = total >= target && !short;
    const texts = success ? check.successText : check.failText;
    return {
      checkId: check.id, name: check.name, roll, mods: cleanMods, total,
      base, target, targetMods: cleanTarget, success, statValue, statLabel, short,
      text: texts && texts.length ? rng.pick(texts) : ''
    };
  };

  // 주사위 굴림 연출 (v1.16): 얼마나 굴릴지, 아슬아슬했는지, 20·1인지, 어떤 진동을 줄지 (화면은 ui.js)
  LifeSim.diceReveal = function (c, conf) {
    const margin = c.total - c.target;
    // 실력 기준 미달(short)은 주사위와 상관없이 떨어지므로 아슬아슬로 치지 않는다
    const close = !c.short && Math.abs(margin) <= conf.closeMargin;
    const nat = c.roll === 20 ? 'nat20' : c.roll === 1 ? 'nat1' : null;
    const buzz = conf.buzz[nat] || (close ? conf.buzz.close : c.success ? conf.buzz.ok : null);
    return { ms: close ? conf.closeMs : conf.ms, close, nat, margin, buzz };
  };

  // 형편 때문에 오른 목표치를 출발선 기록에 더한다
  LifeSim.applyCheckRecord = function (state, result) {
    const s = LifeSim.clone(state);
    s.record.wealthPenaltyTotal += result.targetMods
      .filter(m => m.type === 'wealth' || m.type === 'debt')
      .reduce((a, m) => a + m.value, 0);
    // 칭호용 기록 (v0.23): 주사위 20·1이 나온 횟수 (수능 횟수는 이벤트가 suneungTries 로 이미 센다)
    const inc = k => { s.flags[k] = Number(s.flags[k] || 0) + 1; };
    if (result.roll === 20) inc('nat20');
    if (result.roll === 1) inc('nat1');
    return s;
  };
})(window);
