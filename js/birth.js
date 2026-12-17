// 출생 가챠와 캐릭터 생성
(function (root) {
  const LifeSim = root.LifeSim;

  // 형편은 공식 통계 비율(data/stats.js)로 뽑는다
  function rollWealth(rng, data) {
    const w = data.stats.wealth;
    const r = rng.next();
    if (r < w.poor) return 'poor';
    if (r < w.poor + w.normal) return 'normal';
    return 'rich';
  }

  LifeSim.rollBirth = function (rng, data) {
    const b = data.birth;
    const wealth = rollWealth(rng, data);
    const gender = rng.weighted(b.genders, g => g.weight).id;
    const region = rng.weighted(b.regions, r => r.weight).id;
    const debt = rng.next() < b.debtChance[wealth];
    const parent = rng.weighted(b.parents, p => p.weight).id;

    // 서로 다른 재능 0~4개. 개수는 data/birth.js talentCount 의 가중치(게임 값)로 뽑는다 (v0.10)
    const pool = b.talents.map(t => t.id);
    const count = b.talentCount ? rng.weighted(b.talentCount, c => c.weight).n : 2;
    const talents = [];
    for (let i = 0; i < count && pool.length; i++) talents.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);

    // 희귀 특성: 해당 형편에서 나올 수 있는 것 중 하나만, 각자 확률로
    let rare = null;
    for (const t of b.rares) {
      if (t.onlyWealth && t.onlyWealth !== wealth) continue;
      if (rng.next() < t.chance) { rare = t.id; break; }
    }

    // v0.98: 한부모 가정으로 자라는지 (통계 비율), 함께 사는 쪽은 모자·부자 가구 비율로
    const SP = data.stats.singleParent;
    const single = SP && rng.next() < SP.rate ? (rng.next() < SP.motherLed ? 'mother' : 'father') : null;

    // v1.03: 다문화 가정 (통계 비율). 게임은 다른 나라에서 온 분을 어머니로 단순화한다 (통계가 어머니 출신국 기준)
    const MC = data.stats.multicultural;
    let multi = null;
    if (MC && rng.next() < MC.rate) {
      const known = MC.mothers.reduce((a, m) => a + m.p, 0);
      let r = rng.next() * 100;
      const hit = MC.mothers.find(m => (r -= m.p) < 0);
      multi = hit ? hit.id : MC.others[Math.min(MC.others.length - 1, Math.floor((r / (100 - known)) * MC.others.length))].id;
    }

    return { gender, region, wealth, debt, parent, talents, rare, single, multi };
  };

  // 숨겨진 재능을 드러낸다 (v1.17): 타고난 재능이고 아직 몰랐을 때만. 인생 핀을 남기고 새로 드러났는지 돌려준다
  LifeSim.revealTalent = function (s, id, data) {
    if (!s.birth.talents.includes(id) || s.talentsKnown.includes(id)) return false;
    s.talentsKnown.push(id);
    const t = data.birth.talents.find(x => x.id === id);
    const card = data.birth.talentCard;
    if (card && s.milestones) s.milestones.push({ age: s.age, icon: '✨', text: card.pin.replace('{talent}', t ? t.label : id) });
    return true;
  };

  LifeSim.createCharacter = function (birth, seed, data) {
    const b = data.birth;
    const rng = LifeSim.createRng(seed ^ 0x5eed);
    const around = (center) => LifeSim.clamp(center + rng.int(-10, 10), 0, 100);

    // 내 돈은 0에서 시작한다 (집안 재산은 형편 이름으로만 보여준다, 기획서 4-3)
    const money = 0;

    const stats = {
      study: around(30), health: around(30), sense: around(30), reflex: around(30), social: around(30),
      mental: around(60), bond: around(60), fame: 0, money
    };
    if (birth.rare === 'genius') stats.study = LifeSim.clamp(stats.study + 20, 0, 100);
    if (birth.rare === 'iron_mental') stats.mental = LifeSim.clamp(stats.mental + 25, 0, 100);

    const pa = b.parentAge;
    const c = {
      version: LifeSim.SAVE_VERSION,
      seed,
      age: 0,
      periodId: 'childhood',
      birth: { ...birth, talents: birth.talents.slice() },
      stats,
      talentsKnown: [],
      titlesSeen: [],   // 게임 중에 알림을 띄운 칭호 (v1.21)
      plan: null,
      route: 'none',
      flags: {},
      retriesLeft: b.retries[birth.wealth],
      stopsThisPeriod: 0,
      seenEvents: [],
      eventTimes: {},
      history: [],
      record: { lockedPlanCount: 0, wealthPenaltyTotal: 0, wealthChanges: [] },
      wealthNow: birth.wealth,
      debtNow: !!birth.debt,
      life: { exercise: 'none', lateSnack: false, invest: 'deposit', subscription: 'none', spending: 'normal', housing: 'parents', donate: false },
      owned: { items: [], exp: {}, pets: [], home: null, loan: null },   // 상점 (v0.11)
      sub: { balance: 0, months: 0 },                                     // 청약 통장
      family: {
        father: { age: rng.int(pa.min, pa.max) + 1, alive: true },
        mother: { age: rng.int(pa.min, pa.max), alive: true },
        spouse: null,
        children: []
      },
      recentLines: [],
      milestones: [],
      alive: true,
      ending: null
    };
    // 부모님이 따로 살게 되는 나이 (게임 값). 그 해에 이벤트가 나온다
    if (birth.single) c.flags.singleAt = rng.int(data.family.single.ageMin, data.family.single.ageMax);
    return c;
  };
})(window);
