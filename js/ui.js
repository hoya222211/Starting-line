// 화면 표시. DOM 은 이 파일에서만 다룬다. 게임 규칙은 LifeSim 함수만 호출한다.
(function (root) {
  const LifeSim = root.LifeSim;
  const D = root.GAME_DATA;
  const app = document.getElementById('app');
  // 1배속 한 달 = 2.5초 (1년 30초, 기획서 3-7). 주소에 ?speed=test 가 있으면 확인용으로 아주 빠르게.
  const TEST_FAST = /[?&]speed=test\b/.test(root.location ? root.location.search : '');
  const MONTH_MS = TEST_FAST ? 5 : 2500;
  const SPEEDS = [1, 4, 8, 16];
  const SEASON = ['', '❄️', '❄️', '🌸', '🌸', '🌸', '☀️', '☀️', '☀️', '🍂', '🍂', '🍂', '❄️'];

  function loadSpeed() {
    try { const v = Number(root.localStorage.getItem('hanbeon.speed')); return SPEEDS.includes(v) ? v : 1; } catch (e) { return 1; }
  }
  function saveSpeed(v) { try { root.localStorage.setItem('hanbeon.speed', String(v)); } catch (e) { /* 저장 못 해도 괜찮다 */ } }

  // year: 지금 재생 중인 한 해 { r: advanceYear 결과, plan: 올해 일정, month: 지난 달 수, eventDone }
  const G = { s: null, rng: null, timer: null, paused: false, speed: loadSpeed(), year: null };

  // 예약된 다음 달 진행을 취소한다 (이벤트·계획·엔딩·화면 전환 때, 두 배속 방지)
  function stopAuto() {
    if (G.timer) { clearTimeout(G.timer); G.timer = null; }
    sceneRun(false);
  }

  // ── 작은 도우미 ──
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function button(label, cls, onClick) {
    const b = el('button', cls || 'btn', label);
    b.addEventListener('click', onClick);
    return b;
  }
  // 후원 단체 공식 사이트 링크 (기획서 10장). 새 탭으로 연다.
  function donateBox(text, withSource) {
    const DN = D.donate;
    if (!DN) return null;
    const box = el('div', 'card donate');
    box.append(el('p', 'donate-text', text));
    const a = el('a', 'donate-link', DN.linkLabel);
    a.href = DN.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    box.append(a);
    if (withSource) {
      const W = D.stats.wealth;
      box.append(el('p', 'source', `아동 빈곤율 출처: ${W.source} (${W.year}) · ${DN.note}`));
    } else {
      box.append(el('p', 'source', DN.note));
    }
    return box;
  }
  function clear() { stopAuto(); LifeSim.bgmPlay(false); app.innerHTML = ''; app.classList.remove('wide'); closeSheet(); window.scrollTo(0, 0); }
  function label(list, id) { return (list.find(x => x.id === id) || {}).label || id; }
  function save() { LifeSim.saveGame(G.s); }
  // 기록이 화면을 넘치면 맨 아래(최근 줄 + 버튼)까지 내린다. 아래 버튼 영역이 최근 줄을 가리지 않게 한다.
  function scrollToBottom() {
    requestAnimationFrame(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' }));
  }
  function makeRng(s) { return LifeSim.createRng((s.seed * 31 + s.age * 7919 + s.history.length) >>> 0); }

  // ── 타이틀 ──
  function showTitle() {
    clear();
    const sc = el('div', 'screen title-screen');
    const h = el('h1', 'logo', '출발선');
    sc.append(h, el('div', 'logo-line'), el('p', 'subtitle', '대한민국에서 태어난다는 것'));
    sc.append(el('p', 'title-quote', '당신은 어떤 출발선에서 태어날까요?'));

    const saved = LifeSim.loadGame();
    if (saved && saved.alive) {
      sc.append(button(`이어하기 (${saved.age}세)`, 'btn', () => { G.s = saved; G.rng = makeRng(saved); G.paused = true; showMain(); }));
    }
    sc.append(button('새로 태어나기', saved && saved.alive ? 'btn ghost' : 'btn', startNewLife));
    sc.append(button((D.dexText && D.dexText.title) || '엔딩 도감', 'btn ghost', showDex));
    // PC 에서는 왼쪽(소개·통계·내 기록) / 가운데 / 오른쪽(온라인) 3칸.
    // 휴대폰에서는 칸이 display:contents 로 풀리고, order 로 예전 한 줄 순서를 지킨다.
    const page = el('div', 'title-page');
    const left = el('div', 'title-col title-left'), right = el('div', 'title-col title-right');
    const main = el('div', 'title-col title-main');
    let n = 0;
    const put = (col, node) => { node.style.order = ++n; col.append(node); };
    [...sc.childNodes].forEach(node => put(main, node));
    if (D.intro) {
      put(left, whyCard());
      if (LifeSim.onlineEnabled()) { LifeSim.onlineJoin(); put(right, onlineCard()); }
      put(main, peekCard()); put(left, mineCard()); put(left, oddsCard());
      if (D.intro.guides) put(left, guidesCard());
    }
    const dn = D.donate && donateBox(D.donate.banner, false);
    if (dn) put(main, dn);
    const fb = feedbackButton(null);
    if (fb) put(main, fb);
    if (D.intro) {
      const nav = el('nav', 'source doc-links');
      D.intro.links.forEach(([label, href]) => { const a = el('a', '', label); a.href = href; nav.append(a); });
      put(main, nav);
    }
    page.append(left, main, right);
    sc.append(page);
    app.classList.add('wide');
    app.append(sc);
  }

  // ── 첫 화면 카드들 (기획서 3-9, v0.13) ──
  // {key} 자리를 값으로 바꾼다
  function fill(tpl, vals) { return tpl.replace(/\{(\w+)\}/g, (m, k) => (k in vals ? vals[k] : m)); }

  function whyCard() {
    const W = D.intro.why;
    const box = el('details', 'card intro-card');
    box.append(el('summary', 'event-title', W.title));
    W.paras.forEach(p => box.append(el('p', '', p)));
    return box;
  }

  // 읽을거리 (v1.19): 글로 된 안내 페이지 링크
  function guidesCard() {
    const G = D.intro.guides;
    const box = el('div', 'card intro-card');
    box.append(el('p', 'event-title', G.title));
    const ul = el('ul', 'guide-list');
    G.items.forEach(([label, href, desc]) => {
      const li = el('li');
      const a = el('a', '', label); a.href = href;
      li.append(a, el('span', 'muted small', ' — ' + desc));
      ul.append(li);
    });
    box.append(ul);
    return box;
  }

  function birthHead(b) {
    return fill(D.intro.peek.head, { gender: label(D.birth.genders, b.gender), region: label(D.birth.regions, b.region), wealth: D.birth.wealthLabels[b.wealth] });
  }

  function peekCard() {
    const P = D.intro.peek;
    const box = el('div', 'card intro-card');
    box.append(el('p', 'event-title', P.title));
    const out = el('div', 'peek-out');
    const btn = button(P.button, 'btn ghost', () => {
      const seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
      const { state: s, ending } = LifeSim.simulateLife(seed, D);
      out.innerHTML = '';
      out.append(el('p', 'muted small', birthHead(s.birth)));
      out.append(el('p', 'ending-title', ending.title));
      out.append(el('p', 'muted small', fill(P.died, { age: s.age })));
      const ul = el('ul', 'record');
      // 큰 사건은 최대 5개만 (너무 길면 엿보기가 아니다)
      s.milestones.slice(-5).forEach(m => ul.append(el('li', '', `${m.age}세 ${m.icon} ${m.text}`)));
      out.append(ul);
      out.append(el('p', 'summary', `“${ending.summary}”`));
      btn.textContent = P.again;
    });
    box.append(btn, out, el('p', 'source', P.note));
    return box;
  }

  function mineCard() {
    const M = D.intro.mine;
    const L = LifeSim.loadLives();
    const box = el('div', 'card intro-card');
    box.append(el('p', 'event-title', M.title));
    if (!L.total) { box.append(el('p', 'muted small', M.empty)); return box; }
    box.append(el('p', 'muted small', fill(M.count, { n: L.total })));
    const ul = el('ul', 'record');
    L.lives.slice(0, 5).forEach(v => {
      const li = el('li', '', `${birthHead(v.birth)} → ${fill(M.line, { age: v.age, ending: v.title })}`);
      ul.append(li);
    });
    box.append(ul);
    return box;
  }

  // 온라인 카드 (v0.14): 서버가 대답하지 않으면 카드를 통째로 숨긴다 (지어낸 숫자를 보여주지 않는다)
  function onlineCard() {
    const O = D.intro.online;
    const box = el('div', 'card intro-card');
    const now = el('p', 'event-title', '');
    const body = el('div', '', '');
    body.append(el('p', 'muted small', O.loading));
    box.append(now, body, el('p', 'source', O.privacy));
    const endingTitle = id => (D.endings.find(e => e.id === id) || {}).title;
    const money = LifeSim.won;
    Promise.all([LifeSim.onlineCount(), LifeSim.onlineRecent(5), LifeSim.onlineTop(3)]).then(([n, recent, top]) => {
      now.textContent = fill(O.now, { n: Math.max(1, n) });
      body.innerHTML = '';
      body.append(el('p', 'event-title', O.recentTitle));
      const ul = el('ul', 'record');
      recent.filter(v => endingTitle(v.e)).forEach(v => ul.append(el('li', '', fill(O.line, {
        head: birthHead({ gender: v.g, region: v.r, wealth: v.w }), age: v.a, ending: endingTitle(v.e), money: money(v.n)
      }))));
      body.append(ul.children.length ? ul : el('p', 'muted small', O.recentEmpty));
      body.append(el('p', 'event-title', O.topTitle), el('p', 'muted small', O.topNote));
      top.forEach(g => {
        body.append(el('p', 'small', `· ${D.birth.wealthLabels[g.wealth]}`));
        const ol = el('ul', 'record');
        g.list.filter(v => endingTitle(v.e)).forEach((v, i) => ol.append(el('li', 'small', fill(O.topLine, {
          rank: i + 1, money: money(v.n), age: v.a, ending: endingTitle(v.e)
        }))));
        body.append(ol.children.length ? ol : el('p', 'muted small', O.topEmpty));
      });
    }).catch(() => box.remove());
    return box;
  }

  function oddsCard() {
    const O = D.intro.odds;
    const w = D.stats.wealth;
    const pct = x => (x * 100).toFixed(1);
    const box = el('div', 'card intro-card');
    box.append(el('p', 'event-title', O.title));
    box.append(el('p', '', fill(O.line, { poor: pct(w.poor), normal: pct(w.normal), rich: pct(w.rich) })));
    box.append(el('p', 'source', `출처: ${w.source} (${w.year})`));
    return box;
  }

  // ── 출생 ──
  function startNewLife() {
    const seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
    G.s = LifeSim.newGame(seed, D);
    G.s.recentEvents = LifeSim.loadRecentEvents();   // v0.99: 지난 판에서 본 장면은 덜 나온다
    G.rng = makeRng(G.s);
    showBirth();   // 기존 저장은 '인생 시작하기'를 누를 때 덮어쓴다
  }

  function showBirth() {
    clear();
    const b = G.s.birth;
    const B = D.birth;
    const sc = el('div', 'screen');
    sc.append(el('h2', 'event-title', '👶 당신이 태어났습니다'));
    const card = el('div', 'card');
    const rows = [
      ['성별', label(B.genders, b.gender)],
      ['지역', label(B.regions, b.region)],
      ['가정 형편', B.wealthLabels[b.wealth], b.wealth === 'poor' ? 'tag-poor' : b.wealth === 'rich' ? 'tag-rich' : ''],
      ['부모님', label(B.parents, b.parent)],
      ...(b.multi ? [['가족', LifeSim.landWords(D.family.multi.birthRow, G.s, D)]] : []),
      ['빚', b.debt ? '있음' : '없음', b.debt ? 'tag-poor' : ''],
      ['재능', B.talentUnknown],
      ['특성', b.rare ? label(B.rares, b.rare) : '—']
    ];
    const lines = rows.map(([k, v, cls]) => {
      const line = el('div', 'birth-line');
      const val = el('b', cls || '', v);
      line.append(el('span', 'muted', k), val);
      card.append(line);
      return line;
    });
    const w = D.stats.wealth;
    card.append(el('div', 'source', `가정 형편 확률 출처: ${w.source} (${w.year}) · 빠듯함 ${(w.poor * 100).toFixed(1)}% / 평범함 ${(w.normal * 100).toFixed(1)}% / 넉넉함 ${(w.rich * 100).toFixed(1)}%`));
    sc.append(card);
    const go = button('인생 시작하기', 'btn', () => {
      G.s.history.push({ age: 0, text: `0세 ▸ ${B.wealthLabels[b.wealth]}, ${label(B.regions, b.region)}에서 태어났다.` });
      save();
      G.paused = false;
      showMain();
    });
    go.style.visibility = 'hidden';
    sc.append(go);
    app.append(sc);
    // 한 줄씩 보여주는 연출
    lines.forEach((ln, i) => setTimeout(() => ln.classList.add('show'), 250 + i * 350));
    setTimeout(() => { go.style.visibility = 'visible'; }, 250 + lines.length * 350);
  }

  // ── 진행 화면 ──
  let topbar, log, dock, leftSide, rightSide, head, scene, sceneKey;

  // v1.23: 바닥에 붙은 선택지 칸이 윗줄(스탯·인생 창) 아래 남은 높이보다 길면 붙이지 않는다.
  // 붙어 있으면 위쪽 선택지가 윗줄 밑에 가려 스크롤로도 볼 수 없었다 (학과 목록처럼 선택지가 많을 때)
  let dockFit;
  function fitDock() {
    if (dock && head) dock.classList.toggle('tall', dock.offsetHeight > window.innerHeight - head.offsetHeight);
  }
  function watchDock() {
    if (dockFit) dockFit.disconnect();
    else window.addEventListener('resize', fitDock);
    if (typeof ResizeObserver === 'undefined') return;
    dockFit = new ResizeObserver(fitDock);
    dockFit.observe(dock);
    dockFit.observe(head);
  }

  function showMain() {
    clear();
    app.classList.add('wide');
    const layout = el('div', 'layout');
    leftSide = el('aside', 'side side-left');
    rightSide = el('aside', 'side side-right');
    const center = el('div', 'center');
    topbar = el('div', 'topbar');
    // 인생 창 (v0.53): 윗줄 아래에 늘 떠 있는 움직이는 그림
    head = el('div', `head${sceneHidden() ? ' scene-off' : ''}`);
    scene = el('div', 'scene paused');
    sceneKey = null;
    head.append(topbar, scene);
    log = el('div', 'log');
    dock = el('div', 'dock');
    center.append(head, log, dock);
    watchDock();
    layout.append(leftSide, center, rightSide);
    app.append(layout);
    LifeSim.bgmPlay(true);
    LifeSim.bgmQuiet(G.paused);
    for (const h of G.s.history.slice(-40)) addLog(h.text, false);
    renderTop();
    // 이어하기: 진행 중이던 해의 일정은 저장하지 않으므로 다음 해부터 이어서 재생한다
    G.year = null;
    const pending = G.s.pendingEventId && D.events.find(e => e.id === G.s.pendingEventId);
    if (G.s.awaitingPlan) showPlanPicker();
    else if (pending) showEvent(pending);
    else { renderControls(); if (!G.paused) startYear(); }
  }

  function renderTop() {
    const s = G.s;
    topbar.innerHTML = '';
    const row = el('div', 'age-row');
    const period = LifeSim.periodOf(s.age);
    const right = el('span', 'age-right');
    right.append(el('span', 'period', period ? period.label : ''), soundButtons());
    row.append(el('span', 'age', `${s.age}세`), right);
    const stats = el('div', 'stats');
    for (const k of ['study', 'health', 'sense', 'reflex', 'social', 'mental', 'bond', 'fame']) {
      const st = el('div', 'stat');
      st.append(el('span', '', `${D.statLabels[k]} ${s.stats[k]}`));
      const bar = el('div', 'bar');
      const fill = el('i');
      fill.style.width = `${s.stats[k]}%`;
      bar.append(fill);
      st.append(bar);
      stats.append(st);
    }
    const home = D.birth.wealthLabels[s.wealthNow] + (s.debtNow ? ' · 빚 있음' : '');
    const money = el('div', 'money', `💰 내 돈 ${LifeSim.won(s.stats.money)}  🏠 ${home}`);
    stats.append(money);
    // 내 집·대출·청약 통장 (v0.11)
    const o = s.owned;
    const assets = [];
    if (o && o.home) assets.push(`${o.home.icon} ${o.home.name}`);
    if (o && o.loan) assets.push(`대출 ${LifeSim.won(o.loan.left)}`);
    if (s.sub && s.sub.balance) assets.push(`청약 통장 ${LifeSim.won(s.sub.balance)}`);
    if (assets.length) stats.append(el('div', 'money', assets.join(' · ')));
    // 직업·직급·연봉 (기획서 7-3)
    const job = LifeSim.jobSummary(s, D);
    if (job) stats.append(el('div', 'money', job));
    const t = el('div', 'talents');
    if (s.talentsKnown.length) {
      t.append('재능 ');
      s.talentsKnown.forEach(id => t.append(el('span', 'chip', label(D.birth.talents, id))));
    }
    // 재능이 몇 개인지는 알려 주지 않는다 (0개일 수도 있다)
    if (s.talentsKnown.length < D.birth.talents.length) t.append(D.birth.talentMaybe);
    const tabs = el('div', 'tabs');
    tabs.append(button('⚙️ 생활', 'tab', () => openSheet('life')));
    tabs.append(button('📍 인생', 'tab', () => openSheet('timeline')));
    tabs.append(button('👨‍👩‍👧 가족', 'tab', () => openSheet('family')));
    if (D.shop) tabs.append(button(D.shop.text.tab, 'tab', () => openSheet('shop')));
    topbar.append(row, stats, t, tabs);
    updateScene();
    renderSides();
  }

  // ── 양옆 패널 (넓은 화면) / 아래에서 올라오는 시트 (휴대폰) ──
  function lifePanel() {
    const box = el('div', 'panel');
    box.append(el('h3', 'panel-title', '⚙️ 생활 설정'));
    for (const g of LifeSim.getLifeOptions(G.s, D)) {
      const row = el('div', 'life-row');
      row.append(el('div', 'life-label', g.label));
      if (!g.unlocked) {
        row.append(el('div', 'why', `🔒 ${g.reason}`));
      } else if (g.toggle) {
        const on = !!g.value;
        row.append(button(on ? '☑ 하는 중' : '☐ 안 함', `pill${on ? ' on' : ''}`, () => changeLife(g.key, !on)));
      } else {
        const pills = el('div', 'pills');
        for (const o of g.options) {
          const b = button(o.locked ? `🔒 ${o.label}` : o.label, `pill${g.value === o.id ? ' on' : ''}${o.locked ? ' locked' : ''}`, () => changeLife(g.key, o.id));
          if (o.locked) { b.disabled = true; b.title = o.reason; }
          pills.append(b);
        }
        row.append(pills);
        const lockedOne = g.options.find(o => o.locked && o.reason);
        if (lockedOne) row.append(el('div', 'why', `🔒 ${lockedOne.label}: ${lockedOne.reason}`));
        if (g.key === 'subscription' && G.s.sub && G.s.sub.months && D.shop) {
          row.append(el('div', 'small muted', D.shop.text.subStatus.replace('{n}', LifeSim.won(G.s.sub.balance)).replace('{m}', G.s.sub.months)));
        }
      }
      box.append(row);
    }
    const flow = el('div', 'flow');
    flow.append(el('div', 'life-label', '올해 돈의 흐름'));
    flow.append(el('div', 'small muted', G.s.lastFlow ? G.s.lastFlow.line : '20세부터 직접 돈을 관리합니다.'));
    // 연봉 출처 (통계는 출처·연도, 게임 값·계산값은 그렇게 표시)
    const sal = LifeSim.salaryOf(G.s, D);
    if (sal.gross) {
      const T = D.career.text;
      let note = sal.source ? T.sourceNote.replace('{source}', sal.source).replace('{year}', sal.year) : `연봉: ${T.gameValue}`;
      if (sal.computed) note += ` ${T.computedNote}.`;
      if (sal.medExp) note += ` ${T.medExpNote}`;
      if (sal.specPay) note += ` 과별 비율: ${D.stats.specialty.paySource}.`;
      if (sal.publicPay && D.public) note += ` ${D.public.text.payNote}`;
      if (sal.business && D.business) note = D.business.text.note;
      flow.append(el('div', 'source', note));
    }
    // 연금 (v1.51): 받는 중이면 금액, 아직이면 지금까지 일한 햇수로 예상한 금액
    const pens = LifeSim.pensionInfo(G.s, D);
    if (pens.length) {
      flow.append(el('div', 'life-label pension-label', D.career.text.pensionTitle));
      for (const t of pens) flow.append(el('div', 'small muted', t));
    }
    // 국민연금·기초연금 출처
    if (D.stats.pension && pens.some(t => t.startsWith(D.career.text.nationalPension) || t.startsWith(D.career.text.basicPension))) {
      flow.append(el('div', 'source', D.career.text.pensionSource.replace('{source}', D.stats.pension.source).replace('{year}', D.stats.pension.year)));
    }
    // 직역연금 계산 출처 (v0.59)
    if (D.stats.publicPension && pens.some(t => t.startsWith(D.career.text.civilPension) || t.startsWith(D.career.text.militaryPension))) {
      const SP = D.stats.publicPension, T = D.career.text;
      flow.append(el('div', 'source', T.publicPensionSource.replace('{kind}', G.s.flags.publicMil ? T.militaryPension : T.civilPension)
        .replace('{source}', SP.source).replace('{year}', SP.year).replace('{avg}', LifeSim.won(SP.monthlyAvg))));
    }
    box.append(flow);
    return box;
  }

  function timelinePanel() {
    const box = el('div', 'panel');
    box.append(el('h3', 'panel-title', '📍 나의 인생'));
    // 인생 막대 위에 큰 사건 핀을 꽂는다 (나이 위치). 같은 나이의 핀은 하나만.
    const span = Math.max(90, G.s.age);
    const track = el('div', 'pin-track');
    const bar = el('div', 'life-bar');
    const fill = el('i');
    fill.style.width = `${Math.min(100, G.s.age / span * 100)}%`;
    bar.append(fill);
    track.append(bar);
    const pinned = new Set();
    for (const m of G.s.milestones) {
      if (pinned.has(m.age)) continue;
      pinned.add(m.age);
      const pin = el('span', 'pin', m.icon);
      pin.style.left = `${m.age / span * 100}%`;
      pin.title = `${m.age}세 · ${m.text}`;
      track.append(pin);
    }
    box.append(track, el('div', 'small muted', `${G.s.age}세`));
    // 시기별로 묶은 전체 사건 목록
    const list = el('ul', 'milestones');
    if (!G.s.milestones.length) list.append(el('li', 'muted small', '아직 큰 사건이 없습니다.'));
    let lastPeriod = null;
    for (const m of G.s.milestones) {
      const p = LifeSim.periodOf(m.age);
      if (p && p.id !== lastPeriod) {
        lastPeriod = p.id;
        list.append(el('li', 'period-head', p.label));
      }
      list.append(el('li', '', `${m.icon} ${m.age}세 · ${m.text}`));
    }
    box.append(list);
    return box;
  }

  function familyPanel() {
    const box = el('div', 'panel');
    const f = G.s.family;
    const W = D.family.who;
    box.append(el('h3', 'panel-title', '👨‍👩‍👧 가족'));
    const ul = el('ul', 'family');
    const person = (name, p) => ul.append(el('li', p.alive === false ? 'muted' : '', p.alive === false ? `🕯️ ${name}` : `${name} ${p.age}세${p.apart ? ` (${D.family.single.apartTag})` : ''}`));
    person(W.father, f.father);
    person(W.mother, f.mother);
    if (f.spouse) person('배우자', f.spouse);
    f.children.forEach((c, i) => {
      person(`자녀 ${i + 1}`, c);
      const info = D.family.kids && LifeSim.kidInfo(c, D);   // v1.04: 학교·직장
      if (info) ul.lastChild.append(el('span', 'small muted', ` · ${info}`));
    });
    // 반려동물 (v0.11)
    if (G.s.owned && D.shop) for (const p of G.s.owned.pets) {
      const d = D.shop.pets.find(x => x.id === p.type);
      ul.append(el('li', '', `${d.icon} ${p.name} ${p.age}살`));
    }
    box.append(ul);
    box.append(el('h3', 'panel-title', '🏁 출발선'));
    const rec = el('ul', 'record small');
    LifeSim.buildStartRecord(G.s, D).lines.forEach(t => rec.append(el('li', '', t)));
    rec.append(el('li', '', `지금: ${D.birth.wealthLabels[G.s.wealthNow]}${G.s.debtNow ? ' · 빚 있음' : ''}`));
    box.append(rec);
    return box;
  }

  let shopTab = 'exp';   // 상점에서 보고 있는 칸 (v1.18)
  // 🛍️ 상점 (v0.11): 물건·경험·집·반려동물. 멈춘 동안에도 살 수 있다.
  function shopPanel() {
    const box = el('div', 'panel');
    const T = D.shop.text;
    box.append(el('h3', 'panel-title', T.title));
    const o = G.s.owned;
    const ownedRow = el('div', 'life-row');
    ownedRow.append(el('div', 'life-label', T.ownedTitle));
    const have = [];
    if (o) {
      for (const it of o.items) {
        const d = D.shop.items.find(x => x.id === it.id);
        if (!d) continue;
        // 오래 쓰는 물건은 남은 수명 (v1.12), 차는 수명이 없다
        const left = d.life ? (it.life || d.life) - (G.s.age - it.age) : null;
        have.push(`${d.icon} ${d.name}${left != null ? ` (${T.carLeft.replace('{n}', Math.max(1, left))})` : ''}`);
      }
      for (const p of o.pets) { const d = D.shop.pets.find(x => x.id === p.type); have.push(`${d.icon} ${p.name}`); }
      if (o.home) have.push(T.homeValue.replace('{icon}', o.home.icon).replace('{name}', o.home.name).replace('{price}', LifeSim.won(o.home.price)).replace('{paid}', LifeSim.won(o.home.paid || o.home.price)));   // 시세 (v1.15)
    }
    ownedRow.append(el('div', 'small muted', have.length ? have.join(' · ') : T.nothingOwned));
    box.append(ownedRow);
    // 칸 고르기 (v1.18): 한 번에 한 칸만. 고른 칸은 이 화면을 다시 그려도 그대로
    const list = LifeSim.shopList(G.s, D);
    const keys = Object.keys(T.tabs).filter(k => list[k]);
    if (!keys.includes(shopTab)) shopTab = keys[0];
    const tabs = el('div', 'shop-tabs');
    tabs.setAttribute('role', 'tablist');
    const row = el('div', 'life-row');
    const draw = () => {
      tabs.innerHTML = '';
      for (const k of keys) {
        const open = list[k].filter(x => !x.locked).length;
        const t = button(T.tabs[k], `shop-tab${k === shopTab ? ' on' : ''}`, () => { shopTab = k; draw(); });
        t.setAttribute('role', 'tab');
        t.setAttribute('aria-selected', String(k === shopTab));
        if (open) t.append(el('span', 'shop-n', String(open)));
        tabs.append(t);
      }
      row.innerHTML = '';
      row.append(el('div', 'small muted', T.sections[shopTab]));
      if (shopTab === 'exp') row.append(el('div', 'small muted', T.yearlyHint));
      for (const x of list[shopTab]) {
        const b = button(`${x.locked ? '🔒 ' : ''}${x.icon} ${x.name} · ${LifeSim.won(x.price)}`, `choice small shop-item${x.locked ? ' locked' : ''}`, () => buyItem(x.id));
        if (x.locked) b.disabled = true;
        b.title = x.reason || x.desc || '';
        row.append(b);
        const info = el('div', 'small muted', x.locked ? `🔒 ${x.reason}` : x.desc || '');
        row.append(info);
        // 매년 하기 켜기·끄기 (v1.57): 올해 잠겨 있어도 켜고 끌 수 있다
        if (x.yearly != null && G.s.age >= D.shop.fromAge) {
          const y = button(x.yearly ? T.yearlyOn : T.yearlyOff, `pill shop-yearly${x.yearly ? ' on' : ''}`, () => applyShop(LifeSim.setYearly(G.s, x.id, !x.yearly, D)));
          y.setAttribute('aria-pressed', String(x.yearly));
          y.setAttribute('aria-label', `${x.name} ${T.yearlyOff}`);
          info.append(y);
        }
      }
    };
    draw();
    box.append(tabs, row);
    box.append(el('div', 'source', T.note));
    return box;
  }

  function buyItem(id) {
    const r = LifeSim.buy(G.s, id, D);
    if (r.text) applyShop(r);
  }
  function applyShop(r) {
    G.s = r.state;
    if (r.text) addLog(r.text, true, false, 'log-notice');
    save();
    // 휴대폰 상점 창을 다시 그려도 보던 자리 그대로 (v1.57)
    const at = (document.getElementById('sheet') || {}).scrollTop;
    renderTop();
    if (document.getElementById('sheet')) document.getElementById('sheet').scrollTop = at;
  }

  function renderSides() {
    if (!leftSide) return;
    leftSide.innerHTML = '';
    rightSide.innerHTML = '';
    leftSide.append(lifePanel());
    if (D.shop) leftSide.append(shopPanel());
    rightSide.append(timelinePanel(), familyPanel());
    if (sheetKind) openSheet(sheetKind);   // 열린 시트도 새로 그린다
  }

  function changeLife(key, value) {
    G.s = LifeSim.setLife(G.s, key, value, D);
    save();
    renderSides();
  }

  let sheetKind = null;
  // 생활·인생·가족·상점 탭을 여는 동안 시간을 멈춘다 (v0.39, 휴대폰에서 고르는 중에 해가 지나가지 않게).
  // 시간이 흐르는 중(G.timer)일 때만 멈추고, 닫으면 다시 간다. 이벤트·계획 고르기 중에는 건드리지 않는다.
  let sheetPaused = false;
  function closeSheetByUser() {
    const resume = sheetPaused;
    closeSheet();
    if (resume && G.paused) togglePause();
  }
  function openSheet(kind) {
    closeSheet(true);
    sheetKind = kind;
    if (kind !== 'feedback' && !G.paused && G.timer && !sheetPaused) { sheetPaused = true; togglePause(); }
    const back = el('div', 'sheet-back');
    back.addEventListener('click', closeSheetByUser);
    const sheet = el('div', 'sheet');
    sheet.append(kind === 'life' ? lifePanel() : kind === 'timeline' ? timelinePanel() : kind === 'shop' ? shopPanel() : kind === 'feedback' ? feedbackPanel() : familyPanel());
    sheet.append(button('닫기', 'btn ghost', closeSheetByUser));
    back.id = 'sheet-back';
    sheet.id = 'sheet';
    document.body.append(back, sheet);
  }
  // ── 의견 보내기 (v0.31) ── 온라인이 될 때만 버튼을 보인다. 보낸 글은 Firebase 콘솔에서 기획자만 읽는다.
  const FEEDBACK_AT = 'hanbeon.feedback.at';
  let feedbackAge = null;
  function feedbackButton(age) {
    if (!D.intro || !D.intro.feedback || !LifeSim.onlineEnabled()) return null;
    return button(D.intro.feedback.button, 'btn ghost', () => { feedbackAge = age; openSheet('feedback'); });
  }
  function feedbackPanel() {
    const F = D.intro.feedback;
    const box = el('div', 'feedback');
    box.append(el('p', 'event-title', F.title), el('p', 'small', F.lead));
    const kinds = el('div', 'feedback-kinds');
    kinds.setAttribute('role', 'radiogroup');
    F.kinds.forEach((k, i) => {
      const lab = el('label', 'feedback-kind');
      const r = el('input');
      r.type = 'radio'; r.name = 'fb-kind'; r.value = k.id; r.checked = i === 0;
      lab.append(r, document.createTextNode(' ' + k.label));
      kinds.append(lab);
    });
    const max = LifeSim.FEEDBACK_LEN.max;
    const ta = el('textarea', 'feedback-text');
    ta.maxLength = max; ta.rows = 6; ta.placeholder = F.placeholder; ta.setAttribute('aria-label', F.title);
    const count = el('p', 'source');
    const showCount = () => { count.textContent = `${ta.value.trim().length} / ${max}`; };
    showCount();
    ta.addEventListener('input', showCount);
    const status = el('p', 'small feedback-status');
    status.setAttribute('aria-live', 'polite');
    const send = button(F.send, 'btn', () => {
      const kind = (box.querySelector('input[name=fb-kind]:checked') || {}).value;
      const mobile = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      const rec = LifeSim.feedbackRecord(kind, ta.value, feedbackAge, mobile);
      if (!rec) { status.textContent = F.tooShort.replace('{min}', LifeSim.FEEDBACK_LEN.min); return; }
      let last = 0;
      try { last = Number(localStorage.getItem(FEEDBACK_AT)) || 0; } catch (e) { /* 저장소를 못 쓰면 막지 않는다 */ }
      if (Date.now() - last < LifeSim.FEEDBACK_GAP) { status.textContent = F.wait; return; }
      send.disabled = true; status.textContent = F.sending;
      LifeSim.onlineSendFeedback(rec).then(() => {
        try { localStorage.setItem(FEEDBACK_AT, String(Date.now())); } catch (e) { /* 무시 */ }
        ta.value = ''; showCount();
        status.textContent = F.done;
      }).catch(() => { status.textContent = F.fail; }).then(() => { send.disabled = false; });
    });
    box.append(kinds, ta, count, el('p', 'source', F.note), send, status);
    return box;
  }
  function closeSheet(keepKind) {
    for (const id of ['sheet', 'sheet-back']) { const n = document.getElementById(id); if (n) n.remove(); }
    if (!keepKind) { sheetKind = null; sheetPaused = false; }
  }

  // 생애 시기 그림 (v0.52): 시기가 시작될 때 기록 사이에 한 장
  function artBox(periodId, cls) {
    const a = D.art && D.art.periods[periodId];
    if (!a) return null;
    const box = el('div', cls);
    box.innerHTML = a.svg;   // data/art.js 의 직접 그린 SVG (외부 입력 아님)
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', a.alt);
    return box;
  }
  // 인생 창: 시기가 바뀔 때만 그림을 바꾼다 (매달 다시 그리면 움직임이 처음부터 다시 시작된다)
  function updateScene() {
    const p = LifeSim.periodOf(G.s.age);
    if (!scene || !D.art || !p) return;
    let a = D.art.scenes[p.id] || D.art.periods[p.id];
    let key = p.id;
    // v0.68: 20세부터 일이 있으면 일터 장면 (회사원은 시기 장면 그대로)
    const job = G.s.age >= 20 && D.art.jobOf && D.art.jobOf(G.s);
    if (job && D.art.jobScenes[job]) { a = D.art.jobScenes[job]; key = 'job:' + job; }
    // v0.69: 임원·고위 공직(계급 데이터에 office)은 명패가 놓인 개인실
    const rk = G.s.age >= 20 && G.s.job && (LifeSim.rankList(G.s.job, D) || [])[G.s.job.rank];
    if (rk && rk.office && D.art.office) {
      const j = G.s.job, style = j.kind === 'company' ? 'company' : j.branch === 'police' ? 'police' : j.branch === 'civil' || j.branch === 'teacher' || j.branch === 'teacherSec' ? 'public' : 'military';
      const plate = rk.plate || rk.name;
      a = { svg: D.art.office(style, plate, rk.badge), alt: D.art.text.officeAlt[style].replace('{plate}', plate) };
      key = 'office:' + style + plate;
    }
    if (a && a.stages) { const i = a.stages.findIndex(x => G.s.age <= x.to); a = a.stages[i < 0 ? a.stages.length - 1 : i]; key += i; }   // 나이 단계 (v0.54)
    // v0.77: 20세부터 밤에는 저녁의 집 (복무 중엔 부대에 있으니 없다)
    const home = G.s.age >= 20 && !(G.s.flags && G.s.flags.inService) && D.art.home ? D.art.homeOf(G.s, LifeSim.housingNow(G.s, D)) : null;
    if (home) key += '|' + home.key;
    if (key === sceneKey) return;
    sceneKey = key;
    const night = home && D.art.home(home);
    // data/art.js 의 직접 그린 SVG (외부 입력 아님)
    scene.innerHTML = (a ? a.svg : '') + (night ? night.svg.replace('<svg ', '<svg class="sc-homeL" ') : '');
    scene.setAttribute('role', 'img');
    scene.setAttribute('aria-label', (a ? a.alt : '') + (night ? ' ' + night.alt : ''));
  }
  // 시간이 흐를 때만 움직인다. 배속과 상관없이 늘 같은 빠르기 (v0.78)
  function sceneRun(on) {
    if (!scene) return;
    scene.classList.toggle('paused', !on);
  }
  function sceneHidden() { try { return localStorage.getItem('hanbeon.scene') === 'off'; } catch (e) { return false; } }
  function toggleScene() {
    const off = !head.classList.contains('scene-off');
    head.classList.toggle('scene-off', off);
    try { localStorage.setItem('hanbeon.scene', off ? 'off' : 'on'); } catch (e) { /* 저장 못 해도 괜찮다 */ }
  }

  function addLog(text, isNew = true, isEvent = false, extra) {
    const line = el('div', `log-line${isEvent || text.startsWith('⚡') ? ' event' : ''}${isNew ? ' new' : ''}${extra ? ' ' + extra : ''}`, text);
    log.append(line);
    if (isNew) scrollToBottom();
  }

  // ── 실시간 재생 (기획서 3-7) ──
  // 아래 영역: 진행 막대(1~12월) + 올해 알림 + 컨트롤(⏸/▶, 배속) + 계획 바꾸기
  let progressEl;
  function renderControls() {
    dock.innerHTML = '';
    const bar = el('div', 'year-bar');
    progressEl = el('i');
    const m = G.year ? G.year.month : 0;
    progressEl.style.width = `${m / 12 * 100}%`;
    bar.append(progressEl);
    const monthLabel = el('div', 'month-label', m ? `${m}월 ${SEASON[m]}` : '');
    const ctl = el('div', 'controls');
    ctl.append(button(G.paused ? '▶ 계속' : '⏸ 멈춤', `btn ${G.paused ? '' : 'ghost'} play`, togglePause));
    for (const v of SPEEDS) ctl.append(button(`${v}x`, `speed${G.speed === v ? ' on' : ''}`, () => setSpeed(v)));
    dock.append(monthLabel, bar, ctl);
    const period = LifeSim.periodOf(G.s.age);
    if (period && period.hasPlan && G.s.plan) {
      const plan = D.plans.find(p => p.id === G.s.plan);
      const PC = D.planChange, cost = LifeSim.planChangeCost(G.s, D), name = plan ? plan.emoji + ' ' + plan.label : '-';
      dock.append(button((cost ? PC.paid : PC.free).replace('{plan}', name).replace('{n}', cost), 'choice small', () => showPlanPicker(true)));
    }
    scrollToBottom();
  }

  // 🔊 효과음 · 🎵 배경음 켜기/끄기 (v0.50)
  function soundButtons() {
    const T = D.sound.text, box = el('span', 'sound-btns');
    const conf = LifeSim.soundSettings();
    const sfx = button(conf.sfx ? T.sfxOn : T.sfxOff, 'sound-btn', () => { LifeSim.toggleSound('sfx'); renderTop(); });
    sfx.setAttribute('aria-label', T.sfxLabel);
    sfx.title = T.sfxLabel;
    const bgm = button(conf.bgm ? T.bgmOn : T.bgmOff, 'sound-btn', () => { LifeSim.toggleSound('bgm'); renderTop(); });
    bgm.setAttribute('aria-label', T.bgmLabel);
    bgm.title = T.bgmLabel;
    if (!LifeSim.bgmSupported()) { bgm.disabled = true; bgm.title = T.bgmUnsupported; }
    if (D.art && D.art.text) {
      const art = button(D.art.text.toggle, 'sound-btn', toggleScene);
      art.setAttribute('aria-label', D.art.text.toggleLabel);
      art.title = D.art.text.toggleLabel;
      box.append(art);
    }
    box.append(sfx, bgm);
    return box;
  }

  function togglePause() {
    G.paused = !G.paused;
    LifeSim.bgmQuiet(G.paused);
    if (G.paused) stopAuto();
    renderControls();
    if (!G.paused) { if (G.year) tick(); else startYear(); }
  }

  function setSpeed(v) {
    G.speed = v;
    saveSpeed(v);
    renderControls();
    // 멈춘 상태면 그대로 두고, 재생 중이면 새 배속으로 다음 달을 다시 예약한다
    if (!G.paused && G.timer) { stopAuto(); tick(); }
  }

  function tick() {
    stopAuto();
    if (G.paused) return;
    G.timer = setTimeout(() => { G.timer = null; stepMonth(); }, MONTH_MS / G.speed);
    sceneRun(true);
  }

  // 새 해를 시작한다: 나이 +1, 계획·사망 확인, 올해 일정 만들기
  function startYear() {
    stopAuto();
    const r = LifeSim.advanceYear(G.s, D, G.rng);
    G.s = r.state;
    if (r.died) return finishLife();
    if (G.s.age > 0) LifeSim.sfx('year');
    if (r.needPlan) { G.year = null; save(); renderTop(); return showPlanPicker(false); }
    const plan = LifeSim.planYear(G.s, D, G.rng, !!r.event);
    G.year = { r, plan, month: 0, eventDone: !r.event };
    save();
    renderTop();
    renderControls();
    tick();
  }

  function stepMonth() {
    const Y = G.year;
    if (!Y) return;
    Y.month += 1;
    const m = Y.month;
    // 알림
    for (const n of Y.plan.notices.filter(x => x.month === m)) {
      const a = LifeSim.applyNotice(G.s, n, D);
      G.s = a.state;
      addLog(`🔔 ${m}월 ${a.text}`, true, false, 'log-notice');
      LifeSim.sfx('notice');
      renderTop();
    }
    if (progressEl) progressEl.style.width = `${m / 12 * 100}%`;
    renderControls();
    // 이벤트 달이면 멈추고 이벤트
    if (!Y.eventDone && m >= Y.plan.eventMonth) {
      Y.eventDone = true;
      save();
      return showEvent(Y.r.event);
    }
    if (m >= 12) return endYear();
    save();
    tick();
  }

  // 연말: 그해 성장 한 줄과 가족 소식을 기록하고 다음 해로
  function endYear() {
    const r = G.year.r;
    if (r.line) addLog(r.line);
    if (r.revealedTalent) talentCard(r.revealedTalent);
    titleCards();
    for (const t of r.familyLines || []) addLog(`${G.s.age}세 ▸ ${t}`, true, true);
    G.year = null;
    renderSides();
    save();
    if (G.paused) renderControls(); else startYear();
  }

  // 이벤트 결과를 본 뒤: 그해 남은 달을 이어서 재생 (이어하기로 뜬 이벤트면 다음 해부터)
  function resumeAfterEvent() {
    // 선택 결과로 바로 이어지는 이벤트가 있으면 그것부터 (예: 진학 → 학과 선택)
    const chained = G.s.pendingEventId && D.events.find(e => e.id === G.s.pendingEventId);
    if (chained) return showEvent(chained);
    if (G.s.awaitingPlan) return showPlanPicker(false);
    renderControls();
    if (G.paused) return;
    if (G.year) { if (G.year.month >= 12) endYear(); else tick(); }
    else startYear();
  }

  // ── 계획 고르기 ──
  function showPlanPicker(isChange) {
    stopAuto();
    dock.innerHTML = '';
    const period = LifeSim.periodOf(G.s.age);
    const card = el('div', 'card');
    const band = !isChange && artBox(period.id, 'card-art');
    if (band) card.append(band);
    card.append(el('p', 'event-title', `━━ ${period.label} 시기 (${period.from}~${period.to === 999 ? '' : period.to}세) ━━`));
    const cost = LifeSim.planChangeCost(G.s, D);
    card.append(el('p', 'muted small', isChange ? (cost ? D.planChange.paidNote : D.planChange.freeNote).replace('{n}', cost) : '이번 시기에 집중할 것은?'));
    const list = el('div', '');
    list.style.display = 'grid';
    list.style.gap = '8px';
    for (const p of LifeSim.getPlans(G.s, D)) {
      const b = el('button', `choice${p.locked ? ' locked' : ''}`);
      b.append(el('span', 'emoji', p.locked ? '🔒' : p.plan.emoji));
      const txt = el('span', '');
      txt.append(el('span', '', p.plan.label));
      if (p.locked) txt.append(el('span', 'why', p.lockedReason));
      else {
        // v0.64: 고르기 전에 효과가 보이게. 연봉을 받으면 계획의 돈은 들어오지 않으니 빼고 보여 준다
        const g = Object.entries(p.plan.growth || {}).filter(([k, v]) => v && (k !== 'money' || !G.s.job))
          .map(([k, v]) => k === 'money' ? `${D.statLabels.money} +${LifeSim.won(v)}` : `${D.statLabels[k]} ${v > 0 ? '+' : ''}${v}`);
        const parts = [g.length ? g.join(' · ') + ' /년' : '', p.plan.perks || '', p.plan.cost ? `연 ${LifeSim.won(p.plan.cost)}` : ''].filter(Boolean);
        if (parts.length) txt.append(el('span', 'why', parts.join(' · ')));
      }
      b.append(txt);
      if (p.locked) b.disabled = true;
      else b.addEventListener('click', () => {
        G.s = LifeSim.setPlan(G.s, p.plan.id, D, { isChange: !!isChange });
        addLog(`📌 계획: ${p.plan.emoji} ${p.plan.label}`, true, true);
        renderTop();
        save();
        if (isChange) { renderControls(); if (!G.paused && G.year) tick(); }
        else startYear();   // 고른 해를 이어서 진행
      });
      list.append(b);
    }
    card.append(list);
    if (isChange) card.append(button('취소', 'btn ghost', () => { renderControls(); if (!G.paused && G.year) tick(); }));
    dock.append(card);
    // 그림이 있으면 카드 맨 위(그림·제목)가 윗줄 아래에 보이게 (휴대폰에선 카드가 화면보다 길다)
    if (band) requestAnimationFrame(() => window.scrollTo({ top: card.getBoundingClientRect().top + window.scrollY - head.offsetHeight - 8, behavior: 'smooth' }));
    else scrollToBottom();
  }

  // ── 이벤트 ──
  function showEvent(ev) {
    stopAuto();
    LifeSim.sfx('event');
    dock.innerHTML = '';
    const card = el('div', 'card');
    card.append(el('p', 'event-title', `⚡ ${LifeSim.eventTitle(ev, G.s, D)}`), el('p', '', LifeSim.eventText(ev, G.s)));
    const list = el('div', '');
    list.style.display = 'grid';
    list.style.gap = '8px';
    for (const c of LifeSim.visibleChoices(ev, G.s)) {
      const b = el('button', `choice${c.locked ? ' locked' : ''}`);
      b.append(el('span', 'emoji', c.locked ? '🔒' : c.choice.check ? '🎲' : '▸'));
      const txt = el('span', '');
      txt.append(el('span', '', ev.parentWords === false ? LifeSim.landWords(c.choice.label, G.s, D) : LifeSim.parentWords(c.choice.label, G.s, D)));
      if (c.locked) txt.append(el('span', 'why', LifeSim.parentWords(c.reason, G.s, D)));
      b.append(txt);
      if (c.locked) b.disabled = true;
      else b.addEventListener('click', () => choose(ev, c.index));
      list.append(b);
    }
    card.append(list);
    dock.append(card);
    scrollToBottom();
  }

  function choose(ev, index) {
    const known = G.s.talentsKnown.slice();
    const r = LifeSim.applyChoice(G.s, ev, index, D, G.rng);
    G.s = r.state;
    const found = G.s.talentsKnown.filter(id => !known.includes(id));
    save();
    renderTop();
    addLog(G.s.history[G.s.history.length - 1].text, true, true);
    dock.innerHTML = '';
    const card = el('div', 'card');
    const after = () => {
      card.append(button('계속', 'btn', resumeAfterEvent));
      card.lastChild.style.marginTop = '12px';
      scrollToBottom();
    };
    dock.append(card);
    if (r.check) {
      const box = checkView(r.check, !!ev.choices[index].check.tiers);
      card.append(box);
      // 판정 뒤에 이어진 결과와 수치 변화도 보여준다 (1차 리뷰 minor #8)
      const rest = r.resultText.replace(r.check.text, '').trim();
      rollDice(box, r.check, () => { if (rest) card.append(el('p', 'small fade-in', rest)); after(); found.forEach(talentCard); titleCards(); });
    } else { card.append(el('p', '', r.resultText)); after(); found.forEach(talentCard); titleCards(); }
    scrollToBottom();
  }

  // 주사위 굴림 연출 (v1.16): 숫자가 돌다가 멈춘다. 아슬아슬하면 더 오래, 점점 느리게. 20은 금빛, 1은 흔들림.
  // 결과는 이미 정해져 저장된 뒤라 연출 중에 새로고침해도 달라지지 않는다. 카드를 누르면 바로 보인다.
  function rollDice(box, c, done) {
    const conf = D.sound.dice;
    const a = LifeSim.diceReveal(c, conf);
    const die = box.querySelector('.die'), num = box.querySelector('.roll-n'), sum = box.querySelector('.roll-sum');
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer = null, over = false;
    const finish = () => {
      if (over) return;
      over = true;
      clearTimeout(timer);
      die.textContent = num.textContent = c.roll;
      die.classList.remove('spin');
      if (a.nat) die.classList.add(a.nat);
      sum.textContent = sum.dataset.v;
      const note = a.nat ? conf.text[a.nat] : a.close ? conf.text[c.success ? 'closeOk' : 'closeNo'] : '';
      if (note) box.querySelector('.dice-note').textContent = note;
      box.classList.add('shown');
      if (a.close) box.classList.add('close');
      LifeSim.sfx(c.success ? 'success' : 'fail');
      LifeSim.buzz(a.buzz);
      done();
    };
    if (still) return finish();
    LifeSim.sfx('dice');
    die.classList.add('spin');
    box.querySelector('.dice-note').textContent = conf.text.skip;
    box.addEventListener('click', finish);
    const start = Date.now();
    const tick = () => {
      const p = (Date.now() - start) / a.ms;
      if (p >= 1) return finish();
      die.textContent = 1 + Math.floor(Math.random() * 20); // 보여 주기용 숫자 (결과와 상관없다)
      timer = setTimeout(tick, 45 + (a.close ? 320 : 140) * p * p);
    };
    tick();
  }

  // 재능 발견 카드 (v1.17): 화면 위에 잠깐 떴다가 사라진다. 게임은 멈추지 않고, 누르면 바로 닫힌다.
  // 한 번에 둘 이상 드러나면 차례로 띄운다
  const talentQueue = [];
  // v1.21: 칭호 획득 카드도 같은 줄에 선다 (항목은 [머리말, 이름, 설명])
  function talentCard(id) {
    const T = D.birth.talentCard, t = D.birth.talents.find(x => x.id === id) || { label: id };
    popCard([T.kicker, t.label, T.body.replace('{stat}', D.statLabels[t.stat] || t.stat)]);
  }
  function titleCards() {
    if (!D.titles || !G.s) return;
    const fresh = LifeSim.newTitles(G.s, D);
    if (!fresh.length) return;
    save();
    renderSides();
    const C = D.titleText.card;
    fresh.forEach(t => popCard([C.kicker.replace('{rank}', D.titleText.rankNames[t.rank]), t.name, t.desc]));
  }
  function popCard(item) {
    talentQueue.push(item);
    if (talentQueue.length === 1) showTalentCard();
  }
  function showTalentCard() {
    const item = talentQueue[0];
    if (!item) return;
    const box = el('div', 'talent-pop');
    box.setAttribute('role', 'status');
    box.append(el('p', 'kicker', item[0]), el('p', 'name', item[1]), el('p', 'small', item[2]));
    document.body.append(box);
    LifeSim.sfx('success');
    LifeSim.buzz([30, 40, 30]);
    let gone = false;
    const close = () => {
      if (gone) return;
      gone = true;
      box.classList.add('out');
      setTimeout(() => { box.remove(); talentQueue.shift(); showTalentCard(); }, 250);
    };
    box.addEventListener('click', close);
    setTimeout(close, 3800);
  }

  // 기획서 6-2 형식의 판정 카드 (v0.6: 출발선의 불리함은 내 점수에서 빼서 보여준다)
  function checkView(c, tiered) {
    const box = el('div', 'check');
    box.append(el('p', 'event-title', `🎲 ${c.name} 판정`));
    // 굴리는 동안 보정과 목표치는 미리 보이고, 주사위 눈과 합계·결과만 감춘다 (v1.16)
    box.append(el('div', 'die', '?'), el('p', 'dice-note small muted', ''));
    const minus = c.targetMods.reduce((a, m) => a + m.value, 0);
    const r1 = el('div', 'row');
    const left = el('span', '', '주사위 ');
    left.append(el('b', 'roll-n', '?'));
    if (c.mods.length) left.append(' + ' + c.mods.map(m => `${m.label} ${m.value > 0 ? '+' : ''}${m.value}`).join(' + '));
    for (const m of c.targetMods) {
      left.append(` − ${m.value} `);
      left.append(el('span', 'target-reason', `(${m.reason})`));
    }
    const sum = el('b', 'roll-sum', '= ?');
    sum.dataset.v = `= ${c.total - minus}`;
    r1.append(left, sum);
    const r2 = el('div', 'row');
    r2.append(el('span', '', '목표치'), el('b', '', `${c.base}`));
    box.append(r1, r2);
    const verdict = tiered ? `▸ ${c.text}` : (c.success ? `▸ 성공. ${c.text}` : `▸ 실패. ${c.text.replace(/^실패\.\s*/, '')}`);
    box.append(el('p', `verdict reveal ${c.success ? 'ok' : 'no'}`, verdict));
    if (c.short && D.minStatText) box.append(el('p', 'muted small reveal', fill(D.minStatText, c.short)));
    return box;
  }

  // ── 엔딩 ──
  function finishLife() {
    stopAuto();
    const ending = LifeSim.judgeEnding(G.s, D.endings);
    G.s.ending = { id: ending.id, title: ending.title, scene: ending.scene, summary: ending.summary };
    LifeSim.recordEnding(ending.id, G.s.age);
    const b = G.s.birth;
    if (LifeSim.onlineEnabled()) LifeSim.onlinePostLife(LifeSim.lifeSummary(G.s, ending.id)).catch(() => {});
    if (D.titles && !ending.quiet) LifeSim.recordTitles(LifeSim.lifeTitles(G.s, D).all.map(t => t.id));
    LifeSim.recordRecentEvents(G.s.seenEvents);
    LifeSim.recordLife({ age: G.s.age, id: ending.id, title: ending.title, birth: { gender: b.gender, region: b.region, wealth: b.wealth } });
    LifeSim.clearSave();
    showEnding(ending);
    if (!ending.quiet) LifeSim.sfx('ending');
  }

  function showEnding(ending) {
    clear();
    const s = G.s;
    const sc = el('div', 'screen');
    sc.append(el('p', 'muted small', `${s.age}세에 생을 마쳤습니다`));
    sc.append(el('h2', 'ending-title', ending.title));
    // 엔딩 그림 (v0.95). 영아·아동 사망 엔딩에는 두지 않는다.
    const art = endingArt(s, ending);
    if (art) { const fig = el('div', 'ending-art'); fig.setAttribute('role', 'img'); fig.setAttribute('aria-label', art.alt); fig.innerHTML = art.svg; sc.append(fig); }
    // 칭호 (v0.23): 대표 칭호 + 배지 3개까지. 영아·아동 사망 엔딩에는 두지 않는다.
    if (D.titles && !ending.quiet) {
      const T = LifeSim.lifeTitles(s, D), TT = D.titleText;
      const box = el('div', 'card title-box');
      box.append(el('p', 'small muted', `${TT.label} · ${TT.rankNames[T.main.rank]}`));
      if (T.main.insignia && D.art) box.insertAdjacentHTML('beforeend', D.art.insignia(T.main.insignia));   // 계급 칭호 (v0.61)
      box.append(el('p', `title-main rank${T.main.rank}`, T.main.name));
      box.append(el('p', 'small muted', T.main.desc));
      if (T.badges.length) {
        const row = el('div', 'title-badges');
        T.badges.forEach(b => { const c = el('span', `chip rank${b.rank}`, b.name); c.title = b.desc; row.append(c); });
        box.append(row);
      }
      sc.append(box);
    }
    const scene = el('div', 'card scene');
    ending.scene.forEach(t => scene.append(el('p', '', t)));
    scene.append(el('p', 'summary', `“${ending.summary}”`));
    sc.append(scene);
    // 엔딩 공유 카드 (v0.20). 영아·아동 사망 엔딩에는 두지 않는다.
    // 끝내 몰랐던 것 (v0.22): 발견하지 못한 재능, 형편 때문에 잠겨 있던 길. 영아·아동 사망 엔딩에는 두지 않는다.
    if (D.missed && !ending.quiet) {
      const M = LifeSim.missedThings(s, D);
      const box = el('div', 'card missed');
      box.append(el('p', 'event-title', D.missed.title));
      M.talentLines.forEach(t => box.append(el('p', '', t)));
      if (M.lockedLines.length) {
        box.append(el('p', 'life-label', D.missed.lockedTitle));
        const ul = el('ul', 'record');
        M.lockedLines.forEach(t => ul.append(el('li', '', t)));
        box.append(ul);
      }
      sc.append(box);
    }
    if (D.share && !ending.quiet) sc.append(shareBox(s, ending));

    const rec = el('div', 'card');
    rec.append(el('p', 'event-title', '🏁 출발선 기록'));
    const ul = el('ul', 'record');
    LifeSim.buildStartRecord(s, D).lines.forEach(t => ul.append(el('li', '', t)));
    rec.append(ul);
    sc.append(rec);

    if (ending.note) sc.append(el('p', 'source', typeof ending.note === 'function' ? ending.note() : ending.note));   // v0.65 (고독사 통계)
    if (ending.quiet) {
      const m = D.stats.childMortality;
      sc.append(el('p', 'source', `영아·아동 사망률 출처: ${m.source} (${m.year})`));
    } else {
      sc.append(el('p', 'reborn', '다음 생에는 다르게 살아볼까요?'));
    }
    const goal = !ending.quiet && nextGoalBox();
    if (goal) sc.append(goal);
    sc.append(button('다시 태어나기', 'btn', startNewLife));
    sc.append(button((D.dexText && D.dexText.title) || '엔딩 도감', 'btn ghost', showDex));
    const fb = feedbackButton(s.age);
    if (fb) sc.append(fb);
    // 후원 연결: 엔딩 카드 아래 (기획서 10장). 영아·아동 사망 엔딩에서는 보여주지 않는다 (조용한 톤 유지).
    if (D.donate && !ending.quiet) {
      const DN = D.donate;
      const rate = (D.stats.wealth.poor * 100).toFixed(1);
      const t = (s.birth.wealth === 'poor' ? DN.ending.poor : DN.ending.other).replace('{rate}', rate);
      sc.append(donateBox(t, true));
    }
    app.append(sc);
  }

  // ── 엔딩 공유 카드 (v0.20) ──
  function endingArt(s, ending) {
    return !ending.quiet && D.art && D.art.endingScene ? D.art.endingScene(ending.id, s, LifeSim.housingNow(s, D)) : null;
  }

  function shareBox(s, ending) {
    const S = D.share;
    const box = el('div', 'share-box');
    const make = button(S.button, 'btn ghost', async () => {
      make.disabled = true;
      const info = LifeSim.shareCardInfo(s, ending, D);
      const art = endingArt(s, ending);
      if (art) info.art = art.svg;   // v0.95
      const canvas = await drawShareCard(info);
      const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
      const file = new File([blob], S.file, { type: 'image/png' });
      const img = el('img', 'share-img');
      img.src = URL.createObjectURL(blob);
      img.alt = `${info.title} — ${info.died}`;
      const row = el('div', 'btn-row');
      row.append(button(S.save, 'btn ghost', () => {
        const a = document.createElement('a');
        a.href = img.src; a.download = S.file; a.click();
      }));
      // 휴대폰처럼 파일 공유가 되는 브라우저에서만 공유 버튼
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        row.append(button(S.send, 'btn', () => {
          navigator.share({ files: [file], text: `${info.text}\n${info.url}` }).catch(() => {});
        }));
      }
      box.innerHTML = '';
      box.append(img, row);
    });
    box.append(make);
    return box;
  }

  // 1080×1350 (인스타 세로 비율) 카드를 그린다
  // v0.95: 그림을 넣어 글이 아래 질문 줄을 넘으면 줄여서 다시 그린다
  async function drawShareCard(info) {
    // 넘치면: 큰 사건 줄을 하나 줄여 보고 → 그래도 넘치면 그림 없이
    const tries = info.art ? [info, Object.assign({}, info, { events: info.events.slice(-2) }), Object.assign({}, info, { art: null })] : [info];
    let c;
    for (const x of tries) { c = await drawShareCardOnce(x); if (!c.overflow) break; }
    return c;
  }
  async function drawShareCardOnce(info) {
    const W = 1080, H = 1350, P = 90;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const css = getComputedStyle(document.documentElement);
    const col = (v) => css.getPropertyValue(v).trim();
    const FONT = "'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif";
    try { await document.fonts.load(`700 40px Pretendard`); } catch (e) { /* 글꼴을 못 받아도 기본 글꼴로 그린다 */ }

    g.fillStyle = col('--paper'); g.fillRect(0, 0, W, H);
    g.textBaseline = 'top';
    let y = P;
    // 한 줄에 안 들어가면 글자 단위로 줄바꿈하고, 다음 y 를 돌려준다
    const write = (text, size, weight, color, gap = 16, maxLines = 3) => {
      g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color;
      const lines = []; let line = '';
      for (const ch of text) {
        if (g.measureText(line + ch).width > W - P * 2) { lines.push(line); line = ch; } else line += ch;
      }
      lines.push(line);
      lines.slice(0, maxLines).forEach((l, i) => {
        const last = i === maxLines - 1 && lines.length > maxLines;
        g.fillText(last ? l.slice(0, -1) + '…' : l, P, y);
        y += size * 1.35;
      });
      y += gap;
    };

    write('출발선', 64, 800, col('--ink'), 8);
    g.fillStyle = col('--accent'); g.fillRect(P, y, 150, 8); y += 50;
    // 엔딩 그림 (v0.95): 3:1 띠로. 못 읽으면 건너뛴다.
    if (info.art) {
      try {
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(LifeSim.dayArt(info.art).replace('<svg ', '<svg width="900" height="300" '));
        await img.decode();
        // 3:1 그림의 가운데를 900×180 띠로 잘라 그린다
        g.save(); g.beginPath(); g.roundRect ? g.roundRect(P, y, W - P * 2, 180, 20) : g.rect(P, y, W - P * 2, 180); g.clip();
        g.drawImage(img, 0, 60, 900, 180, P, y, W - P * 2, 180); g.restore(); y += 200;
      } catch (e) { /* 그림 없이 */ }
    }
    write(info.born, 36, 500, col('--ink-soft'), 6);
    write(info.died, 36, 500, col('--ink-soft'), info.badge ? 6 : 40);
    // 계급장 (v0.62): SVG 를 그림으로 읽어 칭호 위에 그린다. 못 읽으면 건너뛴다.
    if (info.insignia) {
      try {
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(info.insignia.replace('<svg ', '<svg width="234" height="75" '));
        await img.decode();
        g.drawImage(img, P - 30, y, 234, 75); y += 80;
      } catch (e) { /* 그림 없이 칭호 글자만 */ }
    }
    if (info.badge) write(info.badge, 36, 700, col('--accent'), 34, 1);
    write(info.title, 76, 800, col('--ink'), 24, 2);
    write(`“${info.summary}”`, 42, 500, col('--ink'), 50, 3);
    info.events.forEach(t => write(t, 32, 400, col('--ink'), 4, 1));
    y += 26;
    write(info.record, 30, 400, col('--ink-soft'), 0, 2);
    c.overflow = y > H - P - 140;

    // 아래쪽: 질문과 주소
    g.fillStyle = col('--line'); g.fillRect(P, H - P - 130, W - P * 2, 2);
    y = H - P - 100;
    write(info.ask, 40, 700, col('--accent'), 4, 1);
    write(info.url, 28, 400, col('--ink-soft'), 0, 1);
    return c;
  }

  // ── 엔딩 도감 ──
  // ── 도감: 엔딩 + 칭호 (v0.24) ──
  function showDex() {
    clear();
    const X = D.dexText || {};
    const sc = el('div', 'screen');
    sc.append(el('h2', 'event-title', X.title || '📖 도감'));
    const count = (seen, all) => (X.collected || '{seen} / {all} 수집').replace('{seen}', seen).replace('{all}', all);

    // 엔딩: 못 본 엔딩은 힌트 한 줄 (영아·아동 사망 엔딩은 ??? 그대로)
    const col = LifeSim.loadCollection();
    const card = el('div', 'card');
    const sorted = D.endings.slice().sort((a, b) => a.order - b.order);
    let seen = 0;
    for (const e of sorted) {
      const got = col[e.id];
      if (got) seen++;
      const hint = !got && D.endingHints && D.endingHints[e.id];
      const row = el('div', `dex-item${got ? '' : ' unseen'}`);
      row.append(el('span', '', got ? e.title : `❔ ${hint || '???'}`));
      row.append(el('span', 'small muted', got ? `${got.count}회 · 최고 ${got.bestAge}세` : ''));
      card.append(row);
    }
    if (X.endings) sc.append(el('p', 'life-label', X.endings));
    sc.append(el('p', 'muted small', count(seen, sorted.length)));
    sc.append(card);

    // 칭호: 등급 높은 순. 못 얻은 칭호는 조건(설명)만 보여 목표가 되게 한다.
    if (D.titles) {
      const got = LifeSim.loadTitles();
      const list = D.titles.slice().sort((a, b) => b.rank - a.rank);
      const tc = el('div', 'card');
      let n = 0;
      for (const t of list) {
        const c = got[t.id];
        if (c) n++;
        const row = el('div', `dex-item${c ? '' : ' unseen'}`);
        row.append(el('span', '', c ? t.name : `❔ ${t.desc}`));
        row.append(el('span', 'small muted', c ? `${c}회 · ${D.titleText.rankNames[t.rank]}` : D.titleText.rankNames[t.rank]));
        tc.append(row);
      }
      sc.append(el('p', 'life-label', X.titles));
      sc.append(el('p', 'muted small', count(n, list.length)));
      sc.append(tc);
    }
    sc.append(button('처음으로', 'btn ghost', showTitle));
    app.append(sc);
  }

  // 엔딩 화면의 '다음 목표' (v0.24): 아직 못 본 엔딩 하나의 힌트
  function nextGoalBox() {
    const X = D.dexText, H = D.endingHints;
    if (!X || !H) return null;
    const col = LifeSim.loadCollection();
    const left = D.endings.filter(e => !col[e.id] && H[e.id]);
    if (!left.length) return null;
    const pick = left[Math.floor(Math.random() * left.length)];
    const box = el('div', 'card next-goal');
    box.append(el('p', 'event-title', X.nextGoal));
    box.append(el('p', '', `❔ ${H[pick.id]}`));
    box.append(el('p', 'small muted', X.nextGoalNote.replace('{left}', left.length)));
    return box;
  }

  showTitle();
  // 문의 페이지(contact.html)에서 #feedback 으로 오면 의견 보내기를 연다. 주소는 되돌려 새로고침 때 다시 열리지 않게 한다
  if (location.hash === '#feedback' && LifeSim.onlineEnabled()) {
    history.replaceState(null, '', location.pathname);
    openSheet('feedback');
  }
})(window);
