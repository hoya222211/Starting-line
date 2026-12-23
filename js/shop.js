// 🛍️ 상점: 물건·경험·집·반려동물 사기, 해마다 유지비·효과·수명, 청약 통장 (기획서 3-6, 3-8, v0.11)
// s.owned = { items: [{ id, age }], exp: { id: 마지막으로 한 나이 }, pets: [{ type, name, age, life, from }],
//             home: { id, name, price } | null, loan: { left, principal } | null }
// s.sub = { balance, months }  (청약 통장)
(function (root) {
  const LifeSim = root.LifeSim;

  // 옛 저장에는 없을 수 있다
  LifeSim.ensureOwned = function (s) {
    if (!s.owned) s.owned = { items: [], exp: {}, pets: [], home: null, loan: null };
    if (!s.sub) s.sub = { balance: 0, months: 0 };
    // v1.12: 예전 저장본의 경차·중형차를 새 모델로, 차 플래그도 맞춘다
    const S = root.GAME_DATA && root.GAME_DATA.shop;
    if (S && S.carRename) for (const o of s.owned.items) {
      if (S.carRename[o.id]) o.id = S.carRename[o.id];
      if (/^car_/.test(o.id) && s.flags && !s.flags.car) Object.assign(s.flags, { car: o.id, carOldAt: o.age + 10, carForceAt: o.age + 15 });
    }
    return s;
  };

  const fill = (t, o) => Object.keys(o).reduce((a, k) => a.split(`{${k}}`).join(o[k]), t);

  // 지금 타는 차 (v1.12): { o: 가진 것, d: 상점 데이터, years: 탄 햇수, value: 지금 중고값(만원) }
  LifeSim.carOf = function (s, data) {
    const S = data.shop;
    const o = s.owned && s.owned.items.find(x => /^car_/.test(x.id));
    const d = o && S.items.find(i => i.id === o.id);
    if (!d) return null;
    const years = Math.max(0, s.age - o.age), V = S.carValue;
    return { o, d, years, value: Math.round(d.price * Math.max(V.floor, Math.pow(V.yearly, years))) };
  };
  // 차를 떠나보낸다: 중고값 × ratio 를 돌려받고(폐차면 scrap), 차 플래그를 지운다. 기록에 붙일 말을 돌려준다
  LifeSim.loseCar = function (s, data, ratio) {
    const c = LifeSim.carOf(s, data);
    if (!c) return null;
    s.owned.items = s.owned.items.filter(x => x !== c.o);
    for (const k of ['car', 'carOldAt', 'carForceAt']) delete s.flags[k];
    const back = ratio === 'scrap' ? data.shop.carValue.scrap : Math.round(c.value * ratio);
    s.stats.money += back;
    return `${c.d.name} +${LifeSim.won(back)}`;
  };
  // 차를 고친다: 수리비 = 찻값 × ratio (최소 min 만원). 수입차는 찻값이 비싸 수리비도 크다
  LifeSim.fixCar = function (s, data, ratio, min) {
    const c = LifeSim.carOf(s, data);
    if (!c) return null;
    const cost = Math.max(min || 0, Math.round(c.d.price * ratio));
    s.stats.money -= cost;
    return `수리비 -${LifeSim.won(cost)}`;
  };

  // 엔딩·화면에 쓰는 순자산: 내 돈 + 집값 + 청약 통장 − 남은 대출
  LifeSim.netWorth = function (s) {
    const o = s.owned;
    const sub = s.sub ? s.sub.balance : 0;
    if (!o) return s.stats.money + sub;
    return s.stats.money + (o.home ? o.home.price : 0) + sub - (o.loan ? o.loan.left : 0);
  };

  // 청약 당첨 집의 값·계약금
  function subHome(s, data) {
    const SB = data.shop.subscription;
    const r = s.birth.region;
    return { id: 'sub', icon: '🏡', name: SB.names[r] || '새 아파트', price: SB.price[r] || 30000 };
  }
  function downOf(price, sub, data) {
    const L = data.shop.loan;
    return Math.round(price * (sub ? L.subDownRatio : L.downRatio));
  }
  // 지금 집을 팔면 손에 남는 돈 (v1.15): 시세 − 남은 대출 − 비용
  LifeSim.homeSale = function (s, data) {
    const o = s.owned;
    if (!o || !o.home) return null;
    const loan = o.loan ? o.loan.left : 0, fee = Math.round(o.home.price * data.shop.sellFee);
    return { price: o.home.price, loan, fee, net: o.home.price - loan - fee };
  };
  // 집을 판다: 대출을 갚고 남은 돈을 받는다. 사는 곳은 월세로. 기록 문장을 돌려준다
  LifeSim.sellHome = function (s, data) {
    const T = data.shop.text, h = s.owned.home, sale = LifeSim.homeSale(s, data);
    if (!sale) return null;
    s.stats.money += sale.net;
    s.owned.home = null; s.owned.loan = null;
    s.life.housing = 'monthly';
    s.milestones.push({ age: s.age, icon: '🏷️', text: fill(T.homeSoldMilestone, { name: h.name }) });
    return fill(T.homeSold, { name: h.name, price: LifeSim.won(sale.price), paid: LifeSim.won(h.paid || h.price), loan: LifeSim.won(sale.loan),
      fee: LifeSim.won(sale.fee), net: (sale.net >= 0 ? '+' : '') + LifeSim.won(sale.net) });
  };

  // 집을 사려면 모자란 계약금 (0 이면 살 수 있다). kind: 'sub' 또는 집 id
  LifeSim.homeDownShort = function (s, data, kind) {
    const home = kind === 'sub' ? subHome(s, data) : data.shop.homes.find(h => h.id === kind);
    const have = s.stats.money + (kind === 'sub' && s.sub ? s.sub.balance : 0);
    return Math.max(0, downOf(home.price, kind === 'sub', data) - have);
  };

  // 경험 하나를 한다: 돈·효과·아이 학원 햇수. 효과 문장들을 돌려준다
  function doExp(s, item, data) {
    s.stats.money -= item.price;
    s.owned.exp[item.id] = s.age;
    // 아이 학원·과외 (v1.14): 8~18세 아이마다 학원 다닌 해를 센다
    if (item.kidAcademy) for (const c of (s.family && s.family.children) || []) if (item.needs.kidAge && c.age >= item.needs.kidAge[0] && c.age <= item.needs.kidAge[1]) c.academy = (c.academy || 0) + 1;
    return LifeSim.applyEffects(s, item.effects, data);
  }

  // 경험을 매년 자동으로 하기 (v1.57). 켜면 올해 아직 안 했을 때 바로 한 번 한다. { state, text }
  LifeSim.setYearly = function (state, id, on, data) {
    const s = LifeSim.ensureOwned(LifeSim.clone(state));
    if (!data.shop.items.some(i => i.id === id && i.cat === 'exp')) return { state, text: null };
    s.owned.yearly = (s.owned.yearly || []).filter(x => x !== id);
    if (!on) return { state: s, text: null };
    s.owned.yearly.push(id);
    return LifeSim.buy(s, id, data);
  };

  // 상점 목록: 섹션별로, 잠김과 이유를 함께
  LifeSim.shopList = function (state, data) {
    const S = data.shop;
    const T = S.text;
    const s = LifeSim.ensureOwned(LifeSim.clone(state));
    const young = s.age < S.fromAge;
    const ageReason = fill(T.lockedAge, { n: S.fromAge });
    const out = { car: [], goods: [], exp: [], home: [], pets: [] };
    for (const it of S.items) {
      let reason = null;
      if (young) reason = ageReason;
      else if ((it.cat === 'goods' || it.cat === 'car') && s.owned.items.some(x => x.id === it.id)) reason = T.owned;
      else if (it.cat === 'exp' && s.owned.exp[it.id] === s.age) reason = T.usedThisYear;
      else if (it.needs && !LifeSim.matchesCondition(it.needs, s)) reason = it.lockedReason;
      // 차를 바꿀 때는 타던 차 중고값만큼 덜 든다
      const trade = it.cat === 'car' && !young && LifeSim.carOf(s, data) ? LifeSim.carOf(s, data).value : 0;
      if (!reason && it.cat === 'car' && s.stats.money + trade < it.price) reason = T.noMoney;
      else if (!reason && it.cat !== 'car' && s.stats.money < it.price) reason = T.noMoney;
      out[it.cat].push({ id: it.id, icon: it.icon, name: it.name, price: it.price, desc: it.desc, locked: !!reason, reason,
        yearly: it.cat === 'exp' ? (s.owned.yearly || []).includes(it.id) : undefined });
    }
    for (const h of S.homes) {
      const down = downOf(h.price, false, data);
      let reason = null;
      // 집이 있으면 갈아타기: 지금 집을 판 돈을 계약금에 먼저 쓴다 (v1.15)
      const sale = LifeSim.homeSale(s, data);
      if (young) reason = ageReason;
      else if (s.owned.home && s.owned.home.id === h.id) reason = T.sameHome;
      else if (s.stats.money + (sale ? sale.net : 0) < down) reason = fill(T.noDown, { n: LifeSim.won(down) });
      const desc = sale ? fill(T.swapDesc, { down: LifeSim.won(down), net: LifeSim.won(sale.net) }) : `계약금 ${LifeSim.won(down)}`;
      out.home.push({ id: h.id, icon: h.icon, name: h.name, price: h.price, desc, locked: !!reason, reason });
    }
    const sale = !young && LifeSim.homeSale(s, data);
    if (sale) out.home.push({ id: 'sell_home', icon: '🏷️', name: T.sellName, price: Math.max(0, sale.net), locked: false,
      desc: fill(T.sellDesc, { price: LifeSim.won(sale.price), loan: LifeSim.won(sale.loan), fee: LifeSim.won(sale.fee) }) });
    for (const p of S.pets) {
      for (const a of S.adopt) {
        const price = a.price[p.id];
        let reason = null;
        if (young) reason = ageReason;
        else if (s.owned.pets.length >= S.maxPets) reason = fill(T.maxPets, { n: S.maxPets });
        else if (s.stats.money < price) reason = T.noMoney;
        out.pets.push({ id: `${p.id}:${a.id}`, icon: p.icon, name: `${p.name} · ${a.label}`, price, desc: p.desc, locked: !!reason, reason });
      }
    }
    return out;
  };

  // 사기. 잠겨 있으면 그대로 돌려준다. { state, text }
  LifeSim.buy = function (state, id, data) {
    const S = data.shop;
    const T = S.text;
    const list = LifeSim.shopList(state, data);
    const entry = [].concat(list.car, list.goods, list.exp, list.home, list.pets).find(x => x.id === id);
    if (!entry || entry.locked) return { state, text: null };
    const s = LifeSim.ensureOwned(LifeSim.clone(state));
    const lines = [];
    const item = S.items.find(x => x.id === id);
    if (item) {
      if (item.cat === 'goods' || item.cat === 'car') {
        s.stats.money -= item.price;
        // 차는 하나만: 새로 사면 타던 차는 중고값을 받고 넘긴다 (v1.12)
        if (item.cat === 'car') {
          const c = LifeSim.carOf(s, data);
          if (c) { lines.push(fill(T.replaced, { name: c.d.name, price: LifeSim.won(c.value) })); LifeSim.loseCar(s, data, 1); }
          Object.assign(s.flags, { car: item.id, carOldAt: s.age + 10, carForceAt: s.age + 15 });
        }
        const o = { id: item.id, age: s.age };
        // 물건 수명 흔들림 (시드·나이·이름으로 정해 다시 불러와도 같게)
        if (item.life) o.life = Math.max(1, Math.round(item.life * (1 + (LifeSim.createRng((s.seed * 97 + s.age * 13 + item.id.length * 31 + item.price) >>> 0).next() * 2 - 1) * (S.lifeJitter || 0))));
        s.owned.items.push(o);
        lines.unshift(fill(T.bought, { icon: item.icon, name: item.name, price: LifeSim.won(item.price) }));
      } else {
        const parts = doExp(s, item, data);
        lines.push([fill(T.did, { icon: item.icon, name: item.name, price: LifeSim.won(item.price) })].concat(parts).join(' '));
      }
    } else if (id === 'sell_home') {
      lines.push(LifeSim.sellHome(s, data));
    } else if (S.homes.some(h => h.id === id)) {
      if (s.owned.home) lines.push(LifeSim.sellHome(s, data));   // 갈아타기: 먼저 판다
      lines.push(LifeSim.buyHome(s, id, data));
    } else {
      const [type, how] = id.split(':');
      const P = S.pets.find(p => p.id === type);
      const A = S.adopt.find(a => a.id === how);
      const price = A.price[type];
      s.stats.money -= price;
      // 이름과 수명은 시드·나이로 정한다 (같은 판을 다시 불러와도 같게)
      const rng = LifeSim.createRng((s.seed * 131 + s.age * 17 + s.owned.pets.length * 7 + type.length) >>> 0);
      const name = rng.pick(P.names.filter(n => !s.owned.pets.some(x => x.name === n)));
      const life = rng.int(P.life[0], P.life[1]);
      s.owned.pets.push({ type, name, age: 0, life, from: s.age });
      s.flags.petsEver = Number(s.flags.petsEver || 0) + 1;   // 칭호용 (v0.23)
      lines.push(fill(T.adopted, { icon: P.icon, how: A.label, kind: P.name, name, price: LifeSim.won(price) }));
      s.milestones.push({ age: s.age, icon: P.icon, text: fill(T.adoptedMilestone, { kind: P.name, name }) });
    }
    const text = `${s.age}세 ▸ ${lines.join(' · ')}`;
    s.history.push({ age: s.age, text });
    return { state: s, text };
  };

  // 집 계약: 계약금을 내고 나머지는 대출. 사는 곳을 '내 집'으로 바꾼다. 상태를 직접 바꾸고 기록 문장을 돌려준다.
  LifeSim.buyHome = function (s, kind, data) {
    LifeSim.ensureOwned(s);
    const T = data.shop.text;
    const sub = kind === 'sub';
    const home = sub ? subHome(s, data) : data.shop.homes.find(h => h.id === kind);
    const down = downOf(home.price, sub, data);
    // 청약은 통장 잔액을 계약금에 먼저 쓴다
    let pay = down;
    if (sub) {
      const use = Math.min(s.sub.balance, pay);
      s.sub.balance -= use;
      pay -= use;
      s.stats.money += s.sub.balance;   // 남은 잔액은 돌려받는다
      s.sub = { balance: 0, months: 0 };
      s.life.subscription = 'none';
    }
    s.stats.money -= pay;
    const loan = home.price - down;
    // price 는 지금 시세(해마다 움직인다), paid 는 산 값, grow 는 집값 움직임을 따를 집 종류
    s.owned.home = { id: home.id, name: home.name, icon: home.icon, price: home.price, paid: home.price, grow: sub ? (data.shop.subGrow[s.birth.region] || 'apt_local') : home.id };
    s.flags.homeOwner = true;   // 칭호용 (v0.23)
    s.owned.loan = loan > 0 ? { left: loan, principal: loan } : null;
    s.life.housing = 'own';
    s.milestones.push({ age: s.age, icon: home.icon, text: fill(T.homeMilestone, { name: home.name }) });
    return fill(T.homeBought, { name: home.name, price: LifeSim.won(home.price), down: LifeSim.won(down), loan: LifeSim.won(loan) });
  };

  // 청약 당첨 포기: 가입 기간이 처음부터 (게임 단순화, 실제 재당첨 제한을 흉내)
  LifeSim.forfeitSub = function (s, data) {
    LifeSim.ensureOwned(s);
    s.sub.months = 0;
    return data.shop.text.subForfeit;
  };

  // 한 해: 청약 납입·추첨, 유지비·돌봄비·대출 상환, 물건·반려동물 효과, 수명.
  // 상태를 직접 바꾼다. costs 는 돈의 흐름 한 줄에, lines 는 기록에 쓴다.
  LifeSim.ownedYear = function (s, data, rng) {
    const S = data.shop;
    const T = S.text;
    LifeSim.ensureOwned(s);
    const costs = [];
    const lines = [];
    if (s.age < S.fromAge) return { costs, lines };

    // 청약: 매달 정한 만큼 (돈이 모자라면 그해는 못 넣는다)
    const monthly = (data.life.subscriptionMonthly || {})[s.life.subscription] || 0;
    if (monthly && !s.owned.home) {
      const n = monthly * 12;
      if (s.stats.money >= n) {
        s.stats.money -= n;
        s.sub.balance += n;
        s.sub.months += 12;
        costs.push(`${T.flowSub} -${LifeSim.won(n)}`);
      } else {
        costs.push(T.subNoMoney);
      }
      // 추첨 (당첨되면 다음 이벤트로: subWin 플래그)
      const SB = S.subscription;
      if (s.sub.months >= SB.minMonths && !s.flags.subWin) {
        const C = SB.chance;
        const kids = Number(s.flags.childCount || 0);
        const p = C.base + Math.min(C.maxYears, (s.sub.months / 12) * C.perYear) +
          (s.flags.married ? C.married : 0) + Math.min(C.maxChild, kids * C.perChild);
        if (rng.next() < p) { s.flags.subWin = true; lines.push(T.subWinLine); }
      }
    }

    // 해지 나이 (v0.49): 당첨을 기다리는 중이 아니면 통장을 닫고 잔액을 내 돈으로
    const closeAge = (data.life.groups.find(g => g.key === 'subscription') || {}).toAge;
    if (closeAge && s.age >= closeAge && !s.flags.subWin && (s.sub.balance > 0 || s.life.subscription !== 'none')) {
      const back = s.sub.balance;
      s.stats.money += back;
      s.sub = { balance: 0, months: 0 };
      s.life.subscription = 'none';
      const line = T.subClosed.replace('{age}', closeAge).replace('{n}', LifeSim.won(back));
      if (back > 0) { lines.push(line); s.milestones.push({ age: s.age, icon: '🏡', text: line }); }
    }

    // 유지비·돌봄비
    let upkeep = 0;
    for (const o of s.owned.items) { const d = S.items.find(i => i.id === o.id); if (d && d.upkeep) upkeep += d.upkeep; }
    for (const p of s.owned.pets) upkeep += S.pets.find(x => x.id === p.type).upkeep;
    if (upkeep && !s.flags.inService) { s.stats.money -= upkeep; costs.push(`${T.flowUpkeep} -${LifeSim.won(upkeep)}`); }

    // 대출 상환: 원금 ÷ 기간 + 남은 원금의 이자 (게임 값)
    // 집값 (v1.15): 집 종류별 평균에 해마다 흔들림 (게임 값)
    if (s.owned.home) {
      const gid = s.owned.home.grow || (s.owned.home.id === 'sub' ? S.subGrow[s.birth.region] : s.owned.home.id);   // 예전 저장본은 grow 가 없다
      const g = S.homes.find(h => h.id === gid) || { grow: 0, swing: 0 };
      const r = g.grow + (rng ? (rng.next() * 2 - 1) * g.swing : 0);
      s.owned.home.price = Math.max(1000, Math.round(s.owned.home.price * (1 + r)));
      if (!s.owned.home.paid) s.owned.home.paid = s.owned.home.price;
    }
    if (s.owned.loan) {
      const L = S.loan;
      const part = Math.min(s.owned.loan.left, Math.ceil(s.owned.loan.principal / L.years));
      const interest = Math.round(s.owned.loan.left * L.rate);
      s.stats.money -= part + interest;
      s.owned.loan.left -= part;
      costs.push(`${T.flowLoan} -${LifeSim.won(part + interest)}`);
      if (s.owned.loan.left <= 0) { s.owned.loan = null; lines.push(T.loanDone); s.milestones.push({ age: s.age, icon: '🎉', text: '대출 상환 완료' }); }
    }

    // 매년 하기로 한 경험 (v1.57): 할 수 없는 해(나이·복무 등)는 조용히 건너뛰고, 돈이 모자라면 그렇게 적는다
    for (const id of s.owned.yearly || []) {
      const item = S.items.find(i => i.id === id);
      const x = item && LifeSim.shopList(s, data).exp.find(e => e.id === id);
      if (!x) continue;
      if (!x.locked) { doExp(s, item, data); costs.push(`${item.icon} ${item.name} -${LifeSim.won(item.price)}`); }
      else if (x.reason === T.noMoney) costs.push(fill(T.yearlyNoMoney, { icon: item.icon, name: item.name }));
    }

    // 물건 효과와 수명
    const keep = [], gone = [];
    for (const o of s.owned.items) {
      const d = S.items.find(i => i.id === o.id);
      if (!d) continue;
      LifeSim.applyEffects(s, d.yearly, data);
      // 차는 수명이 없다 (사고·고장 이벤트로만 바뀐다, v1.12)
      if (d.life && s.age - o.age >= (o.life || d.life)) gone.push(d);
      else keep.push(o);
    }
    s.owned.items = keep;
    // 같은 해에 끝난 물건은 한 줄로 (v1.12)
    if (gone.length === 1) lines.push(fill(T.itemGone, { icon: gone[0].icon, name: gone[0].name }));
    if (gone.length > 1) lines.push(fill(T.itemsGone, { list: gone.map(d => d.icon + ' ' + d.name).join(', ') }));

    // 반려동물: 효과, 나이, 떠남
    const pets = [];
    for (const p of s.owned.pets) {
      const d = S.pets.find(x => x.id === p.type);
      LifeSim.applyEffects(s, d.yearly, data);
      p.age += 1;
      if (p.age >= p.life) {
        lines.push(fill(T.petGone, { icon: d.icon, name: p.name, years: p.age }));
        LifeSim.applyEffects(s, { mental: -6 }, data);
        s.milestones.push({ age: s.age, icon: '🕯️', text: fill(T.petMilestone, { name: p.name }) });
      } else pets.push(p);
    }
    s.owned.pets = pets;
    return { costs, lines };
  };
})(window);
