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
    return s;
  };

  const fill = (t, o) => Object.keys(o).reduce((a, k) => a.split(`{${k}}`).join(o[k]), t);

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
  // 집을 사려면 모자란 계약금 (0 이면 살 수 있다). kind: 'sub' 또는 집 id
  LifeSim.homeDownShort = function (s, data, kind) {
    const home = kind === 'sub' ? subHome(s, data) : data.shop.homes.find(h => h.id === kind);
    const have = s.stats.money + (kind === 'sub' && s.sub ? s.sub.balance : 0);
    return Math.max(0, downOf(home.price, kind === 'sub', data) - have);
  };

  // 상점 목록: 섹션별로, 잠김과 이유를 함께
  LifeSim.shopList = function (state, data) {
    const S = data.shop;
    const T = S.text;
    const s = LifeSim.ensureOwned(LifeSim.clone(state));
    const young = s.age < S.fromAge;
    const ageReason = fill(T.lockedAge, { n: S.fromAge });
    const out = { goods: [], exp: [], home: [], pets: [] };
    for (const it of S.items) {
      let reason = null;
      if (young) reason = ageReason;
      else if (it.cat === 'goods' && s.owned.items.some(x => x.id === it.id)) reason = T.owned;
      else if (it.cat === 'exp' && s.owned.exp[it.id] === s.age) reason = T.usedThisYear;
      else if (it.needs && !LifeSim.matchesCondition(it.needs, s)) reason = it.lockedReason;
      else if (s.stats.money < it.price) reason = T.noMoney;
      out[it.cat].push({ id: it.id, icon: it.icon, name: it.name, price: it.price, desc: it.desc, locked: !!reason, reason });
    }
    for (const h of S.homes) {
      const down = downOf(h.price, false, data);
      let reason = null;
      if (young) reason = ageReason;
      else if (s.owned.home) reason = T.hasHome;
      else if (s.stats.money < down) reason = fill(T.noDown, { n: LifeSim.won(down) });
      out.home.push({ id: h.id, icon: h.icon, name: h.name, price: h.price, desc: `계약금 ${LifeSim.won(down)}`, locked: !!reason, reason });
    }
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
    const entry = [].concat(list.goods, list.exp, list.home, list.pets).find(x => x.id === id);
    if (!entry || entry.locked) return { state, text: null };
    const s = LifeSim.ensureOwned(LifeSim.clone(state));
    const lines = [];
    const item = S.items.find(x => x.id === id);
    if (item) {
      s.stats.money -= item.price;
      if (item.cat === 'goods') {
        // 같은 종류(차)는 하나만: 새로 사면 바꾼다
        if (item.group) {
          const old = s.owned.items.find(x => { const d = S.items.find(i => i.id === x.id); return d && d.group === item.group; });
          if (old) { s.owned.items = s.owned.items.filter(x => x !== old); lines.push(T.replaced); }
        }
        s.owned.items.push({ id: item.id, age: s.age });
        lines.unshift(fill(T.bought, { icon: item.icon, name: item.name, price: LifeSim.won(item.price) }));
      } else {
        s.owned.exp[item.id] = s.age;
        const parts = LifeSim.applyEffects(s, item.effects, data);
        lines.push([fill(T.did, { icon: item.icon, name: item.name, price: LifeSim.won(item.price) })].concat(parts).join(' '));
      }
    } else if (S.homes.some(h => h.id === id)) {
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
    s.owned.home = { id: home.id, name: home.name, icon: home.icon, price: home.price };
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
    if (s.owned.loan) {
      const L = S.loan;
      const part = Math.min(s.owned.loan.left, Math.ceil(s.owned.loan.principal / L.years));
      const interest = Math.round(s.owned.loan.left * L.rate);
      s.stats.money -= part + interest;
      s.owned.loan.left -= part;
      costs.push(`${T.flowLoan} -${LifeSim.won(part + interest)}`);
      if (s.owned.loan.left <= 0) { s.owned.loan = null; lines.push(T.loanDone); s.milestones.push({ age: s.age, icon: '🎉', text: '대출 상환 완료' }); }
    }

    // 물건 효과와 수명
    const keep = [];
    for (const o of s.owned.items) {
      const d = S.items.find(i => i.id === o.id);
      if (!d) continue;
      LifeSim.applyEffects(s, d.yearly, data);
      if (s.age - o.age >= d.life) lines.push(fill(T.itemGone, { icon: d.icon, name: d.name }));
      else keep.push(o);
    }
    s.owned.items = keep;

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
