// 한 해 진행: 시기 전환, 계획 성장, 노화, 사망, 이벤트
(function (root) {
  const LifeSim = root.LifeSim;

  LifeSim.PERIODS = [
    { id: 'childhood', label: '유년기', from: 0, to: 7, hasPlan: false, targetStops: 2 },
    { id: 'elementary', label: '초등학생', from: 8, to: 13, hasPlan: true, targetStops: 3 },
    { id: 'middle', label: '중학생', from: 14, to: 16, hasPlan: true, targetStops: 3 },
    { id: 'high', label: '고등학생', from: 17, to: 19, hasPlan: true, targetStops: 3 },
    { id: 'youth', label: '청년', from: 20, to: 29, hasPlan: true, targetStops: 3 },
    { id: 'thirties', label: '30대', from: 30, to: 39, hasPlan: true, targetStops: 3 },
    { id: 'midlife', label: '중년', from: 40, to: 59, hasPlan: true, targetStops: 6, maxStops: 8 },   // v0.16: 20년에 3번이면 5~7년씩 아무 일이 없어서 늘림
    { id: 'senior', label: '노년', from: 60, to: 79, hasPlan: true, targetStops: 5, maxStops: 7 },   // v0.16
    // v0.11: 80세 이후. 끝이 정해져 있지 않아 '남은 해'는 from + spanGuess 까지로 본다
    { id: 'twilight', label: '황혼', from: 80, to: 999, hasPlan: true, targetStops: 4, maxStops: 6, spanGuess: 10 }
  ];
  const MAX_STOPS = 4;
  const MAX_AGE = 120;   // v0.66: 안전장치일 뿐 (게임 값). 100세 이후는 사망 확률이 정한다

  LifeSim.periodOf = function (age) {
    return LifeSim.PERIODS.find(p => age >= p.from && age <= p.to);
  };

  LifeSim.newGame = function (seed, data) {
    const birth = LifeSim.rollBirth(LifeSim.createRng(seed), data);
    return LifeSim.createCharacter(birth, seed, data);
  };

  // 40세 이후 사망 확률 (게임 밸런스 함수, 통계 아님). 70~90세에 대부분 사망하도록 맞춤.
  // v0.28: 체력의 무게를 키움 — 체력 0 → 3배, 50 → 1.75배, 100 → 0.5배 (예전 1.5~0.5배)
  LifeSim.deathChance = function (age, health) {
    const healthFactor = 3 - 2.5 * health / 100;
    return Math.min(1, 0.00042 * Math.exp(0.105 * (age - 40)) * healthFactor);
  };

  // 지금 살고 있는 나이의 사망 확률. 20세 미만은 공식 통계만 쓰고 게임 스탯과 무관하다.
  function mortality(state, data) {
    const age = state.age;
    const m = data.stats.childMortality;
    const pick = (group) => (m.byWealth && group[state.birth.wealth] != null) ? group[state.birth.wealth] : group.all;
    if (age === 0) return pick(m.infant);
    if (age <= 9) return pick(m.child);
    if (age <= 19) return pick(m.teen);
    // 암 치료가 듣지 않았으면 (v0.29) 그 뒤로 해마다 높은 확률 (게임 값)
    const endAge = state.flags.cancerEndAge;
    if (endAge && age >= endAge) return data.health.cancerEndChance;
    if (age < 40) return 0;
    const pl = state.plan && data.plans.find(p => p.id === state.plan);   // v0.64: 황혼 '몸 돌보기'
    return LifeSim.deathChance(age, state.stats.health) * (pl && pl.deathMul ? pl.deathMul : 1);
  }

  // 유년기: 나이별 장면 또는 부모 성향 문장 + 부모 성향에 따른 성장 (기획서 3-5)
  function childhoodGrowth(s, data, rng) {
    const C = data.childhood;
    const parent = data.birth.parents.find(p => p.id === s.birth.parent);
    const parts = LifeSim.applyEffects(s, parent ? parent.childGrowth : {}, data);
    const scenes = C.byAge[s.age] || [];
    const parentLines = C.byParent[s.birth.parent] || [];
    const useParent = !scenes.length || (parentLines.length && rng.next() < C.parentChance);
    const text = LifeSim.parentWords(LifeSim.pickFresh(s, useParent ? [parentLines, scenes] : [scenes, parentLines], rng), s, data);
    return { text, line: [text, parts.join(', ')].filter(Boolean).join(' ') };
  }

  function agingLine(s, data) {
    // 나이 들며 빠지는 체력 (data/life.js aging, 게임 값). 20 아래로 처음 내려가면 알림 한 줄 (v0.28)
    const A = data.life.aging;
    const loss = (A.steps.find(t => s.age >= t.from) || {}).loss || 0;
    if (!loss) return '';
    const before = s.stats.health;
    const parts = LifeSim.applyEffects(s, { health: -loss }, data).join(', ');
    if (before >= A.lowHealth && s.stats.health < A.lowHealth) return `${parts} ${A.lowHealthLine}`;
    return parts;
  }

  // 남은 해와 이미 멈춘 횟수로 이번 해 이벤트 확률을 정한다
  function eventChance(s, period, data) {
    // v0.82: 활동 중인 아이돌은 멈춤이 더 있다 (컴백·재계약 같은 반드시 오는 일이 자리를 다 써서 아이돌 생활이 안 보였다)
    const MU = data && data.music, PR = data && data.pro, j = s.job;
    // 활동 중인 아이돌(v0.82)·연습생(v1.60)·현역 선수(v0.94)·미술 작가(v1.63)·가게와 창업(v1.62)은 한 시기 멈춤이 더 많다
    const extra = MU && j && j.kind === 'music' && (j.stage === 'trainee' || MU.idolStages.includes(j.stage)) ? MU.extraStops
      : PR && PR.extraStops && j && j.kind === 'pro' && j.field !== 'esports' && PR.fields[j.field].athleteStages.includes(j.stage) ? PR.extraStops
      : data && data.business && j && j.kind === 'business' ? data.business.extraStops : 0;
    if (s.stopsThisPeriod >= (period.maxStops || MAX_STOPS) + extra) return 0;
    const want = period.targetStops + extra - s.stopsThisPeriod;
    if (want <= 0) return 0.1;                  // 목표를 채운 뒤에도 가끔은 일이 생긴다
    const end = period.spanGuess ? period.from + period.spanGuess : period.to;
    const remaining = Math.max(1, end - s.age + 1);
    return Math.min(1, want / remaining);
  }

  function familyYear(s, data, rng) {
    const F = data.family;
    const fam = s.family;
    if (!F || !fam) return [];
    const lines = [];
    for (const key of ['father', 'mother']) {
      const p = fam[key];
      if (!p.alive) continue;
      p.age += 1;
      if (p.age >= 100 || rng.next() < LifeSim.deathChance(p.age, F.parentHealth)) {
        p.alive = false;
        // v0.98: 따로 살던 부모님은 따로 쓴 문장으로
        const pool = p.apart ? F.parentDeath.apart : s.age < 20 ? F.parentDeath.child : (s.stats.bond >= F.closeBond ? F.parentDeath.close : F.parentDeath.distant);
        const text = rng.pick(pool).split('{who}').join(F.who[key]);
        lines.push(text);
        s.milestones.push({ age: s.age, icon: '🕯️', text: `${p.apart ? F.single.apartDied : ''}${F.who[key]}께서 돌아가셨다` });
        // 두 분 모두 돌아가시면 상속 (빚이 있으면 상속 포기 이벤트)
        if (!fam.father.alive && !fam.mother.alive) {
          if (s.debtNow) s.flags.inheritDebt = true;
          else {
            const n = F.inheritance[s.wealthNow] || 0;
            if (n > 0) { s.stats.money += n; lines.push(F.inheritText.replace('{n}', LifeSim.won(n))); }
          }
        }
      }
    }
    if (fam.spouse) fam.spouse.age += 1;
    for (const c of fam.children) c.age += 1;
    if (F.kids) fam.children.forEach((c, i) => lines.push(...LifeSim.kidYear(s, c, i, data, rng)));
    if (fam.children.length && rng.next() < F.childLineChance) {
      const youngest = Math.min.apply(null, fam.children.map(c => c.age));
      const group = F.childLines.find(g => youngest >= g.min && youngest <= g.max);
      if (group) lines.push(`👨‍👩‍👧 ${LifeSim.pickFresh(s, group.lines, rng)}`);
    }
    return lines;
  }

  LifeSim.advanceYear = function (state, data, rng) {
    let s = LifeSim.clone(state);
    const out = { state: s, line: null, event: null, needPlan: false, died: false };
    if (!s.alive) return out;

    // 1) 사망 판정: 지금 나이의 한 해를 넘기지 못했는지 (계획을 고르는 중이면 이미 넘긴 해)
    if (!s.awaitingPlan) {
      if (s.age >= MAX_AGE || rng.next() < mortality(s, data)) {
        s.alive = false;
        out.died = true;
        return out;
      }
      // 2) 나이 +1, 새 시기 시작이면 계획을 먼저 고르게 한다
      s.age += 1;
      const period = LifeSim.periodOf(s.age);
      if (period.id !== s.periodId) {
        s.periodId = period.id;
        s.stopsThisPeriod = 0;
        if (period.hasPlan) {
          s.awaitingPlan = true;
          s.plan = null;
          const lockedNow = LifeSim.getPlans(s, data).filter(p => p.locked);
          s.record.lockedPlanCount += lockedNow.length;
          // 엔딩의 '끝내 몰랐던 것'용: 형편(가난·빚) 때문에 잠긴 계획만 따로 남긴다 (v0.22)
          s.record.wealthLocked = s.record.wealthLocked || [];
          lockedNow.filter(p => p.plan.lockedIf && (p.plan.lockedIf.wealth || p.plan.lockedIf.debt))
            .forEach(p => { if (!s.record.wealthLocked.some(x => x.id === p.plan.id)) s.record.wealthLocked.push({ id: p.plan.id, age: s.age }); });
          out.needPlan = true;
          return out;
        }
      }
    }
    s.awaitingPlan = false;
    const period = LifeSim.periodOf(s.age);

    // 3) 한 해 성장
    let line;
    if (period.hasPlan && s.plan) {
      const g = LifeSim.applyPlanGrowth(s, data, rng);
      s = g.state;
      line = g.line;
      out.text = g.text;
      out.mood = g.mood;
    } else {
      const c = childhoodGrowth(s, data, rng);
      line = c.line;
      out.text = c.text;
    }
    const growthEnd = line.length;   // 나이 들며 빠지는 체력은 성장 문장 바로 뒤에 붙인다
    // 용돈(8~19세)과 20세 독립 지원 (기획서 4-3)
    const B = data.birth;
    // 부모님이 두 분 다 돌아가셨으면 용돈·독립 지원이 없다 (v0.36). 남은 재산은 상속 이벤트로 받는다.
    const parentsAlive = !s.family || s.family.father.alive || s.family.mother.alive;
    // v0.98: 한부모 가정은 한 사람 벌이 (지원을 받으면 조금 낫다, 게임 값)
    const SF = data.family.single;
    const oneIncome = s.flags.singleParent ? (s.flags.childAid ? SF.moneyAid : SF.money) : 1;
    if (s.age >= 8 && s.age <= 19 && parentsAlive) {
      const a = Math.round(B.allowance[s.wealthNow] * oneIncome);
      s.stats.money += a;
      if (a) line += `, 용돈 +${LifeSim.won(a)}`;
    }
    if (s.age === 20 && !s.flags.independent) {
      s.flags.independent = true;
      let support = parentsAlive ? Math.round(B.independence[s.wealthNow] * oneIncome) : 0;
      if (parentsAlive && s.birth.rare === 'gold_spoon') support += B.goldSpoonBonus;
      s.stats.money += support;
      const msg = !parentsAlive ? B.independenceText.alone : support > 0 ? B.independenceText.some.replace('{n}', LifeSim.won(support)) : B.independenceText.none;
      line += ` 🏠 ${msg}`;
      s.milestones.push({ age: 20, icon: '🏠', text: msg });
    }
    // 생활 설정 (운동·야식, 20세부터 생활비·돈 굴리기·기부)
    // 직장: 연봉이 있으면 계획의 돈 성장 대신 실수령 연봉이 들어온다 (기획서 7-3, 8장)
    // 남성 병역: 복무가 끝나는 해에 전역 (기획서 7-7). 복무 중엔 직장 수입·연차가 멈춘다.
    if (s.flags.inService && s.age >= s.flags.serviceEnd) {
      const MIL = data.career.military;
      s.flags.inService = false;
      s.flags.served = true;
      line += ` ${MIL.dischargeLine}`;
      s.milestones.push({ age: s.age, icon: '🎖️', text: MIL.discharged });
    }
    let jobNet = 0;
    if (data.career && s.age >= 20 && !s.flags.inService) {
      const c = LifeSim.careerYear(s, data);
      jobNet = c.net;
      s.stats.money += jobNet;
      for (const t of c.lines) line += ` ${t}`;
      // v0.64: '일에 몰두'면 성과급 (회사·공직·전문직, 게임 값)
      const wp = s.plan && data.plans.find(p => p.id === s.plan);
      if (wp && wp.payBonus && jobNet > 0 && s.job && ['company', 'public', 'medical'].includes(s.job.kind)) {
        const bonus = Math.round(jobNet * wp.payBonus);
        s.stats.money += bonus; jobNet += bonus;
        line += ` ${data.career.text.workBonus.replace('{n}', LifeSim.won(bonus))}`;
      }
    }
    // 노후 수입: 65세부터 국민연금·기초연금 (기획서 7-3-1). 생활비가 함께 늘지는 않는다.
    let pension = 0, pensionItems = [];
    if (data.career && LifeSim.settlePublic) {
      const t = LifeSim.settlePublic(s, data);
      if (t) { line += ` ${t}`; s.milestones.push({ age: s.age, icon: '🏛️', text: t }); }
    }
    if (data.career && data.stats.pension) {
      const p = LifeSim.pensionYear(s, data);
      pension = p.amount;
      pensionItems = p.items;
      if (pension) {
        s.stats.money += pension;
        // v1.51: 연금 종류마다 처음 받는 해에 한 줄 (군인연금을 받다가 65세에 국민연금이 더해질 수도 있다)
        const had = s.flags.pensionKinds || (s.flags.pensionStarted ? p.parts : []);   // 옛 저장: 이미 받던 것으로 친다
        const fresh = p.items.filter(x => !had.includes(x.name));
        s.flags.pensionStarted = true;
        s.flags.pensionKinds = had.concat(fresh.map(x => x.name));
        if (fresh.length) {
          const T = data.career.text;
          const list = fresh.map(x => T.pensionEach.replace('{kind}', x.name).replace('{n}', LifeSim.won(Math.round(x.amount / 12)))).join(' · ');
          line += ` ${T.pensionLine.replace('{list}', list)}`;
          s.milestones.push({ age: s.age, icon: '🧓', text: T.pensionPin.replace('{list}', list) });
        }
      }
    }
    // v1.04: 일을 그만둔 60세 이상이면 자녀들이 용돈을 보낸다 (힘든 자녀는 보내지 않는다)
    let kidMoney = 0;
    if (data.family.kids && !s.job && !jobNet) {
      kidMoney = LifeSim.kidAllowance(s, data);
      const KT = data.family.kids.text;
      // 금액이 바뀐 해에만 한 줄 (해마다 같은 줄이 반복되지 않게)
      const changed = kidMoney !== Number(s.flags.kidMoneyLast || 0);
      s.flags.kidMoneyLast = kidMoney;
      if (kidMoney) { s.stats.money += kidMoney; if (changed) line += ` ${KT.allowance.replace('{n}', LifeSim.won(kidMoney))}`; }
      else if (changed && s.family.children.some(c => c.job && c.hard)) line += ` ${KT.allowanceStop}`;
    }
    // 상점·청약 (v0.11): 유지비·대출·청약 납입, 물건·반려동물 효과와 수명, 청약 추첨
    let own = { costs: [], lines: [] };
    if (data.shop && LifeSim.ownedYear) own = LifeSim.ownedYear(s, data, rng);
    if (data.life) {
      const plan = s.plan && data.plans.find(p => p.id === s.plan);
      const planIncome = (!s.job && !jobNet && !s.flags.inService && period.hasPlan && plan && s.age >= 20 && plan.growth.money > 0 && !(plan.incomeUntil && s.age > plan.incomeUntil)) ? plan.growth.money : 0;
      const lr = LifeSim.applyLifeYear(s, data, rng, planIncome + jobNet + pension + kidMoney, LifeSim.incomeSpend(jobNet, data), own.costs, pensionItems);
      s = lr.state;
      s.lastFlow = lr.line ? { age: s.age, line: lr.line, flow: lr.flow } : null;
      out.moneyLine = lr.line;
    }
    // 암 발견 (v0.29): 연령군별 암발생률(통계) × 체력 보정(게임 값). 한 판에 한 번. 발견되면 hl_cancer 이벤트.
    const CA = data.stats.cancer, HC = data.health;
    if (CA && HC && s.age >= 20 && !s.flags.cancerFound) {
      const row = CA.incidence.filter(r => s.age >= r.from).pop();
      const hf = (HC.cancerHealth.find(h => s.stats.health <= h.max) || { mult: 1 }).mult;
      if (row && rng.next() < row[s.birth.gender] / 100000 * hf) s.flags.cancerFound = true;
    }
    // 치매 (v0.65): 나이에 따라 늘고, 관계가 좋으면 덜, 외로우면 더. 걸리면 hl_dementia 이벤트, 그 뒤 해마다 조금씩
    const DM = HC && HC.dementia;
    if (DM && s.age >= DM.fromAge) {
      if (!s.flags.dementiaFound) {
        let p = DM.h0 * Math.exp(DM.k * (s.age - DM.fromAge));
        if (s.stats.bond >= DM.bondHigh.min) p *= DM.bondHigh.mult;
        if (s.stats.bond <= DM.bondLow.max) p *= DM.bondLow.mult;
        p *= DM.planMult[s.plan] || 1;
        if (rng.next() < p) { s.flags.dementiaFound = true; s.flags.dementiaAge = s.age; }
      } else if (s.flags.dementia && (!s.flags.dementiaCare || (s.age - s.flags.dementiaAge) % 2 === 0)) {
        LifeSim.applyEffects(s, DM.yearly, data);
      }
    }
    const aging = agingLine(s, data);
    if (aging) line = `${line.slice(0, growthEnd)} ${aging} ${line.slice(growthEnd)}`;
    out.line = `${s.age}세 ▸ ${LifeSim.tidyStats(line, data)}`;
    s.history.push({ age: s.age, text: out.line });

    // 가족: 나이를 먹고, 부모님의 죽음과 상속, 자녀 이야기 (기획서 4-5)
    out.familyLines = own.lines.concat(familyYear(s, data, rng));
    for (const t of out.familyLines) s.history.push({ age: s.age, text: `${s.age}세 ▸ ${t}` });

    // 4) 이벤트 — forced 이벤트(수능, 취업 시즌 등)는 확률·횟수 제한 없이 먼저 나온다
    // 한 해에 하나만 나오므로, 나이가 정해진 이벤트(수능 등)는 priority 가 높은 것부터 고른다
    let forced = data.events.filter(e => e.forced && !e.chainOnly && LifeSim.isEligible(e, s));
    if (forced.length) {
      const top = Math.max(...forced.map(e => e.priority || 0));
      forced = forced.filter(e => (e.priority || 0) === top);
      s.stopsThisPeriod += 1;
      out.event = rng.weighted(forced, e => e.weight || 1);
    } else if (rng.next() < eventChance(s, period, data)) {
      const ev = LifeSim.pickEvent(s, data, rng);
      if (ev) {
        s.stopsThisPeriod += 1;
        out.event = ev;
      }
    }
    // 화면이 닫히거나 새로고침돼도 이 이벤트를 다시 보여줄 수 있게 상태에 남긴다
    if (out.event) s.pendingEventId = out.event.id;
    out.state = s;
    return out;
  };
})(window);
