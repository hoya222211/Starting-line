// 이벤트: 조건 검사, 추첨, 선택 처리
(function (root) {
  const LifeSim = root.LifeSim;
  const STAT_KEYS = ['study', 'health', 'sense', 'reflex', 'social', 'mental', 'bond', 'fame', 'money'];

  // 조건 객체가 상태에 맞는지 (이벤트 condition, 선택지 showIf, 엔딩 condition 공용)
  LifeSim.matchesCondition = function (cond, state) {
    if (!cond) return true;
    for (const k of STAT_KEYS) {
      const r = cond[k];
      if (!r) continue;
      const v = state.stats[k];
      if (r.min != null && v < r.min) return false;
      if (r.max != null && v > r.max) return false;
    }
    const b = state.birth;
    if (cond.wealth && !cond.wealth.includes(state.wealthNow || b.wealth)) return false;   // 지금 형편
    if (cond.birthWealth && !cond.birthWealth.includes(b.wealth)) return false;            // 출생 형편 (출발선)
    if (cond.gender && cond.gender !== b.gender) return false;
    if (cond.region && !cond.region.includes(b.region)) return false;
    if (cond.debt != null && cond.debt !== (state.debtNow != null ? state.debtNow : b.debt)) return false;
    if (cond.parent && !cond.parent.includes(b.parent)) return false;
    // 타고난 재능 (아직 드러나지 않았어도). 선생님·감독이 알아보는 이벤트용 (v0.12)
    if (cond.hiddenTalent && !cond.hiddenTalent.some(t => (b.talents || []).includes(t))) return false;
    // 재능을 모두 가졌는지 (v0.42: 외모·춤·음감 → 초등 엔터사 오디션)
    if (cond.hiddenTalentAll && !cond.hiddenTalentAll.every(t => (b.talents || []).includes(t))) return false;
    // kidAge: [최소, 최대] 나이의 아이가 있다 (v1.14)
    if (cond.kidAge && !((state.family && state.family.children) || []).some(c => c.age >= cond.kidAge[0] && c.age <= cond.kidAge[1])) return false;
    if (cond.parentsAlive && state.family && !state.family.father.alive && !state.family.mother.alive) return false;
    if (cond.route && !cond.route.includes(state.route)) return false;
    if (cond.ageMin != null && state.age < cond.ageMin) return false;
    if (cond.ageMax != null && state.age > cond.ageMax) return false;
    if (cond.flagIs) for (const [k, v] of Object.entries(cond.flagIs)) if (state.flags[k] !== v) return false;
    // 플래그 값이 목록 중 하나 (v0.58, 예: 수능 단계가 상위권·중위권)
    if (cond.flagIn) for (const [k, list] of Object.entries(cond.flagIn)) if (!list.includes(state.flags[k])) return false;
    if (cond.flags) {
      for (const f of cond.flags.has || []) if (!state.flags[f]) return false;
      for (const f of cond.flags.not || []) if (state.flags[f]) return false;
    }
    if (cond.counters) {
      for (const [f, r] of Object.entries(cond.counters)) {
        const v = Number(state.flags[f] || 0);
        if (r.min != null && v < r.min) return false;
        if (r.max != null && v > r.max) return false;
      }
    }
    // 졸업했는지 (졸업 나이가 없던 옛 저장은 24세로 본다)
    if (cond.graduated != null) {
      const g = state.flags.gradAge != null ? state.flags.gradAge : 24;
      if ((state.age >= g) !== cond.graduated) return false;
    }
    // 직장 (기획서 7-3): 승진 심사 때인지, 다음 직급, 직업 종류
    if (cond.promoDue != null && LifeSim.promoDue(state, root.GAME_DATA) !== cond.promoDue) return false;
    if (cond.nextRank && !cond.nextRank.includes(LifeSim.nextRankId(state, root.GAME_DATA))) return false;
    // v1.0: 회사 규모 ('large' 대기업 | 'small' 중소기업)
    if (cond.companySize && !(state.job && state.job.kind === 'company' && state.job.size === cond.companySize)) return false;
    // 회사 직무 (v1.59, data/career.js roles)
    if (cond.role && !(state.job && state.job.kind === 'company' && cond.role.includes(state.job.role))) return false;
    if (cond.jobKind && !cond.jobKind.includes(state.job ? state.job.kind : 'none')) return false;
    // 공직: 갈래(장교·부사관·경찰·공무원), 계급 정년(진급 심사를 다 떨어짐)
    if (cond.branch && !(state.job && state.job.kind === 'public' && cond.branch.includes(state.job.branch))) return false;
    // 계급 순서의 범위 (0부터, v1.58): 소대장 장면이 대대장에게 나오지 않게
    if (cond.rank) {
      const r = state.job && state.job.rank != null ? state.job.rank : -1;
      if (r < (cond.rank.min || 0) || (cond.rank.max != null && r > cond.rank.max)) return false;
    }
    if (cond.promoStuck != null && LifeSim.promoStuck(state, root.GAME_DATA) !== cond.promoStuck) return false;
    // 재능 루트 (체육·미술·게임): { field, stage: [...] } — 둘 다 생략 가능
    if (cond.pro) {
      const j = state.job;
      if (!j || j.kind !== 'pro') return false;
      if (cond.pro.field && cond.pro.field !== j.field) return false;
      if (cond.pro.stage && !cond.pro.stage.includes(j.stage)) return false;
    }
    // 장사: 지금 단계, 이익 배율의 범위, 일한 햇수
    if (cond.bizStage && !(state.job && state.job.kind === 'business' && cond.bizStage.includes(state.job.stage))) return false;
    if (cond.bizMult) {
      if (!state.job || state.job.kind !== 'business') return false;
      const m = state.job.mult || 1;
      if (cond.bizMult.min != null && m < cond.bizMult.min) return false;
      if (cond.bizMult.max != null && m > cond.bizMult.max) return false;
    }
    // 의사: { profession, training, specialty: [...] 또는 false(아직 안 고름), dutyMin } (v0.34)
    if (cond.medical) {
      const j = state.job, M = cond.medical;
      if (!j || j.kind !== 'medical') return false;
      if (M.profession && M.profession !== j.profession) return false;
      if (M.training != null && !!j.training !== M.training) return false;
      if (M.specialty === false && j.specialty) return false;
      if (Array.isArray(M.specialty) && !M.specialty.includes(j.specialty)) return false;
      if (M.dutyMin != null && LifeSim.dutyLevel(state, root.GAME_DATA) < M.dutyMin) return false;
    }
    if (cond.jobYears) {
      const y = state.job ? state.job.years || 0 : 0;
      if (cond.jobYears.min != null && y < cond.jobYears.min) return false;
      if (cond.jobYears.max != null && y > cond.jobYears.max) return false;
    }
    // v1.46: 지금 자리(선수·음악)에서 일한 햇수
    if (cond.stageYears && !(state.job && (state.job.stageYears || 0) >= cond.stageYears.min)) return false;
    // 지금 계획 (예: '음악 활동' 계획이면 오디션 기회)
    if (cond.plan && !cond.plan.includes(state.plan)) return false;
    // 지금 사는 곳 (생활 설정, v0.45: 전세 보증금 이벤트)
    if (cond.housing && !(state.life && cond.housing.includes(state.life.housing))) return false;
    // 음악 루트: 지금 음악 일의 단계
    if (cond.musicStage && !(state.job && state.job.kind === 'music' && cond.musicStage.includes(state.job.stage))) return false;
    // 그룹에서 맡은 자리 (v1.60, data/music.js group.positions)
    if (cond.idolPos && !(state.job && state.job.group && cond.idolPos.includes(state.job.group.pos))) return false;
    // 플래그에 적힌 나이가 됐는지 (예: 데뷔 평가 나이 debutAt). 플래그가 없으면 아니다.
    // v0.98: 따로 사는 부모님이 살아 계실 때
    if (cond.multicultural && !state.birth.multi) return false;
    // 어머니가 함께 사실 때 (살아 계시고 따로 살지 않음)
    if (cond.motherHome && !(state.family && state.family.mother.alive && !state.family.mother.apart)) return false;
    if (cond.apartAlive) { const k = LifeSim.apartParent(state); if (!k || !state.family[k].alive) return false; }
    if (cond.ageReached && !(state.flags[cond.ageReached] != null && state.age >= state.flags[cond.ageReached])) return false;
    if (cond.anyOf &&!cond.anyOf.some(c => LifeSim.matchesCondition(c, state))) return false;
    return true;
  };

  LifeSim.isEligible = function (event, state) {
    if (state.age < event.ageMin || state.age > event.ageMax) return false;
    if (event.once && state.seenEvents.includes(event.id)) return false;
    if (event.route && event.route.length && !event.route.includes(state.route)) return false;
    return LifeSim.matchesCondition(event.condition, state);
  };

  LifeSim.choiceLocked = function (choice, state) {
    const locked = LifeSim.matchesLock(choice.lockedIf, state);
    return { locked, reason: locked ? choice.lockedReason || null : null };
  };

  // 화면에 보일 선택지 (showIf 가 안 맞으면 숨김, 잠김 여부 포함)
  LifeSim.visibleChoices = function (event, state) {
    const out = [];
    event.choices.forEach((choice, index) => {
      if (choice.showIf && !LifeSim.matchesCondition(choice.showIf, state)) return;
      const l = LifeSim.choiceLocked(choice, state);
      out.push({ choice, index, locked: l.locked, reason: l.reason });
    });
    return out;
  };

  // 화면에 보일 이벤트 제목. {nextRank} 는 다음 직급 이름으로 바꾼다.
  LifeSim.eventTitle = function (event, state, data) {
    data = data || root.GAME_DATA;
    let t = event.title;
    if (t.includes('{nextRank}')) {
      const id = LifeSim.nextRankId(state, data);
      const ranks = LifeSim.rankList(state.job, data) || [];
      const r = id && ranks.find(x => x.id === id);
      t = t.replace('{nextRank}', r ? r.name : '').trim();
    }
    // {promoWord}: 공직 갈래별 심사 이름 (진급 심사·승진 심사)
    if (t.includes('{promoWord}')) {
      const br = state.job && state.job.kind === 'public' && data.public ? data.public.branches[state.job.branch] : null;
      t = t.replace('{promoWord}', br ? br.promoWord : '승진 심사');
    }
    return event.parentWords === false ? LifeSim.landWords(t, state, data) : LifeSim.parentWords(t, state, data);
  };

  // 화면에 보일 이벤트 본문 (v0.30). text 가 배열이면 이번 판에 그 이벤트가 나온 횟수에 따라 다음 문장을 쓴다
  // (승진 심사·번아웃처럼 여러 번 나오는 이벤트가 매번 같은 문장이 되지 않게)
  LifeSim.eventText = function (event, state) {
    const n = (state.eventTimes && state.eventTimes[event.id]) || 0;
    const t = Array.isArray(event.text) ? event.text[n % event.text.length] : event.text;
    return event.parentWords === false ? LifeSim.landWords(t, state) : LifeSim.parentWords(t, state);
  };

  // ── v1.04 자녀의 학교·직장·용돈 ──
  function kidName(i, data) { const o = data.family.kids.order; return o[i] || `${i + 1}째`; }
  function pickJob(s, c, data, rng, minJob) {
    const K = data.family.kids;
    const sc = K.schools.find(x => x.id === c.school) || K.schools[K.schools.length - 1];
    const roll = rng.int(1, 20) + sc.jobAdd;
    const j = K.jobs.find(x => roll >= x.min && !(x.onlyTop && c.school !== 'top') && !(minJob && x.hard)) || K.jobs[K.jobs.length - 2];
    c.job = j.id;
    c.jobName = j.names ? rng.pick(j.names) : j.id === 'large' ? rng.pick(data.career.companies).name : j.name;
    c.hard = !!j.hard;
    return j;
  }
  // 한 해: 19세에 학교, 졸업 뒤 첫 직장, 그 뒤로 가끔 힘든 시기와 회복. 반환은 기록 문장들
  LifeSim.kidYear = function (s, c, i, data, rng) {
    const K = data.family.kids, T = K.text, who = kidName(i, data), out = [];
    const net = LifeSim.netWorth ? LifeSim.netWorth(s) : s.stats.money;
    if (c.age >= K.schoolAge && !c.school) {
      let roll = rng.int(1, 20) + K.wealthBonus.find(w => net >= w.min).add;
      if (s.stats.bond >= K.bondBonus.min) roll += K.bondBonus.add;
      if (s.stats.study >= K.studyBonus.min) roll += K.studyBonus.add;
      if (K.academyBonus && c.academy) roll += Math.min(K.academyBonus.max, Math.floor(c.academy / K.academyBonus.per));   // 학원·과외 (v1.14)
      const sc = K.schools.find(x => roll >= x.min);
      c.school = sc.id;
      const names = data.majors.universities[sc.id];
      c.schoolName = names ? rng.pick(names) : '';
      c.jobAt = c.age + sc.years + rng.int(1, 3);
      if (c.schoolName) {
        out.push(T.school.replace('{who}', who).replace('{school}', c.schoolName));
        s.milestones.push({ age: s.age, icon: '🎓', text: T.milestoneSchool.replace('{who}', who).replace('{school}', c.schoolName) });
      } else out.push(T.noSchool.replace('{who}', who));
    } else if (c.school && !c.job && c.age >= c.jobAt) {
      const j = pickJob(s, c, data, rng);
      if (j.hard) out.push(T.seek.replace('{who}', who));
      else {
        out.push((j.joinText || (j.id === 'pro' ? T.pro : T.job)).replace('{who}', who).replace('{job}', c.jobName));
        s.milestones.push({ age: s.age, icon: '💼', text: T.milestoneJob.replace('{who}', who).replace('{job}', c.jobName) });
      }
    } else if (c.job && c.age < 60) {
      if (!c.hard && rng.next() < K.hardChance) { c.hard = true; out.push(T.hard.replace('{who}', who)); }
      else if (c.hard && rng.next() < K.recoverChance) {
        pickJob(s, c, data, rng, true);
        out.push(T.recover.replace('{who}', who).replace('{job}', c.jobName));
      }
    }
    return out;
  };
  // 올해 자녀들이 보내는 용돈 (만원). 60세 미만·힘든 자녀·일이 없는 자녀는 0
  LifeSim.kidAllowance = function (s, data) {
    const K = data.family.kids;
    if (!K || s.age < K.allowanceAge) return 0;
    const mult = K.allowanceBond.find(b => s.stats.bond >= b.min).mult;
    let sum = 0;
    for (const c of s.family.children) {
      if (!c.job || c.hard || c.age >= 70) continue;
      const j = K.jobs.find(x => x.id === c.job);
      sum += j ? j.allowance : 0;
    }
    return Math.round(sum * mult);
  };
  // 가족 카드에 붙는 한 줄: "한국대 · 샘송전자"
  LifeSim.kidInfo = function (c, data) {
    const K = data.family.kids, parts = [];
    if (c.schoolName) parts.push(c.schoolName);
    if (c.jobName) parts.push(c.hard && c.job !== 'seek' ? K.text.tag.hard : c.jobName);
    return parts.join(' · ');
  };

  // ── v0.98 한부모 가정 ──
  // 따로 사는 쪽 ('father' | 'mother'), 아니면 null
  LifeSim.apartParent = function (state) {
    if (!state.flags || !state.flags.singleParent || !state.birth.single) return null;
    return state.birth.single === 'mother' ? 'father' : 'mother';
  };
  LifeSim.becomeSingle = function (s, data) {
    const F = data.family, apart = s.birth.single === 'mother' ? 'father' : 'mother';
    s.flags.singleParent = true;
    s.family[apart].apart = true;
    s.record.singleAt = s.age;
    s.milestones.push({ age: s.age, icon: '🏠', text: F.single.milestone });
  };
  // 한부모 가정이 된 뒤의 문장: 따로 사는 부모를 함께 사는 부모로, '부모님'은 그 한 분으로 바꾼다.
  // {with}·{apart} 자리에는 함께 사는·따로 사는 부모님. 어머니·아버지·엄마·아빠는 모두 모음으로 끝나 조사가 그대로 맞는다.
  // v1.03: 어머니의 나라 (다문화 가정이면 { id, name, lang })
  LifeSim.motherland = function (state, data) {
    data = data || root.GAME_DATA;
    const MC = data.stats.multicultural, id = state.birth && state.birth.multi;
    return id ? MC.mothers.concat(MC.others).find(m => m.id === id) || null : null;
  };
  // v1.05: 이번 판의 학교 이름 (단계별 목록에서 시드로 하나)
  LifeSim.uniName = function (state, tier, data) {
    data = data || root.GAME_DATA;
    const list = data.majors.universities[tier];
    return list ? list[(state.seed >>> 0) % list.length] : '';
  };
  // 문장 자리 표시: {country}·{lang} (어머니의 나라), {uni:단계} (이번 판의 학교 이름)
  LifeSim.landWords = function (text, state, data) {
    if (!text) return text;
    data = data || root.GAME_DATA;
    if (text.includes('{uni:')) text = text.replace(/\{uni:(\w+)\}/g, (m, t) => LifeSim.uniName(state, t, data));
    // {group}·{fandom}: 지금 활동하는 그룹과 팬덤 이름 (v1.60). 그룹이 없던 옛 저장본은 보통 말로
    if (text.includes('{group}') || text.includes('{fandom}')) {
      const g = state.job && state.job.group;
      text = text.split('{group}').join(g ? g.name : '우리 그룹').split('{fandom}').join(g ? g.fandom : '팬');
    }
    // {car}: 지금 타는 차 이름 (v1.12)
    if (text.includes('{car}') && data.shop && LifeSim.carOf) { const c = state.owned && LifeSim.carOf(state, data); text = text.split('{car}').join(c ? c.d.name : '차'); }
    const land = LifeSim.motherland(state, data);
    return land ? text.split('{country}').join(land.name).split('{lang}').join(land.lang) : text;
  };
  LifeSim.parentWords = function (text, state, data) {
    data = data || root.GAME_DATA;
    text = LifeSim.landWords(text, state, data);
    if (!text || !state.birth || !state.birth.single) return text;
    const F = data.family, C = F.single.casual, fam = state.family;
    const withP = state.birth.single, apart = withP === 'mother' ? 'father' : 'mother';
    // 따로 살게 된 날 이벤트는 아직 한부모가 되기 전에 보이므로 자리 표시는 늘 바꾼다
    if (text.includes('{with}') || text.includes('{apart}')) return text.split('{with}').join(F.who[withP]).split('{apart}').join(F.who[apart]);
    if (!state.flags.singleParent) return text;
    // '부모님'이 가리킬 분: 함께 사는 분, 그분이 먼저 떠나셨으면 따로 사는 분
    const home = fam && !fam[withP].alive && fam[apart].alive ? apart : withP;
    const away = home === 'father' ? 'mother' : 'father';
    const H = F.who[home];
    let t = text;
    // 할아버지·시어머니 같은 낱말은 그대로 둔다
    const word = w => new RegExp('(?<![할시])' + w, 'g');
    t = t.replace(word(F.who[away]), H).replace(word(C[away]), C[home]);
    t = t.replace(/부모님 중 한 분은/g, H + '는');
    t = t.replace(/부모님(이랑|이|은|을|과)(?=[\s.,!?"'”’]|$)/g, (m, p) => H + { '이랑': '랑', '이': '가', '은': '는', '을': '를', '과': '와' }[p]);
    return t.split('부모님').join(H);
  };

  const RECENT_MUL = 0.2;
  LifeSim.pickEvent = function (state, data, rng) {
    // chainOnly 이벤트는 다른 선택지에서 이어질 때만 나온다
    const pool = data.events.filter(e => !e.chainOnly && LifeSim.isEligible(e, state));
    if (!pool.length) return null;
    // v0.64: 계획이 어떤 이벤트를 더 자주(또는 덜) 부른다 (eventMul)
    const pl = state.plan && data.plans.find(p => p.id === state.plan);
    const mul = (pl && pl.eventMul) || {};
    // v0.99: 최근 인생에서 이미 본 이벤트는 가중치를 줄인다 (게임 값)
    const seen = new Set(state.recentEvents || []);
    return rng.weighted(pool, e => (e.weight || 1) * (mul[e.id] != null ? mul[e.id] : 1) * (seen.has(e.id) ? RECENT_MUL : 1));
  };

  // 선택지·판정 결과 공통 처리
  function applyOutcome(s, o, data) {
    if (!o) return [];
    let effects = o.effects;
    // 20세 미만의 지출은 부모님 몫이다 (계획 비용과 같은 규칙). 수입은 그대로 더한다.
    if (effects && s.age < 20 && effects.money < 0) {
      effects = Object.assign({}, effects);
      delete effects.money;
    }
    const parts = LifeSim.applyEffects(s, effects, data);
    // 치료비 (v0.29): 실손보험에 들어 있으면 일부를 돌려받는다 (data/life.js insurance, 게임 값)
    const INS = data.life && data.life.insurance;
    if (o.medical && INS && effects && effects.money < 0 && s.age >= 20 && s.life && s.life.insurance) {
      const back = Math.round(-effects.money * INS.cover);
      s.stats.money += back;
      parts.push(`${INS.backText} +${LifeSim.won(back)}`);
    }
    // 차 (v1.12): car: { lose: 중고값 비율 또는 'scrap', fix: 찻값 대비 수리비 비율, min: 최소 수리비 }
    if (o.car && data.shop) {
      if (o.car.fix) { const t = LifeSim.fixCar(s, data, o.car.fix, o.car.min); if (t) parts.push(t); }
      if (o.car.lose != null) { const t = LifeSim.loseCar(s, data, o.car.lose); if (t) parts.push(t); }
    }
    if (o.setFlag) Object.assign(s.flags, o.setFlag);
    if (o.incFlag) for (const [k, v] of Object.entries(o.incFlag)) s.flags[k] = Number(s.flags[k] || 0) + v;
    // setFlagAge: { 플래그: n } → 지금 나이 + n 을 적는다 (몇 년 뒤 이벤트용)
    if (o.setFlagAge) for (const [k, v] of Object.entries(o.setFlagAge)) s.flags[k] = s.age + v;
    // 성과급·위로금: 지금 연봉 × 비율 (퇴직보다 먼저 계산한다)
    if (o.salaryBonus && s.job) {
      const n = Math.round(LifeSim.salaryOf(s, data).gross * o.salaryBonus);
      if (n > 0) {
        s.stats.money += n;
        parts.push(`${o.retire ? data.career.text.consolation : data.career.text.bonusPay} +${LifeSim.won(n)}`);
      }
    }
    if (o.changeJob) LifeSim.changeJob(s, o.changeJob, data);
    if (o.delayPromo) LifeSim.delayPromo(s, o.delayPromo);
    // 의사 전공 과 (v0.34)
    if (o.specialty && s.job && s.job.kind === 'medical') {
      s.job.specialty = o.specialty;
      const sp = LifeSim.specialtyOf(s.job, data);
      s.milestones.push({ age: s.age, icon: sp.icon, text: data.career.text.specialtyChosen.replace('{name}', sp.name) });
    }
    if (o.dutyRelief && s.job && s.job.kind === 'medical') s.job.dutyRelief = true;
    if (o.ownClinic && s.job && s.job.kind === 'medical') { s.job.ownClinic = true; s.flags.ownClinic = true; }
    // 의료직 보수 배율 (v1.27): 병원을 옮기거나 공동 개원·임대료 인상·확장으로 보수가 달라진다 (곱해 쌓인다, 게임 값)
    if (o.medPay && s.job && s.job.kind === 'medical') s.job.payMult = Math.round((s.job.payMult || 1) * o.medPay * 100) / 100;
    // 폐업: 가게를 닫는다 (생계 루트 등 다음 길보다 먼저)
    if (o.bizClose && s.job && s.job.kind === 'business') {
      s.job = null;
      s.route = 'retired';   // 다음 길(생계·재취업)은 changeRoute·getJob 이 정한다
      s.flags.bizClosed = Number(s.flags.bizClosed || 0) + 1;
      s.milestones.push({ age: s.age, icon: '🔒', text: data.business.text.closed });
    }
    // 퇴직: 퇴직금(연봉 ÷ 12 × 근속 연수)을 받고 직장을 그만둔다. 재취업(changeRoute)보다 먼저 처리한다.
    // retire 가 문자열이면 타임라인 문구를 바꾼다 (예: 'layoff' → 희망퇴직)
    if (o.retire && s.job) {
      const wasCompany = s.job.kind === 'company';
      // 퇴직금은 회사원과 공직자 (공직의 실제 퇴직급여는 다르지만 게임에서는 같은 계산)
      if (wasCompany || s.job.kind === 'public') {
        const sev = Math.round(LifeSim.salaryOf(s, data).gross / 12 * (s.job.years || 0));
        if (sev > 0) {
          s.stats.money += sev;
          parts.push(`${data.career.text.severance} +${LifeSim.won(sev)}`);
        }
      }
      s.job = null;
      s.route = 'retired';
      const rt = typeof o.retire === 'string' ? data.career.text[o.retire] : (wasCompany ? data.career.text.retired : data.career.text.retiredOther);
      const icon = ['discharged', 'dischargedAge'].includes(o.retire) ? '🎖️' : typeof o.retire === 'string' ? '📦' : '🎊';
      s.milestones.push({ age: s.age, icon, text: rt });
    }
    if (o.changeRoute) {
      s.route = o.changeRoute;
      // 생계 루트로 가면 최저임금 일을, 장사·음악으로 가면 다니던 직장을 그만둔다
      if (o.changeRoute === 'survival' && (!s.job || s.job.kind !== 'survival')) LifeSim.startJob(s, { kind: 'survival' }, data);
      if (o.changeRoute === 'business' || o.changeRoute === 'music' || o.changeRoute === 'exam') s.job = null;
      // 장사 루트로 가면 작은 가게를 연다 (스타트업은 getJob 으로 따로)
      if (o.changeRoute === 'business' && data.business && !(o.getJob && o.getJob.kind === 'business')) LifeSim.startJob(s, { kind: 'business', stage: 'shop' }, data);
    }
    // 장사·창업 (기획서 7-5): 이익 배율, 단계, 매각
    if (o.bizMult) LifeSim.addBizMult(s, o.bizMult, data);
    if (o.bizStage) LifeSim.setBizStage(s, o.bizStage, data);
    if (o.bizSell && s.job && s.job.kind === 'business') {
      const B = data.business;
      const n = Math.max(0, Math.round(LifeSim.salaryOf(s, data).gross * B.sellYears));
      s.stats.money += n;
      if (n > 0) parts.push(`${B.text.sold} +${LifeSim.won(n)}`);
      s.job = null;
      s.route = 'retired';
      s.milestones.push({ age: s.age, icon: '🤝', text: B.text.sold });
    }
    // 입대: 복무가 끝나는 나이를 적는다 (전역은 game.js 에서 해가 바뀔 때)
    if (o.enlist) {
      const MIL = data.career.military;
      s.flags.inService = true;
      s.flags.serviceEnd = s.age + MIL.years;
      s.milestones.push({ age: s.age, icon: '🎖️', text: MIL.enlisted });
    }
    // 음악 루트: 연습생이 되거나 음악 일의 단계가 바뀐다
    if (o.startMusic) LifeSim.startJob(s, { kind: 'music', stage: 'trainee' }, data);
    if (o.musicStage) LifeSim.setMusicStage(s, o.musicStage, data);
    if (o.musicUp) LifeSim.musicUp(s, data);   // v0.81: 아이돌 인지도 한 단계
    if (o.groupLeave && s.job && s.job.group && s.job.group.size > 2) { s.job.group.size -= 1; s.flags.memberLeft = true; }   // v0.82: 멤버 탈퇴
    // 재능 루트: 선수·작가·프로게이머가 되거나 단계가 바뀐다
    if (o.startPro) LifeSim.startJob(s, Object.assign({ kind: 'pro' }, o.startPro), data);
    if (o.proStage) LifeSim.setProStage(s, o.proStage, data);
    if (o.teamMove) LifeSim.moveTeam(s, data, o.teamMove === true ? null : o.teamMove);   // v0.94
    // v0.96 영구결번: 칭호 표시 + 인생 핀
    if (o.jersey && s.job && s.job.team) { s.flags.retiredNumber = true; s.milestones.push({ age: s.age, icon: '🎽', text: data.pro.text.jersey.replace('{team}', s.job.team) }); }
    if (o.getJob) LifeSim.startJob(s, o.getJob.role === 'fromFlag' ? Object.assign({}, o.getJob, { role: s.flags.jobRole }) : o.getJob, data);
    if (o.promote) LifeSim.promoteJob(s, data);
    if (o.promoteFail) LifeSim.promoteFail(s, data);
    for (const rt of [].concat(o.revealTalent || [])) {   // 하나 또는 여러 개 (v0.42)
      LifeSim.revealTalent(s, rt, data);
    }
    if (o.setPlan) s.plan = o.setPlan;
    if (o.singleParent) LifeSim.becomeSingle(s, data);
    if (o.wealthShift) Object.assign(s, LifeSim.shiftWealth(s, o.wealthShift, LifeSim.parentWords(o.wealthNote || '', s, data), data));
    if (o.clearDebt) s.debtNow = false;
    if (o.marry && s.family) {
      s.flags.married = true;
      s.family.spouse = { age: s.age };
      s.milestones.push({ age: s.age, icon: '💍', text: data.family.marryText });
    }
    if (o.haveChild && s.family) {
      s.family.children.push({ age: 0 });
      s.flags.childCount = Number(s.flags.childCount || 0) + 1;
      s.milestones.push({ age: s.age, icon: '👶', text: data.family.childText });
    }
    // 학과 입학: 학과를 기록하고 졸업 나이를 정한다 (4년제 4년·전문대 2년·의치한약수 6년, 남성 병역 +2년)
    if (o.major && data.majors) {
      const M = data.majors;
      const m = M.list.find(x => x.id === o.major);
      s.flags.major = m.id;
      if (m.medical) s.flags.medical = true;
      const years = m.years || M.yearsByTier[s.flags.uniTier] || 4;
      s.flags.gradAge = s.age + years + (s.birth.gender === 'm' ? M.militaryYears : 0);
    }
    if (o.milestone) s.milestones.push({ age: s.age, icon: o.milestone.icon, text: LifeSim.landWords(o.milestone.text, s, data) });
    if (o.setFlag && o.setFlag.uniTier) s.flags.uniName = LifeSim.uniName(s, o.setFlag.sciInst ? `sci_${o.setFlag.sciInst}` : o.setFlag.uniTier, data);   // v1.05, 과기원 v1.07
    // 청약 당첨 (v0.11): 계약하면 집과 대출이 생긴다, 포기하면 가입 기간이 처음부터
    if (o.buyHome && data.shop) parts.push(LifeSim.buyHome(s, o.buyHome, data));
    if (o.subForfeit && data.shop) parts.push(LifeSim.forfeitSub(s, data));
    // 메달 병역 특례 (v0.11): 아직 복무하지 않은 남성은 예술·체육요원으로 면제, 복무 중이면 조기 전역
    if (o.milExempt && s.birth.gender === 'm' && !s.flags.served) {
      const MIL = data.career.military;
      const during = !!s.flags.inService;
      s.flags.inService = false;
      s.flags.served = true;
      s.flags.milExempt = true;
      delete s.flags.serviceEnd;   // 복학·복직 이벤트는 나오지 않는다
      s.milestones.push({ age: s.age, icon: '🎖️', text: during ? MIL.exemptEarly : MIL.exempt });
      parts.push(during ? MIL.exemptEarly : MIL.exempt);
    }
    return parts;
  }

  LifeSim.applyChoice = function (state, event, choiceIndex, data, rng) {
    const title = LifeSim.eventTitle(event, state, data);   // 승진 전 직급으로 제목을 정한다
    let s = LifeSim.clone(state);
    const choice = event.choices[choiceIndex];
    const texts = [];
    let parts = applyOutcome(s, choice, data);
    if (choice.result) texts.push(choice.result);

    // 재도전 기회 사용
    if (choice.useRetry) {
      s.retriesLeft = Math.max(0, s.retriesLeft - 1);
      delete s.flags['canRetry_' + choice.useRetry];
    }

    // 판정
    let check = null;
    if (choice.check) {
      const def = data.checks.find(c => c.id === choice.check.id);
      check = LifeSim.resolveCheck(def, s, rng, data, choice.check.bonus);
      s = LifeSim.applyCheckRecord(s, check);
      let branch;
      if (choice.check.tiers) {
        // 점수 차이(내 점수 - 목표치)가 minMargin 이상인 첫 단계
        const margin = check.total - check.target;
        const tiers = choice.check.tiers, last = tiers[tiers.length - 1];
        const reach = tiers.find(t => margin >= t.minMargin) || last;
        // 실력 기준(minStat)이 모자란 단계는 건너뛴다 (v0.15)
        branch = tiers.find(t => margin >= t.minMargin && !(t.minStat && check.statValue < t.minStat)) || last;
        if (branch !== reach) {
          // 바로 한 단계 위(점수로는 닿았던 곳)의 기준을 보여준다
          const above = tiers.slice(0, tiers.indexOf(branch)).reverse().find(t => margin >= t.minMargin) || reach;
          check.short = { label: check.statLabel, need: above.minStat, have: check.statValue };
          // 서울 상위권 → 중위권처럼 0 이상 단계 안에서 내려간 것은 실패로 치지 않는다 (v0.25)
          if (branch.minMargin < 0) {
            check.success = false;
            if (def.failText && def.failText.length) check.text = rng.pick(def.failText);   // 성공 문장이 남지 않게
          }
        }
      } else {
        branch = check.success ? choice.check.onSuccess : choice.check.onFail;
      }
      parts = parts.concat(applyOutcome(s, branch, data));
      if (check.text) texts.push(check.text);
      if (branch && branch.result) texts.push(branch.result);
      if (!check.success && s.retriesLeft > 0) s.flags['canRetry_' + def.id] = true;
    }

    delete s.pendingEventId;
    if (!s.seenEvents.includes(event.id)) s.seenEvents.push(event.id);
    s.eventTimes = s.eventTimes || {};   // 예전 저장본에는 없다
    s.eventTimes[event.id] = (s.eventTimes[event.id] || 0) + 1;
    // 바로 이어지는 이벤트 (예: 대학 진학 → 학과 선택). 화면은 '계속'을 누르면 이것을 보여준다.
    // next 는 id 하나 또는 목록 (v0.96: 목록이면 지금 나올 수 있는 첫 번째)
    if (choice.next) {
      const nx = [].concat(choice.next).map(id => data.events.find(e => e.id === id)).find(e => e && LifeSim.isEligible(e, s));
      if (nx) s.pendingEventId = nx.id;
    }
    // v0.82: 이벤트 뒤에 then 목록 중 하나가 이어진다 (컴백 → 활동기의 한 장면)
    if (!s.pendingEventId && event.then && rng) {
      const pool = event.then.map(id => data.events.find(e => e.id === id)).filter(e => e && LifeSim.isEligible(e, s));
      if (pool.length) s.pendingEventId = rng.weighted(pool, e => e.weight || 1).id;
    }
    const said = event.parentWords === false ? LifeSim.landWords(texts.join(' '), s, data) : LifeSim.parentWords(texts.join(' '), s, data);
    const resultText = LifeSim.tidyStats([said, parts.join(', ')].filter(Boolean).join(' '), data);
    s.history.push({ age: s.age, text: `⚡ ${title} — ${resultText}` });
    return { state: s, resultText, check };
  };
})(window);
