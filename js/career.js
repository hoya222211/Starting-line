// 직장과 연봉: 입사, 승진, 정년, 전문직 수련, 생계 수입 (기획서 7-3, 8장)
// s.job = null 또는 (공직은 data/public.js 참고)
//   { kind: 'company', size: 'large'|'small', company, role, rank, yearsInRank, years, execTries }
//   { kind: 'medical', profession, training, years }
//   { kind: 'survival', years }
(function (root) {
  const LifeSim = root.LifeSim;

  // 통계 나이대 (20대·30대·40대·50대 이상)
  LifeSim.ageBand = function (age) {
    if (age < 30) return 20;
    if (age < 40) return 30;
    if (age < 50) return 40;
    return 50;
  };

  // 음악·방송 일의 지금 자리 (v1.45: 무명이면 이름·수입이 다르다)
  LifeSim.musicStageOf = (state, data) => {
    const st = data.music.stages[state.job.stage];
    return st.unknown && state.flags.unknown ? Object.assign({}, st, st.unknown) : st;
  };

  // 체육·미술·게임 일의 지금 자리 (v1.47: 무명이면 이름·수입이 다르다)
  LifeSim.proStageOf = (state, data) => {
    const st = data.pro.fields[state.job.field].stages[state.job.stage];
    return st.unknown && state.flags.unknown ? Object.assign({}, st, st.unknown) : st;
  };

  // 지금 직업의 세전 연봉 (만원/년). 출처 표시에 필요한 정보도 함께 돌려준다.
  LifeSim.salaryOf = function (state, data) {
    const j = state.job;
    const C = data.career;
    const S = data.stats;
    if (!j) return { gross: 0 };
    // 코치·해설·강사처럼 grow 자리는 같은 자리에서 일한 햇수만큼 오른다 (v0.33, 게임 값)
    const grown = st => st.grow ? Math.round(st.pay * (1 + C.expGrowth.rate * Math.min(j.stageYears || 0, C.expGrowth.maxYears))) : st.pay;
    if (j.kind === 'music') return { gross: grown(LifeSim.musicStageOf(state, data)), gameValue: true };
    if (j.kind === 'pro') return { gross: grown(LifeSim.proStageOf(state, data)), gameValue: true, proPay: true };
    if (j.kind === 'business') {
      // 장사·창업: 단계 이익 × 배율 × 그해 운 (모두 게임 값)
      const B = data.business;
      const luck = LifeSim.bizLuck(state, data);
      return { gross: Math.round(B.stages[j.stage].profit * (j.mult || 1) * luck), luck, gameValue: true, business: true };
    }
    if (j.kind === 'survival') return { gross: S.minimumWage.yearly, source: S.minimumWage.source, year: S.minimumWage.year };
    if (j.kind === 'medical') {
      const p = C.professions[j.profession];
      // 수련: 인턴 → 레지던트 1~4년차 (게임 값)
      if (j.training) return { gross: C.trainingPay[Math.min(j.years || 0, C.trainingPay.length - 1)], gameValue: true };
      // 개원에 성공하면 보수 배율, 면허 뒤 연차 배율 (둘 다 게임 값, v0.33)
      const M = C.medicalExp;
      // 전공 과 보수 비율 (v0.34): 진료과별 전문의 임금 ÷ 전문의 평균 (통계)
      const SP = S.specialty, spec = j.specialty && SP && SP.pay[j.specialty];
      const mult = (j.ownClinic ? C.clinicMult : 1) * Math.min(M.max, M.start + M.rate * LifeSim.medicalYear(j, data)) * (spec ? spec / SP.payAvg : 1) * (j.dutyRelief ? C.duty.relief.pay : 1) * (j.payMult || 1);   // payMult: 병원 옮기기·공동 개원 등 (v1.27)
      if (p.paySource === 'stats') return { gross: Math.round(S.medicalPay[j.profession] * mult), source: S.medicalPay.source, year: S.medicalPay.year, medExp: true, gameValue: j.ownClinic, specPay: !!spec };
      return { gross: Math.round(p.pay * mult), gameValue: true };
    }
    const band = LifeSim.ageBand(state.age);
    if (j.kind === 'public') {
      // 공무원·군인·경찰: 2026 봉급표(기본급) × 12 (기획서 7-3-2, v0.10~v0.11)
      const p = LifeSim.publicPayCell(state, data);
      const h = LifeSim.publicHobong(state, data);
      const won = p.table.rows[h - 1][p.col];
      return { gross: Math.round(won * 12 / 10000), hobong: h, source: p.table.source, year: p.table.year, publicPay: true };
    }
    const monthly = S.salary.monthly[j.size][band];
    const rank = C.ranks[j.rank];
    return {
      gross: Math.round(monthly * 12 * rank.mult),
      computed: (S.salary.computed[j.size] || []).includes(band),
      source: S.salary.source, year: S.salary.year
    };
  };

  // 의사의 전공 과 (없으면 null)
  LifeSim.specialtyOf = function (j, data) {
    return (j && j.kind === 'medical' && j.specialty && data.career.specialties.find(x => x.id === j.specialty)) || null;
  };
  // 당직 단계 0~3 (v0.34): 지원율이 낮을수록(인원이 모자랄수록) + 응급 환자를 받는 과. 인턴은 1.
  // 50세부터 한 단계 줄고, 개원하면 없다. 단계별 체력·멘탈은 data/career.js duty (게임 값)
  LifeSim.dutyLevel = function (s, data) {
    const j = s.job, D = data.career.duty;
    if (!j || j.kind !== 'medical' || j.profession !== 'doctor' || j.ownClinic) return 0;
    const sp = LifeSim.specialtyOf(j, data);
    if (!sp) return j.training ? 1 : 0;
    const rate = data.stats.specialty.apply[sp.id];
    let lv = ((D.applySteps.find(x => rate < x.under) || {}).level || 0) + (sp.acute ? 1 : 0);
    if (s.age >= D.lighterAt) lv -= 1;
    if (j.dutyRelief) lv -= D.relief.levels;
    return Math.max(0, Math.min(D.levels.length - 1, lv));
  };

  // 면허(수련을 마친) 뒤 몇 년째인지: 0 이 첫해
  LifeSim.medicalYear = function (j, data) {
    return Math.max(0, (j.years || 0) - (data.career.professions[j.profession].trainingYears || 0));
  };

  // 공직 봉급표와 열: 갈래의 payTable, 계급의 pay(열 이름)
  LifeSim.publicPayCell = function (state, data) {
    const j = state.job;
    const r = LifeSim.rankList(j, data)[j.rank];
    const table = data.stats[data.public.branches[j.branch].payTable];
    return { table, col: table.cols.indexOf(r.pay) };
  };

  // 공직 호봉: 1 + 근무 햇수 (병역을 마친 남성은 가산), 그 계급 봉급표의 마지막 호봉에서 멈춘다
  LifeSim.publicHobong = function (state, data) {
    const j = state.job;
    const { table, col } = LifeSim.publicPayCell(state, data);
    let max = 0;
    table.rows.forEach((row, i) => { if (row[col] != null) max = i + 1; });
    const mil = state.birth.gender === 'm' && state.flags.served ? data.public.militaryHobong : 0;
    const start = data.public.branches[j.branch].hobongStart || 1;   // 교원은 9호봉부터 (v1.08)
    return Math.min(max, start + (j.years || 0) + mil);
  };

  // 수입이 늘어 함께 느는 씀씀이 (v1.26): 실수령을 구간으로 나눠 구간마다 다른 비율 (data/career.js incomeSpend)
  LifeSim.incomeSpend = function (net, data) {
    const tiers = data.career && data.career.incomeSpend;
    if (!tiers || net <= 0) return 0;
    let spend = 0, from = 0;
    for (const t of tiers) {
      if (net <= from) break;
      spend += (Math.min(net, t.upTo) - from) * t.rate;
      from = t.upTo;
    }
    return Math.round(spend);
  };

  // 장사의 그해 운: 시드와 나이로 정해지는 값 (같은 판을 다시 불러와도 같게). 0.6~1.4
  LifeSim.bizLuck = function (state, data) {
    const B = data.business;
    const h = ((state.seed * 9301 + state.age * 49297 + 233) % 233280 + 233280) % 233280 / 233280;
    return Math.round((B.luckMin + (B.luckMax - B.luckMin) * h) * 100) / 100;
  };

  // 재능 루트: 단계를 바꾼다 (1군·스타·은퇴 뒤 코치 등). 선수 단계에서 다른 길로 가면 '전향' 문구
  // v0.94: 다른 팀으로 옮긴다 (트레이드·FA·이적). to 가 없으면 같은 종목의 다른 팀 하나
  LifeSim.moveTeam = function (s, data, to) {
    const PR = data.pro;
    if (!s.job || s.job.kind !== 'pro' || !PR.teams) return;
    const list = PR.teams[s.job.field === 'sports' ? s.flags.sport : s.job.field] || [];
    const pool = list.filter(t => t !== s.job.team);
    const team = to || (pool.length ? LifeSim.createRng((s.seed * 53 + s.age * 11) >>> 0).pick(pool) : null);
    if (!team) return;
    s.job.team = team;
    s.flags.teamMoves = (s.flags.teamMoves || 0) + 1;
    s.flags.clubYears = 0;   // 한 구단 햇수는 처음부터
    s.flags.retiredNumberDue = false;
    s.milestones.push({ age: s.age, icon: '🔁', text: PR.text.moved.replace('{team}', team) });
  };

  // 팀에 있는 자리(선수·코치·감독)인데 아직 팀이 없으면 입단한다 (v1.48: 선수가 아니었던 코치도)
  LifeSim.joinTeam = function (s, data, icon) {
    const PR = data.pro;
    const teams = PR.teams && PR.teams[s.job.field === 'sports' ? s.flags.sport : s.job.field];
    if (!teams || s.job.team || !PR.teamStages.includes(s.job.stage)) return;
    s.job.team = LifeSim.createRng((s.seed * 31 + s.age * 7) >>> 0).pick(teams);
    s.milestones.push({ age: s.age, icon, text: PR.text.team.replace('{team}', s.job.team) });
  };

  LifeSim.setProStage = function (s, stage, data) {
    const PR = data.pro;
    if (!s.job || s.job.kind !== 'pro') return;
    const F = PR.fields[s.job.field];
    const wasAthlete = F.athleteStages.includes(s.job.stage);
    s.job.stage = stage;
    s.job.stageYears = 0;
    const st = F.stages[stage];
    const pivot = wasAthlete && !F.athleteStages.includes(stage);
    if (pivot) s.flags.proPivot = s.job.field;
    s.milestones.push({ age: s.age, icon: st.icon, text: (pivot ? PR.text.pivot : PR.text.stage).replace('{stage}', st.name) });
    LifeSim.joinTeam(s, data, st.icon);
    if (st.star) s.flags[F.starFlag] = true;
    // 주전·작가가 되면 몇 년 뒤 스타 판정, 다음 승격 판정 나이를 다시 잡는다
    s.flags.proNext = s.age + PR.promoGap;
    s.flags.starAt = s.age + PR.starGap;
  };

  // 장사: 단계를 바꾼다 (2호점, 프랜차이즈, 투자 유치, 상장)
  LifeSim.setBizStage = function (s, stage, data) {
    const B = data.business;
    if (!s.job || s.job.kind !== 'business') return;
    s.job.stage = stage;
    const st = B.stages[stage];
    s.milestones.push({ age: s.age, icon: st.icon, text: B.text.stage.replace('{name}', st.name) });
  };

  // 장사: 배율을 더하거나 뺀다 (이벤트 결과)
  LifeSim.addBizMult = function (s, v, data) {
    const B = data.business;
    if (!s.job || s.job.kind !== 'business') return;
    s.job.mult = Math.round(Math.min(B.multMax, Math.max(B.multMin, (s.job.mult || 1) + v)) * 100) / 100;
  };

  // 새 직업을 갖는다 (상태를 직접 바꾼다: applyOutcome 안에서 쓴다)
  LifeSim.startJob = function (s, spec, data) {
    const C = data.career;
    const T = C.text;
    if (spec.kind === 'company') {
      const large = spec.size === 'large';
      // 회사 이름은 상태에서 정해지는 값으로 고른다 (같은 판을 다시 불러와도 같게)
      const company = large ? C.companies[(s.seed + s.age) % C.companies.length].name : C.smallCompanyName;
      s.job = { kind: 'company', size: spec.size, company, role: spec.role || 'planning', rank: 0, yearsInRank: 0, years: 0, rankTries: 0 };
      s.flags.employed = true;
      s.flags.company = spec.size;
      s.route = 'company';
      const role = C.roles.find(r => r.id === s.job.role);
      s.milestones.push({ age: s.age, icon: '💼', text: T.hired.replace('{company}', company).replace('{role}', role ? role.name : '') });
    } else if (spec.kind === 'medical') {
      // 'fromMajor' 면 내 학과의 직업 (의대 → 의사 등)
      let prof = spec.profession;
      if (prof === 'fromMajor') {
        const m = data.majors.list.find(x => x.id === s.flags.major);
        prof = m && m.profession ? m.profession : 'doctor';
      }
      const p = C.professions[prof];
      s.job = { kind: 'medical', profession: prof, training: p.trainingYears > 0, years: 0 };
      s.flags.licensed = true;
      s.route = 'medical';
      s.milestones.push({ age: s.age, icon: p.icon, text: T.licensed.replace('{name}', p.name) });
    } else if (spec.kind === 'survival') {
      s.job = { kind: 'survival', years: 0 };
    } else if (spec.kind === 'music') {
      // 연습생 계약: 데뷔 평가 나이를 정한다 (기획서 7-4, v0.8)
      const MU = data.music;
      s.job = { kind: 'music', stage: spec.stage || 'trainee', years: 0 };
      s.flags.musicTrainee = true;
      s.flags.retaking = false;   // 재수 중이었다면 그만둔다 (진로 결정·다시 수능이 더는 나오지 않는다)
      const first = MU.youngDebutAge && s.age < MU.youngBefore ? MU.youngDebutAge : MU.firstDebutAge;   // 어려서 들어가면 일찍 데뷔 평가
      s.flags.debutAt = Math.max(s.age + 1, first);
      s.route = 'music';
      s.milestones.push({ age: s.age, icon: MU.stages.trainee.icon, text: MU.text.trainee });
    } else if (spec.kind === 'pro') {
      // 재능 루트 (체육·미술·게임, 기획서 7-4-2): 선수·작가·프로게이머가 된다
      const PR = data.pro;
      const F = PR.fields[spec.field];
      s.job = { kind: 'pro', field: spec.field, stage: spec.stage, years: 0 };
      s.flags.proField = spec.field;
      s.flags.retaking = false;   // 재수 중이었다면 그만둔다
      s.route = spec.field;
      s.flags.proNext = s.age + PR.promoGap;
      if (F.retireAge) s.flags.retireAt = Math.max(s.age + 2, F.retireAge);
      const st = LifeSim.proStageOf(s, data);
      const sp = spec.field === 'sports' && s.flags.sport ? PR.sports.find(x => x.id === s.flags.sport) : null;
      s.milestones.push({ age: s.age, icon: sp ? sp.icon : st.icon, text: PR.text.start.replace('{field}', sp ? sp.name : F.name).replace('{stage}', st.name) });
      // v0.90: 선수·프로게이머는 팀에 입단한다 (같은 판이면 늘 같은 팀)
      LifeSim.joinTeam(s, data, sp ? sp.icon : st.icon);
      if (st.star) s.flags[F.starFlag] = true;
      LifeSim.autoWorkPlan(s, data);
    } else if (spec.kind === 'business') {
      // 장사·창업 (기획서 7-5, v0.9): 작은 가게 또는 스타트업으로 시작
      const B = data.business;
      const stage = spec.stage || 'shop';
      s.job = { kind: 'business', stage, years: 0, mult: 1 };
      s.flags.business = stage === 'startup' ? 'startup' : 'shop';
      s.route = 'business';
      s.milestones.push({ age: s.age, icon: B.stages[stage].icon, text: B.text.opened.replace('{name}', B.stages[stage].name) });
    } else if (spec.kind === 'public') {
      // 공직: 임관(장교·부사관·경찰) 또는 시험 합격(공무원) (기획서 7-3-2, v0.9)
      const P = data.public;
      const br = P.branches[spec.branch];
      s.job = { kind: 'public', branch: spec.branch, rank: spec.rank || 0, yearsInRank: 0, years: 0, rankTries: 0 };
      if (spec.term) s.job.term = spec.term;   // ROTC 의무 복무 햇수
      LifeSim.notePublicRank(s, data);
      s.flags.publicCareer = spec.branch;
      s.flags.employed = true;
      s.route = 'public';
      // 군 간부가 되면 병역을 치른 것으로 본다 (복무 중 부사관 지원 포함)
      if (spec.branch === 'officer' || spec.branch === 'nco') {
        s.flags.inService = false;
        s.flags.served = true;
        delete s.flags.serviceEnd;
      }
      const word = spec.branch === 'teacher' ? P.text.teacherPassed : spec.branch === 'civil' ? P.text.passed : P.text.commissioned;
      s.milestones.push({ age: s.age, icon: br.icon, text: word.replace('{branch}', br.name).replace('{rank}', br.ranks[s.job.rank].name) });
    }
    if (spec.kind === 'company' || spec.kind === 'medical' || spec.kind === 'public') LifeSim.autoWorkPlan(s, data);
  };

  // 취직하면 공부·그럭저럭 계획을 그 시기의 직장 계획으로 바꾼다 (기획서 7-3, v0.8)
  LifeSim.autoWorkPlan = function (s, data) {
    const C = data.career;
    // v1.47: 선수가 아닌 체육 일(해설로 시작)은 훈련 계획으로 바꾸지 않는다
    if (s.job && s.job.kind === 'pro' && !data.pro.fields[s.job.field].athleteStages.includes(s.job.stage)) return;
    // 재능 루트는 분야별 계획 (예: 청년 '훈련에 매진')
    const proPlans = s.job && s.job.kind === 'pro' && data.pro.workPlans ? data.pro.workPlans[s.job.field] : null;
    const next = proPlans ? proPlans[s.periodId] : C.workPlans && C.workPlans[s.periodId];
    if (next && (C.replaceOnHire || []).includes(s.plan)) s.plan = next;
  };

  // 음악 일의 단계를 바꾼다 (데뷔, 스타, 전향)
  LifeSim.setMusicStage = function (s, stage, data) {
    const MU = data.music;
    if (!s.job || s.job.kind !== 'music') s.job = { kind: 'music', stage, years: 0 };
    s.job.stage = stage;
    s.job.stageYears = 0;
    s.route = 'music';
    const st = LifeSim.musicStageOf(s, data);
    // v0.81: 데뷔하면 그룹이 생긴다 (이름·인원·팬덤·내 포지션)
    if (stage === 'debut' && MU.group && !s.job.group) {
      const G = MU.group, rng = LifeSim.createRng((s.seed * 97 + s.age * 13) >>> 0);
      const talents = (s.birth && s.birth.talents) || [];
      const pos = (G.positions.find(p => talents.includes(p[0])) || [null, G.noTalent])[1];
      const name = rng.pick(G.names[s.birth.gender] || G.names.m);
      s.job.group = { name, size: rng.int(G.size[0], G.size[1]), fandom: G.fandoms[name], pos };
    }
    if (stage === 'star') s.flags.star = true;
    if (stage === 'debut') { s.flags.idolDebut = true; if (s.flags.nextAt == null) s.flags.nextAt = Math.max(MU.nextAge, s.age + MU.nextAfter); }   // v0.83
    const g = s.job.group;
    const fill = t => g ? t.split('{group}').join(g.name).replace('{size}', g.size).replace('{pos}', g.pos).replace('{fandom}', g.fandom) : t;
    const text = stage === 'debut' ? (g ? fill(MU.text.groupDebut) : MU.text.debut) : (stage === 'mid' || stage === 'hot') && g ? fill(MU.text[stage]) : stage === 'star' ? MU.text.star : MU.text.pivot.replace('{stage}', st.name);
    s.milestones.push({ age: s.age, icon: st.icon, text });
  };

  // 아이돌 인지도를 한 단계 올린다 (v0.81, 톱스타면 그대로)
  LifeSim.musicUp = function (s, data) {
    const order = data.music.idolStages, i = order.indexOf(s.job && s.job.stage);
    if (i >= 0 && i < order.length - 1) LifeSim.setMusicStage(s, order[i + 1], data);
  };

  // 회사를 옮긴다: 직급·직무·연차는 그대로, 회사(와 규모)만 바뀐다
  LifeSim.changeJob = function (s, spec, data) {
    const C = data.career;
    const j = s.job;
    if (!j || j.kind !== 'company') return;
    const size = spec.size || j.size;
    let company = C.smallCompanyName;
    if (size === 'large') {
      // 지금 회사와 다른 대기업을 고른다
      const names = C.companies.map(c => c.name).filter(n => n !== j.company);
      company = names[(s.seed + s.age) % names.length];
    }
    j.size = size;
    j.company = company;
    s.flags.company = size;
    s.milestones.push({ age: s.age, icon: '🔀', text: C.text.moved.replace('{company}', company) });
  };

  // 승진이 늦어진다 (육아휴직, 계열사 발령 거절, 구조조정 뒤 한직)
  LifeSim.delayPromo = function (s, years) {
    if (s.job && s.job.kind === 'company') s.job.yearsInRank = (s.job.yearsInRank || 0) - years;
  };

  // 노후 수입: 65세부터 국민연금(일한 햇수에 따라)과 기초연금(자산이 적으면) (기획서 7-3-1, v0.8)
  // 돌려주는 값: { amount, parts, items: [{ name, amount }] } (만원/년)
  LifeSim.pensionYear = function (s, data) {
    const P = data.stats.pension;
    const C = data.career;
    const items = [];
    const done = () => ({ amount: items.reduce((a, x) => a + x.amount, 0), parts: items.map(x => x.name), items });
    if (!P) return done();
    // 공무원연금·군인연금 (v0.59): 군인은 전역 다음 해부터 나이와 상관없이
    const direct = Number(s.flags.publicPension || 0);
    if (direct && s.age >= Number(s.flags.publicPensionFrom || C.pensionAge)) {
      items.push({ name: s.flags.publicPensionKind === 'military' ? C.text.militaryPension : C.text.civilPension, amount: direct * 12 });
    }
    if (s.age < C.pensionAge) return done();
    const nat = nationalMonthly(nationalYears(s), P);
    if (nat) items.push({ name: C.text.nationalPension, amount: Math.round(nat * 12) });
    // 직역연금을 받으면 기초연금 대상이 아니다
    if (!direct && s.stats.money < C.basicPensionAssetLimit) {
      items.push({ name: C.text.basicPension, amount: Math.round(P.basic.monthly * 12) });
    }
    return done();
  };

  // 국민연금 가입 햇수 (공직에 있던 햇수는 뺀다)와 그 햇수의 월 수령액 (통계)
  function nationalYears(s) { return Number(s.flags.workYears || 0) - Number(s.flags.publicYears || 0); }
  function nationalMonthly(w, P) { return w >= 20 ? P.national.over20 : w >= 10 ? P.national.over10 : 0; }

  // 지금까지의 공직 햇수로 계산한 직역연금 (만원/월). 최소 햇수(min)를 채워야 받는다
  function publicPensionCalc(s, data) {
    const PP = data.public.pension;
    const kind = s.flags.publicMil ? 'military' : 'civil';
    const y = Number(s.flags.publicYears || 0), payYears = Number(s.flags.publicPayYears || 0);
    const base = payYears ? Number(s.flags.publicPaySum) / payYears / 12 * PP.adj : 0;   // 만원/월
    return { kind, y, min: PP.minYears[kind], monthly: Math.round(base * Math.min(y, PP.maxYears[kind]) * PP.rate[kind]), lump: Math.round(base * y * PP.lumpRate) };
  }

  // 돈의 흐름에 보여 줄 연금 줄 (v1.51): 받는 중이면 금액, 아직이면 지금까지 일한 햇수로 예상한 금액
  LifeSim.pensionInfo = function (s, data) {
    const P = data.stats.pension, C = data.career, T = C.text;
    if (!P || s.age < 20) return [];
    const fill = (t, o) => Object.entries(o).reduce((x, [k, v]) => x.split(`{${k}}`).join(v), t);
    const won = m => LifeSim.won(Math.round(m));
    const year = LifeSim.pensionYear(s, data).items;
    const rows = year.map(x => fill(T.pensionNow, { kind: x.name, n: won(x.amount / 12), y: won(x.amount) }));
    const getting = new Set(year.map(x => x.name));
    // 공무원연금·군인연금: 재직 중이면 지금까지의 햇수로, 떠났으면 정해진 금액으로
    if (data.public && data.public.pension && Number(s.flags.publicYears || 0)) {
      const c = publicPensionCalc(s, data);
      const kind = c.kind === 'military' ? T.militaryPension : T.civilPension;
      const from = c.kind === 'military' ? T.publicPensionNow : T.publicPensionAge.replace('{n}', C.pensionAge);
      const serving = s.job && s.job.kind === 'public';
      if (serving && c.y < c.min) rows.push(fill(T.pensionShortPublic, { kind, y: c.y, left: c.min - c.y, n: won(c.lump) }));
      else if (serving) rows.push(fill(T.pensionExpect, { kind, y: c.y, from, n: won(c.monthly) }));
      else if (s.flags.publicPension && !getting.has(kind)) rows.push(fill(T.pensionWait, { kind, from, n: won(s.flags.publicPension) }));
    }
    // 국민연금: 65세 전에만 예상 (그 뒤에는 받거나, 햇수가 모자라 받지 못한다)
    const w = nationalYears(s), nat = nationalMonthly(w, P);
    if (w > 0 && !getting.has(T.nationalPension)) {
      if (s.age >= C.pensionAge) rows.push(fill(T.pensionNone, { kind: T.nationalPension, y: w }));
      else if (nat) rows.push(fill(T.pensionExpect, { kind: T.nationalPension, y: w, from: T.publicPensionAge.replace('{n}', C.pensionAge), n: won(nat) }));
      else rows.push(fill(T.pensionShort, { kind: T.nationalPension, y: w, left: 10 - w, n: won(P.national.over10) }));
    }
    return rows;
  };

  // 공직을 떠난 해에 한 번: 최소 햇수를 채웠으면 직역연금 수급권, 아니면 퇴직일시금 (v0.59)
  // shortcut: 공직을 떠났다가 다시 들어가는 경우는 처음 떠날 때 한 번만 정산한다. 그런 길이 생기면 다시 정산하게 바꾼다.
  LifeSim.settlePublic = function (s, data) {
    const PP = data.public && data.public.pension;
    const y = Number(s.flags.publicYears || 0);
    if (!PP || !y || s.flags.publicSettled || (s.job && s.job.kind === 'public')) return null;
    s.flags.publicSettled = true;
    const C = data.career;
    const { kind, monthly, lump, min } = publicPensionCalc(s, data);
    if (y >= min) {
      s.flags.publicPension = monthly;
      s.flags.publicPensionKind = kind;
      s.flags.publicPensionFrom = kind === 'military' ? s.age : C.pensionAge;
      const name = kind === 'military' ? C.text.militaryPension : C.text.civilPension;
      return C.text.publicPensionSet.replace('{kind}', name).replace('{n}', LifeSim.won(monthly))
        .replace('{from}', kind === 'military' ? C.text.publicPensionNow : C.text.publicPensionAge.replace('{n}', C.pensionAge));
    }
    s.stats.money += lump;
    return C.text.publicLump.replace('{n}', LifeSim.won(lump));
  };

  // 직급(계급) 목록: 회사는 career.ranks, 공직은 갈래(장교·부사관·경찰·공무원)별 계급
  LifeSim.rankList = function (job, data) {
    if (!job) return null;
    if (job.kind === 'company') return data.career.ranks;
    if (job.kind === 'public' && data.public) return data.public.branches[job.branch].ranks;
    return null;
  };

  // 계급과 맡는 자리: "총경 (경찰서장)" (v0.63)
  LifeSim.rankWithPost = r => (r.post ? `${r.name} (${r.post})` : r.name);

  // 공직에서 오른 가장 높은 계급 (v0.61): 갈래마다 플래그 rank_<갈래> = 계급 id. 계급 칭호가 이 값을 본다.
  LifeSim.notePublicRank = function (s, data) {
    const ranks = LifeSim.rankList(s.job, data), key = 'rank_' + s.job.branch;
    if (s.job.rank > ranks.findIndex(r => r.id === s.flags[key])) s.flags[key] = ranks[s.job.rank].id;
  };

  // 승진·진급 (회사: 부장 → 임원 포함, 공직: 계급)
  LifeSim.promoteJob = function (s, data) {
    const C = data.career;
    const ranks = LifeSim.rankList(s.job, data);
    if (!ranks || s.job.rank >= ranks.length - 1) return;
    s.job.rank += 1;
    s.job.yearsInRank = 0;
    s.job.rankTries = 0;
    const rank = ranks[s.job.rank];
    const top = s.job.rank === ranks.length - 1;
    if (s.job.kind === 'public') {
      const P = data.public;
      s.milestones.push({ age: s.age, icon: top ? '⭐' : P.branches[s.job.branch].icon, text: P.text.promoted.replace('{rank}', LifeSim.rankWithPost(rank)) });
      if (top) s.flags.publicTop = true;
      LifeSim.notePublicRank(s, data);
      return;
    }
    s.milestones.push({ age: s.age, icon: rank.id === 'exec' ? '🏢' : '📈', text: C.text.promoted.replace('{rank}', rank.name) });
    if (rank.id === 'exec') s.flags.executive = true;
  };

  // 승진 심사 탈락: 몇 년 뒤 다시 (높은 직급은 심사 횟수 제한)
  LifeSim.promoteFail = function (s, data) {
    const C = data.career;
    const ranks = LifeSim.rankList(s.job, data);
    if (!ranks) return;
    const rank = ranks[s.job.rank];
    s.job.yearsInRank = rank.years - C.promoRetryYears;
    s.job.rankTries = (s.job.rankTries || 0) + 1;
  };

  // 승진 심사를 받을 때가 됐는지
  LifeSim.promoDue = function (state, data) {
    const C = data.career;
    const j = state.job;
    const ranks = LifeSim.rankList(j, data);
    if (!ranks || state.age >= C.retireAge) return false;
    const rank = ranks[j.rank];
    const next = ranks[j.rank + 1];
    if (!next || j.yearsInRank < rank.years) return false;
    if (rank.maxTries && (j.rankTries || 0) >= rank.maxTries) return false;
    return true;
  };

  // 공직: 진급 심사를 다 떨어져 계급 정년으로 전역할 때인지
  LifeSim.promoStuck = function (state, data) {
    const j = state.job;
    if (!j || j.kind !== 'public') return false;
    const rank = LifeSim.rankList(j, data)[j.rank];
    return !!(rank.forcedOut && rank.maxTries && (j.rankTries || 0) >= rank.maxTries);
  };

  // 다음 직급 id (승진 심사 선택지를 고를 때)
  LifeSim.nextRankId = function (state, data) {
    const ranks = LifeSim.rankList(state.job, data);
    if (!ranks) return null;
    const next = ranks[state.job.rank + 1];
    return next ? next.id : null;
  };

  // 가장 오래 한 일 (v1.66, data/endings.js lifeWork): 분야별 햇수를 세고, 제일 긴 분야와 그때의 일을 엔딩용으로 적는다
  LifeSim.countLifeWork = function (s, data) {
    const j = s.job;
    const name = j.kind === 'pro' ? `${j.field}.${j.stage}` : j.kind === 'music' || j.kind === 'business' ? `${j.kind}.${j.stage}` : j.kind;
    const id = Object.keys(data.lifeWork).find(k => data.lifeWork[k].includes(name));
    if (!id) return;
    const f = s.flags, before = j.kind === 'company' || j.kind === 'business' ? j.years : j.stageYears;
    f['w_' + id] = Math.max(Number(f['w_' + id] || 0) + 1, before || 0);   // 예전 저장본은 지금 자리의 햇수부터
    if (!f.lifeWork || f['w_' + id] >= f['w_' + f.lifeWork]) { f.lifeWork = id; s.lifeJob = Object.assign({}, j); }
  };

  // 한 해 일하기: 연차가 쌓이고, 수련이 끝나고, 생계 일은 나이가 차면 끝난다.
  // 돌려주는 값: { gross, net, lines }. 돈은 game.js 에서 더한다.
  LifeSim.careerYear = function (s, data) {
    const C = data.career;
    const lines = [];
    // 옛 저장: 회사원 플래그만 있고 job 이 없으면 사원으로 채운다
    if (!s.job && s.route === 'company' && s.flags.employed) {
      s.job = { kind: 'company', size: s.flags.company || 'small', company: s.flags.company === 'large' ? C.companies[s.seed % C.companies.length].name : C.smallCompanyName,
        role: s.flags.jobRole || 'planning', rank: 0, yearsInRank: 0, years: 0, rankTries: 0 };
    }
    if (!s.job && s.route === 'survival' && s.age < C.survivalUntil) s.job = { kind: 'survival', years: 0 };
    // 옛 저장: 연습생 플래그만 있고 음악 일이 없으면 연습생으로 채운다
    if (!s.job && s.route === 'music' && s.flags.musicTrainee && data.music) {
      s.job = { kind: 'music', stage: 'trainee', years: 0 };
      if (s.flags.debutAt == null) s.flags.debutAt = s.age + 1;
    }
    // 옛 저장: 장사 루트인데 가게가 없으면 작은 가게로 채운다
    if (!s.job && s.route === 'business' && data.business && s.age < data.business.endAge) {
      s.job = { kind: 'business', stage: 'shop', years: 0, mult: 1 };
    }
    const j = s.job;
    if (!j) return { gross: 0, net: 0, lines };
    // 장사는 70세가 되면 접는다
    if (j.kind === 'business' && s.age >= data.business.endAge) {
      const t = data.business.text.ended;
      s.job = null;
      s.route = 'retired';
      s.milestones.push({ age: s.age, icon: '🏪', text: t });
      lines.push(t);
      return { gross: 0, net: 0, lines };
    }
    if (j.kind === 'business') {
      // 이익은 세금 등을 빼고 실수령 비율만큼 (게임 값). 손해는 그대로 뺀다.
      const sal = LifeSim.salaryOf(s, data);
      const B = data.business;
      j.years = (j.years || 0) + 1;
      s.flags.workYears = Number(s.flags.workYears || 0) + 1;
      LifeSim.countLifeWork(s, data);
      if (sal.luck >= 1.25) lines.push(B.text.goodYear);
      else if (sal.luck <= 0.75) lines.push(B.text.badYear);
      return { gross: sal.gross, net: sal.gross > 0 ? Math.round(sal.gross * C.takeHome) : sal.gross, lines };
    }
    // 생계 일과 음악 일은 나이가 차면 그만둔다
    if ((j.kind === 'survival' || j.kind === 'music' || j.kind === 'pro') && s.age >= C.survivalUntil) {
      const t = j.kind === 'music' ? data.music.text.musicEnd : j.kind === 'pro' ? data.pro.text.end : C.text.survivalEnd;
      s.job = null;
      s.milestones.push({ age: s.age, icon: j.kind === 'music' ? data.music.stages[j.stage].icon : j.kind === 'pro' ? '🏁' : '🧺', text: t });
      lines.push(t);
      return { gross: 0, net: 0, lines };
    }
    if (j.kind === 'medical' && j.training) {
      const p = C.professions[j.profession];
      if (j.years >= p.trainingYears) {
        j.training = false;
        const t = C.text.trainingDone.replace('{name}', p.trainingName || p.name);
        s.milestones.push({ age: s.age, icon: p.icon, text: t });
        lines.push(t);
      }
    }
    const gross = LifeSim.salaryOf(s, data).gross;
    j.years = (j.years || 0) + 1;
    s.flags.workYears = Number(s.flags.workYears || 0) + 1;   // 국민연금 가입 햇수로 쓴다
    if (j.kind === 'company' || j.kind === 'public') j.yearsInRank = (j.yearsInRank || 0) + 1;
    if (j.kind === 'pro' || j.kind === 'music') j.stageYears = (j.stageYears || 0) + 1;   // 지금 자리에서 일한 햇수
    LifeSim.countLifeWork(s, data);
    // v0.97: 아이돌로 활동한 햇수 → 장수 그룹, 톱스타였다면 국민 그룹
    if (j.kind === 'music' && data.music.idolStages.includes(j.stage)) {
      s.flags.idolYears = Number(s.flags.idolYears || 0) + 1;
      if (s.flags.idolYears >= data.music.longYears) { s.flags.longIdol = true; if (s.flags.star) s.flags.nationalGroup = true; }
    }
    // v0.96: 한 구단에서 뛴 햇수 → 원클럽맨, 스타였다면 은퇴할 때 영구결번
    // v0.97: 프로게이머도 한 팀 햇수 → 원팀 프로게이머 (현역이 짧아 기준이 낮다)
    if (j.kind === 'pro' && j.field === 'esports' && data.pro.fields.esports.athleteStages.includes(j.stage)) {
      s.flags.clubYears = Number(s.flags.clubYears || 0) + 1;
      if (!s.flags.teamMoves && s.flags.clubYears >= data.pro.oneClub.esportsYears) s.flags.oneTeamGamer = true;
    }
    if (j.kind === 'pro' && j.field === 'sports' && data.pro.fields.sports.athleteStages.includes(j.stage)) {
      const OC = data.pro.oneClub;
      s.flags.clubYears = Number(s.flags.clubYears || 0) + 1;
      if (!s.flags.teamMoves && s.flags.clubYears >= OC.years) s.flags.oneClub = true;
      if (s.flags.oneClub && s.flags.sportsStar && s.flags.clubYears >= OC.numberYears) s.flags.retiredNumberDue = true;
    }
    // v0.81: 신인 아이돌은 활동 3년이면 중견 (인지도가 저절로 조금 쌓인다)
    if (j.kind === 'music' && j.stage === 'debut' && j.stageYears >= data.music.midAfter) { LifeSim.setMusicStage(s, 'mid', data); lines.push(s.milestones[s.milestones.length - 1].text); }
    const duty = LifeSim.dutyLevel(s, data);
    if (duty) lines.push(`${C.text.dutyLines[duty - 1]} ${LifeSim.applyEffects(s, C.duty.levels[duty], data).join(', ')}`);
    if (j.kind === 'public') {
      s.flags.publicYears = Number(s.flags.publicYears || 0) + 1;
      // 직역연금 계산용: 받은 봉급 합계와 갈래 (v0.59)
      s.flags.publicPaySum = Number(s.flags.publicPaySum || 0) + gross;
      s.flags.publicPayYears = Number(s.flags.publicPayYears || 0) + 1;
      s.flags.publicMil = !!(data.public && data.public.pension && data.public.pension.military.includes(j.branch));
      // ROTC 의무 복무가 끝났다 → 장기 복무 지원 또는 전역 (pub_term_end)
      if (j.term && j.years === j.term) s.flags.termDone = true;
    }
    return { gross, net: Math.round(gross * C.takeHome), lines };
  };

  // 화면 위쪽 한 줄: "💼 한빛전자 · 개발 · 대리 · 연봉 4,037만원"
  LifeSim.jobSummary = function (state, data) {
    const C = data.career;
    const j = state.job;
    if (state.flags && state.flags.inService) return C.military.serving;
    if (!j) return null;
    const pay =LifeSim.salaryOf(state, data).gross;
    if (j.kind === 'company') {
      const role = C.roles.find(r => r.id === j.role);
      return `💼 ${j.company} · ${role ? role.name : ''} · ${C.ranks[j.rank].name} · ${C.text.salaryLine} ${LifeSim.won(pay)}`;
    }
    if (j.kind === 'medical') {
      const p = C.professions[j.profession];
      // 의사: 인턴·레지던트 n년차 → 전문의 n년차. 다른 전문직: 약사 n년차
      const sp = LifeSim.specialtyOf(j, data);
      const nm = (sp ? sp.name + ' ' : '') + (j.training ? ((p.trainingNames || [])[j.years || 0] || p.trainingName || p.name)
        : C.text.nthYear.replace('{name}', p.doneName || p.name).replace('{n}', LifeSim.medicalYear(j, data) + 1));
      return `${sp ? sp.icon : p.icon} ${nm} · ${C.text.salaryLine} ${LifeSim.won(pay)}`;
    }
    if (j.kind === 'pro') {
      const st = LifeSim.proStageOf(state, data);
      const sp = j.field === 'sports' && state.flags.sport ? data.pro.sports.find(x => x.id === state.flags.sport) : null;
      const team = j.team && data.pro.teamStages.includes(j.stage) ? j.team + ' ' : '';
      return `${st.icon} ${team}${sp ? sp.name + ' ' : ''}${st.name} · ${C.text.salaryLine} ${LifeSim.won(pay)}`;
    }
    if (j.kind === 'business') {
      const st = data.business.stages[j.stage];
      return `${st.icon} ${st.name} · ${data.business.text.profitLine} ${LifeSim.won(pay)}`;
    }
    if (j.kind === 'public') {
      const br = data.public.branches[j.branch];
      const sal = LifeSim.salaryOf(state, data);
      const hb = sal.hobong ? ` ${data.public.text.hobong.replace('{n}', sal.hobong)}` : '';
      return `${br.icon} ${br.name} · ${br.ranks[j.rank].name}${hb}${br.ranks[j.rank].post ? ` (${br.ranks[j.rank].post})` : ""} · ${C.text.salaryLine} ${LifeSim.won(pay)}`;
    }
    if (j.kind === 'music') {
      const st = LifeSim.musicStageOf(state, data);
      const grp = j.group && data.music.idolStages.includes(j.stage) ? `${data.music.text.jobLine.replace('{group}', j.group.name).replace('{pos}', j.group.pos)} · ` : '';
      return `${st.icon} ${grp}${st.name} · ${C.text.salaryLine} ${LifeSim.won(pay)}`;
    }
    return `🧺 ${C.text.survivalJob} · ${C.text.salaryLine} ${LifeSim.won(pay)}`;
  };
})(window);
