// 생애 시기 그림 (v0.52). 직접 그린 SVG — 저작권 걱정 없음, 장면 하나 몇 KB.
// 사람은 얼굴 없는 둥근 실루엣으로만 그린다 (성별·외모를 정하지 않는다).
// 새 그림은 periods 에 시기 id 로 더하면 된다. alt 는 화면 읽기용 설명.
(function () {
  // 서 있는 사람: 발끝 (x, y), 크기 s, 옷 색 c
  // 태극기 (v0.71): 국기법 작도법 그대로 — 국가기록원 「태극기 그리는 법」
  //  깃면 3:2, 태극 지름 D = 세로의 1/2, 중심은 두 대각선의 교점.
  //  왼쪽 위→오른쪽 아래 대각선 위에서 위쪽이 빨강, 아래쪽이 파랑. 대각선을 반으로 나눠 왼쪽 반은 아래쪽에, 오른쪽 반은 위쪽에 지름 D/2 반원.
  //  괘: 건(☰) 왼쪽 위 · 곤(☷) 오른쪽 아래 · 감(☵) 오른쪽 위 · 이(☲) 왼쪽 아래. 태극과의 간격 D/4, 괘 길이 D/2, 효 두께 D/12, 효 사이·끊긴 간격 D/24, 효는 대각선과 직각.
  //  색: 빨강 #CD2E3A · 파랑 #0047A0 · 괘 검정. 300×200 에서 계산해 두고 크기만 줄여 쓴다.
  const TAEGUKGI = (function () {
    const W = 300, H = 200, cx = 150, cy = 100, D = H / 2, R = D / 2, L = Math.hypot(W, H);
    const P = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
    const ux = W / L, uy = H / L;                                   // 왼쪽 위 → 오른쪽 아래 방향
    const ax = cx - R * ux, ay = cy - R * uy, bx = cx + R * ux, by = cy + R * uy;
    // 빨강: A 에서 위쪽 큰 반원으로 B, B 에서 위쪽 작은 반원으로 중심(파랑이 올라온 자리), 중심에서 아래쪽 작은 반원으로 A(빨강이 내려온 자리)
    const red = 'M' + P(ax, ay) + ' A' + R + ' ' + R + ' 0 0 1 ' + P(bx, by) + ' A' + R / 2 + ' ' + R / 2 + ' 0 0 0 ' + P(cx, cy) + ' A' + R / 2 + ' ' + R / 2 + ' 0 0 1 ' + P(ax, ay) + ' Z';
    const len = D / 2, th = D / 12, gap = D / 24, start = R + D / 4;
    // 괘: 방향(중심에서 모서리 쪽), 효 세 개 (안쪽부터, true = 이어진 효)
    const gwae = [[-ux, -uy, [1, 1, 1]], [ux, uy, [0, 0, 0]], [ux, -uy, [0, 1, 0]], [-ux, uy, [1, 0, 1]]];
    let bars = '';
    for (const [dx, dy, lines] of gwae) {
      const px = -dy, py = dx;                                      // 효가 놓이는 방향 (대각선과 직각)
      lines.forEach((solid, k) => {
        const r0 = start + k * (th + gap), r1 = r0 + th;
        const seg = (s0, s1) => 'M' + P(cx + dx * r0 + px * s0, cy + dy * r0 + py * s0) + ' L' + P(cx + dx * r0 + px * s1, cy + dy * r0 + py * s1) +
          ' L' + P(cx + dx * r1 + px * s1, cy + dy * r1 + py * s1) + ' L' + P(cx + dx * r1 + px * s0, cy + dy * r1 + py * s0) + ' Z';
        bars += solid ? seg(-len / 2, len / 2) : seg(-len / 2, -gap / 2) + seg(gap / 2, len / 2);
      });
    }
    return '<rect width="300" height="200" fill="#fff"/><circle cx="150" cy="100" r="' + R + '" fill="#0047A0"/><path d="' + red + '" fill="#CD2E3A"/><path d="' + bars + '" fill="#000"/>';
  })();
  // 깃면 왼쪽 위 (x, y), 가로 w. 얇은 테두리로 흰 바탕과 벽을 구분한다
  function taegukgi(x, y, w) {
    const k = w / 300;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k.toFixed(4) + ')">' + TAEGUKGI + '<rect width="300" height="200" fill="none" stroke="#b8b0a4" stroke-width="' + (0.5 / k).toFixed(1) + '"/></g>';
  }
  function fig(x, y, s, c, head) {
    head = head || '#e9c9a8';
    const k = v => (v * s).toFixed(1);
    return `<g><circle cx="${x}" cy="${y - 44 * s}" r="${k(7)}" fill="${head}"/>` +
      `<path d="M${x - 9 * s} ${y - 32 * s} Q${x} ${y - 38 * s} ${x + 9 * s} ${y - 32 * s} L${x + 7 * s} ${y - 14 * s} L${x - 7 * s} ${y - 14 * s} Z" fill="${c}"/>` +
      `<rect x="${x - 6 * s}" y="${y - 14 * s}" width="${k(5)}" height="${k(14)}" rx="${k(2)}" fill="#4a4038"/>` +
      `<rect x="${x + 1 * s}" y="${y - 14 * s}" width="${k(5)}" height="${k(14)}" rx="${k(2)}" fill="#4a4038"/></g>`;
  }
  // 의료직 일터 장면 이름 (v1.28): 의사는 병실, 나머지는 직업마다
  function LifeSimMed(prof) {
    return { dentist: 'med_dentist', kdoctor: 'med_kdoctor', pharmacist: 'med_pharmacy', vet: 'med_vet' }[prof] || 'medical';
  }
  // 은퇴해 직업이 없으면 학과로 직업을 찾는다 (흰 가운 엔딩 그림)
  function medProf(s) {
    const M = window.GAME_DATA.majors, m = s && s.flags && M && M.list.find(x => x.id === s.flags.major);
    return m && m.profession;
  }
  // v1.30 회사 일터: 연구 → 연구소, 생산 → 업종별 공장(반도체 클린룸·자동차 조립 라인·일반 공장), 그 밖 → 사무실 (중소기업은 따로)
  function companyScene(j) {
    const co = ((window.GAME_DATA.career || {}).companies || []).find(c => c.name === j.company);
    const kind = j.role === 'research' ? 'co_lab' : j.role === 'production' ? (co && co.industry === '반도체·전자' ? 'co_clean' : co && co.industry === '자동차' ? 'co_car' : 'co_factory') : co ? 'co_office' : 'co_small';
    return co && kind !== 'co_small' ? kind + ':' + co.name : kind;
  }
  // v1.34 대학생·시험 준비생 (직업이 없을 때): 공무원 시험·임용 준비(졸업 뒤)·재수 → 고시원 책상, 졸업 전 대학·경찰대 → 캠퍼스, 사관학교 → 연병장
  function studyScene(s) {
    const f = s.flags || {}, age = s.age || 0, grad = f.academy && f.academyGrad != null ? f.academyGrad : f.gradAge != null ? f.gradAge : 24;
    if (f.examTrack || f.retaking || (f.teacherTrack && age >= grad)) return 'gosiwon';
    if ((f.university || f.academy) && age < grad) return f.academy === 'officer' ? 'military' : 'campus';
    return null;
  }
  // v1.33 생계 일터: 요양보호사 자격 → 요양원, 58세부터 경비실, 그 밖엔 마지막으로 겪은 일(이벤트가 남긴 svWork), 없으면 나이대
  function survivalScene(s) {
    const f = s.flags || {};
    if (f.careWorker) return 'sv_care';
    const age = s.age || 0;
    if (age >= 58) return 'sv_guard';
    const w = { store: 'sv_store', delivery: 'sv_delivery', warehouse: 'sv_warehouse' }[f.svWork];
    return w || (age < 30 ? 'sv_store' : age < 45 ? 'sv_delivery' : 'sv_warehouse');
  }
  // 체육 일터 이름 (v1.29): 선수는 종목 경기장, 코치·감독은 벤치 앞, 해설위원은 중계석, 학원 원장은 체육관. 종목을 모르면 축구장
  function sportScene(sport, stage) {
    const sp = ['soccer', 'baseball', 'basketball', 'volleyball'].includes(sport) ? sport : 'soccer';
    if (stage === 'academy') return 'sports_academy';
    return 'sports_' + sp + (stage === 'coach' || stage === 'manager' ? '_coach' : stage === 'caster' ? '_caster' : '');
  }
  // 앉아 있는 사람 (뒷모습·옆모습 공용): 엉덩이 위치 (x, y)
  function seat(x, y, s, c, head) {
    head = head || '#e9c9a8';
    return `<g><circle cx="${x}" cy="${y - 30 * s}" r="${(7 * s).toFixed(1)}" fill="${head}"/>` +
      `<path d="M${x - 9 * s} ${y - 18 * s} Q${x} ${y - 24 * s} ${x + 9 * s} ${y - 18 * s} L${x + 8 * s} ${y} L${x - 8 * s} ${y} Z" fill="${c}"/></g>`;
  }
  function svg(body) {
    return `<svg viewBox="0 0 360 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
  }
  // 창문 여러 개
  function windows(x0, y0, cols, rows, w, h, gap, fill) {
    let out = '';
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const f = Array.isArray(fill) ? fill[(r * cols + c * 3) % fill.length] : fill;
      out += `<rect x="${x0 + c * (w + gap)}" y="${y0 + r * (h + gap)}" width="${w}" height="${h}" fill="${f}"/>`;
    }
    return out;
  }

  window.GAME_DATA.art = {
    periods: {
      // 유년기: 밤, 아기 침대와 모빌, 창밖의 달
      childhood: {
        alt: '밤. 창밖에 달이 뜨고 작은 아기 침대 위로 모빌이 흔들린다.',
        svg: svg(
          `<rect width="360" height="160" fill="#3b4658"/>` +
          `<rect y="128" width="360" height="32" fill="#4a3f37"/>` +
          `<rect x="36" y="22" width="78" height="70" rx="4" fill="#1f2836" stroke="#c9b48f" stroke-width="4"/>` +
          `<line x1="75" y1="22" x2="75" y2="92" stroke="#c9b48f" stroke-width="3"/><line x1="36" y1="57" x2="114" y2="57" stroke="#c9b48f" stroke-width="3"/>` +
          `<circle cx="96" cy="40" r="10" fill="#f3e3b3"/><circle cx="50" cy="75" r="1.5" fill="#f3e3b3"/><circle cx="60" cy="34" r="1.2" fill="#f3e3b3"/>` +
          `<circle cx="334" cy="120" r="40" fill="#f3d98a" opacity=".12"/><circle cx="334" cy="120" r="7" fill="#f3d98a"/>` +
          `<line x1="230" y1="0" x2="230" y2="38" stroke="#c9b48f" stroke-width="1.5"/><line x1="205" y1="38" x2="255" y2="38" stroke="#c9b48f" stroke-width="1.5"/>` +
          `<line x1="208" y1="38" x2="208" y2="50" stroke="#c9b48f"/><polygon points="208,49 211,55 205,55" fill="#e8b04a"/>` +
          `<line x1="230" y1="38" x2="230" y2="54" stroke="#c9b48f"/><circle cx="230" cy="57" r="4" fill="#c2492f"/>` +
          `<line x1="252" y1="38" x2="252" y2="48" stroke="#c9b48f"/><path d="M247 52 a5 5 0 1 0 8 -4 a4 4 0 1 1 -8 4" fill="#f3e3b3"/>` +
          `<rect x="170" y="84" width="120" height="44" rx="6" fill="#5b4c42"/>` +
          `<ellipse cx="225" cy="98" rx="40" ry="10" fill="#f3d9cf"/><circle cx="196" cy="94" r="8" fill="#e9c9a8"/>` +
          [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<line x1="${176 + i * 15.4}" y1="84" x2="${176 + i * 15.4}" y2="128" stroke="#d9c7a7" stroke-width="3"/>`).join('') +
          `<rect x="166" y="80" width="128" height="6" rx="3" fill="#d9c7a7"/>`
        )
      },
      // 초등: 아침 학교 운동장, 가방 멘 아이들
      elementary: {
        alt: '아침. 붉은 띠를 두른 학교 건물 앞 운동장으로 가방을 멘 아이 둘이 걸어간다.',
        svg: svg(
          `<rect width="360" height="160" fill="#dbe8ea"/>` +
          `<circle cx="318" cy="30" r="15" fill="#e8b04a"/>` +
          `<rect y="126" width="360" height="34" fill="#d6c29a"/>` +
          `<rect x="30" y="50" width="190" height="78" fill="#efe3cc"/><rect x="30" y="44" width="190" height="10" fill="#c2492f"/>` +
          `<rect x="112" y="30" width="26" height="22" fill="#efe3cc"/><circle cx="125" cy="40" r="7" fill="#fffdf8" stroke="#6f655c" stroke-width="1.5"/>` +
          `<line x1="125" y1="40" x2="125" y2="35" stroke="#2b2622" stroke-width="1.2"/><line x1="125" y1="40" x2="129" y2="40" stroke="#2b2622" stroke-width="1.2"/>` +
          windows(42, 62, 6, 2, 20, 16, 9, '#8fa3ad') +
          `<rect x="114" y="104" width="22" height="24" fill="#8a6a4f"/>` +
          `<rect x="252" y="86" width="8" height="42" fill="#8a6a4f"/><circle cx="256" cy="76" r="22" fill="#7fa36a"/><circle cx="242" cy="88" r="14" fill="#6d9259"/>` +
          `<rect x="278" y="108" width="14" height="16" rx="3" fill="#c2492f"/>` + fig(286, 146, 0.78, '#e8b04a') +
          `<rect x="312" y="110" width="13" height="15" rx="3" fill="#3f7a5a"/>` + fig(318, 146, 0.72, '#8fa3ad')
        )
      },
      // 중등: 교실, 칠판과 창, 앞을 보는 학생들의 뒷모습
      middle: {
        alt: '교실. 칠판에 공식이 적혀 있고 학생들이 나란히 앉아 앞을 본다.',
        svg: svg(
          `<rect width="360" height="160" fill="#efe6d6"/>` +
          `<rect x="30" y="18" width="200" height="72" rx="3" fill="#3f5a4a" stroke="#8a6a4f" stroke-width="5"/>` +
          `<path d="M50 40 q10 -10 20 0 t20 0 M100 36 l14 0 M107 30 l0 12 M130 38 q8 -8 16 0 M60 64 l60 0 M60 72 l40 0 M150 60 l50 0" stroke="#e7efe3" stroke-width="2" fill="none" stroke-linecap="round"/>` +
          `<rect x="262" y="16" width="76" height="76" fill="#cfe0e3" stroke="#fffdf8" stroke-width="4"/><line x1="300" y1="16" x2="300" y2="92" stroke="#fffdf8" stroke-width="3"/>` +
          `<circle cx="282" cy="46" r="13" fill="#9fc08a"/><circle cx="322" cy="58" r="10" fill="#9fc08a"/>` +
          `<rect y="132" width="360" height="28" fill="#c7ae8a"/>` +
          [60, 150, 240, 320].map((x, i) => seat(x, 132, 1.15, ['#2f4a6b', '#2f4a6b', '#2f4a6b', '#2f4a6b'][i], i === 2 ? '#3b302a' : '#2b2622')).join('') +
          [60, 150, 240, 320].map(x => `<rect x="${x - 26}" y="130" width="52" height="8" rx="2" fill="#a88762"/>`).join('')
        )
      },
      // 고등: 새벽 1시 책상, 스탠드 불빛, 쌓인 문제집, D-100 달력
      high: {
        alt: '새벽 1시. 스탠드 불빛 아래 문제집이 쌓여 있고 벽 달력에 붉은 동그라미가 쳐져 있다.',
        svg: svg(
          `<rect width="360" height="160" fill="#26303d"/>` +
          `<rect x="24" y="18" width="62" height="56" rx="3" fill="#1a212b" stroke="#5b6675" stroke-width="3"/><circle cx="40" cy="34" r="1.3" fill="#e7e1cf"/><circle cx="70" cy="50" r="1.3" fill="#e7e1cf"/><circle cx="58" cy="28" r="1" fill="#e7e1cf"/>` +
          `<circle cx="140" cy="36" r="15" fill="#e9e1d3"/><line x1="140" y1="36" x2="140" y2="26" stroke="#2b2622" stroke-width="2"/><line x1="140" y1="36" x2="145" y2="39" stroke="#2b2622" stroke-width="2"/>` +
          `<rect x="300" y="20" width="38" height="44" fill="#e9e1d3"/><rect x="300" y="20" width="38" height="10" fill="#c2492f"/><circle cx="319" cy="46" r="9" fill="none" stroke="#c2492f" stroke-width="2"/>` +
          `<polygon points="246,56 206,120 300,120" fill="#f3d98a" opacity=".28"/>` +
          `<line x1="262" y1="118" x2="254" y2="76" stroke="#8fa3ad" stroke-width="4"/><line x1="254" y1="76" x2="244" y2="58" stroke="#8fa3ad" stroke-width="4"/><path d="M232 62 L256 50 L260 60 Z" fill="#8fa3ad"/>` +
          `<rect y="118" width="360" height="42" fill="#6b5444"/>` +
          `<rect x="40" y="104" width="54" height="7" fill="#c2492f"/><rect x="44" y="97" width="50" height="7" fill="#e8b04a"/><rect x="38" y="90" width="52" height="7" fill="#8fa3ad"/><rect x="46" y="83" width="44" height="7" fill="#efe3cc"/><rect x="42" y="111" width="56" height="7" fill="#3f7a5a"/>` +
          `<rect x="200" y="112" width="60" height="6" fill="#fffdf8" transform="rotate(-4 230 115)"/>` +
          `<rect x="300" y="102" width="14" height="16" rx="2" fill="#e9e1d3"/><path d="M314 106 q7 0 7 5 t-7 5" fill="none" stroke="#e9e1d3" stroke-width="2"/>` +
          seat(170, 122, 1.45, '#3b5a7a', '#2b2622')
        )
      },
      // 청년: 해 뜨는 도시, 옥탑방, 캐리어를 끈 사람
      youth: {
        alt: '해가 뜨는 도시. 옥탑방 앞에서 한 사람이 캐리어를 끌고 출발한다.',
        svg: svg(
          `<defs><linearGradient id="artYouth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e2c8"/><stop offset="1" stop-color="#f3c9b4"/></linearGradient></defs>` +
          `<rect width="360" height="160" fill="url(#artYouth)"/>` +
          `<circle cx="292" cy="96" r="26" fill="#ee9a6e"/>` +
          `<rect x="0" y="60" width="34" height="70" fill="#9aa9b0"/><rect x="38" y="40" width="40" height="90" fill="#8a9aa3"/><rect x="82" y="72" width="30" height="58" fill="#a5b2b8"/>` +
          `<rect x="200" y="50" width="36" height="80" fill="#8a9aa3"/><rect x="240" y="78" width="28" height="52" fill="#9aa9b0"/><rect x="318" y="62" width="42" height="68" fill="#8a9aa3"/>` +
          windows(44, 48, 3, 6, 6, 6, 6, ['#f3e3b3', '#7d8c94']) + windows(206, 58, 3, 5, 6, 6, 6, ['#7d8c94', '#f3e3b3']) +
          `<rect y="122" width="360" height="38" fill="#b9a58a"/><rect y="118" width="360" height="6" fill="#a58f72"/>` +
          `<rect x="118" y="78" width="76" height="44" fill="#efe3cc"/><path d="M112 80 L156 62 L200 80 Z" fill="#3f7a5a"/><rect x="134" y="92" width="16" height="30" fill="#8a6a4f"/><rect x="162" y="92" width="20" height="14" fill="#8fa3ad"/>` +
          `<line x1="196" y1="98" x2="230" y2="98" stroke="#6f655c" stroke-width="1.5"/><rect x="204" y="98" width="7" height="12" fill="#c2492f"/><rect x="216" y="98" width="7" height="10" fill="#fffdf8"/>` +
          fig(256, 150, 0.95, '#3f7a5a') +
          `<line x1="266" y1="126" x2="276" y2="122" stroke="#4a4038" stroke-width="2"/><rect x="272" y="122" width="20" height="26" rx="4" fill="#c2492f"/><circle cx="276" cy="150" r="2.5" fill="#4a4038"/><circle cx="288" cy="150" r="2.5" fill="#4a4038"/>`
        )
      },
      // 30대: 해 질 녘 사무실, 모니터 앞의 뒷모습
      thirties: {
        alt: '해 질 녘 사무실. 창밖으로 빌딩이 붉게 물들고 한 사람이 아직 모니터 앞에 앉아 있다.',
        svg: svg(
          `<rect width="360" height="160" fill="#e9e1d3"/>` +
          `<rect x="20" y="14" width="214" height="96" fill="#eab48c"/>` +
          `<rect x="30" y="58" width="30" height="52" fill="#b67d63"/><rect x="64" y="40" width="36" height="70" fill="#a56f58"/><rect x="104" y="66" width="26" height="44" fill="#b67d63"/><rect x="134" y="48" width="40" height="62" fill="#a56f58"/><rect x="178" y="70" width="50" height="40" fill="#b67d63"/>` +
          windows(70, 48, 3, 5, 6, 6, 5, '#f3d98a') + windows(140, 56, 3, 4, 7, 6, 5, ['#f3d98a', '#94604c']) +
          `<rect x="20" y="14" width="214" height="96" fill="none" stroke="#fffdf8" stroke-width="5"/><line x1="127" y1="14" x2="127" y2="110" stroke="#fffdf8" stroke-width="4"/>` +
          `<circle cx="300" cy="34" r="14" fill="#fffdf8" stroke="#6f655c" stroke-width="2"/><line x1="300" y1="34" x2="300" y2="25" stroke="#2b2622" stroke-width="2"/><line x1="300" y1="34" x2="308" y2="36" stroke="#2b2622" stroke-width="2"/>` +
          `<rect y="122" width="360" height="38" fill="#b9a58a"/>` +
          `<rect x="200" y="70" width="84" height="52" rx="4" fill="#2b2622"/><rect x="205" y="75" width="74" height="40" fill="#cfe0e3"/><rect x="236" y="122" width="12" height="4" fill="#2b2622"/>` +
          `<rect x="212" y="82" width="40" height="4" fill="#8fa3ad"/><rect x="212" y="90" width="56" height="4" fill="#8fa3ad"/><rect x="212" y="98" width="30" height="4" fill="#c2492f"/>` +
          `<rect x="300" y="108" width="12" height="14" rx="2" fill="#fffdf8"/><path d="M312 111 q6 0 6 4 t-6 4" fill="none" stroke="#fffdf8" stroke-width="2"/>` +
          `<rect x="326" y="104" width="16" height="18" fill="#c2492f"/><circle cx="334" cy="96" r="10" fill="#6d9259"/>` +
          seat(160, 140, 1.4, '#4a5a6a')
        )
      },
      // 중년: 저녁, 불 켜진 아파트와 가로등, 집으로 걷는 사람
      midlife: {
        alt: '저녁. 불 켜진 아파트 창들 아래, 가로등 길을 따라 한 사람이 가방을 들고 집으로 걷는다.',
        svg: svg(
          `<defs><linearGradient id="artMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f3a55"/><stop offset="1" stop-color="#6c6a86"/></linearGradient></defs>` +
          `<rect width="360" height="160" fill="url(#artMid)"/>` +
          `<rect x="20" y="30" width="80" height="104" fill="#3c4258"/><rect x="110" y="48" width="70" height="86" fill="#454b62"/><rect x="250" y="24" width="90" height="110" fill="#3c4258"/>` +
          windows(28, 38, 5, 8, 9, 7, 5, ['#f3d98a', '#2b3146', '#f3d98a', '#e8b04a']) +
          windows(118, 56, 4, 6, 9, 7, 6, ['#2b3146', '#f3d98a', '#e8b04a']) +
          windows(258, 32, 6, 8, 8, 7, 6, ['#f3d98a', '#2b3146', '#e8b04a', '#2b3146']) +
          `<rect y="134" width="360" height="26" fill="#3a3632"/><rect y="132" width="360" height="4" fill="#57524b"/>` +
          `<circle cx="214" cy="60" r="30" fill="#f3d98a" opacity=".18"/><rect x="211" y="58" width="5" height="76" fill="#57524b"/><rect x="204" y="54" width="20" height="7" rx="3" fill="#57524b"/><circle cx="214" cy="62" r="4" fill="#f3e3b3"/>` +
          `<ellipse cx="214" cy="136" rx="26" ry="4" fill="#f3d98a" opacity=".2"/>` +
          fig(170, 150, 1, '#6f655c', '#d8b898') +
          `<rect x="178" y="122" width="14" height="11" rx="2" fill="#8a6a4f"/>`
        )
      },
      // 노년: 가을 공원 벤치, 지팡이
      senior: {
        alt: '가을 공원. 붉게 물든 나무 아래 벤치에 지팡이를 곁에 둔 사람이 앉아 있다.',
        svg: svg(
          `<rect width="360" height="160" fill="#f3e7d3"/>` +
          `<rect y="124" width="360" height="36" fill="#d8c49c"/><path d="M0 140 Q180 120 360 142 L360 160 L0 160 Z" fill="#c9b48a"/>` +
          `<rect x="86" y="54" width="12" height="74" fill="#8a6a4f"/>` +
          `<circle cx="92" cy="44" r="34" fill="#d98b4a"/><circle cx="62" cy="58" r="22" fill="#c2492f"/><circle cx="124" cy="56" r="24" fill="#e8b04a"/><circle cx="96" cy="20" r="18" fill="#e8a04a"/>` +
          [[160, 40], [190, 70], [230, 30], [140, 96], [280, 60], [210, 104], [320, 90]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2" fill="${i % 2 ? '#c2492f' : '#d98b4a'}" transform="rotate(${i * 40} ${x} ${y})"/>`).join('') +
          `<rect x="180" y="104" width="100" height="6" rx="2" fill="#8a6a4f"/><rect x="180" y="92" width="100" height="5" rx="2" fill="#8a6a4f"/>` +
          `<rect x="186" y="110" width="5" height="22" fill="#6b5444"/><rect x="270" y="110" width="5" height="22" fill="#6b5444"/>` +
          seat(226, 106, 1.25, '#7a8a6a', '#dcc2a4') +
          `<path d="M217.2 68.5 a8.8 8.8 0 0 1 17.6 0 Z" fill="#ece6da"/>` +
          `<path d="M250 132 L246 92 q0 -6 6 -6" fill="none" stroke="#6b5444" stroke-width="3" stroke-linecap="round"/>`
        )
      },
      // 황혼: 노을 진 바다, 언덕에 앉은 사람과 새
      twilight: {
        alt: '노을. 낮게 걸린 해가 바다를 물들이고, 언덕에 앉은 사람이 그 빛을 오래 바라본다.',
        svg: svg(
          `<defs><linearGradient id="artTw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c6a0"/><stop offset="1" stop-color="#f6e4c8"/></linearGradient></defs>` +
          `<rect width="360" height="160" fill="url(#artTw)"/>` +
          `<circle cx="220" cy="100" r="30" fill="#e88a5a"/>` +
          `<rect y="100" width="360" height="60" fill="#9aaab0"/>` +
          `<rect x="190" y="108" width="60" height="3" rx="1.5" fill="#f3c6a0"/><rect x="200" y="116" width="40" height="3" rx="1.5" fill="#f3c6a0"/><rect x="210" y="124" width="22" height="3" rx="1.5" fill="#f3c6a0"/>` +
          `<path d="M150 46 q6 -6 12 0 q6 -6 12 0" fill="none" stroke="#6f655c" stroke-width="2"/><path d="M182 32 q5 -5 10 0 q5 -5 10 0" fill="none" stroke="#6f655c" stroke-width="2"/>` +
          `<path d="M0 118 Q70 100 150 124 L150 160 L0 160 Z" fill="#7a8f6a"/>` +
          seat(78, 114, 1.15, '#c2492f', '#dcc2a4') +
          `<path d="M69.9 79.5 a8.1 8.1 0 0 1 16.2 0 Z" fill="#ece6da"/>`
        )
      }
    },

    // ── 인생 창 (v0.53): 늘 위에 떠 있는 움직이는 장면. 360×120, 움직임은 css/style.css 의 .sc-* 클래스 ──
    // 해·달·하늘은 --cycle(하루), 나머지는 --spd(배속) 에 맞춰 움직인다. 없는 시기는 위 periods 그림을 쓴다.
    // stages 가 있으면 나이(to 세까지)에 따라 장면이 바뀐다 (v0.54).
    text: { toggle: '🖼️', toggleLabel: '그림 창 접기/펴기', endingAlt: { plateCompany: '대표이사', plateRetire: '퇴임', plateReserve: '예비역 {rank}', lonely: '불이 꺼진 늦은 밤의 대표이사실. 넓은 책상 앞에 혼자 앉아 있다.' }, officeAlt: { company: '{plate} 명패가 놓인 임원실. 높은 층 창밖으로 빌딩 숲이 보이고, 벽 화면에 실적 그래프가 오른다.', military: '{plate} 명패가 놓인 지휘관실. 베레모를 쓴 전투복 차림으로 작전 지도와 부대기 앞에 앉아 있다.', police: '{plate} 명패가 놓인 집무실. 정모를 쓴 근무복 차림, 벽에는 관할 지도와 CCTV 상황판, 경찰기와 태극기.', public: '{plate} 명패가 놓인 집무실. 청렴 액자와 법령집 책장 앞, 결재 서류가 쌓인 책상에서 일한다.' } },
    // 계급장 (v0.61): 칭호의 insignia → 작은 SVG. 실제 규정 도안이 아니라 모양만 단순하게 옮긴 그림이다.
    insignia: function (ins) {
      const SIL = '#c9ced6', GOLD = '#d4a43a', EDGE = '#6b7380';
      const star = (cx, cy, r) => {
        let p = '';
        for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; p += (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1) + ' '; }
        return `<polygon points="${p}" fill="${SIL}" stroke="${EDGE}" stroke-width="0.8"/>`;
      };
      // 무궁화: 꽃잎 5장 + 가운데 (taegeuk 이면 가운데를 태극으로)
      const flower = (cx, cy, r, c, taegeuk) => {
        let o = '';
        for (let i = 0; i < 5; i++) { const a = Math.PI * 2 / 5 * i - Math.PI / 2; o += `<circle cx="${(cx + r * 0.55 * Math.cos(a)).toFixed(1)}" cy="${(cy + r * 0.55 * Math.sin(a)).toFixed(1)}" r="${(r * 0.45).toFixed(1)}" fill="${c}" stroke="${EDGE}" stroke-width="0.6"/>`; }
        return o + (taegeuk
          ? `<circle cx="${cx}" cy="${cy}" r="${r * 0.32}" fill="#c0392b"/><path d="M${cx - r * 0.32} ${cy}a${r * 0.32} ${r * 0.32} 0 0 0 ${r * 0.64} 0z" fill="#2c5aa0"/>`
          : `<circle cx="${cx}" cy="${cy}" r="${r * 0.28}" fill="#fff" stroke="${EDGE}" stroke-width="0.6"/>`);
      };
      const row = (n, w, draw) => { let o = ''; const x0 = 50 - (n - 1) * w / 2; for (let i = 0; i < n; i++) o += draw(x0 + i * w); return o; };
      let body = '';
      if (ins.kind === 'diamond') body = row(ins.n, 20, x => `<polygon points="${x},6 ${x + 7},16 ${x},26 ${x - 7},16" fill="${SIL}" stroke="${EDGE}" stroke-width="0.8"/>`);
      else if (ins.kind === 'flower') body = row(ins.n, 22, x => flower(x, 16, 10, SIL));
      else if (ins.kind === 'star') body = row(ins.n, 22, x => star(x, 16, 11));
      else if (ins.kind === 'police') body = row(ins.n, 20, x => flower(x, 16, 9, GOLD, true));
      else if (ins.kind === 'police5') {
        // 태극무궁화: 가운데 무궁화 둘레에 작은 무궁화 5개
        for (let i = 0; i < 5; i++) { const a = Math.PI * 2 / 5 * i - Math.PI / 2; body += flower(50 + 11 * Math.cos(a), 16 + 11 * Math.sin(a), 5, GOLD); }
        body += flower(50, 16, 7, GOLD, true);
      } else if (ins.kind === 'chevron') {
        // 부사관: 무궁화 받침(잎) 위에 V자 갈매기, 원사는 위에 무궁화
        body = `<path d="M34 29q16 -6 32 0" fill="none" stroke="#5b8a3a" stroke-width="3" stroke-linecap="round"/>`;
        for (let i = 0; i < ins.n; i++) { const y = 24 - i * 5; body += `<polyline points="38,${y - 6} 50,${y} 62,${y - 6}" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/>`; }
        if (ins.top) body += flower(50, 4, 4, GOLD);
      } else if (ins.kind === 'plate') {
        body = `<rect x="22" y="7" width="56" height="20" rx="2" fill="#7a5532"/><rect x="25" y="10" width="50" height="14" rx="1" fill="#e9d9b8"/><text x="50" y="21" text-anchor="middle" font-size="10" font-weight="700" fill="#3b2a18">${ins.label}</text>`;
      }
      return `<svg class="insignia" viewBox="0 0 100 32" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
    },
    // 하는 일별 인생 창 (v0.68): 20~59세에 일이 있으면 시기 장면 대신 일터를 보여 준다. 회사원은 시기 장면(사무실)을 그대로 쓴다.
    // jobOf 는 지금 상태에서 장면 이름을 고른다 (군 복무 중이면 부대). 그림은 모두 직접 그린 SVG, 사람은 얼굴 없는 실루엣.
    // v0.95 엔딩 그림: 그 인생에 맞는 장면 하나. 맞는 그림이 있으면 다시 쓰고(일터·집·시기), 없으면 새로 그린 것.
    // 영아·아동 사망 엔딩(quiet)은 그림을 두지 않는다. 돌려주는 값 { svg, alt } 또는 null
    endingScene: function (id, s, housing) {
      const A = window.GAME_DATA.art, T = A.text.endingAlt;
      const job = k => A.jobScenes[k], per = k => A.periods[k];
      const own = A.endings[id];
      if (own) return own;
      const pick = {
        stage_star: job('music'), arena_name: job(sportScene(s && s.flags && s.flags.sport, 'star')), canvas_time: job('art'), last_game: job('esports'),
        white_coat: job(LifeSimMed(s && (s.job && s.job.kind === 'medical' ? s.job.profession : medProf(s)))), song_goes_on: job('music_lesson'), chalk: job(s && s.flags && s.flags.publicCareer === 'teacherSec' ? 'teacher_sec' : 'teacher_elem'),
        endless_exam: per('high'), endured: job('survival'), quiet_wealth: per('twilight'), default: per('senior')
      }[id];
      // v1.66: 가장 오래 한 일의 엔딩은 그 일터 그림으로 (배우 촬영장, 다니던 회사 …)
      const work = { credits: 'screen', on_air: 'voice', bench: 'bench', pencil: 'draw', shutter: 'shop', name_tag: 'company', song_goes_on: 'music' }[id];
      if (work && s && s.lifeJob && s.flags.lifeWork === work) return job(A.jobOf({ age: s.age, job: s.lifeJob, flags: { sport: s.flags.sport } }));
      if (pick) return pick.stages ? pick.stages[pick.stages.length - 1] : pick;
      if (id === 'exec_room') return { svg: A.office('company', T.plateCompany), alt: A.text.officeAlt.company.replace('{plate}', T.plateCompany) };
      // 성공했지만 혼자: 같은 임원실, 불 꺼진 밤
      if (id === 'lonely_success') return { svg: A.office('company', T.plateCompany).replace('</svg>', '<rect width="360" height="120" fill="#141c2c" opacity=".55"/></svg>'), alt: T.lonely };
      if (id === 'uniform') {
        const br = s.flags && s.flags.publicCareer, style = br === 'police' ? 'police' : br === 'civil' ? 'public' : 'military';
        // 군인은 퇴임이 아니라 전역: 명패에 '예비역 + 마지막 계급' (복무 중에 생을 마쳤으면 계급만) (v1.52)
        let plate = T.plateRetire;
        const B = window.GAME_DATA.public.branches[br];
        const rank = style === 'military' && B && B.ranks.find(r => r.id === s.flags['rank_' + br]);
        if (rank) plate = s.job && s.job.kind === 'public' ? rank.name : T.plateReserve.replace('{rank}', rank.name);
        return { svg: A.office(style, plate), alt: A.text.officeAlt[style].replace('{plate}', plate) };
      }
      if ((id === 'warm_family' || id === 'ordinary_happy') && A.home) {
        const h = A.home(A.homeOf(s, housing || 'own'));
        return { svg: svg120('<rect width="360" height="120" fill="#2a3550"/>' + h.svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')), alt: h.alt };
      }
      return null;
    },
    // 엔딩 전용으로 새로 그린 장면 (v0.95)
    endings: {
      // 불꽃처럼: 밤 도시 위로 마지막 불꽃놀이
      blaze: {
        alt: '밤의 도시 위로 큰 불꽃이 터지고, 옥상 난간에 한 사람이 서서 올려다본다.',
        svg: svg120('<rect width="360" height="120" fill="#1c2238"/>' +
          [[70, 30, '#f0b048'], [180, 22, '#e2604a'], [290, 34, '#f3d98a']].map(([x, y, c]) => Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return '<line x1="' + x + '" y1="' + y + '" x2="' + (x + Math.cos(a) * 18).toFixed(1) + '" y2="' + (y + Math.sin(a) * 18).toFixed(1) + '" stroke="' + c + '" stroke-width="2" stroke-linecap="round"/>'; }).join('') + '<circle cx="' + x + '" cy="' + y + '" r="3" fill="' + c + '"/>').join('') +
          Array.from({ length: 10 }, (_, i) => '<rect x="' + (i * 38) + '" y="' + (70 - (i * 37 % 25)) + '" width="34" height="' + (50 + (i * 37 % 25)) + '" fill="#2b3350"/>').join('') +
          Array.from({ length: 24 }, (_, i) => '<rect x="' + (8 + (i * 47) % 350) + '" y="' + (80 + (i * 13) % 30) + '" width="4" height="5" fill="#f3d98a" opacity=".7"/>').join('') +
          '<rect x="140" y="98" width="80" height="22" fill="#141c2c"/><rect x="140" y="96" width="80" height="3" fill="#57524b"/>' + fig(182, 96, 0.8, '#c2492f'))
      },
      // 늦게 핀 꽃: 창가 화분에 핀 꽃 한 송이와 물뿌리개
      late_bloom: {
        alt: '아침 햇살이 드는 창가, 오래 기른 화분에 꽃 한 송이가 피었다. 옆에는 물뿌리개.',
        svg: svg120('<rect width="360" height="120" fill="#f6ead8"/><rect x="110" y="10" width="140" height="78" fill="#cfe7f0" stroke="#fffdf8" stroke-width="5"/><line x1="180" y1="10" x2="180" y2="88" stroke="#fffdf8" stroke-width="4"/>' +
          '<circle cx="225" cy="32" r="12" fill="#f6c453"/><path d="M110 10 L250 88" stroke="#fff6cf" stroke-width="30" opacity=".25"/>' +
          '<rect x="90" y="88" width="180" height="8" fill="#b0855e"/><rect y="96" width="360" height="24" fill="#e6d3b8"/>' +
          '<path d="M164 88 l-4 -22 h40 l-4 22 z" fill="#c2492f"/><path d="M180 66 q-2 -18 0 -30" stroke="#4f8a5b" stroke-width="3" fill="none"/>' +
          '<path d="M180 52 q-14 -4 -16 -12 q12 0 16 10 z M180 58 q14 -4 16 -12 q-12 0 -16 10 z" fill="#5a9a62"/>' +
          Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return '<ellipse cx="' + (180 + Math.cos(a) * 7).toFixed(1) + '" cy="' + (30 + Math.sin(a) * 7).toFixed(1) + '" rx="6" ry="4" transform="rotate(' + (i * 60) + ' ' + (180 + Math.cos(a) * 7).toFixed(1) + ' ' + (30 + Math.sin(a) * 7).toFixed(1) + ')" fill="#e98aa6"/>'; }).join('') + '<circle cx="180" cy="30" r="4" fill="#f6c453"/>' +
          '<path d="M222 88 v-14 h22 v14 z" fill="#6aa0b8"/><path d="M244 78 l14 -8" stroke="#6aa0b8" stroke-width="3"/><path d="M222 78 q-8 0 -6 -8" stroke="#6aa0b8" stroke-width="2" fill="none"/>')
      },
      // 개천에서 난 용: 작은 개천 위로 구름 같은 용이 솟아오른다
      dragon: {
        alt: '작은 개천과 돌다리 위로, 구름을 닮은 용 한 마리가 해를 향해 솟아오른다.',
        svg: svg120('<rect width="360" height="120" fill="#cfe7f0"/><circle cx="300" cy="26" r="14" fill="#f6c453"/>' +
          '<path d="M0 92 q60 -10 120 0 t120 0 t120 0 v28 h-360 z" fill="#8fbf7a"/><path d="M0 104 q90 -10 180 0 t180 0 v16 h-360 z" fill="#6aa0b8"/><path d="M20 108 h30 M120 110 h40 M240 107 h30" stroke="#cfe7f0" stroke-width="2"/>' +
          '<path d="M150 104 q20 -14 40 0" stroke="#8a8a8a" stroke-width="6" fill="none"/>' +
          '<path d="M70 96 C90 60 140 90 160 60 S220 30 250 40 S290 30 286 20" stroke="#4f8a5b" stroke-width="9" fill="none" stroke-linecap="round"/>' +
          '<path d="M70 96 C90 60 140 90 160 60 S220 30 250 40 S290 30 286 20" stroke="#8fd19e" stroke-width="3" fill="none" stroke-dasharray="4 6"/>' +
          '<circle cx="287" cy="19" r="7" fill="#4f8a5b"/><circle cx="290" cy="17" r="1.5" fill="#fffdf8"/><path d="M283 13 l-4 -8 M289 12 l2 -9" stroke="#c9a23a" stroke-width="2"/>' +
          '<ellipse cx="120" cy="62" rx="22" ry="7" fill="#fffdf8" opacity=".8"/><ellipse cx="220" cy="54" rx="18" ry="6" fill="#fffdf8" opacity=".8"/>')
      },
      // 시대의 아이콘: 조명 아래 트로피와 꽃가루
      icon: {
        alt: '어두운 무대 한가운데 조명이 비추고, 단상 위 트로피 옆에 한 사람이 서 있다. 꽃가루가 흩날린다.',
        svg: svg120('<rect width="360" height="120" fill="#241c30"/><path d="M150 0 h60 l40 120 h-140 z" fill="#fff6cf" opacity=".14"/>' +
          '<rect x="140" y="92" width="80" height="28" fill="#4a3f5e"/><rect x="140" y="92" width="80" height="4" fill="#c9a23a"/>' +
          '<path d="M196 70 h16 v6 q0 10 -8 12 v4 h5 v3 h-14 v-3 h5 v-4 q-8 -2 -8 -12 z" fill="#e8c45a"/>' + fig(166, 92, 0.85, '#3f6f8f') +
          Array.from({ length: 26 }, (_, i) => '<rect x="' + ((i * 53) % 350) + '" y="' + ((i * 29) % 80) + '" width="4" height="2" transform="rotate(' + (i * 37 % 90) + ' ' + ((i * 53) % 350) + ' ' + ((i * 29) % 80) + ')" fill="' + ['#e2604a', '#f3d98a', '#8fd19e', '#7fb3e0'][i % 4] + '"/>').join(''))
      },
      // 아무도 모르는 마지막: 달빛이 드는 조용한 방, 책상 위 달력과 찻잔 (사람은 그리지 않는다)
      unknown_end: {
        alt: '달빛이 드는 조용한 방. 책상 위에 달력과 식은 찻잔, 창가에 작은 화분이 있다.',
        svg: svg120('<rect width="360" height="120" fill="#2a3044"/><rect x="200" y="14" width="80" height="60" fill="#3f4a6a" stroke="#4a4258" stroke-width="4"/><circle cx="252" cy="34" r="9" fill="#f3e3b3"/>' +
          '<path d="M200 74 L150 120 H230 L280 74 Z" fill="#f3e3b3" opacity=".08"/>' +
          '<rect x="60" y="78" width="120" height="6" fill="#6f5a48"/><rect x="66" y="84" width="5" height="30" fill="#6f5a48"/><rect x="169" y="84" width="5" height="30" fill="#6f5a48"/>' +
          '<rect x="80" y="52" width="30" height="26" fill="#e6e1d6"/><rect x="80" y="52" width="30" height="6" fill="#a0574a"/><circle cx="98" cy="68" r="4" fill="none" stroke="#c2492f" stroke-width="1.2"/>' +
          '<rect x="134" y="68" width="12" height="10" rx="2" fill="#d9dde2"/><path d="M146 71 q5 0 4 4 q-1 2 -4 2" stroke="#d9dde2" stroke-width="1.5" fill="none"/>' +
          '<path d="M262 74 l-3 -10 h14 l-3 10 z" fill="#8a6a4f"/><path d="M266 64 q-4 -8 0 -12 q4 4 0 12 z" fill="#4f8a5b"/>' +
          '<rect y="114" width="360" height="6" fill="#20263a"/>')
      }
    },
    jobOf: function (s) {
      if (s.flags && s.flags.inService) return 'military';
      const j = s.job;
      if (!j) return studyScene(s);   // v1.34: 직업이 없으면 대학생·시험 준비생인지 본다
      if (j.kind === 'public') return j.branch === 'police' ? 'police' : j.branch === 'civil' ? 'civil' : j.branch === 'teacher' ? 'teacher_elem' : j.branch === 'teacherSec' ? 'teacher_sec' : 'military';   // 교사는 교실 — 칠판이 초등·중고등 다르다 (v1.10)
      if (j.kind === 'pro' && j.field === 'sports') return sportScene(s.flags && s.flags.sport, j.stage);   // v1.29: 종목·단계마다
      if (j.kind === 'pro' && j.field === 'art') return { star: 'art_gallery', illustrator: 'art_illust', designer: 'art_design', teacher: 'art_teacher', webtoon: 'art_webtoon' }[j.stage] || 'art';   // v1.32
      if (j.kind === 'pro' && j.field === 'esports') return { coach: 'esports_coach', manager: 'esports_coach', streamer: 'esports_stream', caster: 'esports_caster' }[j.stage] || 'esports';
      if (j.kind === 'pro') return null;
      if (j.kind === 'music') return { trainee: 'music_trainee', trainer: 'music_lesson', teacher: 'music_lesson', academy: 'music_lesson', composer: 'music_composer', creator: 'music_creator', actor: 'music_set', broadcaster: 'music_onair' }[j.stage] || 'music';   // v0.80·v0.83 (솔로는 무대)
      if (j.kind === 'company') return companyScene(j);   // v1.30: 규모·직무·업종마다
      if (j.kind === 'medical') return LifeSimMed(j.profession);   // v1.28: 치과·한의원·약국·동물병원 (의사는 병실)
      if (j.kind === 'business') return { stall: 'biz_stall', shop: 'biz_shop', shop2: 'biz_shop2', franchise: 'biz_franchise', startup: 'biz_startup', growth: 'biz_growth', listed: 'biz_listed' }[j.stage] || 'biz_shop';   // v1.31: 단계마다
      if (j.kind === 'survival') return survivalScene(s);   // v1.33
      return null;
    },
    // ── 저녁의 집 (v0.77): 20세부터 하루 주기의 밤(60~90%)에 일터 대신 보이는 장면 ──
    // homeOf 는 지금 상태에서 그릴 것만 고른다 (그림과 따로 두어 테스트한다). housing 은 LifeSim.housingNow 값.
    homeOf: function (s, housing) {
      const f = s.family || {}, o = s.owned || {};
      const kids = f.children || [];
      const h = {
        housing: housing,
        view: housing === 'own' && o.home && o.home.id === 'apt_local' ? 'local' : housing === 'monthly' || housing === 'parents' || (housing === 'own' && o.home && o.home.id === 'villa') ? 'villa' : 'city',
        me: s.age,
        spouse: f.spouse ? f.spouse.age : null,
        kids: kids.map(c => c.age).filter(a => a < 30).slice(0, 3),   // 서른이 넘으면 따로 산다 (게임 단순화)
        grown: kids.filter(c => c.age >= 30).length,
        parents: housing === 'parents' ? ['father', 'mother'].filter(k => f[k] && f[k].alive && !f[k].apart).map(k => f[k].age) : [],
        pets: (o.pets || []).map(p => p.type).slice(0, 2),
        car: (o.items || []).filter(x => /^car_/.test(x.id)).map(x => x.id).pop() || null
      };
      // 다시 그릴지 정하는 열쇠: 아이는 나이 단계, 어른은 흰머리(60세) 여부만 본다
      h.key = [housing, h.view, h.me >= 60, h.spouse === null ? '-' : h.spouse >= 60, h.kids.map(kidStage).join(''), h.grown,
        h.parents.map(a => a >= 60).join(''), h.pets.join(''), h.car].join('|');
      return h;
    },
    home: function (h) {
      const T = this.homeText;
      const L = HOME_LAYOUT[h.housing] || HOME_LAYOUT.monthly;
      let people = '';
      h.parents.forEach((a, i) => { people += sitter(L.parents[i], L.seatY, 0.8, i ? '#b5654a' : '#6f7a5a', a); });
      const adults = L.me;
      people += sitter(h.spouse === null ? adults[2] : adults[0], L.seatY, 0.8, '#3f6f8f', h.me);
      if (h.spouse !== null) people += sitter(adults[1], L.seatY, 0.8, '#a0574a', h.spouse);
      let floor = '';
      h.kids.forEach((a, i) => { floor += kid(L.kids[i], 113, kidStage(a), ['#e8b04a', '#3f7a5a', '#8a6aa0'][i]); });
      const dogs = h.pets.filter(p => p === 'dog').length, cats = h.pets.filter(p => p === 'cat').length;
      for (let i = 0; i < dogs; i++) floor += dog(L.dog[i], 115, i ? '#6f5a48' : '#c89a62');
      let catSvg = '';
      for (let i = 0; i < cats; i++) catSvg += cat(L.cat[i][0], L.cat[i][1], i ? '#e0a060' : '#5f5a56');
      const frame = h.grown ? photo(L.photo, h.grown) : '';
      const svg = svg120(L.room(h.view) + frame + people + L.front + floor + catSvg + homeOutside(h.car) + '<rect width="360" height="120" fill="#141c2c" opacity=".12"/>');
      // 설명 글 (스크린 리더)
      const who = [T.me];
      if (h.parents.length) who.push(T.parents[h.parents.length - 1]);
      if (h.spouse !== null) who.push(T.spouse);
      h.kids.forEach(a => who.push(T.kid[kidStage(a)]));
      const pets = h.pets.map(p => T.pet[p]);
      const alt = T.alt.replace('{place}', T.place[h.housing] || T.place.monthly)
        .replace('{who}', who.length > 1 ? T.together.replace('{list}', who.join(', ')) : T.alone)
        .replace('{pets}', pets.length ? ' ' + T.pets.replace('{list}', pets.join(', ')) : '')
        .replace('{car}', h.car && carData(h.car) ? ' ' + T.car.replace('{name}', carData(h.car).name) : '')
        .replace('{grown}', h.grown ? ' ' + T.grown : '');
      return { svg: svg, alt: alt };
    },
    homeText: {
      alt: '저녁, {place}. {who}{pets}{grown}{car}',
      place: { parents: '부모님 집 거실', monthly: '작은 월셋방', jeonse: '전셋집 거실', own: '내 집 거실' },
      me: '나', spouse: '배우자', parents: ['어머니나 아버지', '부모님'],
      kid: ['아기', '어린 아이', '초등학생 아이', '십대 아이', '다 큰 아이'],
      together: '{list}가 함께 있다.', alone: '혼자 보내는 조용한 저녁.',
      pet: { dog: '강아지', cat: '고양이' }, pets: '{list}도 곁에 있다.',
      grown: '벽에는 따로 사는 자식의 가족사진.',
      car: '집 앞에 {name} 한 대가 서 있다.'
    },
    // 개인실 (v0.69): 계급·직급 data 에 office: true 가 있으면 일터 대신 이 방. plate 는 명패 글자 (계급·직급 데이터의 plate).
    // style: company(회사) · public(공무원) · police(경찰) · military(군)
    office: function (style, plate, badge) {
      // 태극기 (깃대 x)
      const taeguk = x => '<rect x="' + x + '" y="20" width="2.5" height="80" fill="#8a6a4f"/><circle cx="' + (x + 1.2) + '" cy="19" r="2" fill="#c9a23a"/>' + taegukgi(x + 2.5, 22, 30);
      // 기관 깃발 (경찰기·부대기): 바탕색, 가운데 표식, 금술
      const unitFlag = (x, bg, mark) => '<rect x="' + x + '" y="20" width="2.5" height="80" fill="#8a6a4f"/><circle cx="' + (x + 1.2) + '" cy="19" r="2" fill="#c9a23a"/><g class="sc-flag"><rect x="' + (x + 2.5) + '" y="22" width="26" height="17" fill="' + bg + '"/>' + mark + '<path d="M' + (x + 2.5) + ' 39 h26" stroke="#e8c45a" stroke-width="2" stroke-dasharray="1.5 1"/></g>';
      // 계급장 하나 (작게): 별·무궁화·태극무궁화·갈매기
      const mark = (k, x, y) => k === 'star' ? '<path d="M' + x + ' ' + (y - 2.4) + ' l.7 1.6 1.7 .1 -1.3 1.1 .4 1.7 -1.5 -.9 -1.5 .9 .4 -1.7 -1.3 -1.1 1.7 -.1 z" fill="#f3e3a0"/>'
        : k === 'chevron' ? '<path d="M' + (x - 2) + ' ' + (y - 1.5) + ' l2 2 2 -2" fill="none" stroke="#e8c45a" stroke-width="1"/><circle cx="' + x + '" cy="' + (y - 2.6) + '" r=".8" fill="#d9dde2"/>'
        : k === 'police5' ? '<circle cx="' + x + '" cy="' + y + '" r="1.8" fill="#e8b04a"/><circle cx="' + x + '" cy="' + y + '" r=".8" fill="#c2492f"/>'
        : k === 'police' ? '<circle cx="' + x + '" cy="' + y + '" r="1.1" fill="#e8b04a"/>'
        : '<circle cx="' + x + '" cy="' + y + '" r="1.2" fill="#e3e6ea" stroke="#8a929a" stroke-width=".4"/>';
      const marks = (k, n, cx, y, gap) => Array.from({ length: n }, (_, i) => mark(k, cx + (i - (n - 1) / 2) * gap, y)).join('');
      const b = badge || {};
      let wall, view, decor, person, desk;
      if (style === 'military') {
        wall = '#d6dccb';
        // 창밖: 산과 막사, 연병장 깃대
        view = '<path d="M20 50 L44 30 L66 46 L92 26 L130 48 L130 76 L20 76 Z" fill="#7f9a72"/><rect x="34" y="56" width="50" height="16" fill="#a9b59a"/><path d="M30 56 L59 48 L88 56 Z" fill="#5d6e55"/><rect x="20" y="72" width="110" height="4" fill="#c9b48a"/><rect x="106" y="44" width="1.5" height="28" fill="#6f655c"/><rect x="107.5" y="45" width="9" height="6" fill="#fffdf8"/>';
        // 작전 지도(등고선·화살표·핀), 부대기, 태극기
        decor = '<rect x="230" y="16" width="64" height="48" fill="#ece6c8" stroke="#5d6e45" stroke-width="2"/>' +
          '<path d="M238 50 q10 -18 24 -8 t24 -10 M240 30 q12 -6 22 2 t22 0" fill="none" stroke="#b9a27a" stroke-width="1"/><path d="M244 56 q12 -14 30 -22" fill="none" stroke="#c2492f" stroke-width="2"/><path d="M274 34 l-5 0 l3 4 z" fill="#c2492f"/>' +
          '<path d="M286 54 q-8 -6 -12 -16" fill="none" stroke="#2f5aa0" stroke-width="1.6" stroke-dasharray="3 2"/><circle cx="252" cy="26" r="1.8" fill="#c2492f"/><circle cx="282" cy="46" r="1.8" fill="#2f5aa0"/>' +
          '<rect x="234" y="70" width="56" height="16" fill="#6f655c"/><path d="M244 70 q8 -10 16 0 z" fill="#4f5a3a"/><rect x="243" y="69" width="18" height="2" fill="#3f4a2f"/>' +   // 선반 위 철모
          unitFlag(296, '#a8322a', '<circle cx="311.5" cy="30.5" r="4" fill="#e8c45a"/><path d="M309 31 l2.5 -4 2.5 4 z" fill="#a8322a"/>') + taeguk(327);
        // 디지털 무늬 전투복, 검은 베레모와 계급장
        person = seat(190, 86, 1.3, '#5d6e45') +
          '<rect x="182" y="64" width="5" height="4" fill="#3f4a2f"/><rect x="193" y="60" width="6" height="4" fill="#7f8a5a"/><rect x="188" y="74" width="6" height="4" fill="#3f4a2f"/><rect x="180" y="76" width="4" height="4" fill="#7f8a5a"/><rect x="196" y="70" width="4" height="5" fill="#3f4a2f"/>' +
          '<path d="M180 43 Q182 33 196 35 Q203 37 200 43 Z" fill="#1e1e1e"/><rect x="179" y="42" width="21" height="2.4" rx="1" fill="#2b2b2b"/>' + marks(b.kind || 'flower', b.n || 1, 186, 39.5, 3.4) +
          '<rect x="198" y="64" width="6" height="2" fill="#1e1e1e"/>';    // 가슴 이름표
        desk = '<rect x="124" y="70" width="20" height="10" rx="1" fill="#4f5a3a"/><path d="M126 70 q8 -6 16 0" fill="none" stroke="#2b2622" stroke-width="2.5"/>' +   // 군용 전화
          '<rect x="226" y="72" width="22" height="8" fill="#e9e4c8"/><rect x="228" y="70" width="18" height="2" fill="#a8322a"/>';                                   // 결재 서류 (빨간 표지)
      } else if (style === 'police') {
        wall = '#dfe4ea';
        // 창밖: 도시와 순찰차 경광등
        view = '<rect x="22" y="36" width="24" height="40" fill="#9aa9b0"/><rect x="50" y="24" width="28" height="52" fill="#8a9aa3"/><rect x="84" y="40" width="20" height="36" fill="#9aa9b0"/><rect x="108" y="30" width="22" height="46" fill="#8a9aa3"/>' +
          '<rect x="20" y="70" width="110" height="6" fill="#5a5550"/><rect x="64" y="64" width="22" height="7" rx="2" fill="#fffdf8"/><rect x="64" y="67" width="22" height="2" fill="#2f4a6b"/><rect class="sc-blinkA" x="71" y="62" width="4" height="2" fill="#d23c3c"/><rect class="sc-blinkA sc-blinkB" x="75" y="62" width="4" height="2" fill="#3c6bd2"/>';
        // 관할 지도(길·강·핀), 상황판 모니터, 경찰기, 태극기
        decor = '<rect x="230" y="16" width="64" height="40" fill="#eef1f4" stroke="#2f4a6b" stroke-width="2"/>' +
          '<path d="M232 30 h60 M232 44 h60 M248 18 v36 M270 18 v36" stroke="#c9ced4" stroke-width="2"/><path d="M232 52 q20 -10 30 -2 t32 -6" fill="none" stroke="#9fc4d6" stroke-width="3"/>' +
          '<circle cx="250" cy="28" r="1.8" fill="#c2492f"/><circle cx="276" cy="40" r="1.8" fill="#c2492f"/><circle cx="262" cy="22" r="1.8" fill="#2f5aa0"/>' +
          '<rect x="234" y="62" width="56" height="24" rx="2" fill="#2b2622"/>' + [0, 1, 2, 3].map(i => '<rect x="' + (237 + (i % 2) * 26) + '" y="' + (65 + Math.floor(i / 2) * 10) + '" width="24" height="8" fill="' + ['#4a6a80', '#3f5a6a', '#3f5a6a', '#4a6a80'][i] + '"/>').join('') +   // CCTV 상황판
          unitFlag(296, '#1f3550', '<circle cx="311.5" cy="30.5" r="4.2" fill="#e8b04a"/><circle cx="311.5" cy="30.5" r="1.8" fill="#1f3550"/>') + taeguk(327);
        // 감색 근무복, 금색 띠 정모, 어깨 계급장
        person = seat(190, 86, 1.3, '#1f3550') + '<path d="M186 56 l4 6 l4 -6 z" fill="#cfe0e3"/><path d="M188.5 58 l1.5 8 l1.5 -8 z" fill="#1f3550"/>' +
          '<path d="M181 42 Q182 32 190 32 Q198 32 199 42 Z" fill="#1f3550"/><rect x="180" y="40" width="20" height="2.6" fill="#e8b04a"/><path d="M178 43 h18 q-2 3 -10 3 z" fill="#111"/><circle cx="190" cy="36" r="2" fill="#e8b04a"/>' +
          marks(b.kind || 'police', b.n || 1, 181.5, 59, 2.6) + marks(b.kind || 'police', b.n || 1, 198.5, 59, 2.6) +
          '<rect x="194" y="68" width="5" height="3" fill="#e8b04a"/>';   // 가슴 흉장
        desk = '<rect x="128" y="66" width="7" height="14" rx="1.5" fill="#2b2622"/><rect x="130" y="60" width="1.6" height="7" fill="#2b2622"/><circle cx="131.5" cy="70" r="1.2" fill="#5fe08a"/>' +   // 무전기
          '<rect x="224" y="72" width="22" height="8" fill="#fffdf8"/><rect x="226" y="70" width="18" height="2" fill="#2f4a6b"/>';
      } else if (style === 'public') {
        wall = '#e6e2d6';
        // 창밖: 정부 청사와 가로수
        view = '<rect x="30" y="38" width="96" height="38" fill="#c9c2b4"/><rect x="26" y="34" width="104" height="6" fill="#a59d92"/>' + windows(36, 44, 8, 3, 7, 5, 4.5, '#9aa9b0') +
          '<circle cx="24" cy="62" r="7" fill="#6c8a61"/><circle cx="128" cy="60" r="8" fill="#6c8a61"/><rect x="20" y="72" width="110" height="4" fill="#b9b2a6"/>';
        // '청렴' 액자, 법령집이 꽂힌 책장, 태극기
        decor = '<rect x="234" y="14" width="58" height="28" fill="#fffdf8" stroke="#8a6a4f" stroke-width="2.5"/><text x="263" y="34" text-anchor="middle" font-size="15" font-family="serif" font-weight="700" fill="#2b2622">청렴</text><rect x="284" y="34" width="4" height="4" fill="#c2492f"/>' +
          '<rect x="232" y="48" width="62" height="40" fill="#8a6a4f"/>' + [0, 1].map(r => Array.from({ length: 8 }, (_, i) => '<rect x="' + (235 + i * 7) + '" y="' + (51 + r * 18) + '" width="6" height="15" fill="' + (r ? '#2f5aa0' : '#6f2a2a') + '"/><rect x="' + (236 + i * 7) + '" y="' + (54 + r * 18) + '" width="4" height="1.5" fill="#e8c45a"/>').join('')).join('') +
          taeguk(318);
        // 양복, 공무원증 목걸이
        person = seat(190, 86, 1.3, '#3a4658') + '<path d="M186 56 l4 6 l4 -6 z" fill="#fffdf8"/>' +
          '<path d="M184 57 L190 72 L196 57" fill="none" stroke="#2f5aa0" stroke-width="1.5"/><rect x="186.5" y="71" width="7" height="9" rx="1" fill="#fffdf8" stroke="#2f5aa0" stroke-width=".8"/><rect x="188" y="72.5" width="4" height="3" fill="#9fb4c0"/>';
        // 결재 서류 더미와 결재판
        desk = '<rect x="122" y="66" width="24" height="14" fill="#fffdf8"/><path d="M122 70 h24 M122 74 h24 M122 77 h24" stroke="#c9c2b4" stroke-width="1"/><rect x="120" y="64" width="28" height="3" fill="#6f2a2a"/>' +
          '<rect x="224" y="72" width="24" height="8" fill="#2b2622"/><rect x="226" y="73" width="20" height="5" fill="#fffdf8"/>';
      } else {
        wall = '#e3ddd2';
        // 창밖: 높은 층에서 본 유리 빌딩 숲
        view = '<rect x="22" y="22" width="22" height="54" fill="#8fb0c2"/><rect x="48" y="14" width="26" height="62" fill="#7d9cb0"/><rect x="80" y="30" width="20" height="46" fill="#8fb0c2"/><rect x="104" y="18" width="26" height="58" fill="#7d9cb0"/>' +
          windows(50, 18, 3, 8, 6, 4, 3, '#b8d0dc') + windows(106, 22, 3, 7, 6, 4, 3, '#b8d0dc');
        // 실적 그래프 화면, 감사패, 화분
        decor = '<rect x="230" y="14" width="68" height="42" rx="2" fill="#2b2622"/><rect x="233" y="17" width="62" height="36" fill="#f3f1ec"/>' +
          [14, 20, 17, 26, 30].map((h, i) => '<rect class="sc-bar" x="' + (238 + i * 11) + '" y="' + (50 - h) + '" width="7" height="' + h + '" fill="' + (i === 4 ? '#c2492f' : '#2f5aa0') + '" style="animation-delay:calc(' + (-i * 0.4) + 's / var(--spd))"/>').join('') +
          '<path d="M238 32 L252 30 L262 26 L276 22 L290 16" fill="none" stroke="#e8b04a" stroke-width="1.5"/>' +
          '<rect x="234" y="62" width="16" height="20" fill="#5a3f2a"/><rect x="237" y="65" width="10" height="10" fill="#e8c45a"/><rect x="254" y="62" width="16" height="20" fill="#5a3f2a"/><rect x="257" y="65" width="10" height="10" fill="#d9dde2"/>' +
          '<rect x="306" y="66" width="22" height="30" rx="3" fill="#b5654a"/><path d="M317 66 q-16 -18 0 -38 q16 20 0 38" fill="#5f8a52"/><path d="M317 64 q-6 -10 -14 -12 M317 60 q8 -8 14 -8" fill="none" stroke="#3f6a3a" stroke-width="2"/>';
        // 양복과 붉은 넥타이
        person = seat(190, 86, 1.3, '#2f3a4a') + '<rect x="186" y="56" width="8" height="10" fill="#fffdf8"/><path d="M188 58 l2 9 l2 -9 z" fill="#c2492f"/>';
        // 노트북과 서류
        desk = '<rect x="120" y="72" width="26" height="8" fill="#fffdf8"/><path d="M226 80 L230 66 L252 66 L250 80 Z" fill="#3a4658"/><rect x="231" y="68" width="18" height="10" fill="#9fc4d6" transform="skewX(-14) translate(17 0)"/>';
      }
      return svg120(
        '<defs><clipPath id="scWinOf"><rect x="20" y="12" width="110" height="64"/></clipPath></defs>' +
        '<rect width="360" height="120" fill="' + wall + '"/><rect y="100" width="360" height="20" fill="#8a6a4f"/>' +
        // v1.36: 천장 몰딩과 매입등, 아래쪽 벽 판넬, 카펫
        '<rect width="360" height="5" fill="#fffdf8" opacity=".6"/><rect y="5" width="360" height="1.4" fill="#000" opacity=".08"/>' + [160, 220, 300].map(x => '<ellipse cx="' + x + '" cy="5" rx="5" ry="1.6" fill="#fff6cf"/>').join('') +
        '<rect y="86" width="360" height="14" fill="#000" opacity=".07"/><rect y="85" width="360" height="1.6" fill="#8a6a4f" opacity=".6"/>' + Array.from({ length: 12 }, (_, i) => '<rect x="' + (6 + i * 30) + '" y="89" width="24" height="8" fill="none" stroke="#000" stroke-opacity=".08"/>').join('') +
        '<rect x="84" y="103" width="222" height="17" fill="#7a2e2a"/><rect x="88" y="106" width="214" height="14" fill="none" stroke="#c9a23a" stroke-width="1" opacity=".7"/>' +
        '<g clip-path="url(#scWinOf)"><rect class="sc-sky" fill="#bfdde8" width="360" height="120"/><circle class="sc-sunO" r="10" fill="#f0b048"/><circle class="sc-moonO" r="8" fill="#f3e3b3"/>' + view + '</g>' +
        '<rect x="20" y="12" width="110" height="64" fill="none" stroke="#fffdf8" stroke-width="4"/><line x1="75" y1="12" x2="75" y2="76" stroke="#fffdf8" stroke-width="3"/>' +
        '<circle cx="150" cy="22" r="7" fill="#fffdf8" stroke="#6f655c" stroke-width="1.5"/><line class="sc-hand" x1="150" y1="22" x2="150" y2="17" stroke="#2b2622" stroke-width="1.2"/>' +   // 벽시계
        // 창 아래 낮은 장식장 (도자기·액자)
        '<rect x="14" y="82" width="92" height="18" fill="#5a3f2a"/><rect x="12" y="80" width="96" height="3" fill="#6f4c33"/><path d="M44 83 V100 M76 83 V100" stroke="#3f2a1c" stroke-width="1"/><circle cx="40" cy="91" r="1" fill="#c9a23a"/><circle cx="48" cy="91" r="1" fill="#c9a23a"/>' +
        '<path d="M26 80 q-3 -3 0 -6 h6 q3 3 0 6 z" fill="#3f6a8a"/><rect x="86" y="78" width="12" height="2" fill="#c9a23a"/>' +
        decor + '<rect x="168" y="28" width="44" height="58" rx="9" fill="#5a3a2e"/><rect x="172" y="32" width="36" height="50" rx="7" fill="#6b4636"/><path d="M176 36 h28 M176 46 h28" stroke="#4a2e24" stroke-width="1.2"/><rect x="162" y="62" width="8" height="18" rx="3" fill="#5a3a2e"/><rect x="210" y="62" width="8" height="18" rx="3" fill="#5a3a2e"/>' + person +
        '<line class="sc-type" x1="200" y1="72" x2="216" y2="80" stroke="#6f655c" stroke-width="4.5" stroke-linecap="round" opacity=".0"/>' +
        '<rect x="110" y="80" width="170" height="8" fill="#5a3f2a"/><rect x="110" y="80" width="170" height="1.4" fill="#c9a23a" opacity=".7"/><rect x="116" y="88" width="158" height="12" fill="#6f4c33"/>' +
        [122, 172, 222].map(x => '<rect x="' + x + '" y="90" width="46" height="8" fill="none" stroke="#4a3222" stroke-width="1"/>').join('') + desk +
        '<rect x="150" y="73" width="5" height="7" fill="#2b2622"/><path d="M151 73 l-1 -5 M153 73 l1 -6" stroke="#c9a23a" stroke-width="1"/>' +
        '<rect x="260" y="74" width="10" height="6" rx="1" fill="#fffdf8"/><path class="sc-steam" d="M265 70 q-2 -4 0 -8" fill="none" stroke="#b8b0a4" stroke-width="1.2"/>' +
        // 명패: 금색 테 두른 검은 판
        '<path d="M156 80 L162 69 L218 69 L224 80 Z" fill="#2b2622" stroke="#c9a23a" stroke-width="1.2"/>' +
        '<text x="190" y="77.5" text-anchor="middle" font-size="' + (plate.length > 6 ? 6.2 : 7.5) + '" font-weight="700" fill="#e8c45a">' + plate + '</text>' +
        // 손님 소파와 낮은 탁자의 찻잔 (앞쪽)
        '<rect x="300" y="96" width="60" height="24" rx="5" fill="#4a3a30"/><rect x="304" y="104" width="56" height="16" rx="3" fill="#5a4638"/><rect x="296" y="100" width="10" height="20" rx="4" fill="#3a2c24"/>' +
        '<rect x="8" y="106" width="64" height="4" fill="#3f2a1c"/><rect x="12" y="110" width="3" height="10" fill="#3f2a1c"/><rect x="65" y="110" width="3" height="10" fill="#3f2a1c"/><path d="M24 106 l1 -5 h8 l1 5 z M44 106 l1 -5 h8 l1 5 z" fill="#fffdf8"/>' +
        '<rect class="sc-dark" width="360" height="120" fill="#141c2c"/><circle class="sc-glow" cx="190" cy="62" r="40" fill="#f3d98a"/>'
      );
    },
    jobScenes: {
      // v1.28: 의료직마다 일터가 다르다 (jobOf 가 profession 으로 고른다). 의사는 위의 병실
      // 치과: 기울어진 진료 의자와 위쪽 조명, 모니터에 파노라마 엑스레이, 벽에는 이 그림
      med_dentist: {
        alt: '치과 진료실. 기울어진 의자에 환자가 눕고, 흰 가운을 입은 사람이 조명 아래에서 진료한다. 모니터에는 치아 엑스레이.',
        svg: svg120(
          '<defs><clipPath id="scWinD"><rect x="290" y="12" width="56" height="40"/></clipPath></defs>' +
          '<rect width="360" height="120" fill="#e4eef0"/><rect y="104" width="360" height="16" fill="#bcc8cb"/>' +
          '<g clip-path="url(#scWinD)"><rect class="sc-sky" fill="#bfdde8" width="360" height="120"/><circle class="sc-sunO" r="9" fill="#f0b048"/><circle class="sc-moonO" r="7" fill="#f3e3b3"/></g>' +
          '<rect x="290" y="12" width="56" height="40" fill="none" stroke="#fffdf8" stroke-width="3"/>' +
          // 벽의 이 그림 포스터
          '<rect x="22" y="16" width="34" height="42" rx="2" fill="#fffdf8" stroke="#9fc4d6" stroke-width="1.5"/>' +
          '<path d="M30 28 q9 -6 18 0 q1 10 -3 18 q-2 3 -3 -4 q-1 -4 -3 0 q-1 7 -3 4 q-4 -8 -6 -18 Z" fill="#fffdf8" stroke="#7aa0b4" stroke-width="1.5"/>' +
          // 모니터 엑스레이
          '<rect x="76" y="16" width="62" height="38" rx="3" fill="#2b2622"/><rect x="80" y="20" width="54" height="30" fill="#1d2a33"/>' +
          '<path d="M86 30 q21 -8 42 0" fill="none" stroke="#dfe9ee" stroke-width="5" stroke-dasharray="3 1.5"/><path d="M86 40 q21 8 42 0" fill="none" stroke="#dfe9ee" stroke-width="5" stroke-dasharray="3 1.5"/>' +
          // 조명 팔
          '<path d="M220 6 L220 14 L160 36" fill="none" stroke="#9aa1a8" stroke-width="3"/><ellipse cx="158" cy="40" rx="11" ry="5" fill="#fffdf8" stroke="#9aa1a8" stroke-width="1.5"/>' +
          '<path d="M150 44 L136 70 L176 70 L166 44 Z" fill="#fff4c8" opacity=".3"/>' +
          // 진료 의자 (기울어짐)와 환자
          '<path d="M120 84 L250 74 L254 84 L124 94 Z" fill="#5f9ab4"/><rect x="180" y="92" width="10" height="12" fill="#9aa1a8"/><rect x="164" y="102" width="44" height="4" rx="2" fill="#9aa1a8"/>' +
          '<path d="M130 82 L132 74 L150 72 L150 82 Z" fill="#5f9ab4"/>' +
          '<circle cx="146" cy="72" r="7" fill="#e9c9a8"/><path d="M154 74 L236 67 L238 76 L156 82 Z" fill="#c2a27a"/>' +
          // 치과의사 (앉아서 진료, 살짝 끄덕)
          '<g class="sc-nod">' + fig(112, 104, 1.15, '#fffdf8') + '<rect x="105" y="51" width="14" height="5" rx="2" fill="#9fc4d6"/>' +
          '<line class="sc-type" x1="120" y1="66" x2="140" y2="70" stroke="#fffdf8" stroke-width="4" stroke-linecap="round"/></g>' +
          // 기구 쟁반
          '<rect x="262" y="66" width="34" height="5" rx="2" fill="#cfd6db"/><rect x="277" y="71" width="4" height="33" fill="#9aa1a8"/>' +
          '<path d="M266 64 h8 M278 64 h8 M288 64 h5" stroke="#6f777f" stroke-width="1.5"/>' +
          '<rect class="sc-dark" width="360" height="120" fill="#141c2c"/>' +
          '<rect class="sc-glow" x="70" y="10" width="74" height="50" rx="8" fill="#9fc4d6"/><rect class="sc-glow" x="118" y="34" width="80" height="50" rx="20" fill="#fff4c8"/>'
        )
      },
      // 한의원: 작은 서랍이 빼곡한 약장, 한지 창, 약탕기에 김이 오르고, 한의사가 맥을 짚는다
      med_kdoctor: {
        alt: '한의원 진료실. 작은 서랍이 빼곡한 약장 앞에서 한의사가 환자의 맥을 짚는다. 약탕기에서 김이 오른다.',
        svg: svg120(
          '<defs><clipPath id="scWinK"><rect x="150" y="12" width="60" height="44"/></clipPath></defs>' +
          '<rect width="360" height="120" fill="#efe4d0"/><rect y="100" width="360" height="20" fill="#b48d67"/>' +
          // 약장
          '<rect x="14" y="10" width="120" height="90" fill="#8a5a36"/>' +
          Array.from({ length: 30 }, (_, i) => { const c = i % 6, r = (i / 6) | 0; const x = 18 + c * 19, y = 14 + r * 17;
            return '<rect x="' + x + '" y="' + y + '" width="16" height="14" fill="#a8744a"/><circle cx="' + (x + 8) + '" cy="' + (y + 7) + '" r="1.6" fill="#e8b04a"/>'; }).join('') +
          // 한지 창 (격자)
          '<g clip-path="url(#scWinK)"><rect class="sc-sky" fill="#bfdde8" width="360" height="120"/><circle class="sc-sunO" r="9" fill="#f0b048"/><circle class="sc-moonO" r="7" fill="#f3e3b3"/></g>' +
          '<rect x="150" y="12" width="60" height="44" fill="#fbf3e2" opacity=".55"/>' +
          '<path d="M150 12 h60 v44 h-60 Z M170 12 v44 M190 12 v44 M150 27 h60 M150 41 h60" fill="none" stroke="#6f4a2e" stroke-width="2"/>' +
          // 족자
          '<rect x="228" y="12" width="22" height="50" fill="#fbf3e2" stroke="#8a5a36" stroke-width="1.5"/><path d="M239 20 v34 M234 28 h10 M234 40 h10" stroke="#2b2622" stroke-width="1.5"/>' +
          // 앉은뱅이 책상과 두 사람: 한의사가 맥을 짚는다
          '<rect x="200" y="90" width="54" height="5" fill="#6f4a2e"/><rect x="204" y="95" width="4" height="5" fill="#6f4a2e"/><rect x="246" y="95" width="4" height="5" fill="#6f4a2e"/>' +
          '<g class="sc-nod">' + seat(176, 100, 1.05, '#fffdf8') + '<line x1="184" y1="80" x2="214" y2="82" stroke="#fffdf8" stroke-width="4" stroke-linecap="round"/></g>' +
          seat(280, 100, 1.05, '#7a8f5c') + '<line x1="272" y1="80" x2="216" y2="82" stroke="#7a8f5c" stroke-width="4" stroke-linecap="round"/>' +
          // 약탕기와 김
          '<rect x="306" y="70" width="34" height="30" rx="4" fill="#6f655c"/><rect x="310" y="64" width="26" height="8" rx="3" fill="#57524b"/><circle cx="323" cy="86" r="4" fill="#c2492f"/>' +
          '<g class="sc-steam"><path d="M316 60 q-4 -6 0 -12 M324 58 q-4 -6 0 -12 M332 60 q-4 -6 0 -12" fill="none" stroke="#fffdf8" stroke-width="2" stroke-linecap="round"/></g>' +
          '<rect class="sc-dark" width="360" height="120" fill="#141c2c"/>' +
          '<rect class="sc-glow" x="160" y="50" width="130" height="50" rx="20" fill="#f3d98a"/><rect class="sc-glow" x="296" y="56" width="54" height="50" rx="14" fill="#c2492f"/>'
        )
      },
      // 약국: 초록 십자 간판이 깜박이고, 진열장 앞 카운터에서 약사가 약 봉투를 건넨다. 손님이 줄을 선다
      med_pharmacy: {
        alt: '동네 약국. 초록 십자 간판 아래 진열장이 빼곡하고, 카운터의 약사가 손님에게 약 봉투를 건넨다.',
        svg: svg120(
          '<rect width="360" height="120" fill="#f1f3ee"/><rect y="104" width="360" height="16" fill="#c4c9c0"/>' +
          // 진열장
          '<rect x="10" y="10" width="200" height="66" fill="#d9ddd4"/>' +
          [0, 1, 2].map(r => '<rect x="10" y="' + (30 + r * 22) + '" width="200" height="3" fill="#a8ada4"/>' +
            Array.from({ length: 11 }, (_, i) => '<rect x="' + (14 + i * 18) + '" y="' + (16 + r * 22) + '" width="' + (10 + (i * 7 + r) % 6) + '" height="' + (12 + (i + r) % 3 * 1) + '" fill="' + ['#c2492f', '#2f5aa0', '#e8b04a', '#3f7a5a', '#fffdf8', '#9fc4d6'][(i + r * 2) % 6] + '"/>').join('')).join('') +
          // 초록 십자 간판
          '<g class="sc-blinkA"><path d="M248 14 h12 v12 h12 v12 h-12 v12 h-12 v-12 h-12 v-12 h12 Z" fill="#3fb26a"/></g>' +
          '<text x="300" y="38" text-anchor="middle" font-size="20" font-weight="700" fill="#3f7a5a">약</text>' +
          // 약사 (카운터 뒤)
          '<g class="sc-nod">' + fig(110, 100, 1.1, '#fffdf8') + '</g>' +
          '<rect x="40" y="76" width="170" height="28" fill="#fffdf8" stroke="#a8ada4" stroke-width="1.5"/><rect x="40" y="72" width="170" height="6" fill="#3f7a5a"/>' +
          '<rect x="130" y="62" width="14" height="12" rx="1" fill="#fffdf8" stroke="#6f777f" stroke-width="1"/><path d="M130 66 h14" stroke="#3f7a5a" stroke-width="2"/>' +
          // 손님 줄
          fig(236, 106, 1.05, '#b5654a') + fig(270, 106, 1, '#6f655c', '#d8d2c8') + fig(302, 106, 0.95, '#2f5aa0') +
          '<rect class="sc-dark" width="360" height="120" fill="#141c2c"/>' +
          '<rect class="sc-glow" x="226" y="4" width="60" height="56" rx="14" fill="#3fb26a"/><rect class="sc-glow" x="30" y="60" width="190" height="50" rx="16" fill="#f3f0d0"/>'
        )
      },
      // 동물병원: 진료대 위 강아지가 꼬리를 흔들고, 수의사가 청진기를 댄다. 바닥에는 고양이 이동장
      med_vet: {
        alt: '동물병원 진료실. 진료대 위 강아지가 꼬리를 흔들고, 흰 가운을 입은 수의사가 청진기를 댄다. 바닥엔 고양이 이동장.',
        svg: svg120(
          '<defs><clipPath id="scWinV"><rect x="24" y="12" width="64" height="44"/></clipPath></defs>' +
          '<rect width="360" height="120" fill="#eae6dc"/><rect y="104" width="360" height="16" fill="#c8bfae"/>' +
          '<g clip-path="url(#scWinV)"><rect class="sc-sky" fill="#bfdde8" width="360" height="120"/><circle class="sc-sunO" r="9" fill="#f0b048"/><circle class="sc-moonO" r="7" fill="#f3e3b3"/></g>' +
          '<rect x="24" y="12" width="64" height="44" fill="none" stroke="#fffdf8" stroke-width="3"/>' +
          // 발자국 포스터
          '<rect x="112" y="14" width="40" height="34" rx="3" fill="#fffdf8" stroke="#c2a27a" stroke-width="1.5"/>' +
          '<ellipse cx="132" cy="36" rx="7" ry="6" fill="#b5654a"/>' + [[123, 26], [130, 22], [137, 22], [143, 27]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="2.6" fill="#b5654a"/>').join('') +
          // 진료대
          '<rect x="150" y="76" width="110" height="8" rx="2" fill="#9aa1a8"/><rect x="200" y="84" width="10" height="20" fill="#9aa1a8"/><rect x="186" y="102" width="38" height="4" rx="2" fill="#9aa1a8"/>' +
          // 강아지 (몸·머리·귀·다리, 꼬리는 흔들림)
          '<ellipse cx="208" cy="66" rx="24" ry="10" fill="#c9a06a"/><circle cx="234" cy="56" r="9" fill="#c9a06a"/><ellipse cx="240" cy="50" rx="4" ry="7" fill="#9a7448" transform="rotate(20 240 50)"/>' +
          '<circle cx="241" cy="58" r="2" fill="#2b2622"/><circle cx="237" cy="54" r="1.2" fill="#2b2622"/>' +
          '<rect x="190" y="70" width="5" height="7" fill="#c9a06a"/><rect x="220" y="70" width="5" height="7" fill="#c9a06a"/>' +
          '<g class="sc-flag"><path d="M184 62 q-10 -6 -12 -14" fill="none" stroke="#c9a06a" stroke-width="4" stroke-linecap="round"/></g>' +
          // 수의사 (청진기)
          '<g class="sc-nod">' + fig(282, 104, 1.15, '#fffdf8') + '<path d="M276 70 q-4 10 4 12" fill="none" stroke="#2b2622" stroke-width="1.5"/>' +
          '<line x1="274" y1="72" x2="250" y2="64" stroke="#fffdf8" stroke-width="4" stroke-linecap="round"/></g>' +
          // 고양이 이동장
          '<rect x="306" y="80" width="40" height="24" rx="5" fill="#2f5aa0"/><rect x="312" y="84" width="16" height="16" fill="#1d2a33"/>' +
          '<path d="M314 86 v12 M318 86 v12 M322 86 v12 M326 86 v12" stroke="#9aa1a8" stroke-width="1"/><circle cx="320" cy="94" r="1.4" fill="#e8b04a"/><circle cx="324" cy="94" r="1.4" fill="#e8b04a"/>' +
          '<rect class="sc-dark" width="360" height="120" fill="#141c2c"/>' +
          '<rect class="sc-glow" x="140" y="40" width="160" height="60" rx="20" fill="#f3d98a"/>'
        )
      },
      // v0.80: 음악 일 단계마다 일터가 다르다 (jobOf 가 musicStage 로 고른다)
      // 연습생: 거울 벽 연습실, 동기들과 안무 연습, 벽시계는 늦은 밤
      music_trainee: {
        alt: '기획사 연습실. 거울 벽 앞에서 동기들과 안무를 맞춘다. 벽시계는 늦은 밤. 바닥에는 물병과 가방.',
        svg: svg120('<rect width="360" height="120" fill="#d9dde6"/><rect y="94" width="360" height="26" fill="#b48d67"/>' +
          '<rect x="16" y="10" width="328" height="80" fill="#cfe3ec"/>' + [98, 180, 262].map(x => '<line x1="' + x + '" y1="10" x2="' + x + '" y2="90" stroke="#fffdf8" stroke-width="2"/>').join('') +
          '<path d="M30 14 l30 72 M200 14 l30 72" stroke="#fffdf8" stroke-width="5" opacity=".35"/>' +
          '<line x1="16" y1="66" x2="344" y2="66" stroke="#8a929a" stroke-width="2.5"/>' +
          '<circle cx="320" cy="24" r="8" fill="#fffdf8" stroke="#6f655c" stroke-width="1.5"/><path d="M320 24 v-5 M320 24 l3 2" stroke="#2b2622" stroke-width="1.2"/>' +
          [130, 180, 230].map((x, i) => '<g class="sc-dance' + (i % 2 ? ' sc-dance2' : '') + '">' + fig(x, 112, 0.95, ['#c2492f', '#2f5aa0', '#3f7a5a'][i]) + '</g>').join('') +
          '<rect x="30" y="98" width="20" height="16" rx="3" fill="#2b2622"/><circle cx="40" cy="106" r="5" fill="#57524b"/>' +
          '<rect x="290" y="100" width="5" height="13" rx="2" fill="#9fc3d6"/><rect x="298" y="102" width="5" height="11" rx="2" fill="#9fc3d6"/><rect x="310" y="104" width="22" height="10" rx="3" fill="#6f655c"/>')
      },
      // 보컬 트레이너·음악 학원 강사: 레슨실, 피아노 반주에 맞춰 학생이 노래하고 음표가 떠오른다
      music_lesson: {
        alt: '레슨실. 피아노 앞에 앉아 반주하고, 마이크 앞의 학생이 노래한다. 음표가 떠오르고 벽에는 악보.',
        svg: svg120('<rect width="360" height="120" fill="#efe6d8"/><rect y="96" width="360" height="24" fill="#a57f5c"/>' +
          '<rect x="200" y="16" width="70" height="40" fill="#fffdf8" stroke="#c9b9a4"/>' + [24, 30, 36, 42, 48].map(y => '<line x1="206" y1="' + y + '" x2="264" y2="' + y + '" stroke="#8a8078" stroke-width=".7"/>').join('') +
          '<circle cx="216" cy="36" r="2" fill="#2b2622"/><circle cx="228" cy="30" r="2" fill="#2b2622"/><circle cx="242" cy="42" r="2" fill="#2b2622"/><circle cx="254" cy="33" r="2" fill="#2b2622"/>' +
          '<rect x="300" y="18" width="40" height="34" fill="#bfdde8" stroke="#fffdf8" stroke-width="3"/>' +
          '<rect x="30" y="50" width="86" height="46" rx="2" fill="#3a2e28"/><rect x="30" y="68" width="86" height="6" fill="#fffdf8"/>' + Array.from({ length: 12 }, (_, i) => '<rect x="' + (34 + i * 7) + '" y="68" width="3" height="3.5" fill="#2b2622"/>').join('') +
          '<rect x="44" y="40" width="58" height="10" fill="#fffdf8" stroke="#c9b9a4" stroke-width=".8"/>' +
          '<rect x="112" y="86" width="34" height="5" fill="#57524b"/><rect x="114" y="91" width="3" height="5" fill="#57524b"/><rect x="141" y="91" width="3" height="5" fill="#57524b"/>' +
          '<g class="sc-nod">' + seat(128, 86, 0.85, '#3f6f8f') + '</g>' +
          '<line x1="218" y1="70" x2="218" y2="110" stroke="#2b2622" stroke-width="2"/><line x1="210" y1="110" x2="226" y2="110" stroke="#2b2622" stroke-width="2"/><circle cx="218" cy="68" r="3" fill="#2b2622"/>' +
          fig(234, 110, 0.9, '#e8b04a') +
          '<g class="sc-note"><path d="M160 50 v-9 l6 -2 v9" stroke="#c2492f" stroke-width="1.4" fill="none"/><circle cx="158.5" cy="50" r="2" fill="#c2492f"/><circle cx="164.5" cy="48" r="2" fill="#c2492f"/></g>' + '<g class="sc-note"><path d="M186 40 v-9 l6 -2 v9" stroke="#2f5aa0" stroke-width="1.4" fill="none"/><circle cx="184.5" cy="40" r="2" fill="#2f5aa0"/><circle cx="190.5" cy="38" r="2" fill="#2f5aa0"/></g>' + '<g class="sc-note sc-note2"><circle cx="172" cy="46" r="2" fill="#3f7a5a"/><path d="M174 46 v-9" stroke="#3f7a5a" stroke-width="1.4"/></g>')
      },
      // 작곡가: 밤의 작업실, 모니터에 파형이 흐르고 헤드폰을 쓴 채 건반을 두드린다
      music_composer: {
        alt: '작곡 작업실. 흡음재를 붙인 벽 앞, 두 모니터에 파형이 흐르고 헤드폰을 쓴 채 건반을 친다.',
        svg: svg120('<rect width="360" height="120" fill="#2a2838"/><rect y="96" width="360" height="24" fill="#3a3448"/>' +
          Array.from({ length: 18 }, (_, i) => '<rect x="' + (8 + (i % 9) * 40) + '" y="' + (8 + Math.floor(i / 9) * 30) + '" width="34" height="26" fill="' + (i % 2 ? '#3a3650' : '#34304a') + '"/>').join('') +
          '<circle cx="180" cy="50" r="70" fill="#8ad0f3" opacity=".07"/>' +
          '<rect x="120" y="34" width="56" height="34" rx="2" fill="#141c2c"/><rect x="184" y="34" width="56" height="34" rx="2" fill="#141c2c"/>' +
          '<path class="sc-ecg" d="M124 51 l6 -8 5 14 6 -18 5 20 6 -12 5 6 6 -10 5 8 4 -4" stroke="#8ad0f3" stroke-width="1.5" fill="none"/>' +
          [0, 1, 2, 3, 4].map(i => '<rect x="' + (188 + i * 10) + '" y="' + (40 + i * 5) + '" width="8" height="3" fill="' + ['#f38ad0', '#f3d98a', '#8ad0f3', '#9fd88a', '#f38ad0'][i] + '"/>').join('') +
          '<rect x="146" y="68" width="4" height="8" fill="#57524b"/><rect x="210" y="68" width="4" height="8" fill="#57524b"/>' +
          '<rect x="80" y="76" width="200" height="6" fill="#57524b"/><rect x="88" y="82" width="4" height="14" fill="#57524b"/><rect x="268" y="82" width="4" height="14" fill="#57524b"/>' +
          '<rect x="92" y="54" width="18" height="22" rx="2" fill="#141c2c"/><circle cx="101" cy="68" r="5" fill="#3a3650"/><rect x="250" y="54" width="18" height="22" rx="2" fill="#141c2c"/><circle cx="259" cy="68" r="5" fill="#3a3650"/>' +
          '<rect x="140" y="72" width="80" height="5" fill="#fffdf8"/>' +
          '<g class="sc-nod">' + seat(180, 104, 0.95, '#6f5a8a') + '<path d="M172 75 a8 8 0 0 1 16 0" stroke="#2b2622" stroke-width="2.5" fill="none"/><rect x="170" y="74" width="4" height="6" rx="1.5" fill="#2b2622"/><rect x="186" y="74" width="4" height="6" rx="1.5" fill="#2b2622"/></g>' +
          '<rect x="150" y="100" width="60" height="5" rx="2" fill="#141c2c"/>')
      },
      // 버스킹·크리에이터: 저녁 거리에서 기타를 치고, 삼각대 휴대폰의 녹화 불빛이 깜빡인다. 사람들이 멈춰 선다
      music_creator: {
        alt: '저녁 거리 버스킹. 기타를 치며 노래하고, 삼각대에 세운 휴대폰이 녹화 중이다. 지나던 사람들이 멈춰 듣는다.',
        svg: outdoor({
          back: '<rect x="0" y="34" width="70" height="60" fill="#8a7a6a"/><rect x="74" y="20" width="60" height="74" fill="#9a8a78"/><rect x="226" y="28" width="64" height="66" fill="#8a7a6a"/><rect x="294" y="40" width="66" height="54" fill="#9a8a78"/>' +
            windows(10, 42, 3, 3, 12, 8, 8, '#cfd8dc') + windows(84, 28, 3, 4, 12, 9, 6, '#cfd8dc') + windows(236, 36, 3, 3, 12, 9, 8, '#cfd8dc'),
          body: '<rect y="94" width="360" height="26" fill="#a39a8e"/><path d="M0 94 h360" stroke="#8a8278" stroke-width="2"/>' +
            '<rect x="140" y="96" width="18" height="16" rx="2" fill="#2b2622"/><circle cx="149" cy="104" r="4.5" fill="#57524b"/>' +
            '<g class="sc-nod">' + fig(176, 112, 0.95, '#c2492f') + '<path d="M168 92 q8 -6 18 2 l-3 8 q-8 2 -13 -2 z" fill="#b5713a"/><line x1="184" y1="94" x2="196" y2="84" stroke="#6a4a30" stroke-width="2"/></g>' +
            '<path d="M120 112 l6 -22 6 22 M126 90 v-4" stroke="#2b2622" stroke-width="1.5" fill="none"/><rect x="121" y="78" width="10" height="9" rx="1.5" fill="#2b2622"/><circle class="sc-blinkA" cx="129" cy="80" r="1.4" fill="#e04040"/>' +
            '<g opacity=".95">' + fig(232, 114, 0.85, '#3f7a5a') + fig(252, 114, 0.8, '#e8b04a') + fig(96, 114, 0.85, '#8a6aa0') + '</g>' +
            '<g class="sc-pass"><g transform="translate(0 116)">' + walker('#5d6e85', 0.8) + '</g></g>' +
            '<g class="sc-note"><path d="M200 70 v-9 l6 -2 v9" stroke="#fff6cf" stroke-width="1.4" fill="none"/><circle cx="198.5" cy="70" r="2" fill="#fff6cf"/><circle cx="204.5" cy="68" r="2" fill="#fff6cf"/></g>' + '<g class="sc-note"><path d="M214 60 v-9 l6 -2 v9" stroke="#fff6cf" stroke-width="1.4" fill="none"/><circle cx="212.5" cy="60" r="2" fill="#fff6cf"/><circle cx="218.5" cy="58" r="2" fill="#fff6cf"/></g>',
          lit: windows(10, 42, 3, 3, 12, 8, 8, '#f3d98a') + windows(84, 28, 3, 4, 12, 9, 6, '#f3d98a') + windows(236, 36, 3, 3, 12, 9, 8, '#f3d98a') +
            '<circle cx="176" cy="70" r="40" fill="#f3d98a" opacity=".12"/>'
        })
      },
      // v0.83 배우: 드라마 촬영장. 조명 스탠드와 카메라, 붐 마이크 아래에서 상대 배우와 연기하고, 슬레이트가 딱 닫힌다
      music_set: {
        alt: '드라마 촬영장. 세트 거실에서 상대 배우와 연기하고, 카메라와 붐 마이크가 따라온다. 감독 의자 옆에서 슬레이트를 친다.',
        svg: svg120('<rect width="360" height="120" fill="#3a3448"/><rect y="98" width="360" height="22" fill="#4a4258"/>' +
          '<rect x="110" y="18" width="150" height="80" fill="#e6dccb"/><rect x="110" y="88" width="150" height="10" fill="#a57f5c"/><rect x="200" y="30" width="40" height="30" fill="#bfdde8" stroke="#fffdf8" stroke-width="3"/>' +
          '<rect x="124" y="70" width="50" height="18" rx="4" fill="#c2492f"/><rect x="126" y="66" width="12" height="8" rx="2" fill="#b5654a"/>' +
          '<circle cx="185" cy="40" r="60" fill="#fff6cf" opacity=".12"/>' +
          fig(176, 98, 0.85, '#3f6f8f') + fig(214, 98, 0.85, '#8a6aa0') +
          '<line x1="150" y1="6" x2="196" y2="22" stroke="#141c2c" stroke-width="2"/><rect x="194" y="18" width="12" height="6" rx="3" fill="#57524b"/>' +
          '<rect x="24" y="50" width="3" height="62" fill="#2b2622"/><path d="M14 40 h24 l-4 14 h-16 z" fill="#57524b"/><path d="M38 44 L110 70 L110 30 Z" fill="#fff6cf" opacity=".14"/>' +
          '<rect x="70" y="66" width="24" height="16" rx="2" fill="#2b2622"/><circle cx="96" cy="74" r="5" fill="#141c2c" stroke="#57524b" stroke-width="2"/><path d="M76 82 l-6 30 M82 82 v30 M88 82 l6 30" stroke="#2b2622" stroke-width="2"/>' +
          seat(300, 100, 0.85, '#6f655c') + '<rect x="288" y="98" width="26" height="4" fill="#8a6a4f"/><path d="M290 102 l-2 14 M312 102 l2 14" stroke="#8a6a4f" stroke-width="2"/>' +
          '<g transform="translate(326 78)"><rect width="22" height="14" fill="#2b2622"/><g class="sc-slate"><rect y="-5" width="22" height="5" fill="#fffdf8"/><path d="M3 -5 l3 5 M9 -5 l3 5 M15 -5 l3 5" stroke="#2b2622" stroke-width="2"/></g></g>')
      },
      // v0.83 방송인: 예능 스튜디오. ON AIR 불이 켜지고, MC석에서 진행하며 객석이 웃는다
      music_onair: {
        alt: '예능 스튜디오. 화려한 세트의 MC석에서 진행하고, 카메라 너머 방청객이 웃는다. 위에는 ON AIR 불빛.',
        svg: svg120('<rect width="360" height="120" fill="#2a3550"/>' +
          Array.from({ length: 9 }, (_, i) => '<rect x="' + (i * 40) + '" y="0" width="38" height="60" fill="' + ['#3f5a8a', '#4a3f7a', '#3f6f8f'][i % 3] + '"/>').join('') +
          '<path d="M0 60 h360 v38 h-360 z" fill="#c2492f"/><rect y="94" width="360" height="26" fill="#1c2238"/>' +
          '<rect x="150" y="6" width="60" height="16" rx="3" fill="#2b2622"/><rect class="sc-blinkA" x="153" y="9" width="54" height="10" rx="2" fill="#e04040"/><text x="180" y="17.5" font-size="8" font-weight="700" text-anchor="middle" fill="#fffdf8" font-family="sans-serif">ON AIR</text>' +
          '<rect x="120" y="70" width="120" height="22" rx="4" fill="#f3d98a"/><rect x="120" y="70" width="120" height="5" fill="#e8b04a"/>' +
          '<g class="sc-nod">' + seat(162, 72, 0.85, '#3f6f8f') + '</g>' + seat(198, 72, 0.85, '#a0574a') +
          '<line x1="168" y1="58" x2="172" y2="54" stroke="#2b2622" stroke-width="2"/>' +
          '<rect x="40" y="70" width="26" height="18" rx="2" fill="#141c2c"/><circle cx="68" cy="79" r="5" fill="#2b2622" stroke="#57524b" stroke-width="2"/><path d="M48 88 l-6 22 M53 88 v22 M58 88 l6 22" stroke="#141c2c" stroke-width="2"/>' +
          '<rect x="296" y="70" width="26" height="18" rx="2" fill="#141c2c"/><circle cx="294" cy="79" r="5" fill="#2b2622" stroke="#57524b" stroke-width="2"/><path d="M304 88 l-6 22 M309 88 v22 M314 88 l6 22" stroke="#141c2c" stroke-width="2"/>' +
          '<g class="sc-cheer">' + Array.from({ length: 12 }, (_, i) => '<circle cx="' + (16 + i * 30) + '" cy="110" r="5" fill="#0e1222"/><rect x="' + (10 + i * 30) + '" y="114" width="12" height="8" fill="#0e1222"/>').join('') + '</g>')
      },
    },
    scenes: {
      // 유년기 (v0.54: 0세 아기 침대 → 1~2세 걸음마 → 3~7세 블록 놀이. 보통 돌 무렵 걷기 시작)
      childhood: {
        stages: [
          {
            to: 0,
            alt: '아기 방. 창밖으로 해가 뜨고 지고, 침대 위 모빌이 천천히 돈다.',
            svg: room(
              `<rect x="128" y="86" width="12" height="12" rx="2" fill="#e8b04a"/><rect x="142" y="90" width="10" height="8" rx="2" fill="#3f7a5a"/><circle cx="306" cy="92" r="6" fill="#c2492f"/>` +
              // 모빌: 천장에서 내려와 돈다 (옆에서 보면 좌우로 오간다)
              `<line x1="230" y1="0" x2="230" y2="16" stroke="#8a6a4f" stroke-width="1.5"/><ellipse cx="230" cy="17" rx="22" ry="3" fill="none" stroke="#8a6a4f" stroke-width="1.2"/>` +
              `<g class="sc-mob"><line x1="230" y1="17" x2="230" y2="27" stroke="#8a6a4f"/><polygon points="230,26 233,32 227,32" fill="#e8b04a"/></g>` +
              `<g class="sc-mob sc-mob2"><line x1="230" y1="17" x2="230" y2="30" stroke="#8a6a4f"/><circle cx="230" cy="33" r="3.5" fill="#c2492f"/></g>` +
              `<g class="sc-mob sc-mob3"><line x1="230" y1="17" x2="230" y2="25" stroke="#8a6a4f"/><path d="M226 30 a4 4 0 1 0 7 -3 a3 3 0 1 1 -7 3" fill="#f3e3b3"/></g>` +
              `<rect x="176" y="56" width="108" height="40" rx="5" fill="#fffdf8"/>` +
              `<ellipse class="sc-breathe" cx="234" cy="72" rx="34" ry="8" fill="#f3d9cf"/><circle cx="204" cy="68" r="7" fill="#e9c9a8"/>` +
              [0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="${182 + i * 16}" y1="56" x2="${182 + i * 16}" y2="96" stroke="#d2bb98" stroke-width="3"/>`).join('') +
              `<rect x="172" y="52" width="116" height="6" rx="3" fill="#d2bb98"/>`
            )
          },
          {
            to: 2,
            alt: '거실. 아이가 아장아장 걸어 두 팔을 벌린 어른에게 갔다가 돌아온다.',
            svg: room(
              `<rect x="128" y="62" width="34" height="34" rx="4" fill="#c9a77f"/><rect x="132" y="66" width="26" height="12" rx="2" fill="#e8dcc6"/><circle cx="145" cy="56" r="7" fill="#7fa36a"/><rect x="142" y="56" width="6" height="8" fill="#8a6a4f"/>` +
              `<circle cx="214" cy="92" r="5" fill="#c2492f"/>` +
              // 무릎 꿇고 팔을 벌린 어른 (얼굴 없는 실루엣)
              `<g><circle cx="300" cy="58" r="7.5" fill="#e9c9a8"/><path d="M290 70 Q300 64 310 70 L309 96 L291 96 Z" fill="#3f7a5a"/>` +
              `<line x1="291" y1="72" x2="276" y2="80" stroke="#3f7a5a" stroke-width="5" stroke-linecap="round"/><line x1="309" y1="72" x2="318" y2="82" stroke="#3f7a5a" stroke-width="5" stroke-linecap="round"/></g>` +
              // 걸음마: 바깥 묶음이 오가고, 안쪽이 통통 튄다
              `<g class="sc-walk"><g class="sc-bob">` +
              `<rect class="sc-leg1" x="-4" y="-9" width="3.5" height="9" rx="1.5" fill="#e9c9a8"/><rect class="sc-leg2" x="0.5" y="-9" width="3.5" height="9" rx="1.5" fill="#e9c9a8"/>` +
              `<path d="M-6 -10 Q0 -13 6 -10 L5 -20 Q0 -23 -5 -20 Z" fill="#e8b04a"/><line x1="4" y1="-18" x2="10" y2="-15" stroke="#e9c9a8" stroke-width="3" stroke-linecap="round"/>` +
              `<circle cx="0" cy="-27" r="7" fill="#e9c9a8"/><path d="M-6 -30 Q0 -37 6 -30" fill="none" stroke="#4a4038" stroke-width="2"/>` +
              `</g></g>`
            )
          },
          {
            to: 7,
            alt: '아이 방. 벽에 어린이집 가방이 걸려 있고, 아이가 블록을 한 층씩 쌓는 동안 장난감 기차가 지나간다.',
            svg: room(
              `<rect x="134" y="26" width="30" height="24" fill="#fffdf8"/><path d="M138 44 l6 -10 l6 6 l5 -8 l6 12 Z" fill="#7fa36a"/><circle cx="156" cy="32" r="3" fill="#e8b04a"/>` +
              `<circle cx="190" cy="30" r="2" fill="#8a6a4f"/><path d="M182 34 h16 l-2 22 h-12 Z" fill="#e8b04a"/><rect x="186" y="40" width="8" height="6" rx="1" fill="#c2492f"/>` +
              // 앉아서 블록 쌓는 아이
              `<g><circle cx="222" cy="66" r="7.5" fill="#e9c9a8"/><path d="M213 78 Q222 72 231 78 L230 96 L214 96 Z" fill="#8fa3ad"/>` +
              `<line class="sc-arm" x1="229" y1="80" x2="240" y2="76" stroke="#8fa3ad" stroke-width="4" stroke-linecap="round"/></g>` +
              `<rect x="244" y="86" width="18" height="10" rx="1.5" fill="#c2492f"/>` +
              `<rect class="sc-blk sc-blk1" x="246" y="76" width="14" height="10" rx="1.5" fill="#e8b04a"/>` +
              `<rect class="sc-blk sc-blk2" x="245" y="66" width="16" height="10" rx="1.5" fill="#3f7a5a"/>` +
              `<rect class="sc-blk sc-blk3" x="247" y="56" width="12" height="10" rx="1.5" fill="#8fa3ad"/>` +
              `<polygon class="sc-blk sc-blk4" points="246,56 253,46 260,56" fill="#c2492f"/>` +
              // 장난감 기차가 바닥을 가로지른다
              `<g class="sc-train"><rect x="0" y="102" width="16" height="9" rx="2" fill="#c2492f"/><rect x="10" y="96" width="6" height="6" fill="#c2492f"/>` +
              `<rect x="19" y="104" width="12" height="7" rx="2" fill="#e8b04a"/><rect x="34" y="104" width="12" height="7" rx="2" fill="#3f7a5a"/>` +
              `<circle cx="4" cy="112" r="2" fill="#2b2622"/><circle cx="13" cy="112" r="2" fill="#2b2622"/><circle cx="25" cy="112" r="2" fill="#2b2622"/><circle cx="40" cy="112" r="2" fill="#2b2622"/></g>`
            )
          }
        ]
      },
      // 초등: 아침에 등교 → 학교 안 → 운동장에서 뛰어놀기 → 하교 (하루 주기에 맞춰)
      elementary: {
        alt: '학교. 아침엔 아이들이 등교하고, 오후엔 운동장에서 뛰어놀다가 해 질 녘 집으로 간다.',
        svg: outdoor({
          back: '<rect x="10" y="40" width="150" height="58" fill="#efe3cc"/><rect x="10" y="34" width="150" height="9" fill="#c2492f"/>' +
            '<rect x="72" y="20" width="26" height="18" fill="#efe3cc"/><circle cx="85" cy="29" r="6" fill="#fffdf8" stroke="#6f655c" stroke-width="1.2"/>' +
            windows(20, 50, 5, 2, 18, 12, 9, '#8fa3ad') + '<rect x="112" y="76" width="18" height="22" fill="#8a6a4f"/>' +
            '<rect x="318" y="60" width="6" height="38" fill="#8a6a4f"/><circle cx="321" cy="52" r="16" fill="#7fa36a"/>',
          body: '<rect y="98" width="360" height="22" fill="#d6c29a"/><path d="M170 112 h160" stroke="#fffdf8" stroke-width="1.5" stroke-dasharray="6 6" opacity=".7"/>' +
            '<g class="sc-ballday"><circle class="sc-ball" cx="250" cy="100" r="4" fill="#c2492f"/></g>' +
            '<g class="sc-kids"><g transform="translate(0 104)">' +
              walker('#e8b04a', 0.62, '<rect x="-8" y="-27" width="7" height="10" rx="2" fill="#c2492f"/>') +
              '<g transform="translate(16 0)">' + walker('#8fa3ad', 0.58, '<rect x="-7" y="-25" width="7" height="9" rx="2" fill="#3f7a5a"/>') + '</g>' +
            '</g></g>'
        })
      },
      // 중등: 선생님이 칠판에 쓰는 동안 쪽지가 오가고, 선생님이 돌아보면(!) 다들 얼어붙는다
      middle: {
        alt: '교실. 선생님이 칠판에 쓰는 사이 뒷자리에서 쪽지가 오가다가, 선생님이 돌아보자 모두 조용해진다. 가끔 선생님이 칠판을 짚고 멋진 포즈를 잡는다.',
        svg: svg120(
          '<rect width="360" height="120" fill="#efe6d6"/><rect y="104" width="360" height="16" fill="#c7ae8a"/>' +
          '<rect x="60" y="12" width="170" height="54" rx="3" fill="#3f5a4a" stroke="#8a6a4f" stroke-width="4"/>' +
          '<path class="sc-chalk" d="M74 30 q8 -8 16 0 t16 0 M118 26 l12 0 M124 20 l0 12 M142 28 q6 -6 12 0 M76 48 l60 0 M150 46 l44 0" stroke="#e7efe3" stroke-width="2" fill="none" stroke-linecap="round"/>' +
          '<rect x="262" y="12" width="72" height="62" fill="#cfe0e3" stroke="#fffdf8" stroke-width="4"/><line x1="298" y1="12" x2="298" y2="74" stroke="#fffdf8" stroke-width="3"/><circle cx="280" cy="40" r="11" fill="#9fc08a"/>' +
          '<g class="sc-teach">' + fig(200, 100, 0.95, '#6f655c') +
          '<line class="sc-write" x1="206" y1="68" x2="218" y2="56" stroke="#6f655c" stroke-width="4" stroke-linecap="round"/>' +
          // v0.56 가끔: 선생님의 '필살 포즈' — 한 손은 칠판의 핵심을 짚고, 다른 팔은 머리 뒤로 (얼굴 없는 실루엣, 특정 인물 아님)
          '</g><g class="sc-pose"><g transform="rotate(-7 200 100)">' +
            '<rect x="194.3" y="86.7" width="4.8" height="13.3" rx="2" fill="#4a4038"/><rect x="201" y="86.7" width="4.8" height="13.3" rx="2" fill="#4a4038"/>' +
            '<path d="M191.5 69.6 Q200 63.9 208.5 69.6 L206.7 86.7 L193.3 86.7 Z" fill="#f4f1ea"/><path d="M200 67 l-1.6 3 l1.6 13 l1.6 -13 Z" fill="#3b3f4a"/>' +
            '<circle cx="201" cy="58.2" r="6.7" fill="#e9c9a8"/>' +
            '<path d="M192.5 71 L180 63 L172 58" fill="none" stroke="#f4f1ea" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="171" cy="57" r="2.2" fill="#e9c9a8"/>' +
            '<path d="M207.5 70 L213 55 L205 51" fill="none" stroke="#f4f1ea" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</g><path d="M162 50 l-5 -4 M160 57 l-6 0 M163 63 l-5 4" stroke="#f3e3b3" stroke-width="1.8" stroke-linecap="round"/>' +
          '<circle cx="150" cy="40" r="7" fill="none" stroke="#e7efe3" stroke-width="1.5"/></g>' +
          '<g class="sc-teach"><g class="sc-alert"><circle cx="222" cy="34" r="9" fill="#fffdf8" stroke="#c2492f" stroke-width="1.5"/><rect x="221" y="28" width="2.4" height="8" rx="1" fill="#c2492f"/><circle cx="222.2" cy="39" r="1.4" fill="#c2492f"/></g></g>' +
          [70, 130, 250, 310].map(x => seat(x, 118, 1.05, '#2f4a6b', '#2b2622')).join('') +
          '<g class="sc-lean">' + seat(190, 118, 1.05, '#2f4a6b', '#3b302a') + '</g>' +
          '<rect class="sc-note" x="186" y="96" width="7" height="5" fill="#fffdf8"/>'
        )
      },
      // 고등: 밤 공부, 문이 열리고 어른이 과일 접시를 놓고 간다
      high: {
        alt: '밤. 스탠드 아래 공부하는 사이 방문이 열리고, 과일 접시가 책상에 놓인다.',
        svg: svg120(
          '<rect width="360" height="120" fill="#2d3646"/>' +
          '<rect x="24" y="14" width="56" height="46" rx="3" fill="#1a212b" stroke="#5b6675" stroke-width="3"/><circle cx="62" cy="28" r="7" fill="#f3e3b3"/><circle cx="36" cy="44" r="1.2" fill="#e7e1cf"/><circle cx="48" cy="24" r="1" fill="#e7e1cf"/>' +
          '<circle cx="118" cy="28" r="11" fill="#e9e1d3"/><line class="sc-hand" x1="118" y1="28" x2="118" y2="20" stroke="#2b2622" stroke-width="1.6"/>' +
          '<rect x="296" y="26" width="40" height="72" fill="#f3d98a"/>' +
          '<g class="sc-parent"><g transform="translate(0 98)">' + walker('#7a8a6a', 0.95, '', '<g class="sc-plateH"><ellipse cx="-14" cy="-27" rx="9" ry="3" fill="#fffdf8"/><circle cx="-17" cy="-29" r="2.2" fill="#f3d98a"/><circle cx="-12" cy="-29" r="2.2" fill="#e88a5a"/></g>') + '</g></g>' +
          '<rect class="sc-door" x="296" y="26" width="40" height="72" fill="#6b5444"/><circle cx="302" cy="64" r="2" fill="#e8b04a"/>' +
          '<rect y="98" width="360" height="22" fill="#3a332e"/>' +
          '<polygon points="214,40 176,92 252,92" fill="#f3d98a" opacity=".22"/>' +
          seat(196, 100, 1.25, '#3b5a7a', '#2b2622').replace('<g>', '<g class="sc-nod">') +
          '<rect x="120" y="88" width="160" height="7" fill="#6b5444"/><rect x="128" y="95" width="6" height="25" fill="#5b4a3d"/><rect x="266" y="95" width="6" height="25" fill="#5b4a3d"/>' +
          '<line x1="230" y1="88" x2="224" y2="56" stroke="#8fa3ad" stroke-width="3"/><path d="M212 44 L230 40 L232 50 Z" fill="#8fa3ad"/>' +
          '<rect x="134" y="80" width="30" height="5" fill="#c2492f"/><rect x="136" y="75" width="26" height="5" fill="#e8b04a"/><rect x="133" y="70" width="28" height="5" fill="#8fa3ad"/>' +
          '<g class="sc-plateD"><ellipse cx="250" cy="86" rx="11" ry="3" fill="#fffdf8"/><circle cx="246" cy="84" r="2.5" fill="#f3d98a"/><circle cx="251" cy="84" r="2.5" fill="#e88a5a"/><circle cx="255" cy="84" r="2.3" fill="#f3d98a"/></g>'
        )
      },
      // 청년: 해 뜨고 지는 도시, 정류장에서 기다리다 버스를 탄다
      youth: {
        alt: '도시의 버스 정류장. 한 사람이 기다리다 버스에 오르고, 밤이 되면 빌딩 창에 불이 켜진다.',
        svg: outdoor({
          back: '<rect x="0" y="40" width="40" height="60" fill="#9aa9b0"/><rect x="46" y="22" width="44" height="78" fill="#8a9aa3"/><rect x="96" y="50" width="34" height="50" fill="#a5b2b8"/>' +
            '<rect x="200" y="30" width="40" height="70" fill="#8a9aa3"/><rect x="246" y="56" width="30" height="44" fill="#9aa9b0"/><rect x="300" y="34" width="60" height="66" fill="#8a9aa3"/>' +
            windows(52, 30, 3, 6, 7, 6, 5, '#7d8c94') + windows(206, 38, 3, 5, 7, 6, 5, '#7d8c94') + windows(308, 42, 4, 4, 7, 6, 6, '#7d8c94'),
          body: '<rect y="92" width="360" height="8" fill="#b9b2a6"/><rect y="100" width="360" height="20" fill="#5a5550"/><path d="M0 110 h360" stroke="#e9e1d3" stroke-width="1.5" stroke-dasharray="12 10"/>' +
            '<rect x="232" y="58" width="3" height="34" fill="#6f655c"/><rect x="226" y="52" width="16" height="10" rx="2" fill="#3f7a5a"/>' +
            '<g class="sc-wait"><g transform="translate(254 94)">' + walker('#3f7a5a', 0.78, '', '<rect x="4" y="-30" width="3" height="5" fill="#2b2622"/>') + '</g></g>' +
            '<g class="sc-bus"><rect x="0" y="62" width="112" height="36" rx="6" fill="#3f7a5a"/><rect x="0" y="62" width="112" height="6" rx="3" fill="#e8b04a"/>' +
            windows(8, 70, 5, 1, 16, 12, 4, '#cfe0e3') + '<circle cx="24" cy="99" r="6" fill="#2b2622"/><circle cx="88" cy="99" r="6" fill="#2b2622"/></g>',
          lit: windows(52, 30, 3, 6, 7, 6, 5, ['#f3d98a', 'none', 'none']) + windows(206, 38, 3, 5, 7, 6, 5, ['none', '#f3d98a']) + windows(308, 42, 4, 4, 7, 6, 6, ['#f3d98a', 'none', '#f3d98a'])
        })
      },
      // 30대: 사무실. 해가 지고 밤이 와도 키보드 소리, 커피 김, 지나가는 동료
      thirties: {
        alt: '사무실. 창밖 해가 지고 빌딩에 불이 켜지는 동안, 한 사람이 모니터 앞에서 계속 일한다.',
        svg: svg120(
          '<defs><clipPath id="scWinO"><rect x="16" y="10" width="200" height="80"/></clipPath><clipPath id="scScreen"><rect x="214" y="54" width="66" height="30"/></clipPath></defs>' +
          '<rect width="360" height="120" fill="#e9e1d3"/>' +
          '<g clip-path="url(#scWinO)"><rect class="sc-sky" fill="#bfdde8" width="360" height="120"/><circle class="sc-sunO" r="11" fill="#f0b048"/><circle class="sc-moonO" r="9" fill="#f3e3b3"/>' +
          '<rect x="20" y="46" width="30" height="44" fill="#9aa1a8"/><rect x="56" y="30" width="36" height="60" fill="#8a929a"/><rect x="98" y="54" width="26" height="36" fill="#9aa1a8"/><rect x="130" y="36" width="40" height="54" fill="#8a929a"/><rect x="176" y="58" width="40" height="32" fill="#9aa1a8"/></g>' +
          '<rect x="16" y="10" width="200" height="80" fill="none" stroke="#fffdf8" stroke-width="4"/><line x1="116" y1="10" x2="116" y2="90" stroke="#fffdf8" stroke-width="3"/>' +
          '<circle cx="320" cy="26" r="11" fill="#fffdf8" stroke="#6f655c" stroke-width="1.5"/><line class="sc-hand2" x1="320" y1="26" x2="320" y2="18" stroke="#2b2622" stroke-width="1.6"/>' +
          '<rect y="104" width="360" height="16" fill="#b9a58a"/>' +
          '<g class="sc-pass"><g transform="translate(0 104)">' + walker('#c2492f', 0.9, '', '<rect x="5" y="-30" width="9" height="11" fill="#fffdf8"/>') + '</g></g>' +
          '<rect x="208" y="48" width="78" height="42" rx="4" fill="#2b2622"/><rect x="214" y="54" width="66" height="30" fill="#cfe0e3"/>' +
          '<g clip-path="url(#scScreen)"><g class="sc-code">' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => '<rect x="219" y="' + (58 + i * 7) + '" width="' + [40, 28, 50, 22, 36, 46, 30, 18][i] + '" height="3" fill="' + (i % 3 ? '#8fa3ad' : '#c2492f') + '"/>').join('') + '</g></g>' +
          '<rect x="242" y="90" width="10" height="4" fill="#2b2622"/>' +
          seat(176, 104, 1.3, '#4a5a6a') +
          '<line class="sc-type" x1="186" y1="86" x2="204" y2="92" stroke="#4a5a6a" stroke-width="4" stroke-linecap="round"/>' +
          '<rect x="140" y="94" width="160" height="6" fill="#8a6a4f"/>' +
          '<rect x="296" y="84" width="10" height="10" rx="2" fill="#fffdf8"/><path class="sc-steam" d="M300 80 q-3 -5 0 -10 q3 -5 0 -10" fill="none" stroke="#b8b0a4" stroke-width="1.5"/>' +
          '<rect class="sc-dark" width="360" height="120" fill="#141c2c"/>' +
          '<rect class="sc-glow" x="200" y="40" width="94" height="58" rx="12" fill="#cfe0e3"/>'
        )
      },
      // 중년: 해 질 녘 아파트 단지, 가방을 들고 집으로 걷는 사람, 밤이면 창마다 불
      midlife: {
        alt: '아파트 단지. 해가 지면 창마다 불이 켜지고, 가로등 아래로 한 사람이 가방을 들고 집으로 걷는다.',
        svg: outdoor({
          back: '<rect x="14" y="20" width="78" height="80" fill="#c9bfb0"/><rect x="104" y="36" width="66" height="64" fill="#d3c9ba"/><rect x="250" y="16" width="96" height="84" fill="#c9bfb0"/>' +
            windows(22, 28, 5, 6, 9, 6, 5, '#8a8f96') + windows(112, 44, 4, 5, 9, 6, 5, '#8a8f96') + windows(258, 24, 6, 7, 8, 6, 5, '#8a8f96'),
          body: '<rect y="100" width="360" height="20" fill="#8a837a"/><rect y="98" width="360" height="3" fill="#a59d92"/>' +
            '<rect x="211" y="44" width="4" height="56" fill="#57524b"/><rect x="204" y="40" width="18" height="6" rx="3" fill="#57524b"/>' +
            '<g class="sc-home"><g transform="translate(0 106)">' + walker('#6f655c', 0.95, '', '<rect x="6" y="-22" width="11" height="9" rx="2" fill="#8a6a4f"/>') + '</g></g>',
          lit: windows(22, 28, 5, 6, 9, 6, 5, ['#f3d98a', 'none', '#e8b04a', 'none']) + windows(112, 44, 4, 5, 9, 6, 5, ['none', '#f3d98a', '#f3d98a']) + windows(258, 24, 6, 7, 8, 6, 5, ['#f3d98a', 'none', 'none', '#e8b04a']) +
            '<circle cx="213" cy="48" r="26" fill="#f3d98a" opacity=".25"/><circle cx="213" cy="47" r="3.5" fill="#f3e3b3"/>'
        })
      },
      // 노년: 공원 벤치, 떨어지는 낙엽, 모이를 쪼는 비둘기
      senior: {
        alt: '가을 공원. 나뭇잎이 하나둘 떨어지고, 벤치에 앉은 사람 앞에서 비둘기가 모이를 쫀다.',
        svg: outdoor({
          back: '<path d="M0 90 Q90 70 180 86 T360 80 L360 100 L0 100 Z" fill="#b9c49a"/>' +
            '<rect x="70" y="44" width="10" height="56" fill="#8a6a4f"/><circle cx="75" cy="36" r="28" fill="#d98b4a"/><circle cx="52" cy="48" r="18" fill="#c2492f"/><circle cx="100" cy="46" r="19" fill="#e8b04a"/>',
          body: '<rect y="98" width="360" height="22" fill="#d8c49c"/>' +
            ['sc-leaf1', 'sc-leaf2', 'sc-leaf3'].map((c, i) => '<ellipse class="sc-leaf ' + c + '" cx="' + [60, 92, 110][i] + '" cy="50" rx="3.5" ry="1.8" fill="' + ['#c2492f', '#e8b04a', '#d98b4a'][i] + '"/>').join('') +
            '<rect x="180" y="80" width="84" height="5" rx="2" fill="#8a6a4f"/><rect x="180" y="70" width="84" height="4" rx="2" fill="#8a6a4f"/><rect x="186" y="85" width="4" height="15" fill="#6b5444"/><rect x="254" y="85" width="4" height="15" fill="#6b5444"/>' +
            '<g class="sc-nod">' + seat(220, 82, 1.1, '#7a8a6a', '#dcc2a4') + '<path d="M212.3 49 a7.7 7.7 0 0 1 15.4 0 Z" fill="#ece6da"/></g>' +
            '<path d="M244 100 L241 70 q0 -5 5 -5" fill="none" stroke="#6b5444" stroke-width="2.5" stroke-linecap="round"/>' +
            ['sc-peck', 'sc-peck sc-peck2'].map((c, i) => '<g class="' + c + '"><ellipse cx="' + (290 + i * 26) + '" cy="104" rx="7" ry="4.5" fill="#8f949c"/><circle cx="' + (296 + i * 26) + '" cy="100" r="3" fill="#7d828a"/><polygon points="' + (299 + i * 26) + ',99 ' + (303 + i * 26) + ',100.5 ' + (299 + i * 26) + ',102" fill="#e8b04a"/></g>').join('')
        })
      },
      // 황혼: 바다로 지는 해, 밀려오는 물결, 날아가는 새
      twilight: {
        alt: '바닷가 언덕. 해가 바다로 지고 물결이 밀려오며, 새들이 하늘을 가로지른다.',
        svg: outdoor({
          back: '<rect y="80" width="360" height="40" fill="#8fa3ad"/>' +
            '<g class="sc-wave"><path d="M0 90 q10 -3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#dfe8ea" stroke-width="1.5" opacity=".8"/>' +
            '<path d="M0 104 q10 -3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#dfe8ea" stroke-width="1.5" opacity=".6"/></g>' +
            '<g class="sc-birds"><path class="sc-flap" d="M0 30 q5 -5 10 0 q5 -5 10 0" fill="none" stroke="#5b5650" stroke-width="1.8"/><path class="sc-flap" d="M22 40 q4 -4 8 0 q4 -4 8 0" fill="none" stroke="#5b5650" stroke-width="1.6"/></g>',
          body: '<path d="M0 98 Q60 82 140 102 L140 120 L0 120 Z" fill="#7a8f6a"/>' +
            seat(70, 96, 1.1, '#c2492f', '#dcc2a4') + '<path d="M62.3 63 a7.7 7.7 0 0 1 15.4 0 Z" fill="#ece6da"/>'
        })
      }
    }
  };

  // ── 저녁의 집 그림 도우미 (v0.77) ──
  // 아이 나이 단계: 0 아기 · 1 유아(1~6) · 2 초등(7~12) · 3 십대(13~19) · 4 다 큰 아이(20~29)
  function kidStage(a) { return a < 1 ? 0 : a < 7 ? 1 : a < 13 ? 2 : a < 20 ? 3 : 4; }
  // 앉은 사람, 60세가 넘으면 흰머리
  function sitter(x, y, s, c, age) {
    return seat(x, y, s, c) + (age >= 60 ? '<path d="M' + (x - 7 * s).toFixed(1) + ' ' + (y - 30.5 * s).toFixed(1) + ' a' + (7 * s).toFixed(1) + ' ' + (7 * s).toFixed(1) + ' 0 0 1 ' + (14 * s).toFixed(1) + ' 0" fill="#dcd6cc"/>' : '');
  }
  // 바닥의 아이: 아기는 바구니 침대에서 숨 쉬고, 유아는 블록, 초등은 스케치북, 십대는 휴대폰 불빛
  function kid(x, y, st, c) {
    if (st === 0) return '<rect x="' + (x - 11) + '" y="' + (y - 9) + '" width="22" height="9" rx="4" fill="#fffdf8" stroke="#c9b9a4"/>' +
      '<circle cx="' + (x - 5) + '" cy="' + (y - 10) + '" r="3.2" fill="#e9c9a8"/><g class="sc-breathe"><rect x="' + (x - 2) + '" y="' + (y - 12) + '" width="10" height="4" rx="2" fill="' + c + '"/></g>';
    const s = [0, 0.45, 0.58, 0.72, 0.82][st];
    const prop = st === 1 ? '<rect x="' + (x + 6) + '" y="' + (y - 5) + '" width="5" height="5" fill="#c2492f"/><rect x="' + (x + 8) + '" y="' + (y - 10) + '" width="5" height="5" fill="#2f5aa0"/>'
      : st === 2 ? '<rect x="' + (x + 4) + '" y="' + (y - 9) + '" width="9" height="7" fill="#fffdf8" stroke="#c9b9a4" stroke-width=".6"/>'
      : st === 3 ? '<rect x="' + (x + 4) + '" y="' + (y - 18) + '" width="3" height="5" fill="#9fd0e8"/>' : '';
    return seat(x, y, s, c) + prop;
  }
  // 엎드린 강아지 (꼬리를 흔든다)
  function dog(x, y, c) {
    return '<g><g class="sc-sway"><path d="M' + (x - 9) + ' ' + (y - 4) + ' q-5 -3 -6 -8" stroke="' + c + '" stroke-width="2" fill="none" stroke-linecap="round"/></g>' +
      '<ellipse cx="' + x + '" cy="' + (y - 3) + '" rx="10" ry="4" fill="' + c + '"/><circle cx="' + (x + 10) + '" cy="' + (y - 6) + '" r="4" fill="' + c + '"/>' +
      '<ellipse cx="' + (x + 8) + '" cy="' + (y - 7) + '" rx="1.6" ry="3" fill="#4a4038" opacity=".55"/><circle cx="' + (x + 14) + '" cy="' + (y - 5) + '" r="1" fill="#2b2622"/></g>';
  }
  // 앉은 고양이 (꼬리가 천천히 움직인다): 발이 (x, y)
  function cat(x, y, c) {
    return '<g><g class="sc-sway sc-sway2"><path d="M' + (x + 4) + ' ' + (y - 1) + ' q7 0 6 -9" stroke="' + c + '" stroke-width="2" fill="none" stroke-linecap="round"/></g>' +
      '<path d="M' + (x - 5) + ' ' + y + ' q0 -10 5 -11 q5 1 5 11 z" fill="' + c + '"/><circle cx="' + x + '" cy="' + (y - 13) + '" r="3.6" fill="' + c + '"/>' +
      '<path d="M' + (x - 3.4) + ' ' + (y - 15) + ' l.6 -3.4 2 2.2 z M' + (x + 3.4) + ' ' + (y - 15) + ' l-.6 -3.4 -2 2.2 z" fill="' + c + '"/></g>';
  }
  // 따로 사는 자식들의 가족사진 액자
  function photo(p, n) {
    let heads = '';
    for (let i = 0; i < Math.min(n, 3) + 1; i++) heads += '<circle cx="' + (p[0] + 5 + i * 6) + '" cy="' + (p[1] + 9) + '" r="2.2" fill="#e9c9a8"/><rect x="' + (p[0] + 3 + i * 6) + '" y="' + (p[1] + 11) + '" width="4" height="5" fill="' + ['#3f6f8f', '#a0574a', '#e8b04a', '#3f7a5a'][i] + '"/>';
    return '<rect x="' + p[0] + '" y="' + p[1] + '" width="' + (Math.min(n, 3) * 6 + 10) + '" height="19" fill="#fffdf8" stroke="#8a6a4f" stroke-width="2"/>' + heads;
  }
  // 창밖 밤 풍경: city 높은 아파트 · local 산과 낮은 불빛 · villa 빌라와 골목
  function nightView(x, y, w, hh, view) {
    const lit = (bx, by, n) => { let o = ''; for (let i = 0; i < n; i++) o += '<rect x="' + (bx + (i % 3) * 4) + '" y="' + (by + Math.floor(i / 3) * 5) + '" width="2" height="2.5" fill="#f3d98a"/>'; return o; };
    let v = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" fill="#2a3550"/><circle cx="' + (x + w - 10) + '" cy="' + (y + 9) + '" r="4" fill="#f3e3b3"/>';
    const b = y + hh;
    if (view === 'city') v += '<rect x="' + (x + 4) + '" y="' + (b - 30) + '" width="14" height="30" fill="#3a4560"/>' + lit(x + 6, b - 27, 12) + '<rect x="' + (x + 22) + '" y="' + (b - 38) + '" width="14" height="38" fill="#323c56"/>' + lit(x + 24, b - 35, 15) + '<rect x="' + (x + 40) + '" y="' + (b - 24) + '" width="14" height="24" fill="#3a4560"/>' + lit(x + 42, b - 21, 9);
    else if (view === 'local') v += '<path d="M' + x + ' ' + (b - 10) + ' q' + w * 0.3 + ' -20 ' + w * 0.6 + ' -6 q' + w * 0.2 + ' -8 ' + w * 0.4 + ' 0 v10 h-' + w + ' z" fill="#2f3a4c"/>' + '<rect x="' + (x + 8) + '" y="' + (b - 14) + '" width="12" height="14" fill="#3a4560"/>' + lit(x + 10, b - 11, 6);
    else v += '<rect x="' + (x + 2) + '" y="' + (b - 18) + '" width="20" height="18" fill="#3a4560"/>' + lit(x + 6, b - 15, 6) + '<rect x="' + (x + 26) + '" y="' + (b - 22) + '" width="18" height="22" fill="#323c56"/>' + lit(x + 29, b - 19, 6);
    return v + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" fill="none" stroke="#fffdf8" stroke-width="3"/><line x1="' + (x + w / 2) + '" y1="' + y + '" x2="' + (x + w / 2) + '" y2="' + b + '" stroke="#fffdf8" stroke-width="2"/>';
  }
  // 천장 등과 불빛
  function lamp(x) {
    return '<circle cx="' + x + '" cy="30" r="46" fill="#f3d98a" opacity=".16"/><line x1="' + x + '" y1="0" x2="' + x + '" y2="16" stroke="#6f655c"/><path d="M' + (x - 9) + ' 24 q9 -12 18 0 z" fill="#e8b04a"/><circle cx="' + x + '" cy="25" r="2.5" fill="#fff6cf"/>';
  }
  // 오른쪽 바깥: 가로등 아래 집 앞 (차가 있으면 서 있다)
  // 상점 데이터의 차 (v1.12: 실제 모델, body·color)
  function carData(id) {
    const S = window.GAME_DATA && window.GAME_DATA.shop;
    const r = S && S.carRename && S.carRename[id];
    return S && S.items.find(i => i.id === (r || id));
  }
  // 차 모양 다섯 가지 (바퀴 아래가 y 104)
  const wheel = (x, r) => '<circle cx="' + x + '" cy="104" r="' + r + '" fill="#2b2622"/><circle cx="' + x + '" cy="104" r="' + (r * 0.4) + '" fill="#8a8078"/>';
  const CAR_BODY = {
    mini: c => '<path d="M297 104 v-8 q0 -3 3 -3 h4 l5 -7 h13 l4 7 h3 q3 0 3 3 v8 z" fill="' + c + '"/><path d="M310 87 h11 l3 6 h-17 z" fill="#9fc3d6"/>' + wheel(304, 3.5) + wheel(325, 3.5) + '<rect x="330" y="97" width="2" height="2" fill="#fff6cf"/>',
    sedan: c => '<path d="M292 104 v-7 q0 -3 4 -4 l9 -2 l7 -7 h17 l8 7 l6 1 q4 1 4 4 v8 z" fill="' + c + '"/><path d="M314 86 h14 l6 6 h-26 z" fill="#9fc3d6"/>' + wheel(302, 3.8) + wheel(333, 3.8) + '<rect x="342" y="96" width="3" height="2" fill="#fff6cf"/>',
    suv: c => '<path d="M291 104 v-11 q0 -3 3 -4 l7 -1 l5 -8 h22 l5 8 l5 1 q4 1 4 4 v11 z" fill="' + c + '"/><path d="M308 82 h9 v8 h-13 z M319 82 h9 l3 8 h-12 z" fill="#9fc3d6"/><rect x="306" y="78" width="24" height="2" fill="#2b2622" opacity=".5"/>' + wheel(302, 4.3) + wheel(333, 4.3) + '<rect x="342" y="94" width="3" height="2" fill="#fff6cf"/>',
    van: c => '<path d="M288 104 v-14 q0 -4 4 -5 l8 -7 h36 q5 0 5 5 v21 z" fill="' + c + '"/><path d="M303 81 h9 v8 h-15 z M315 81 h9 v8 h-9 z M327 81 h9 v8 h-9 z" fill="#9fc3d6"/>' + wheel(299, 4.2) + wheel(332, 4.2) + '<rect x="340" y="94" width="2" height="2" fill="#fff6cf"/>',
    sport: c => '<path d="M289 104 v-5 q0 -3 4 -3 l13 -2 l8 -6 h12 l10 6 l7 1 q4 1 4 4 v5 z" fill="' + c + '"/><path d="M316 89 h9 l7 5 h-20 z" fill="#9fc3d6"/>' + wheel(300, 3.8) + wheel(335, 3.8) + '<rect x="343" y="98" width="3" height="1.5" fill="#fff6cf"/>'
  };
  // ── 모델별 옆모습 (v1.13): 오른쪽이 앞. 바닥 y=0, 위로 갈수록 음수. 길이 L, 높이는 px ──
  // rear: [x, 높이] 트렁크·해치 끝, roof: [앞뒤 x, 높이], ws: [x, 높이] 앞유리가 보닛과 만나는 곳, nose: 앞 끝 높이
  // belt: 창 아래선 높이, pillars: 창 기둥 x, wheels: [뒤 x, 앞 x, 반지름], 나머지는 모델의 특징
  const CAR_ART = {
    car_morning: { L: 44, rear: [2, 13], roof: [9, 26, 20], ws: [34, 12], nose: 10.5, belt: 12, pillars: [21], wheels: [9, 35, 4.2], lamp: 'round', tail: 'tall' },
    car_casper: { L: 44, rear: [0.6, 16], roof: [4, 30, 22.5], ws: [36, 13.5], nose: 13, belt: 13.5, pillars: [17], wheels: [8.5, 35.5, 4.6], lamp: 'circle', tail: 'circle', twoTone: '#2b2a2c', rack: true, clad: true },
    car_avante: { cp: 3, L: 56, rear: [8, 11.5], roof: [17, 31, 18], ws: [41, 11.5], nose: 9, belt: 11.5, pillars: [26], wheels: [11, 45, 4.4], lamp: 'sharp', tail: 'bar', crease: true },
    car_sonata: { cp: 2, L: 58, rear: [5, 12], roof: [21, 33, 18.2], ws: [42, 11], nose: 8.8, belt: 11.5, pillars: [29], wheels: [11.5, 47, 4.5], lamp: 'bar', tail: 'bar', fastback: true },
    car_grandeur: { cp: 3, L: 62, rear: [9, 12.5], roof: [20, 37, 19], ws: [46, 12], nose: 10.5, belt: 12.2, pillars: [30], wheels: [12, 50, 4.7], lamp: 'bar', tail: 'bar', chrome: true },
    car_tucson: { L: 54, rear: [2, 16], roof: [7, 34, 23], ws: [42, 14], nose: 12.5, belt: 14.5, pillars: [22], wheels: [10, 44, 5], lamp: 'sharp', tail: 'tall', clad: true, rails: true, kink: true },
    car_santafe: { L: 58, rear: [0.6, 18], roof: [3, 39, 25], ws: [45, 15], nose: 14.5, belt: 15.5, pillars: [16, 31], wheels: [10.5, 47, 5.2], lamp: 'h', tail: 'h', clad: true, rails: true },
    car_palisade: { L: 64, rear: [0.8, 18.5], roof: [4, 45, 26], ws: [51, 15.5], nose: 15, belt: 16, pillars: [17, 33], wheels: [11, 52, 5.4], lamp: 'vert', tail: 'vert', rails: true, chrome: true },
    car_carnival: { L: 64, rear: [0.6, 20], roof: [3, 47, 27], ws: [57, 15], nose: 13, belt: 15.5, pillars: [17, 36], wheels: [10, 53, 4.7], lamp: 'sharp', tail: 'tall', slide: true, chrome: true },
    car_ioniq5: { L: 52, rear: [0.8, 15.5], roof: [4, 32, 22], ws: [41, 13], nose: 12, belt: 13.5, pillars: [20], wheels: [10, 42, 4.9], lamp: 'pixel', tail: 'pixel', aero: true, clam: true },
    car_g80: { cp: 3, L: 62, rear: [10, 12], roof: [22, 36, 19], ws: [45, 12], nose: 10, belt: 12, pillars: [30], wheels: [12, 50, 4.8], lamp: 'two', tail: 'two', chrome: true, spokes: true },
    car_modely: { L: 56, rear: [2, 13], roof: [15, 30, 22], ws: [41, 12.5], nose: 10.5, belt: 13, pillars: [24], wheels: [11, 45, 4.8], lamp: 'slim', tail: 'slim', aero: true, glassRoof: true, curve: true },
    car_bmw5: { cp: 3, L: 60, rear: [8, 12], roof: [19, 35, 19], ws: [44, 11.5], nose: 9.5, belt: 12, pillars: [28], wheels: [12, 48, 4.7], lamp: 'sharp', tail: 'bar', kink: true, spokes: true, chrome: true },
    car_eclass: { cp: 3, L: 60, rear: [8, 12.5], roof: [18, 34, 19.5], ws: [43, 12], nose: 10.5, belt: 12.3, pillars: [27], wheels: [12, 48, 4.7], lamp: 'two', tail: 'bar', chrome: true, spokes: true, curve: true },
    car_911: { L: 54, rear: [1, 10], roof: [21, 28, 16], ws: [35, 10], nose: 6.5, belt: 10.5, pillars: [], wheels: [11, 43, 4.7], lamp: 'round', tail: 'bar', fastback: true, spoiler: true, spokes: true, haunch: true }
  };
  // 색을 조금 밝게·어둡게 (하이라이트·그림자)
  function tone(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const f = c => Math.max(0, Math.min(255, Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k))));
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(c => f(c).toString(16).padStart(2, '0')).join('');
  }
  function carSide(id, color) {
    const a = CAR_ART[id];
    if (!a) return '';
    const n = v => Math.round(v * 10) / 10;
    const L = a.L, [rx, rh] = a.rear, [rl, rr, H] = a.roof, [wx, wh] = a.ws, c = 2.5, bel = a.belt;
    // 몸통: 뒤 아래 → 뒤 끝 → (트렁크) → 뒷유리 → 지붕 → 앞유리 → 보닛 → 앞 끝 → 아래
    const back = a.haunch ? 'M1 ' + -c + ' q-1.5 -4 0 -7 q2 -2 ' + (rx + 2) + ' ' + -(rh - 7) : 'M1 ' + -c + ' L0.4 ' + -(rh - 2.2) + ' q0.2 -2 2 -2.2';
    const roofPath = a.curve || a.fastback ? ' Q' + n((rx + rl) / 2 - 2) + ' ' + -(H + 0.8) + ' ' + rl + ' ' + -H : ' L' + rl + ' ' + -H;
    const body = back + ' L' + rx + ' ' + -rh + roofPath + ' L' + rr + ' ' + -H +
      ' Q' + n(rr + 3) + ' ' + -(H - 0.3) + ' ' + wx + ' ' + -wh + ' L' + (L - 2) + ' ' + -a.nose + ' q2 0.4 2 2.6 L' + L + ' ' + -c + ' Z';
    // 창: 지붕선 안쪽, belt 위
    const lerp = (x1, y1, x2, y2, y) => x1 + (x2 - x1) * (y - y1) / (y2 - y1);
    // cp: 세단의 뒷기둥(C필러) 두께 — 옆창이 뒷유리까지 이어지지 않게
    const wb = (bel >= rh ? lerp(rx, rh, rl, H, bel) + 0.9 : rx + 1.2) + (a.cp || 0);
    const fb = lerp(rr, H, wx, wh, bel) - 1.1;
    const top = -(H - 1.3);
    let s = '<ellipse cx="' + L / 2 + '" cy="0.8" rx="' + (L / 2 + 2) + '" ry="1.8" fill="#000" opacity=".28"/>';
    // 가로등 빛을 받는 윤곽 (어두운 차도 밤에 보이게)
    s += '<path d="' + body + '" fill="' + color + '" stroke="' + tone(color, 0.45) + '" stroke-width=".6"/>';
    // 아래쪽 그늘과 위쪽 반사
    s += '<path d="M1 ' + -c + ' h' + (L - 1) + ' v' + -3.2 + ' h' + -(L - 1) + ' z" fill="' + tone(color, -0.28) + '"/>';
    s += '<path d="M' + n(wb - 1) + ' ' + -(bel - 0.6) + ' L' + n(L - 3) + ' ' + -(Math.min(bel, a.nose + 1) - 0.4) + '" stroke="' + tone(color, 0.35) + '" stroke-width=".7"/>';
    if (a.twoTone) s += '<path d="M' + (rl - 1) + ' ' + -(H + 0.1) + ' L' + rr + ' ' + -(H + 0.1) + ' L' + (rr + 1.6) + ' ' + -(H - 2) + ' L' + (rl - 2.2) + ' ' + -(H - 2) + ' z" fill="' + a.twoTone + '"/>';
    if (a.glassRoof) s += '<path d="M' + (rl - 1) + ' ' + -(H + 0.4) + ' L' + rr + ' ' + -(H + 0.4) + ' L' + (rr + 1) + ' ' + -(H - 1.2) + ' L' + (rl - 2) + ' ' + -(H - 1.2) + ' z" fill="#2c3644"/>';
    s += '<path d="M' + n(wb) + ' ' + -bel + ' L' + n(lerp(rx, rh, rl, H, -top) + 1.4 + (a.cp || 0) * 0.6) + ' ' + top + ' L' + n(rr - 0.6) + ' ' + top + ' L' + n(fb) + ' ' + -bel + ' z" fill="#9fc3d6"/>';
    // 유리 반사: 창 안쪽 아래 비스듬한 띠
    s += '<path d="M' + n(wb + 2) + ' ' + -bel + ' l3 ' + -(H - bel - 1.6) + ' h1.6 l-3 ' + (H - bel - 1.6) + ' z" fill="#e8f2f8" opacity=".35"/>';
    // 창 기둥 (BMW·투싼은 뒷기둥 꺾임)
    for (const p of a.pillars) s += '<rect x="' + p + '" y="' + top + '" width="1.6" height="' + (H - 1.3 - bel) + '" fill="' + color + '"/>';
    if (a.kink) s += '<path d="M' + n(wb + 1.2) + ' ' + -bel + ' l3 0 l-1.6 ' + -(H - bel - 2.5) + ' z" fill="' + color + '"/>';
    if (a.chrome) s += '<path d="M' + n(wb) + ' ' + -(bel - 0.3) + ' H' + n(fb) + '" stroke="#e3e6ea" stroke-width=".7"/>';
    if (a.rails) s += '<path d="M' + (rl + 1) + ' ' + -(H + 1.2) + ' H' + (rr - 1) + '" stroke="#3a3a3e" stroke-width="1"/><rect x="' + (rl + 1) + '" y="' + -(H + 1.4) + '" width="1" height="1.6" fill="#3a3a3e"/><rect x="' + (rr - 2) + '" y="' + -(H + 1.4) + '" width="1" height="1.6" fill="#3a3a3e"/>';
    if (a.rack) s += '<path d="M' + (rl + 3) + ' ' + -(H + 1.4) + ' h4 M' + (rr - 8) + ' ' + -(H + 1.4) + ' h4" stroke="#2b2a2c" stroke-width="1.2"/>';
    if (a.spoiler) s += '<path d="M2 ' + -(rh + 0.2) + ' l6 -0.6 l0.4 1.2 z" fill="' + tone(color, -0.3) + '"/>';
    // 문 선
    const door = a.pillars.length ? a.pillars[a.pillars.length - 1] + 0.8 : (rl + rr) / 2;
    s += '<path d="M' + door + ' ' + -(bel - 0.5) + ' V' + -(c + 1.5) + '" stroke="' + tone(color, -0.35) + '" stroke-width=".5"/>';
    if (a.pillars.length > 1) s += '<path d="M' + (a.pillars[0] + 0.8) + ' ' + -(bel - 0.5) + ' V' + -(c + 1.5) + '" stroke="' + tone(color, -0.35) + '" stroke-width=".5"/>';
    if (a.slide) s += '<path d="M' + (a.pillars[0] - 2) + ' ' + -(bel - 2.5) + ' H' + (a.pillars[1] + 1) + '" stroke="' + tone(color, -0.4) + '" stroke-width=".6"/>';
    if (a.crease) s += '<path d="M' + (wb + 2) + ' ' + -(c + 4.5) + ' L' + (door + 4) + ' ' + -(c + 6.5) + ' L' + (L - 6) + ' ' + -(c + 4.5) + '" stroke="' + tone(color, -0.25) + '" stroke-width=".5" fill="none"/>';
    if (a.clam) s += '<path d="M' + (L - 14) + ' ' + -(a.nose - 0.5) + ' L' + (L - 6) + ' ' + -(c + 3) + '" stroke="' + tone(color, -0.3) + '" stroke-width=".5"/>';
    // 거울과 손잡이
    s += '<path d="M' + n(fb - 1) + ' ' + -(bel + 0.2) + ' h2.4 v-1.6 h-1.6 z" fill="' + tone(color, -0.2) + '"/>';
    s += '<rect x="' + (door + 2.5) + '" y="' + -(bel - 1.6) + '" width="2.2" height=".6" fill="' + tone(color, -0.4) + '"/>';
    // 앞 램프 (모델마다 모양)
    const fx = L - 0.8, fy = -a.nose + 1.2;
    const lamp = {
      round: '<circle cx="' + (fx - 1.4) + '" cy="' + (fy + 0.6) + '" r="1.4" fill="#fff6cf"/>',
      circle: '<circle cx="' + (fx - 1.6) + '" cy="' + (fy + 1.4) + '" r="1.5" fill="#fff6cf" stroke="#2b2a2c" stroke-width=".5"/><rect x="' + (fx - 4) + '" y="' + (fy - 0.2) + '" width="3.4" height=".6" fill="#fff6cf"/>',
      sharp: '<path d="M' + (fx - 5) + ' ' + fy + ' L' + fx + ' ' + (fy - 0.4) + ' L' + fx + ' ' + (fy + 1.2) + ' z" fill="#fff6cf"/>',
      bar: '<rect x="' + (fx - 7) + ' " y="' + (fy - 0.4) + '" width="7" height=".7" fill="#fff6cf"/>',
      two: '<rect x="' + (fx - 5) + '" y="' + (fy - 0.2) + '" width="5" height=".55" fill="#fff6cf"/><rect x="' + (fx - 4.2) + '" y="' + (fy + 0.9) + '" width="4.2" height=".55" fill="#fff6cf"/>',
      pixel: '<rect x="' + (fx - 3.4) + '" y="' + (fy - 0.2) + '" width="1.2" height="1.2" fill="#fff6cf"/><rect x="' + (fx - 1.8) + '" y="' + (fy - 0.2) + '" width="1.2" height="1.2" fill="#fff6cf"/><rect x="' + (fx - 1.8) + '" y="' + (fy + 1.4) + '" width="1.2" height="1.2" fill="#fff6cf"/>',
      slim: '<path d="M' + (fx - 4.5) + ' ' + fy + ' q3 -0.8 4.5 0.4 v0.5 q-2 -0.3 -4.5 -0.4 z" fill="#fff6cf"/>',
      h: '<rect x="' + (fx - 1.2) + '" y="' + (fy - 0.6) + '" width=".8" height="3.4" fill="#fff6cf"/><rect x="' + (fx - 3.4) + '" y="' + (fy + 0.8) + '" width="2.4" height=".6" fill="#fff6cf"/>',
      vert: '<rect x="' + (fx - 1.2) + '" y="' + (fy - 0.6) + '" width="1" height="4.4" fill="#fff6cf"/><rect x="' + (fx - 3.6) + '" y="' + (fy - 0.6) + '" width="2.4" height=".6" fill="#fff6cf"/>'
    };
    s += lamp[a.lamp] || lamp.round;
    // 뒤 램프 (빨강)
    const tx = a.haunch ? 0 : 0.4, ty = -rh + 1.6;
    const tail = {
      tall: '<rect x="' + tx + '" y="' + ty + '" width="1.3" height="4" fill="#d24a3a"/>',
      circle: '<circle cx="' + (tx + 1) + '" cy="' + (ty + 1.6) + '" r="1.1" fill="#d24a3a"/>',
      bar: '<rect x="' + tx + '" y="' + (ty - 0.2) + '" width="6" height=".8" fill="#d24a3a"/>',
      two: '<rect x="' + tx + '" y="' + (ty - 0.2) + '" width="4.5" height=".5" fill="#d24a3a"/><rect x="' + tx + '" y="' + (ty + 0.8) + '" width="3.6" height=".5" fill="#d24a3a"/>',
      pixel: '<rect x="' + tx + '" y="' + ty + '" width="1.1" height="1.1" fill="#d24a3a"/><rect x="' + tx + '" y="' + (ty + 1.5) + '" width="1.1" height="1.1" fill="#d24a3a"/><rect x="' + (tx + 1.5) + '" y="' + ty + '" width="1.1" height="1.1" fill="#d24a3a"/>',
      slim: '<rect x="' + tx + '" y="' + ty + '" width="5" height=".6" fill="#d24a3a"/>',
      h: '<rect x="' + tx + '" y="' + (ty - 0.4) + '" width=".8" height="3.4" fill="#d24a3a"/><rect x="' + tx + '" y="' + (ty + 1) + '" width="2.4" height=".6" fill="#d24a3a"/>',
      vert: '<rect x="' + tx + '" y="' + (ty - 0.4) + '" width="1" height="4.4" fill="#d24a3a"/>'
    };
    s += tail[a.tail] || tail.bar;
    // 바퀴: 휠하우스(검은 테·클래딩) → 타이어 → 휠 (모델마다 스포크·에어로)
    const [w1, w2, r] = a.wheels;
    for (const x of [w1, w2]) {
      s += '<path d="M' + (x - r - (a.clad ? 2.2 : 1.3)) + ' ' + -c + ' a' + (r + (a.clad ? 2.2 : 1.3)) + ' ' + (r + (a.clad ? 2.2 : 1.3)) + ' 0 0 1 ' + 2 * (r + (a.clad ? 2.2 : 1.3)) + ' 0 z" fill="' + (a.clad ? '#2b2a2c' : tone(color, -0.5)) + '"/>';
      s += '<circle cx="' + x + '" cy="' + -r + '" r="' + r + '" fill="#1e1c1b"/>';
      if (a.aero) s += '<circle cx="' + x + '" cy="' + -r + '" r="' + n(r * 0.62) + '" fill="#9aa0a6"/><path d="M' + (x - r * 0.5) + ' ' + -r + ' h' + r + ' M' + x + ' ' + -(r * 1.5) + ' v' + r + '" stroke="#5a6068" stroke-width=".5"/>';
      else if (a.spokes) {
        s += '<circle cx="' + x + '" cy="' + -r + '" r="' + n(r * 0.66) + '" fill="#c9ccd1"/>';
        for (let i = 0; i < 5; i++) { const t = i * Math.PI * 2 / 5; s += '<path d="M' + x + ' ' + -r + ' l' + n(Math.cos(t) * r * 0.6) + ' ' + n(Math.sin(t) * r * 0.6) + '" stroke="#5a6068" stroke-width=".6"/>'; }
      } else s += '<circle cx="' + x + '" cy="' + -r + '" r="' + n(r * 0.55) + '" fill="#a9adb2"/><circle cx="' + x + '" cy="' + -r + '" r="' + n(r * 0.2) + '" fill="#5a6068"/>';
    }
    return '<g transform="translate(' + n(322 - L / 2) + ' 104.5)">' + s + '</g>';
  }
  function homeOutside(car) {
    const cd = car && carData(car);
    let c = cd ? carSide(cd.id, cd.color || '#3f5a7a') || (CAR_BODY[cd.body] ? CAR_BODY[cd.body](cd.color || '#3f5a7a') : '') : '';
    return '<rect x="284" width="76" height="120" fill="#232c44"/><circle cx="300" cy="16" r="1" fill="#f3e3b3"/><circle cx="326" cy="10" r="1.1" fill="#f3e3b3"/><circle cx="340" cy="30" r="1" fill="#f3e3b3"/>' +
      '<rect x="284" y="104" width="76" height="16" fill="#4a4a52"/><path d="M290 112 h60" stroke="#f3e3b3" stroke-width="1" stroke-dasharray="6 5" opacity=".5"/>' +
      '<circle cx="352" cy="60" r="26" fill="#f3d98a" opacity=".14"/><rect x="351" y="56" width="2.5" height="48" fill="#6f655c"/><path d="M346 58 h11 l-2 -4 h-7 z" fill="#8a8078"/><circle cx="352" cy="59" r="2" fill="#fff6cf"/>' +
      c + '<rect x="279" width="7" height="120" fill="#8a7a68"/>';
  }
  // 사는 곳마다 방 배치. room(view) 은 벽·창·가구(사람 뒤), front 는 사람 앞 가구. 좌표는 사람·아이·강아지·고양이 자리
  const HOME_LAYOUT = {
    jeonse: { seatY: 96, me: [128, 162, 145], parents: [], kids: [86, 236, 258], dog: [184, 120], cat: [[200, 72], [70, 64]], photo: [228, 18],
      room: v => '<rect width="284" height="120" fill="#e6dccb"/><rect y="98" width="284" height="22" fill="#a57f5c"/>' + nightView(18, 16, 60, 48, v) +
        '<path d="M12 12 q8 26 2 56 h-4 v-56 z M84 12 q-8 26 -2 56 h4 v-56 z" fill="#7a8fa3" opacity=".9"/>' + lamp(150) +
        '<rect x="214" y="86" width="56" height="14" fill="#8a6a4f"/><rect x="220" y="58" width="44" height="26" rx="2" fill="#2b2622"/><rect class="sc-tv" x="222" y="60" width="40" height="22" fill="#7fb0c8"/>' +
        '<ellipse cx="150" cy="112" rx="70" ry="6" fill="#c9a679" opacity=".6"/><rect x="100" y="72" width="104" height="24" rx="6" fill="#7a8fa3"/>',
      front: '<rect x="96" y="92" width="112" height="11" rx="4" fill="#8fa3b5"/><rect x="92" y="82" width="10" height="21" rx="4" fill="#6f8399"/><rect x="202" y="82" width="10" height="21" rx="4" fill="#6f8399"/>' },
    own: null,
    monthly: { seatY: 92, me: [196, 228, 205], parents: [], kids: [112, 140, 84], dog: [238, 104], cat: [[258, 88], [150, 50]], photo: [40, 30],
      room: v => '<rect width="284" height="120" fill="#ece2d2"/><rect y="98" width="284" height="22" fill="#b89470"/>' + nightView(120, 16, 40, 34, v) + lamp(214) +
        '<rect x="30" y="76" width="62" height="4" fill="#8a6a4f"/><rect x="34" y="80" width="3" height="20" fill="#8a6a4f"/><rect x="85" y="80" width="3" height="20" fill="#8a6a4f"/>' +
        '<rect x="46" y="64" width="22" height="13" rx="1" fill="#2b2622"/><rect class="sc-tv" x="48" y="66" width="18" height="9" fill="#9fd0e8"/><rect x="72" y="70" width="8" height="6" rx="2" fill="#fffdf8"/>' +
        '<rect x="170" y="94" width="104" height="10" fill="#8a6a4f"/><rect x="172" y="86" width="100" height="9" rx="3" fill="#fffdf8"/><rect x="174" y="80" width="18" height="8" rx="3" fill="#f3ead9"/>',
      front: '<path d="M214 86 h58 v9 h-58 q-4 -4 0 -9 z" fill="#c2492f" opacity=".85"/>' },
    parents: { seatY: 104, me: [178, 202, 178], parents: [118, 142], kids: [92, 238, 258], dog: [250, 120], cat: [[60, 60], [244, 70]], photo: [196, 18],
      room: v => { let st = ''; for (let x = 6; x < 284; x += 14) st += '<rect x="' + x + '" width="5" height="98" fill="#e2cfa8" opacity=".45"/>'; return '<rect width="284" height="120" fill="#efe2c8"/>' + st + '<rect y="98" width="284" height="22" fill="#d8b47a"/>' + nightView(20, 16, 54, 44, v) +
        '<rect x="128" y="2" width="44" height="5" rx="2" fill="#fffdf8"/><ellipse cx="150" cy="36" rx="70" ry="34" fill="#f3f0dc" opacity=".14"/>' +
        '<rect x="226" y="70" width="48" height="30" fill="#7a5236"/><rect x="228" y="72" width="44" height="12" fill="#8a6244"/><rect x="232" y="50" width="32" height="20" rx="3" fill="#4a4038"/><rect class="sc-tv" x="235" y="53" width="22" height="14" fill="#7fb0c8"/>' +
        '<rect x="140" y="18" width="22" height="16" fill="#fffdf8" stroke="#8a6a4f" stroke-width="2"/><path d="M143 31 l5 -7 4 5 3 -3 4 5 z" fill="#8fa38a"/>'; },
      front: '<rect x="106" y="100" width="114" height="6" rx="2" fill="#8a5a3a"/><rect x="112" y="106" width="4" height="8" fill="#6a4228"/><rect x="210" y="106" width="4" height="8" fill="#6a4228"/>' +
        '<ellipse cx="130" cy="99" rx="7" ry="2.5" fill="#fffdf8"/><ellipse cx="160" cy="99" rx="9" ry="3" fill="#fffdf8"/><circle cx="160" cy="97.5" r="3" fill="#e88a5a"/><ellipse cx="192" cy="99" rx="7" ry="2.5" fill="#fffdf8"/>' }
  };
  // 내 집: 전셋집 거실 + 화분과 책장 (내 집이라 오래 쓸 가구를 들였다)
  HOME_LAYOUT.own = Object.assign({}, HOME_LAYOUT.jeonse, {
    room: v => HOME_LAYOUT.jeonse.room(v) + '<rect x="250" y="20" width="26" height="38" fill="#8a6a4f"/><rect x="252" y="24" width="22" height="2" fill="#6a4a30"/><rect x="252" y="38" width="22" height="2" fill="#6a4a30"/>' +
      '<rect x="253" y="27" width="3" height="10" fill="#c2492f"/><rect x="257" y="28" width="3" height="9" fill="#2f5aa0"/><rect x="261" y="26" width="3" height="11" fill="#e8b04a"/><rect x="254" y="41" width="3" height="10" fill="#3f7a5a"/><rect x="259" y="42" width="4" height="9" fill="#fffdf8"/>' +
      '<rect x="2" y="88" width="10" height="10" fill="#b5654a"/><path d="M7 88 q-8 -10 -4 -18 q4 6 4 18 q2 -12 8 -16 q-2 10 -8 16" fill="#3f7a5a"/>',
    photo: [200, 18]
  });

  // 인생 창 360×120 SVG 틀
  function svg120(body) {
    return '<svg viewBox="0 0 360 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">' + body + '</svg>';
  }
  // 바깥 장면: 하늘(하루 주기)·별·해·달 → back(먼 풍경) → body(앞) → 밤의 어둠 → lit(밤에 켜지는 불빛)
  function outdoor(o) {
    return svg120('<rect class="sc-sky" fill="#bfdde8" width="360" height="120"/>' +
      '<g class="sc-stars"><circle cx="40" cy="14" r="1.2" fill="#f3e3b3"/><circle cx="120" cy="24" r="1" fill="#f3e3b3"/><circle cx="210" cy="10" r="1.2" fill="#f3e3b3"/><circle cx="290" cy="22" r="1" fill="#f3e3b3"/><circle cx="340" cy="8" r="1.1" fill="#f3e3b3"/></g>' +
      '<circle class="sc-sunO" r="11" fill="#f0b048"/><circle class="sc-moonO" r="9" fill="#f3e3b3"/>' +
      (o.back || '') + (o.body || '') +
      '<rect class="sc-dark" width="360" height="120" fill="#141c2c" pointer-events="none"/>' +
      (o.lit ? '<g class="sc-lit">' + o.lit + '</g>' : ''));
  }
  // 걷는 사람: 발끝이 (0, 0). behind 는 몸 뒤(가방), front 는 몸 앞(손에 든 것). 다리는 .sc-leg1/2 로 걷는다
  function walker(c, s, behind, front) {
    return '<g transform="scale(' + s + ')">' + (behind || '') +
      '<rect class="sc-leg1" x="-6" y="-14" width="5" height="14" rx="2" fill="#4a4038"/><rect class="sc-leg2" x="1" y="-14" width="5" height="14" rx="2" fill="#4a4038"/>' +
      '<path d="M-9 -32 Q0 -38 9 -32 L7 -14 L-7 -14 Z" fill="' + c + '"/><circle cx="0" cy="-44" r="7" fill="#e9c9a8"/>' +
      (front || '') + '</g>';
  }

  // 인생 창의 방: 창밖 하늘(해·달·별), 커튼, 바닥, 밤의 어둠과 수면등. body 는 그 사이에 그린다.
  function room(body) {
    return `<svg viewBox="0 0 360 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">` +
      `<defs><clipPath id="scWin"><rect x="30" y="14" width="80" height="58"/></clipPath></defs>` +
      `<rect width="360" height="120" fill="#ead9bf"/><rect y="96" width="360" height="24" fill="#b48d67"/>` +
      `<g clip-path="url(#scWin)"><rect class="sc-sky" fill="#bfdde8" x="30" y="14" width="80" height="58"/>` +
      `<g class="sc-stars"><circle cx="44" cy="26" r="1.2" fill="#f3e3b3"/><circle cx="92" cy="22" r="1" fill="#f3e3b3"/><circle cx="66" cy="34" r="1.1" fill="#f3e3b3"/><circle cx="100" cy="44" r="1" fill="#f3e3b3"/></g>` +
      `<circle class="sc-sun" r="8" fill="#f0b048"/><circle class="sc-moon" r="7" fill="#f3e3b3"/>` +
      `<path d="M30 72 L30 60 Q50 52 70 62 Q90 54 110 60 L110 72 Z" fill="#8fa38a"/></g>` +
      `<rect x="30" y="14" width="80" height="58" fill="none" stroke="#fffdf8" stroke-width="4"/><line x1="70" y1="14" x2="70" y2="72" stroke="#fffdf8" stroke-width="3"/>` +
      `<path d="M24 10 Q34 40 26 76 L22 76 L22 10 Z" fill="#c2492f" opacity=".85"/><path d="M116 10 Q106 40 114 76 L118 76 L118 10 Z" fill="#c2492f" opacity=".85"/>` +
      body +
      `<rect x="332" y="78" width="10" height="18" rx="3" fill="#fffdf8"/><circle class="sc-glow" cx="337" cy="78" r="30" fill="#f3d98a"/>` +
      `<rect class="sc-dark" width="360" height="120" fill="#141c2c" pointer-events="none"/>` +
      `<circle class="sc-glow" cx="337" cy="80" r="16" fill="#f3d98a"/>` +
      `</svg>`;
  }

// v1.09·v1.10 교사의 일터: 중등 교실 장면에서 칠판만 바꾼다 — 초등은 사과로 더하기·빼기, 중·고등은 함수 그래프
(function () {
  const A = window.GAME_DATA.art, base = A.scenes.middle.svg;
  const CHALK = /<path class="sc-chalk"[^>]*\/>/;
  if (!CHALK.test(base)) return;
  A.jobScenes.teacher_elem = { alt: '초등학교 교실. 칠판에 사과 그림으로 더하기와 빼기가 쓰여 있고, 선생님이 판서하는 사이 아이들이 쪽지를 주고받는다.', svg: base.replace(CHALK, "<circle cx=\"76\" cy=\"30\" r=\"4.2\" fill=\"#d9534f\"/><path d=\"M76 26 l1 -3\" stroke=\"#8a6a4f\" stroke-width=\"1.2\"/><ellipse cx=\"78.4\" cy=\"24.6\" rx=\"1.8\" ry=\"1\" fill=\"#7cb35f\"/><circle cx=\"87\" cy=\"30\" r=\"4.2\" fill=\"#d9534f\"/><path d=\"M87 26 l1 -3\" stroke=\"#8a6a4f\" stroke-width=\"1.2\"/><ellipse cx=\"89.4\" cy=\"24.6\" rx=\"1.8\" ry=\"1\" fill=\"#7cb35f\"/><text x=\"95\" y=\"34\" font-size=\"10\" font-family=\"sans-serif\" fill=\"#e7efe3\">+</text><circle cx=\"108\" cy=\"30\" r=\"4.2\" fill=\"#d9534f\"/><path d=\"M108 26 l1 -3\" stroke=\"#8a6a4f\" stroke-width=\"1.2\"/><ellipse cx=\"110.4\" cy=\"24.6\" rx=\"1.8\" ry=\"1\" fill=\"#7cb35f\"/><text x=\"116\" y=\"34\" font-size=\"10\" font-family=\"sans-serif\" fill=\"#e7efe3\">= 3</text><circle cx=\"76\" cy=\"52\" r=\"4.2\" fill=\"#d9534f\"/><path d=\"M76 48 l1 -3\" stroke=\"#8a6a4f\" stroke-width=\"1.2\"/><ellipse cx=\"78.4\" cy=\"46.6\" rx=\"1.8\" ry=\"1\" fill=\"#7cb35f\"/><circle cx=\"87\" cy=\"52\" r=\"4.2\" fill=\"#d9534f\"/><path d=\"M87 48 l1 -3\" stroke=\"#8a6a4f\" stroke-width=\"1.2\"/><ellipse cx=\"89.4\" cy=\"46.6\" rx=\"1.8\" ry=\"1\" fill=\"#7cb35f\"/><circle cx=\"98\" cy=\"52\" r=\"4.2\" fill=\"#d9534f\"/><path d=\"M98 48 l1 -3\" stroke=\"#8a6a4f\" stroke-width=\"1.2\"/><ellipse cx=\"100.4\" cy=\"46.6\" rx=\"1.8\" ry=\"1\" fill=\"#7cb35f\"/><path d=\"M93 47 l10 10\" stroke=\"#e7efe3\" stroke-width=\"1.6\"/><text x=\"106\" y=\"56\" font-size=\"10\" font-family=\"sans-serif\" fill=\"#e7efe3\">− 1 = 2</text>") };
  A.jobScenes.teacher_sec = { alt: '중·고등학교 교실. 칠판에 포물선과 접선 그래프, 미분 문제가 쓰여 있고, 선생님이 판서하는 사이 뒷자리에서 쪽지가 오간다.', svg: base.replace(CHALK, "<path d=\"M70 58 L182 58 M92 62 L92 18\" stroke=\"#e7efe3\" stroke-width=\"1.2\" fill=\"none\"/><path d=\"M74 22 Q104 86 136 22\" stroke=\"#e7efe3\" stroke-width=\"1.8\" fill=\"none\"/><path d=\"M78 62 L150 18\" stroke=\"#f3e3b3\" stroke-width=\"1.2\" stroke-dasharray=\"3 2\" fill=\"none\"/><text x=\"140\" y=\"30\" font-size=\"7\" font-family=\"sans-serif\" fill=\"#e7efe3\">y = x² − 4x</text><text x=\"140\" y=\"42\" font-size=\"7\" font-family=\"sans-serif\" fill=\"#e7efe3\">f'(a) = ?</text>") };
})();

// v1.29 체육 일터: 종목마다 경기장이 다르다 (축구장·야구장·농구 코트·배구 코트).
// 코치·감독은 같은 경기장 벤치 앞, 해설위원은 중계석, 입시 체육학원 원장은 체육관. jobOf 가 flags.sport 와 단계로 고른다.
(function () {
  const A = window.GAME_DATA.art;
  const CROWD = ['#c2492f', '#2f5aa0', '#e8b04a', '#fffdf8', '#3f7a5a', '#8a5ac0'];
  // 관중석: y0 부터 rows 줄, 줄마다 번갈아 들썩인다. dim 이면 어두운 실내 관중
  const crowd = (x0, x1, y0, rows, gap, r, dim) => Array.from({ length: rows }, (_, k) =>
    '<g class="sc-cheer' + (k % 2 ? ' sc-cheer2' : '') + '"' + (dim ? ' opacity=".8"' : '') + '>' +
    Array.from({ length: Math.floor((x1 - x0) / (r * 4.6)) }, (_, i) => '<circle cx="' + (x0 + 3 + i * r * 4.6 + (k % 2) * r * 2.3).toFixed(1) + '" cy="' + (y0 + k * gap) + '" r="' + r + '" fill="' + CROWD[(i * 7 + k * 3) % 6] + '"/>').join('') + '</g>').join('');
  // 팔을 든 사람 (블로킹·멀리뛰기): fig 위에 두 팔
  const armsUp = (x, y, s, c) => '<path d="M' + (x - 7 * s) + ' ' + (y - 31 * s) + ' l-3 ' + (-15 * s) + ' M' + (x + 7 * s) + ' ' + (y - 31 * s) + ' l3 ' + (-15 * s) + '" stroke="' + c + '" stroke-width="' + (4 * s).toFixed(1) + '" stroke-linecap="round"/>';
  // 조명탑과 밤의 불빛
  const tower = x => '<rect x="' + (x - 1.5) + '" y="4" width="3" height="46" fill="#6f655c"/><rect x="' + (x - 11) + '" y="0" width="22" height="9" rx="1" fill="#57524b"/>' +
    [0, 1, 2, 3].map(i => '<rect x="' + (x - 9 + i * 5) + '" y="2" width="3.4" height="5" fill="#e9e4d6"/>').join('');
  const towerLit = x => '<circle cx="' + x + '" cy="4" r="20" fill="#fffdf8" opacity=".35"/>';
  // 광고판 띠
  const boards = (y, h) => '<rect y="' + y + '" width="360" height="' + h + '" fill="#26303e"/>' +
    Array.from({ length: 9 }, (_, i) => '<rect x="' + (4 + i * 40) + '" y="' + (y + 1.5) + '" width="34" height="' + (h - 3) + '" rx="1" fill="' + ['#2f5aa0', '#c2492f', '#3f7a5a', '#e8b04a'][i % 4] + '"/><rect x="' + (10 + i * 40) + '" y="' + (y + h / 2 - 1) + '" width="' + (14 + (i * 5) % 10) + '" height="2" fill="#fffdf8" opacity=".85"/>').join('');
  // 점수판
  const score = (x, y, w, a, b) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="16" rx="2" fill="#1d232c" stroke="#57524b" stroke-width="1.5"/>' +
    '<text x="' + (x + w / 2) + '" y="' + (y + 11.5) + '" text-anchor="middle" font-size="9" font-weight="700" font-family="sans-serif" fill="#f3d98a">' + a + ' : ' + b + '</text>';
  const T = (x, y, size, txt, c) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="700" font-family="sans-serif" fill="' + (c || '#e9e4d6') + '">' + txt + '</text>';

  // ── 축구장: 잔디 줄무늬, 골대 그물, 코너 깃발 ──
  const soccer = {
    back: '<path d="M0 24 H360 V30 H0 Z" fill="#4b5159"/>' + [40, 120, 240, 320].map(x => '<rect x="' + x + '" y="24" width="2" height="8" fill="#3a3f46"/>').join('') +
      '<path d="M0 30 H360 V70 H0 Z" fill="#7e868f"/><path d="M0 40 H360 M0 50 H360 M0 60 H360" stroke="#6f777f" stroke-width="1"/>' +
      crowd(0, 360, 36, 4, 9, 3) + score(150, 6, 60, 2, 1) + tower(18) + tower(342) + boards(70, 7),
    field: '<rect y="77" width="360" height="43" fill="#5f9a52"/>' + Array.from({ length: 6 }, (_, i) => '<rect x="' + (i * 60 + 30) + '" y="77" width="30" height="43" fill="#69a65b"/>').join('') +
      '<path d="M0 81 H360 M180 81 V120" stroke="#eef4e6" stroke-width="1.5"/><ellipse cx="180" cy="101" rx="26" ry="9" fill="none" stroke="#eef4e6" stroke-width="1.5"/><circle cx="180" cy="101" r="1.6" fill="#eef4e6"/>' +
      '<path d="M0 88 H46 V116 H0 M360 88 H314 V116 H360" fill="none" stroke="#eef4e6" stroke-width="1.5"/>' +
      // 골대: 기둥·크로스바·그물
      [[4, 1], [356, -1]].map(([x, d]) => '<path d="M' + x + ' 104 V84 H' + (x + 14 * d) + ' V104" fill="none" stroke="#fffdf8" stroke-width="2.5"/>' +
        '<path d="' + [0, 1, 2, 3].map(i => 'M' + (x + (2 + i * 3.4) * d) + ' 85 V104').join(' ') + ' M' + x + ' 90 H' + (x + 14 * d) + ' M' + x + ' 96 H' + (x + 14 * d) + '" stroke="#e9e4d6" stroke-width=".7" opacity=".8"/>').join('') +
      [64, 296].map(x => '<line x1="' + x + '" y1="81" x2="' + x + '" y2="71" stroke="#fffdf8" stroke-width="1"/><path class="sc-flag" d="M' + x + ' 71 h7 l-2 3 l2 3 h-7 z" fill="#e8b04a"/>').join(''),
    players: fig(20, 106, 0.72, '#d9cf3f') + fig(248, 104, 0.74, '#2f5aa0') + fig(292, 98, 0.66, '#2f5aa0') + fig(122, 96, 0.62, '#c2492f') + fig(214, 92, 0.56, '#2b2622') +
      '<g class="sc-home"><g transform="translate(0 114)">' + walker('#c2492f', 0.82) + '<g class="sc-ball"><circle cx="14" cy="-5" r="4" fill="#fffdf8" stroke="#2b2622" stroke-width="1"/><path d="M12 -6 l2 -1.5 l2 1.5 l-.8 2 h-2.4 z" fill="#2b2622"/></g></g></g>',
    lit: towerLit(18) + towerLit(342) + '<rect y="77" width="360" height="43" fill="#fffdf8" opacity=".12"/>',
    window: '<rect width="320" height="62" fill="#7e868f"/>' + crowd(0, 320, 6, 2, 7, 2.2) + '<rect y="20" width="320" height="42" fill="#5f9a52"/>' + Array.from({ length: 5 }, (_, i) => '<rect x="' + (i * 64 + 32) + '" y="20" width="32" height="42" fill="#69a65b"/>').join('') +
      '<path d="M0 26 H320 M160 26 V62" stroke="#eef4e6" stroke-width="1.2"/><ellipse cx="160" cy="44" rx="22" ry="7" fill="none" stroke="#eef4e6" stroke-width="1.2"/>' +
      [[90, 50, '#c2492f'], [130, 38, '#2f5aa0'], [200, 46, '#c2492f'], [240, 36, '#2f5aa0']].map(([x, y, c]) => fig(x, y, 0.34, c)).join('')
  };

  // ── 야구장: 포수 뒤에서 본 다이아몬드, 외야 펜스, 큰 전광판 ──
  const INNING = ['0', '1', '0', '2', '0', '0'];
  const baseball = {
    back: crowd(0, 360, 20, 4, 8, 2.8) + '<path d="M0 50 Q180 34 360 50 V62 Q180 46 0 62 Z" fill="#2f5d3a"/><path d="M0 50 Q180 34 360 50" fill="none" stroke="#e8c84a" stroke-width="2"/>' +
      T(74, 55, 6, '100') + T(180, 47, 6, '122') + T(286, 55, 6, '100') +
      // 전광판: 이닝 칸과 B·S·O 불
      '<rect x="128" y="0" width="104" height="22" rx="2" fill="#1d232c" stroke="#57524b" stroke-width="1.5"/>' +
      Array.from({ length: 9 }, (_, i) => '<rect x="' + (132 + i * 8) + '" y="3" width="6" height="6" fill="#2a3443"/>' + (INNING[i] ? T(135 + i * 8, 8, 5, INNING[i], '#f3d98a') : '')).join('') +
      T(219, 10, 7, '3:2', '#f3d98a') +
      ['#7fd18a', '#7fd18a', '#e8c84a', '#e2604a'].map((c, i) => '<circle cx="' + (138 + i * 7) + '" cy="16" r="2" fill="' + c + '"/>').join('') + '<circle cx="166" cy="16" r="2" fill="#2a3443"/>' +
      tower(14) + tower(346),
    field: '<path d="M0 62 Q180 46 360 62 V120 H0 Z" fill="#5f9a52"/>' +
      Array.from({ length: 5 }, (_, i) => '<path d="M' + (i * 80 - 20) + ' 120 L' + (i * 40 + 100) + ' 56 L' + (i * 40 + 120) + ' 56 L' + (i * 80 + 20) + ' 120 Z" fill="#69a65b"/>').join('') +
      '<path d="M180 120 L0 66 M180 120 L360 66" stroke="#eef4e6" stroke-width="1.5"/>' +
      '<path d="M180 120 L282 90 Q180 62 78 90 Z" fill="#c79a6a"/><path d="M180 108 L246 90 L180 78 L114 90 Z" fill="#5f9a52"/>' +
      '<ellipse cx="180" cy="91" rx="11" ry="3.6" fill="#c79a6a"/><rect x="177" y="90" width="6" height="1.4" fill="#fffdf8"/>' +
      [[262, 91], [180, 77], [98, 91]].map(([x, y]) => '<path d="M' + x + ' ' + (y - 2) + ' l3 2 l-3 2 l-3 -2 z" fill="#fffdf8"/>').join('') +
      '<ellipse cx="180" cy="116" rx="18" ry="5" fill="#c79a6a"/><path d="M176 113 h8 v2 l-4 2 l-4 -2 z" fill="#fffdf8"/>',
    players: [[256, 90, 0.36], [208, 80, 0.33], [150, 80, 0.33], [106, 90, 0.36], [100, 62, 0.28], [180, 66, 0.28], [262, 62, 0.28]].map(([x, y, s]) => fig(x, y, s, '#f1ece2')).join('') +
      fig(180, 90, 0.44, '#f1ece2') + '<circle class="sc-pitch" cx="180" cy="74" r="1.6" fill="#fffdf8"/>' +
      // 타자(헬멧·방망이), 포수·심판은 뒷모습
      fig(158, 118, 0.86, '#f1ece2') + '<circle cx="158" cy="80" r="6.8" fill="#1f2d4a"/><rect x="158" y="77" width="6" height="2.4" fill="#1f2d4a"/>' +
      '<rect class="sc-swing" x="162" y="87" width="24" height="3.4" rx="1.7" fill="#a8763e"/>' +
      seat(190, 124, 0.78, '#1f2d4a', '#1f2d4a') + seat(208, 128, 0.86, '#2b2622', '#2b2622'),
    lit: towerLit(14) + towerLit(346) + '<path d="M0 62 Q180 46 360 62 V120 H0 Z" fill="#fffdf8" opacity=".1"/>',
    window: '<rect width="320" height="62" fill="#7e868f"/>' + crowd(0, 320, 6, 2, 7, 2.2) + '<rect width="320" height="44" fill="#5f9a52" y="18"/><path d="M0 18 Q160 12 320 18" stroke="#2f5d3a" stroke-width="4" fill="none"/>' +
      '<path d="M160 62 L250 40 Q160 22 70 40 Z" fill="#c79a6a"/><path d="M160 54 L220 40 L160 30 L100 40 Z" fill="#5f9a52"/>' + fig(160, 42, 0.3, '#f1ece2') + fig(146, 62, 0.42, '#f1ece2')
  };

  // 실내 경기장 공통: 어두운 위 관중석, 천장 조명, 매달린 전광판, 광고판
  const arena = '<rect width="360" height="64" fill="#1d2433"/>' + [50, 140, 220, 310].map(x => '<ellipse cx="' + x + '" cy="2" rx="18" ry="5" fill="#f3e3b3" opacity=".35"/>').join('') +
    '<path d="M0 22 H360 V60 H0 Z" fill="#2b3346"/>' + crowd(0, 360, 26, 4, 8, 2.8, true) +
    '<rect x="156" y="0" width="48" height="18" rx="2" fill="#0d141d" stroke="#57524b" stroke-width="1.5"/>' + T(180, 12, 8, '78 : 75', '#f3d98a') + boards(58, 6);

  // ── 농구 코트: 나무 마루, 페인트 존, 백보드와 림 ──
  const basketball = {
    back: arena,
    field: '<rect y="64" width="360" height="56" fill="#d9a86a"/>' + Array.from({ length: 7 }, (_, i) => '<path d="M0 ' + (70 + i * 8) + ' H360" stroke="#c4925a" stroke-width=".8"/>').join('') +
      '<path d="M0 68 H360 M110 68 V120" stroke="#fffdf8" stroke-width="1.5"/><ellipse cx="110" cy="94" rx="20" ry="8" fill="#c2492f" fill-opacity=".5" stroke="#fffdf8" stroke-width="1.5"/>' +
      '<path d="M360 78 H286 L276 112 H360 Z" fill="#2f5aa0" fill-opacity=".55" stroke="#fffdf8" stroke-width="1.5"/><path d="M360 70 Q214 92 360 120" fill="none" stroke="#fffdf8" stroke-width="1.5"/>' +
      // 골대: 받침·팔·백보드·림·그물
      '<rect x="342" y="106" width="18" height="14" rx="2" fill="#2f3a4c"/><path d="M352 108 V34 H336" fill="none" stroke="#3a4658" stroke-width="5"/><rect x="343" y="70" width="14" height="22" fill="#2f5aa0"/>' +
      '<rect x="330" y="16" width="6" height="38" rx="1" fill="#e9eef2" stroke="#c9ced4"/><rect x="331.5" y="32" width="3" height="12" fill="none" stroke="#c2492f" stroke-width="1.2"/>' +
      '<path d="M307 48 l4 13 h14 l4 -13 M313 49 l3 12 M323 49 l-3 12 M309 54 h18" fill="none" stroke="#fffdf8" stroke-width=".9"/><ellipse cx="318" cy="47" rx="12" ry="3" fill="none" stroke="#e2604a" stroke-width="2.2"/>',
    players: fig(152, 102, 0.68, '#2f5aa0') + fig(206, 108, 0.72, '#c2492f') + '<g data-l="1">' + fig(64, 112, 0.7, '#2f5aa0') + '</g>' +
      fig(270, 114, 0.84, '#2f5aa0') + armsUp(270, 114, 0.84, '#e9c9a8') +
      '<g class="sc-bob">' + fig(290, 96, 0.86, '#c2492f') + '<path d="M296 68 l8 -22" stroke="#e9c9a8" stroke-width="3.4" stroke-linecap="round"/><circle cx="306" cy="39" r="5.2" fill="#e07b2c"/><path d="M301 39 h10 M306 34 v10 M302.5 35.5 q3.5 3.5 0 7 M309.5 35.5 q-3.5 3.5 0 7" fill="none" stroke="#7a3a12" stroke-width=".8"/></g>',
    window: '<rect width="320" height="62" fill="#1d2433"/>' + crowd(0, 320, 6, 2, 7, 2.2, true) + '<rect y="22" width="320" height="40" fill="#d9a86a"/><path d="M0 26 H320 M160 26 V62" stroke="#fffdf8" stroke-width="1.2"/>' +
      '<path d="M320 34 H262 L256 58 H320 Z" fill="#2f5aa0" fill-opacity=".55"/><rect x="300" y="12" width="3" height="16" fill="#e9eef2"/><ellipse cx="294" cy="24" rx="6" ry="1.6" fill="none" stroke="#e2604a" stroke-width="1.5"/>' +
      [[120, 50, '#2f5aa0'], [190, 54, '#c2492f'], [250, 46, '#c2492f'], [276, 52, '#2f5aa0']].map(([x, y, c]) => fig(x, y, 0.36, c)).join('')
  };

  // ── 배구 코트: 주황 코트와 파란 바깥, 가운데 네트, 스파이크와 블로킹 ──
  const volleyball = {
    back: arena,
    field: '<rect y="64" width="360" height="56" fill="#3f6aa0"/><path d="M24 70 H336 L352 120 H8 Z" fill="#e08a4a" stroke="#fffdf8" stroke-width="1.5"/>' +
      '<path d="M128 70 L128 120 M218 70 L262 120" stroke="#fffdf8" stroke-width="1.2"/>' +
      // 네트: 옆에서 본 모습 — 먼 기둥(위)과 가까운 기둥(아래) 사이의 그물, 흰 띠, 양 끝 안테나
      '<path d="M172 70 L194 120" stroke="#fffdf8" stroke-width="1.5"/><rect x="170.5" y="28" width="2.4" height="44" fill="#c9ced4"/>' +
      '<path d="M172 32 L192 52 L192 72 L172 44 Z" fill="#1d232c" fill-opacity=".25"/><path d="' + [0, 1, 2, 3, 4].map(i => 'M' + (174 + i * 4) + ' ' + (34 + i * 4) + ' V' + (46 + i * 5.2)).join(' ') + ' M172 38 L192 59 M172 41 L192 65" stroke="#1d232c" stroke-width=".7" opacity=".7"/>' +
      '<path d="M172 32 L192 52" stroke="#fffdf8" stroke-width="2.6"/><path d="M172 44 L192 72" stroke="#fffdf8" stroke-width="1.2"/>' +
      '<path d="M172.5 32 V20 M192 52 V36" stroke="#c2492f" stroke-width="1.8" stroke-dasharray="2.5 2.5"/><path d="M172.5 30 V20 M192 50 V36" stroke="#fffdf8" stroke-width="1.8" stroke-dasharray="2.5 2.5" stroke-dashoffset="2.5"/>' +
      '<rect x="190.5" y="48" width="3.4" height="72" fill="#c9ced4"/><rect x="188" y="114" width="8" height="6" fill="#8a929a"/>',
    players: '<g data-l="1">' + fig(66, 112, 0.74, '#2f5aa0') + fig(100, 104, 0.7, '#2f5aa0') + '</g>' + fig(300, 112, 0.74, '#c2492f') + fig(326, 100, 0.68, '#c2492f') +
      '<g class="sc-bob">' + fig(160, 84, 0.84, '#2f5aa0') + '<path d="M165 58 l9 -24" stroke="#e9c9a8" stroke-width="3.4" stroke-linecap="round"/></g>' +
      '<g class="sc-bob sc-late">' + fig(206, 88, 0.84, '#c2492f') + armsUp(206, 88, 0.84, '#e9c9a8') + '</g>' +
      '<g class="sc-ball"><circle cx="180" cy="26" r="4.6" fill="#f3e3b3"/><path d="M176 24 q4 3 8 0 M178 30 q2 -4 6 -4" fill="none" stroke="#2f5aa0" stroke-width="1"/></g>',
    window: '<rect width="320" height="62" fill="#1d2433"/>' + crowd(0, 320, 6, 2, 7, 2.2, true) + '<rect y="22" width="320" height="40" fill="#3f6aa0"/><path d="M30 26 H290 L300 62 H20 Z" fill="#e08a4a"/>' +
      '<path d="M154 20 L166 32 L166 44 L154 28 Z" fill="#1d232c" fill-opacity=".3"/><path d="M154 20 L166 32" stroke="#fffdf8" stroke-width="2"/><rect x="165" y="30" width="2" height="32" fill="#c9ced4"/>' +
      [[90, 54, '#2f5aa0'], [140, 46, '#2f5aa0'], [180, 46, '#c2492f'], [234, 54, '#c2492f']].map(([x, y, c]) => fig(x, y, 0.36, c)).join('')
  };

  const VENUES = { soccer, baseball, basketball, volleyball };
  const NAME = { soccer: '축구장', baseball: '야구장', basketball: '농구 코트', volleyball: '배구 코트' };
  const ALT = {
    soccer: '축구장. 관중석이 들썩이고, 줄무늬 잔디 위로 선수가 공을 몰고 달린다. 골대 그물 앞에는 골키퍼, 밤이면 조명탑이 켜진다.',
    baseball: '야구장. 포수 뒤에서 본 다이아몬드, 마운드의 투수가 공을 던지고 타자가 방망이를 휘두른다. 외야 펜스 너머 관중석과 큰 전광판.',
    basketball: '농구 코트. 마루 위에서 선수가 림을 향해 뛰어오르고, 수비수가 두 팔을 든다. 어두운 관중석 위로 전광판이 매달려 있다.',
    volleyball: '배구 코트. 네트 앞에서 한 선수가 스파이크를 때리고, 건너편 선수가 두 팔을 뻗어 막는다. 관중석이 들썩인다.'
  };
  // 실외(축구·야구)는 하늘이 하루를 돌고 밤이면 조명탑, 실내(농구·배구)는 늘 조명 아래
  const stage = (sp, extra) => {
    // 코치 장면은 벤치 자리에 서 있던 왼쪽 앞 선수(data-l)를 뺀다
    const v = VENUES[sp], body = v.field + (extra ? v.players.replace(/<g data-l="1">(<g>[\s\S]*?<\/g>)+<\/g>/, '') : v.players) + (extra || '');
    return v.lit ? outdoor({ back: v.back, body: body, lit: v.lit }) : svg120(v.back + body);
  };
  // 코치·감독: 앞쪽 사이드라인에 벤치와 후보 선수, 작전판을 든 양복 차림이 손짓한다
  const coachFront = (dx, roof) => '<g transform="translate(' + dx + ' 0)">' + (roof ? '<rect x="-6" y="84" width="116" height="5" fill="#3a4658"/><rect x="-6" y="89" width="116" height="2" fill="#2f5aa0"/>' : '') + '<rect x="6" y="108" width="96" height="5" rx="1" fill="#3a4658"/><rect x="6" y="104" width="96" height="4" fill="#2f5aa0"/>' +
    [20, 38, 56, 74].map(x => seat(x, 110, 0.62, '#c2492f')).join('') +
    fig(124, 120, 1.0, '#2b2f3a') + '<path d="M121 88 l3 10 l3 -10 z" fill="#e9e4d6"/>' +
    '<rect x="104" y="86" width="13" height="17" rx="1" fill="#fffdf8" stroke="#8a929a"/><path d="M107 91 l3 3 M110 91 l-3 3 M112 98 l2 -2" stroke="#c2492f" stroke-width="1" fill="none"/><circle cx="108" cy="99" r="1.6" fill="none" stroke="#2f5aa0"/>' +
    '<line class="sc-arm" x1="132" y1="90" x2="148" y2="82" stroke="#2b2f3a" stroke-width="4.4" stroke-linecap="round"/></g>';

  for (const sp of Object.keys(VENUES)) {
    A.jobScenes['sports_' + sp] = { alt: ALT[sp], svg: stage(sp) };
    A.jobScenes['sports_' + sp + '_coach'] = { alt: NAME[sp] + ' 벤치 앞. 작전판을 든 사람이 선수들에게 손짓하고, 벤치에는 후보 선수들이 앉아 경기를 본다.', svg: stage(sp, coachFront(sp === 'baseball' ? -30 : 0, sp === 'baseball')) };
    // 해설위원: 중계석 창 너머로 경기장이 내려다보이고, 헤드셋을 쓴 두 사람이 마이크 앞에 앉아 있다
    A.jobScenes['sports_' + sp + '_caster'] = {
      alt: '중계석. 큰 창 너머로 ' + NAME[sp] + '이 내려다보이고, 헤드셋을 쓴 두 사람이 마이크 앞에서 중계한다. 벽에 빨간 ON AIR 불.',
      svg: svg120('<rect width="360" height="120" fill="#2a3346"/>' +
        '<g transform="translate(20 8)">' + VENUES[sp].window + '</g><rect x="20" y="8" width="320" height="62" fill="none" stroke="#1d232c" stroke-width="4"/><path d="M120 8 V70 M240 8 V70" stroke="#1d232c" stroke-width="3"/>' +
        '<rect x="20" y="8" width="320" height="62" fill="#bfdde8" opacity=".08"/>' +
        '<rect x="3" y="16" width="14" height="10" rx="1" fill="#1d232c"/><rect class="sc-blinkA" x="4" y="17" width="12" height="8" rx="1" fill="#e2604a"/>' + T(10, 23.5, 3.4, 'ON AIR', '#fffdf8') +
        '<rect y="84" width="360" height="36" fill="#3a3330"/><rect y="80" width="360" height="5" fill="#57524b"/>' +
        [[126, '#3f6f8f'], [234, '#7a4a4a']].map(([x, c]) => seat(x, 112, 1.25, c) + '<rect x="' + (x - 15) + '" y="100" width="30" height="20" rx="4" fill="#1d232c"/>' + '<path d="M' + (x - 10) + ' 76 a10 10 0 0 1 20 0" fill="none" stroke="#1d232c" stroke-width="2.6"/><rect x="' + (x - 12) + '" y="74" width="4" height="7" rx="1.5" fill="#1d232c"/>' +
          '<path d="M' + (x - 10) + ' 80 q-6 4 -2 9" fill="none" stroke="#1d232c" stroke-width="1.4"/><circle cx="' + (x - 12) + '" cy="89" r="2" fill="#1d232c"/>').join('') +
        '<rect x="160" y="70" width="40" height="12" rx="1" fill="#1d232c"/><rect x="162" y="72" width="36" height="8" fill="#2f8ad0" fill-opacity=".7"/>' +
        '<rect x="60" y="78" width="22" height="3" fill="#e9e4d6"/><rect x="280" y="78" width="22" height="3" fill="#e9e4d6"/>')
    };
  }
  // 입시 체육학원: 체육관 마루, 제자리멀리뛰기 매트와 눈금, 반환점 콘, 메디신볼, 초시계를 든 원장
  A.jobScenes.sports_academy = {
    alt: '입시 체육학원 체육관. 학생이 눈금 매트 위로 제자리멀리뛰기를 하고, 초시계를 든 사람이 기록을 잰다. 벽에는 합격 현수막.',
    svg: svg120('<rect width="360" height="120" fill="#e8e2d6"/><rect width="360" height="8" fill="#cfc6b6"/>' +
      [30, 130, 230, 330].map(x => '<rect x="' + (x - 14) + '" y="0" width="28" height="4" fill="#fffdf8"/>').join('') +
      '<rect x="16" y="14" width="70" height="40" fill="#cfe2ea" stroke="#fffdf8" stroke-width="3"/><line x1="51" y1="14" x2="51" y2="54" stroke="#fffdf8" stroke-width="2"/>' +
      '<rect x="110" y="14" width="140" height="18" fill="#c2492f"/>' + T(180, 27, 10, '체대 입시 합격 축하', '#fffdf8') +
      '<circle cx="290" cy="28" r="11" fill="#fffdf8" stroke="#6f655c" stroke-width="2"/><line class="sc-hand" x1="290" y1="28" x2="290" y2="20" stroke="#2b2622" stroke-width="1.4"/>' +
      '<rect x="320" y="12" width="30" height="58" fill="#d3c8b4"/>' + [0, 1, 2, 3].map(i => '<path d="M322 ' + (18 + i * 13) + ' H348" stroke="#a89a82" stroke-width="2"/>').join('') +
      '<rect y="70" width="360" height="50" fill="#c9a072"/>' + Array.from({ length: 6 }, (_, i) => '<path d="M0 ' + (76 + i * 8) + ' H360" stroke="#b58d60" stroke-width=".8"/>').join('') +
      // 멀리뛰기 매트와 눈금 (2.0 ~ 3.0m)
      '<path d="M70 96 H280 L286 110 H64 Z" fill="#3f7a5a"/>' + Array.from({ length: 6 }, (_, i) => '<path d="M' + (144 + i * 26) + ' 96 V110" stroke="#fffdf8" stroke-width="1"/>' + T(144 + i * 26, 94, 5.5, (2 + i * 0.2).toFixed(1), '#6f5a48')).join('') +
      '<path d="M96 96 V110" stroke="#e8c84a" stroke-width="2"/>' +
      '<g class="sc-bob"><g transform="rotate(-12 196 74)">' + fig(196, 90, 0.78, '#2f5aa0') + '<path d="M201 66 l10 4" stroke="#e9c9a8" stroke-width="3" stroke-linecap="round"/></g></g><ellipse cx="200" cy="108" rx="9" ry="1.6" fill="#2b4a36"/>' +
      // 반환점 콘·메디신볼·차례를 기다리는 학생들
      [22, 40].map(x => '<path d="M' + (x - 4) + ' 118 l4 -10 l4 10 z" fill="#e07b2c"/><rect x="' + (x - 4) + '" y="113" width="8" height="1.6" fill="#fffdf8"/>').join('') +
      '<circle cx="318" cy="114" r="6" fill="#6f5a48"/><circle cx="332" cy="115" r="5" fill="#8a4a3a"/>' +
      '<rect x="52" y="94" width="40" height="4" fill="#8a6a4f"/><rect x="55" y="98" width="3" height="10" fill="#6f5a48"/><rect x="86" y="98" width="3" height="10" fill="#6f5a48"/>' + [62, 80].map(x => seat(x, 94, 0.62, '#8a929a')).join('') +
      fig(300, 116, 0.95, '#c2492f') + '<path d="M292 88 v16 M308 88 v16" stroke="#fffdf8" stroke-width="1.2"/>' +   // 운동복 줄무늬
      '<line x1="294" y1="88" x2="284" y2="84" stroke="#c2492f" stroke-width="3.6" stroke-linecap="round"/><circle cx="282" cy="83" r="3.4" fill="#e9e4d6" stroke="#2b2622"/>')
  };
  A.jobScenes.sports = A.jobScenes.sports_soccer;   // 종목을 모르는 옛 저장본
})();

// v1.30 회사 일터: 예전엔 회사원에게 시기 장면(20대 정류장·30대 사무실·40대 귀갓길)을 보여 줬다.
// 대기업 사무실(벽에 다니는 회사 이름) · 중소기업 사무실 · 연구소 · 공장(반도체 클린룸·자동차 조립 라인·일반 공장). jobOf 가 규모·직무·업종으로 고른다.
(function () {
  const A = window.GAME_DATA.art;
  const T = (x, y, size, txt, c, w) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="' + (w || 700) + '" font-family="sans-serif" fill="' + c + '">' + txt + '</text>';
  // 하늘이 하루를 도는 창 (id 는 장면마다 달리)
  const skyWin = (id, x, y, w, h, view, frame) => '<defs><clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/></clipPath></defs>' +
    '<g clip-path="url(#' + id + ')"><rect class="sc-sky" fill="#bfdde8" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>' +
    '<g class="sc-stars"><circle cx="' + (x + w * 0.2) + '" cy="' + (y + 6) + '" r="1" fill="#f3e3b3"/><circle cx="' + (x + w * 0.7) + '" cy="' + (y + 10) + '" r="1" fill="#f3e3b3"/></g>' + view + '</g>' +
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="' + (frame || '#c9ced4') + '" stroke-width="3"/>';
  // 높은 층에서 본 빌딩 숲 / 낮은 동네 지붕
  const towers = (x, w, y1) => Array.from({ length: Math.ceil(w / 22) }, (_, i) => { const h = 30 + (i * 37) % 34, bx = x + i * 22; return '<rect x="' + bx + '" y="' + (y1 - h) + '" width="18" height="' + h + '" fill="' + ['#9fb0c0', '#8597a8', '#a9b6c2'][i % 3] + '"/>' + windows(bx + 3, y1 - h + 4, 3, Math.floor(h / 8), 2.6, 4, 2, '#dfe8ef'); }).join('');
  const villas = (x, w, y1) => Array.from({ length: Math.ceil(w / 26) }, (_, i) => { const h = 16 + (i * 13) % 12, bx = x + i * 26; return '<rect x="' + bx + '" y="' + (y1 - h) + '" width="24" height="' + h + '" fill="' + ['#c9b8a0', '#b5a48c', '#d3c4ac'][i % 3] + '"/>' + windows(bx + 3, y1 - h + 4, 3, 2, 4, 4, 3, '#eef2f2'); }).join('');
  // 일하는 사람 뒷모습과 듀얼 모니터, 타자 치는 손
  const deskWorker = (x, c, screen) => '<rect x="' + (x - 24) + '" y="' + 80 + '" width="21" height="14" rx="1" fill="#2b2f3a"/><rect x="' + (x - 22) + '" y="82" width="17" height="10" fill="' + (screen || '#4a8ac0') + '"/>' +
    '<rect x="' + (x + 3) + '" y="80" width="21" height="14" rx="1" fill="#2b2f3a"/><rect x="' + (x + 5) + '" y="82" width="17" height="10" fill="#e9eef2"/><path d="M' + (x + 7) + ' 85 h12 M' + (x + 7) + ' 88 h9" stroke="#8a929a" stroke-width="1"/>' +
    '<rect x="' + (x - 2) + '" y="94" width="4" height="6" fill="#2b2f3a"/>' + seat(x, 118, 1.0, c) +
    '<line class="sc-type" x1="' + (x + 7) + '" y1="104" x2="' + (x + 14) + '" y2="100" stroke="' + c + '" stroke-width="3.4" stroke-linecap="round"/>';
  const desks = (x0, x1) => '<rect x="' + x0 + '" y="76" width="' + (x1 - x0) + '" height="24" fill="#7f8ea0"/><rect x="' + x0 + '" y="76" width="' + (x1 - x0) + '" height="2" fill="#5f6d7e"/>' +
    '<rect x="' + x0 + '" y="100" width="' + (x1 - x0) + '" height="5" fill="#f1ede6"/><rect x="' + x0 + '" y="105" width="' + (x1 - x0) + '" height="15" fill="#d9d2c6"/>';
  const coffee = x => '<rect x="' + x + '" y="94" width="6" height="6" rx="1" fill="#fffdf8"/><path d="M' + (x + 6) + ' 96 q3 0 2 3" stroke="#fffdf8" stroke-width="1.2" fill="none"/><path class="sc-steam" d="M' + (x + 3) + ' 92 q-2 -3 0 -6" stroke="#c9ced4" stroke-width="1" fill="none"/>';
  const plant = (x, y) => '<path d="M' + (x - 5) + ' ' + y + ' l1 -9 h8 l1 9 z" fill="#b5654a"/><path d="M' + x + ' ' + (y - 9) + ' q-8 -10 -4 -18 q4 8 4 18 q1 -14 8 -16 q-2 10 -8 16" fill="#4f8a5b"/>';
  // 안전모·조끼 차림 (공장)
  const worker = (x, y, s, hat) => fig(x, y, s, '#e07b2c') + '<path d="M' + (x - 7 * s) + ' ' + (y - 24 * s) + ' h' + (14 * s) + '" stroke="#f3f0e6" stroke-width="' + (2 * s) + '"/>' +
    '<path d="M' + (x - 8 * s) + ' ' + (y - 45 * s) + ' a8 7.5 0 0 1 ' + (16 * s) + ' 0 z" fill="' + (hat || '#e8c84a') + '"/><rect x="' + (x - 9.5 * s) + '" y="' + (y - 46 * s) + '" width="' + (19 * s) + '" height="' + (2 * s) + '" rx="1" fill="' + (hat || '#e8c84a') + '"/>';
  const safety = (x, y) => '<rect x="' + x + '" y="' + y + '" width="64" height="16" rx="1" fill="#3f8a4a"/><path d="M' + (x + 9) + ' ' + (y + 4) + ' v8 M' + (x + 5) + ' ' + (y + 8) + ' h8" stroke="#fffdf8" stroke-width="2.6"/>' + T(x + 38, y + 11.5, 8, '안전제일', '#fffdf8');
  const sign = (x, y, name, w) => name ? '<rect x="' + x + '" y="' + y + '" width="' + (w || 70) + '" height="16" rx="1" fill="#1f2d4a"/>' + T(x + (w || 70) / 2, y + 11.5, 8, name, '#fffdf8') : '';
  const truss = '<rect width="360" height="16" fill="#5a6068"/><path d="' + Array.from({ length: 18 }, (_, i) => 'M' + (i * 20) + ' 15 L' + (i * 20 + 10) + ' 2 L' + (i * 20 + 20) + ' 15').join(' ') + '" fill="none" stroke="#7a8088" stroke-width="1.4"/><rect y="14" width="360" height="2" fill="#3a3f46"/>';
  const box = (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#c89a62"/><path d="M' + (x + w / 2) + ' ' + y + ' v' + (h * 0.35) + '" stroke="#e9d9b8" stroke-width="2"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="#a87a48" stroke-width=".8"/>';

  const SCENES = {
    // ── 대기업 사무실: 높은 층 통유리 너머 빌딩 숲, 벽에 회사 이름, 유리 회의실, 파티션 너머 일하는 사람들 ──
    co_office: name => ({
      alt: (name ? name + ' ' : '대기업 ') + '사무실. 높은 층 통유리 너머로 빌딩 숲이 보이고, 벽에 회사 이름이 걸려 있다. 유리 회의실에서는 발표가 한창이고, 파티션 너머로 동료들이 모니터 앞에서 일한다.',
      svg: svg120('<rect width="360" height="120" fill="#e9ebee"/><rect width="360" height="9" fill="#d5d9de"/>' + [40, 150, 260].map(x => '<rect x="' + x + '" y="3" width="34" height="3" fill="#fffdf8"/>').join('') +
        skyWin('coW1', 4, 12, 112, 66, towers(4, 112, 78) + '<path d="M44 12 V78 M80 12 V78" stroke="#c9ced4" stroke-width="2.4"/>') +
        '<rect x="128" y="14" width="108" height="30" rx="2" fill="#1f2d4a"/><circle cx="144" cy="29" r="7.5" fill="#4a8ac0"/><circle cx="144" cy="29" r="4" fill="none" stroke="#fffdf8" stroke-width="1.6"/>' + T(192, 33, name && name.length > 5 ? 9 : 11, name || 'HEAD OFFICE', '#fffdf8') +
        // 유리 회의실: 화이트보드 막대그래프, 발표하는 사람과 듣는 사람
        '<rect x="246" y="12" width="110" height="66" fill="#cfe2ea" fill-opacity=".5" stroke="#b8c2cc" stroke-width="2"/><path d="M300 12 V78" stroke="#b8c2cc" stroke-width="1.6"/>' +
        '<rect x="254" y="20" width="42" height="26" fill="#fffdf8" stroke="#a9b0b8"/>' + [[260, 12, '#4a8ac0'], [270, 18, '#3f7a5a'], [280, 22, '#c2492f']].map(([x, h, c]) => '<rect x="' + x + '" y="' + (42 - h) + '" width="7" height="' + h + '" fill="' + c + '"/>').join('') + '<path d="M258 32 L290 22 l-4 -1 M290 22 l-1 4" stroke="#2b2622" stroke-width="1" fill="none"/>' +
        fig(304, 76, 0.66, '#2b2f3a') + '<line x1="298" y1="56" x2="292" y2="42" stroke="#2b2f3a" stroke-width="3" stroke-linecap="round"/>' +
        seat(324, 72, 0.62, '#a0574a') + seat(344, 72, 0.62, '#3f6f8f') + '<rect x="314" y="68" width="40" height="4" fill="#8a6a4f"/>' +
        '<rect y="78" width="360" height="42" fill="#9aa6b2"/>' +
        '<g class="sc-home"><g transform="translate(0 96)">' + walker('#5a7a9a', 0.78, '', '<rect x="4" y="-31" width="8" height="10" fill="#fffdf8"/>') + '</g></g>' +
        desks(8, 250) + deskWorker(48, '#3f6f8f') + deskWorker(126, '#7a5a8a', '#3f7a5a') + deskWorker(204, '#a0574a') + coffee(160) + plant(240, 100) +
        '<rect x="256" y="100" width="100" height="20" fill="#d9d2c6"/>' + plant(340, 100))
    }),
    // ── 중소기업 사무실: 작은 창의 블라인드, 사훈 액자, 이달 목표 화이트보드, 대표님 책상, 택배 상자, 정수기 ──
    co_small: () => ({
      alt: '중소기업 사무실. 블라인드 친 작은 창, 벽에는 사훈 액자와 이달 목표 화이트보드, 안쪽 책상에 대표님이 앉아 있고, 책상 사이로 상자가 쌓여 있다.',
      svg: svg120('<rect width="360" height="120" fill="#efe6d4"/><rect width="360" height="8" fill="#e3d8c2"/>' + [30, 150, 270].map(x => '<rect x="' + x + '" y="3" width="44" height="3" rx="1" fill="#fffdf8"/>').join('') +
        skyWin('coW2', 12, 14, 70, 48, villas(12, 70, 62), '#d6cdb9') + '<path d="' + Array.from({ length: 6 }, (_, i) => 'M12 ' + (16 + i * 3) + ' H82').join(' ') + '" stroke="#e9e4d6" stroke-width="2"/>' +
        '<rect x="96" y="14" width="44" height="26" fill="#8a6a4f"/><rect x="99" y="17" width="38" height="20" fill="#fffdf8"/>' + T(118, 31, 10, '성 실', '#3b2a18', 400) +
        '<rect x="150" y="12" width="84" height="42" fill="#fffdf8" stroke="#a9b0b8" stroke-width="2"/>' + T(176, 22, 6, '이달 목표', '#2b2622') + '<path d="M158 46 L174 38 L188 42 L204 28 L216 34 L226 24" stroke="#c2492f" stroke-width="1.6" fill="none"/><path d="M158 26 V48 H228" stroke="#8a929a" stroke-width=".8" fill="none"/>' +
        '<circle cx="154" cy="15" r="1.6" fill="#c2492f"/><circle cx="230" cy="15" r="1.6" fill="#2f5aa0"/>' +
        '<rect x="242" y="14" width="22" height="28" fill="#fffdf8" stroke="#c9c0b0"/><rect x="242" y="14" width="22" height="6" fill="#c2492f"/>' + windows(244, 22, 5, 4, 3, 3.4, 0.8, '#d9d2c6') +
        '<circle cx="284" cy="24" r="9" fill="#fffdf8" stroke="#6f655c" stroke-width="2"/><line class="sc-hand" x1="284" y1="24" x2="284" y2="17" stroke="#2b2622" stroke-width="1.3"/>' +
        '<rect x="298" y="40" width="14" height="14" rx="3" fill="#8fc1e3"/><rect x="296" y="54" width="18" height="42" rx="2" fill="#f4f4f2" stroke="#c9c0b0"/><rect x="300" y="64" width="4" height="4" fill="#3f8ad0"/><rect x="306" y="64" width="4" height="4" fill="#c2492f"/>' +
        '<rect x="320" y="36" width="34" height="60" fill="#a8adb3"/>' + [0, 1, 2].map(i => '<rect x="322" y="' + (39 + i * 19) + '" width="30" height="16" fill="#b8bdc3"/><rect x="333" y="' + (45 + i * 19) + '" width="8" height="2" fill="#6f777f"/>').join('') +
        // 안쪽 대표님 책상 (마주 보고 앉아 있다)
        fig(178, 98, 0.82, '#2b2f3a') + '<rect x="146" y="72" width="66" height="5" fill="#8a6a4f"/><rect x="148" y="77" width="62" height="19" fill="#7a5a40"/><rect x="164" y="66" width="20" height="6" fill="#e9d9b8"/>' + T(174, 71, 4.6, '대 표', '#3b2a18') +
        '<rect x="190" y="64" width="14" height="8" fill="#2b2f3a"/>' +
        box(94, 76, 22, 20) + box(118, 82, 18, 14) + box(100, 62, 16, 14) +
        '<rect y="96" width="360" height="24" fill="#b9b0a0"/><path d="M0 108 H360 M60 96 V120 M150 96 V120 M240 96 V120 M330 96 V120" stroke="#a89f8f" stroke-width=".8"/>' +
        '<rect x="14" y="100" width="98" height="5" fill="#e3d6c0"/><rect x="226" y="100" width="98" height="5" fill="#e3d6c0"/>' +
        deskWorker(62, '#6a8a5a', '#d9a86a') + deskWorker(276, '#8a5a6a') +
        '<rect x="96" y="94" width="10" height="6" rx="1" fill="#3a3f46"/><circle class="sc-blinkA" cx="104" cy="93" r="1.6" fill="#e2604a"/>' + coffee(236))
    }),
    // ── 연구소: 흄 후드, 시약병 선반, 실험대 위 비커와 플라스크, 현미경, 흰 가운과 보안경 ──
    co_lab: name => ({
      alt: (name ? name + ' ' : '') + '연구소. 흄 후드와 시약병 선반, 실험대 위에서 플라스크가 끓고, 흰 가운에 보안경을 쓴 연구원이 현미경을 들여다본다. 벽 모니터에는 실험 그래프.',
      svg: svg120('<rect width="360" height="120" fill="#eef2f2"/><rect width="360" height="8" fill="#dfe6e6"/>' +
        '<rect x="10" y="14" width="76" height="68" fill="#c9d0d6"/><rect x="16" y="20" width="64" height="38" fill="#e3eef2" stroke="#a9b6bf" stroke-width="2"/><rect x="16" y="58" width="64" height="22" fill="#9aa6b2"/>' +
        [26, 40, 58].map((x, i) => '<path d="M' + (x - 2) + ' 40 h4 v6 l6 10 h-16 l6 -10 z" fill="' + ['#8fd19e', '#7fb3e0', '#f3d98a'][i] + '" stroke="#6f777f" stroke-width=".6"/>').join('') +
        '<rect x="98" y="14" width="92" height="40" fill="#d3c8b4"/>' + [0, 1].map(r => '<rect x="98" y="' + (32 + r * 20) + '" width="92" height="3" fill="#a89a82"/>' +
          Array.from({ length: 10 }, (_, i) => '<rect x="' + (102 + i * 9) + '" y="' + (20 + r * 20) + '" width="6" height="12" rx="1" fill="' + ['#8a4a3a', '#e8c84a', '#4a8ac0', '#fffdf8', '#3f7a5a'][(i + r) % 5] + '"/>').join('')).join('') +
        (name ? '<rect x="204" y="14" width="72" height="14" rx="1" fill="#1f2d4a"/>' + T(240, 24, 7, name + ' 연구소', '#fffdf8') : '') +
        '<rect x="204" y="32" width="72" height="40" rx="2" fill="#1d232c"/><rect x="208" y="36" width="64" height="32" fill="#0d141d"/><path class="sc-ecg" d="M210 60 Q224 30 238 52 T270 40" stroke="#8fd19e" stroke-width="1.6" fill="none"/><path d="M210 64 H270 M210 38 V64" stroke="#3a4658" stroke-width=".8"/>' +
        skyWin('coW3', 288, 14, 62, 50, '<path d="M288 64 Q310 44 330 54 T350 50 V64 Z" fill="#8fa38a"/>') +
        // 실험대
        '<rect y="84" width="360" height="36" fill="#cfd6db"/><rect y="82" width="360" height="5" fill="#2f3a44"/>' + [40, 120, 200, 280].map(x => '<rect x="' + x + '" y="92" width="56" height="22" fill="#dfe4e8" stroke="#b8c2cc"/><rect x="' + (x + 24) + '" y="100" width="8" height="2" fill="#8a929a"/>').join('') +
        '<path d="M51 62 h6 v8 l9 12 h-24 l9 -12 z" fill="#e3eef2" stroke="#8a929a" stroke-width=".8"/><path d="M46 76 h16 l4 6 h-24 z" fill="#7fb3e0"/><g class="sc-steam"><circle cx="52" cy="58" r="1.4" fill="#c9d0d6"/><circle cx="55" cy="54" r="1" fill="#c9d0d6"/></g>' +
        '<rect x="70" y="70" width="10" height="12" fill="#e3eef2" stroke="#8a929a" stroke-width=".8"/><rect x="70" y="76" width="10" height="6" fill="#e2604a" opacity=".7"/>' +
        '<rect x="86" y="74" width="20" height="8" fill="#a9b0b8"/>' + [0, 1, 2, 3].map(i => '<rect x="' + (88 + i * 4.4) + '" y="66" width="2.4" height="10" fill="' + ['#8fd19e', '#7fb3e0', '#f3d98a', '#e98aa6'][i] + '"/>').join('') +
        // 현미경과 그 앞의 연구원
        '<path d="M232 82 h18 v-4 h-6 l-4 -14 l6 -6 l-3 -3 l-8 8 l4 15 h-7 z" fill="#3a4658"/>' +
        fig(212, 104, 0.92, '#f6f7f8') + '<path d="M204 72 L212 90 L220 72" stroke="#c9d0d6" stroke-width="1" fill="none"/><rect x="205" y="60" width="14" height="3.4" rx="1.5" fill="#7fb3e0" fill-opacity=".85"/><line x1="218" y1="76" x2="232" y2="70" stroke="#f6f7f8" stroke-width="3.6" stroke-linecap="round"/>' +
        seat(150, 120, 0.95, '#f6f7f8') + '<line class="sc-write" x1="158" y1="98" x2="170" y2="88" stroke="#f6f7f8" stroke-width="3.4" stroke-linecap="round"/><path d="M160 82 l4 -6 h20 l-4 6 z" fill="#fffdf8" stroke="#a9b0b8" stroke-width=".6"/>' +
        plant(330, 82))
    }),
    // ── 공장: 철골 지붕, 높은 창, 안전제일, 컨베이어 위로 상자가 흐르고 안전모를 쓴 사람들, 지게차 ──
    co_factory: name => ({
      alt: (name ? name + ' ' : '') + '공장. 철골 지붕 아래 컨베이어 벨트로 상자가 흘러가고, 안전모와 조끼 차림의 사람들이 라인 앞에서 일한다. 벽에는 안전제일, 한쪽에서 지게차가 짐을 나른다.',
      svg: svg120('<rect width="360" height="120" fill="#c9cfc8"/>' + truss +
        skyWin('coW4', 8, 20, 344, 14, '', '#8a929a') + '<path d="' + Array.from({ length: 11 }, (_, i) => 'M' + (8 + (i + 1) * 31.3) + ' 20 V34').join(' ') + '" stroke="#8a929a" stroke-width="2"/>' +
        safety(14, 40) + sign(276, 40, name) +
        [100, 190, 250].map(x => '<line x1="' + x + '" y1="16" x2="' + x + '" y2="40" stroke="#3a3f46" stroke-width="1"/><path d="M' + (x - 8) + ' 46 l3 -6 h10 l3 6 z" fill="#3a4658"/><ellipse class="sc-glow" cx="' + x + '" cy="52" rx="16" ry="6" fill="#f3e3b3"/>').join('') +
        '<rect y="92" width="360" height="28" fill="#9aa0a6"/><path d="M0 96 H360 M0 116 H360" stroke="#e8c84a" stroke-width="2"/>' +
        // 천장에서 내려온 로봇 팔
        '<rect x="148" y="16" width="8" height="30" fill="#e07b2c"/><circle cx="152" cy="48" r="5" fill="#3a3f46"/><g class="sc-sway"><rect x="149" y="48" width="6" height="16" fill="#e07b2c"/><path d="M146 64 h12 v3 h-3 v3 h-6 v-3 h-3 z" fill="#3a3f46"/></g>' +
        worker(104, 92, 0.9) + worker(214, 92, 0.9, '#f3f0e6') + '<line class="sc-arm" x1="110" y1="68" x2="122" y2="72" stroke="#e07b2c" stroke-width="3.4" stroke-linecap="round"/>' +
        // 컨베이어: 벨트·롤러·다리, 상자가 흘러간다
        '<g class="sc-train">' + box(0, 64, 14, 12) + box(80, 66, 12, 10) + box(150, 63, 16, 13) + '</g><g class="sc-train sc-late">' + box(30, 65, 13, 11) + box(120, 64, 15, 12) + '</g>' +
        '<rect y="76" width="290" height="4" fill="#3a3f46"/><rect y="80" width="290" height="7" fill="#6f777f"/>' + Array.from({ length: 21 }, (_, i) => '<circle cx="' + (6 + i * 14) + '" cy="83.5" r="2.4" fill="#8a929a"/>').join('') +
        [20, 140, 260].map(x => '<rect x="' + x + '" y="87" width="4" height="12" fill="#5a6068"/>').join('') +
        // 지게차와 팔레트
        '<rect x="296" y="98" width="30" height="3" fill="#a87a48"/>' + box(298, 84, 12, 14) + box(311, 86, 12, 12) + '<rect x="326" y="64" width="3" height="38" fill="#3a3f46"/><rect x="292" y="100" width="36" height="2" fill="#3a3f46"/>' +
        '<path d="M330 110 V82 h14 l6 10 v18 z" fill="#e8b04a"/><path d="M332 82 V70 h12 l2 12" fill="none" stroke="#3a3f46" stroke-width="2"/>' + seat(340, 98, 0.6, '#3f6f8f') +
        '<circle cx="334" cy="112" r="5" fill="#2b2622"/><circle cx="350" cy="112" r="5" fill="#2b2622"/>' +
        box(14, 76, 16, 16) + box(32, 80, 14, 12))
    }),
    // ── 반도체 클린룸: 천장 필터, 노란 빛 노광 구역, 레일 위로 지나가는 웨이퍼 운반함, 방진복 차림 ──
    co_clean: name => ({
      alt: (name ? name + ' ' : '') + '반도체 클린룸. 천장 레일로 웨이퍼 운반함이 지나가고, 장비마다 신호등이 깜박인다. 흰 방진복에 보안경을 쓴 사람이 웨이퍼를 살핀다. 안쪽은 노란 빛의 노광 구역.',
      svg: svg120('<rect width="360" height="120" fill="#dde4ea"/><rect width="360" height="14" fill="#cfd8df"/>' + windows(4, 2, 36, 1, 8, 9, 2, '#e9eef2') +
        '<rect y="20" width="360" height="2" fill="#6f777f"/><g class="sc-train">' + [0, 120].map(x => '<line x1="' + (x + 10) + '" y1="22" x2="' + (x + 10) + '" y2="28" stroke="#6f777f"/><rect x="' + (x + 3) + '" y="28" width="14" height="10" rx="1.5" fill="#e9eef2" stroke="#8a929a"/><rect x="' + (x + 6) + '" y="31" width="8" height="4" fill="#7fb3e0" fill-opacity=".6"/>').join('') + '</g>' +
        '<rect x="112" y="28" width="132" height="54" fill="#f3d98a" fill-opacity=".55" stroke="#c9ced4" stroke-width="2"/><path d="M112 82 L244 82" stroke="#c9ced4"/>' +
        '<rect x="132" y="44" width="40" height="38" fill="#e9c86a" fill-opacity=".8"/><rect x="186" y="52" width="40" height="30" fill="#e9c86a" fill-opacity=".8"/>' +
        // 장비: 화면·신호등·적재구
        [[14, 74], [256, 90]].map(([x, w]) => '<rect x="' + x + '" y="30" width="' + w + '" height="66" fill="#d0d6dc" stroke="#b8c2cc"/><rect x="' + (x + 6) + '" y="38" width="22" height="14" fill="#1d232c"/><path d="M' + (x + 8) + ' 47 l4 -4 l4 3 l6 -5" stroke="#8fd19e" stroke-width="1" fill="none"/>' +
          '<rect x="' + (x + w - 12) + '" y="22" width="6" height="16" fill="#3a3f46"/><circle cx="' + (x + w - 9) + '" cy="26" r="1.8" fill="#e2604a"/><circle class="sc-blinkA" cx="' + (x + w - 9) + '" cy="30" r="1.8" fill="#e8c84a"/><circle cx="' + (x + w - 9) + '" cy="34" r="1.8" fill="#7fd18a"/>' +
          '<rect x="' + (x + 6) + '" y="62" width="' + (w - 12) + '" height="10" fill="#b8c2cc"/><rect x="' + (x + 10) + '" y="64" width="12" height="6" fill="#e9eef2"/>' + (name ? T(x + w / 2, 90, 5, name, '#6f777f') : '')).join('') +
        '<rect y="96" width="360" height="24" fill="#c9d0d6"/>' + Array.from({ length: 3 }, (_, r) => Array.from({ length: 36 }, (_, i) => '<circle cx="' + (5 + i * 10 + (r % 2) * 5) + '" cy="' + (101 + r * 7) + '" r="1" fill="#aab3bb"/>').join('')).join('') +
        // 방진복: 흰 옷·흰 두건·보안경, 한 사람은 웨이퍼를 들었다
        [[118, 1.0], [210, 0.92]].map(([x, s]) => fig(x, 110, s, '#fbfcfd', '#fbfcfd') + '<rect x="' + (x - 6 * s) + '" y="' + (110 - 14 * s) + '" width="' + (12 * s) + '" height="' + (14 * s) + '" rx="' + (2 * s) + '" fill="#fbfcfd"/>' +
          '<rect x="' + (x - 5.5 * s) + '" y="' + (110 - 47 * s) + '" width="' + (11 * s) + '" height="' + (3.6 * s) + '" rx="' + (1.6 * s) + '" fill="#5a6a7a"/><path d="M' + (x - 9 * s) + ' ' + (110 - 32 * s) + ' h' + (18 * s) + '" stroke="#e3e8ec" stroke-width="1"/>').join('') +
        '<circle cx="134" cy="76" r="9" fill="#b8c4d4" stroke="#8a929a"/><circle cx="134" cy="76" r="9" fill="url(#coWafer)"/><defs><linearGradient id="coWafer"><stop offset="0" stop-color="#8fd19e" stop-opacity=".5"/><stop offset=".5" stop-color="#7fb3e0" stop-opacity=".4"/><stop offset="1" stop-color="#e98aa6" stop-opacity=".5"/></linearGradient></defs>' +
        '<path d="M127 76 h14 M134 69 v14 M129 72 h10 M129 80 h10" stroke="#fbfcfd" stroke-width=".5"/><line x1="124" y1="80" x2="128" y2="78" stroke="#fbfcfd" stroke-width="3.4" stroke-linecap="round"/>')
    }),
    // ── 자동차 조립 라인: 차체가 라인을 따라 가고, 로봇 팔이 용접 불꽃을 튀기고, 안전모 쓴 사람이 조립한다 ──
    co_car: name => ({
      alt: (name ? name + ' ' : '') + '자동차 조립 라인. 칠을 마친 차체들이 라인을 따라 움직이고, 주황 로봇 팔이 용접 불꽃을 튀긴다. 안전모를 쓴 사람이 바퀴를 끼운다.',
      svg: svg120('<rect width="360" height="120" fill="#c9cfc8"/>' + truss +
        skyWin('coW5', 8, 20, 344, 14, '', '#8a929a') + safety(14, 40) + sign(276, 40, name) +
        '<rect y="96" width="360" height="24" fill="#9aa0a6"/><rect y="92" width="360" height="6" fill="#5a6068"/><path d="M0 116 H360" stroke="#e8c84a" stroke-width="2"/>' +
        '<g transform="translate(20 92) scale(1.45)">' + carSide('car_avante', '#b8bec6').replace(/^<g transform="[^"]*">/, '<g>') + '</g>' +
        '<g transform="translate(130 92) scale(1.45)">' + carSide('car_sonata', '#c2492f').replace(/^<g transform="[^"]*">/, '<g>') + '</g>' +
        '<g transform="translate(244 92) scale(1.45)">' + carSide('car_tucson', '#2f5aa0').replace(/^<g transform="[^"]*">/, '<g>') + '</g>' +
        // 로봇 팔 두 대와 용접 불꽃
        [[112, 1], [232, -1]].map(([x, d]) => '<rect x="' + (x - 6) + '" y="84" width="12" height="8" fill="#3a3f46"/><path d="M' + x + ' 86 L' + (x + 4 * d) + ' 58 L' + (x - 14 * d) + ' 52" stroke="#e07b2c" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="' + (x + 4 * d) + '" cy="58" r="3.4" fill="#3a3f46"/>' +
          '<g class="sc-blinkA"><path d="M' + (x - 16 * d) + ' 54 l' + (-6 * d) + ' -4 M' + (x - 16 * d) + ' 54 l' + (-7 * d) + ' 2 M' + (x - 16 * d) + ' 54 l' + (-4 * d) + ' 6" stroke="#f3d98a" stroke-width="1.4"/><circle cx="' + (x - 16 * d) + '" cy="54" r="2.4" fill="#fff6cf"/></g>').join('') +
        worker(196, 118, 0.9) + '<line class="sc-arm" x1="202" y1="92" x2="214" y2="98" stroke="#e07b2c" stroke-width="3.4" stroke-linecap="round"/><circle cx="218" cy="100" r="5" fill="#2b2622"/><circle cx="218" cy="100" r="2" fill="#8a929a"/>')
    })
  };
  const KINDS = Object.keys(SCENES);
  // 이름 없는 기본 장면 (중소기업·이름 모르는 회사)
  for (const k of KINDS) A.jobScenes[k] = SCENES[k]('');
  // 대기업마다 간판이 다른 장면은 처음 쓸 때 그린다 (회사 10곳 × 장면 5종을 미리 다 만들지 않는다)
  const C = window.GAME_DATA.career;
  for (const c of (C && C.companies) || []) for (const k of ['co_office', 'co_lab', 'co_factory', 'co_clean', 'co_car']) {
    let made = null;
    Object.defineProperty(A.jobScenes, k + ':' + c.name, { enumerable: false, configurable: true, get: () => made || (made = SCENES[k](c.name)) });
  }
})();
// v1.31 가게·창업 일터: 예전엔 단계와 상관없이 가게 앞 한 장이었다.
// 작은 가게 → 2호점(바쁜 가게, 직원·대기 줄·배달 주문) → 프랜차이즈 본사(가맹점 지도) / 스타트업 초기(작은 사무실) → 성장(넓은 사무실) → 상장사 대표(대표실과 주가 화면). jobOf 가 stage 로 고른다.
(function () {
  const A = window.GAME_DATA.art;
  const T = (x, y, size, txt, c, w) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="' + (w || 700) + '" font-family="sans-serif" fill="' + c + '">' + txt + '</text>';
  // 줄무늬 차양
  const awning = (x, w, c) => '<path d="M' + (x - 4) + ' 46 h' + (w + 8) + ' l-8 14 h-' + (w - 8) + ' z" fill="' + c + '"/>' +
    Array.from({ length: Math.floor(w / 32) + 1 }, (_, i) => '<path d="M' + (x + 10 + i * 32) + ' 46 h16 l-2 14 h-14 z" fill="#fffdf8"/>').join('').replace(/^/, '') ;
  // 가게 앞면: 간판·차양·통유리(안에 테이블과 손님)·문
  const front = (x, w, name, c, inside) => '<rect x="' + x + '" y="24" width="' + w + '" height="72" fill="#efe6d4"/>' +
    '<rect x="' + x + '" y="28" width="' + w + '" height="16" rx="1" fill="' + c + '"/>' + T(x + w / 2, 40, 10, name, '#fffdf8') +
    '<clipPath id="bzA' + x + '"><path d="M' + (x - 4) + ' 46 h' + (w + 8) + ' l-8 14 h-' + (w - 8) + ' z"/></clipPath><g clip-path="url(#bzA' + x + ')">' + awning(x, w, c) + '</g>' +
    '<rect x="' + (x + 8) + '" y="60" width="' + (w - 50) + '" height="36" fill="#cfe0e3"/>' + (inside || '') +
    '<rect x="' + (x + 8) + '" y="60" width="' + (w - 50) + '" height="36" fill="none" stroke="#6f5a46" stroke-width="2"/><path d="M' + (x + 8 + (w - 50) / 2) + ' 60 V96" stroke="#6f5a46" stroke-width="1.4"/>' +
    '<rect x="' + (x + w - 36) + '" y="60" width="28" height="36" fill="#8a6a4f"/><rect x="' + (x + w - 33) + '" y="63" width="22" height="18" fill="#cfe0e3"/><circle cx="' + (x + w - 12) + '" cy="82" r="1.6" fill="#e8b04a"/>' +
    '<rect x="' + (x + w - 32) + '" y="66" width="20" height="7" rx="1" fill="#fffdf8"/>' + T(x + w - 22, 71.5, 4.4, 'OPEN', '#3f7a5a');
  // 안의 테이블과 앉은 손님, 주인
  const table = (x, c1, c2) => seat(x - 8, 96, 0.6, c1) + (c2 ? seat(x + 8, 96, 0.6, c2) : '') + '<rect x="' + (x - 12) + '" y="84" width="24" height="3" fill="#8a6a4f"/><rect x="' + (x - 3) + '" y="80" width="5" height="4" fill="#fffdf8"/>';
  const apron = (x, y, s, c) => fig(x, y, s, '#fffdf8') + '<path d="M' + (x - 6 * s) + ' ' + (y - 30 * s) + ' h' + (12 * s) + ' v' + (16 * s) + ' h-' + (12 * s) + ' z" fill="' + c + '"/>';
  // 입간판
  const aBoard = (x, txt) => '<path d="M' + x + ' 96 l6 -22 h14 l6 22" fill="#2b2622"/><rect x="' + (x + 5) + '" y="77" width="16" height="14" fill="#3a3f3a"/>' + T(x + 13, 83, 4, txt, '#fffdf8') + '<path d="M' + (x + 8) + ' 87 h10" stroke="#e8c84a" stroke-width=".8"/>';
  const street = '<rect y="96" width="360" height="24" fill="#a59d92"/><path d="M0 100 H360" stroke="#bdb5a9" stroke-width="1"/>';
  const plant = (x, y) => '<path d="M' + (x - 5) + ' ' + y + ' l1 -9 h8 l1 9 z" fill="#b5654a"/><path d="M' + x + ' ' + (y - 9) + ' q-8 -10 -4 -18 q4 8 4 18 q1 -14 8 -16 q-2 10 -8 16" fill="#4f8a5b"/>';
  const monitor = (x, y, scr) => '<rect x="' + x + '" y="' + y + '" width="22" height="14" rx="1" fill="#2b2f3a"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="18" height="10" fill="' + (scr || '#4a8ac0') + '"/><rect x="' + (x + 9) + '" y="' + (y + 14) + '" width="4" height="4" fill="#2b2f3a"/>';
  const laptop = (x, y) => '<path d="M' + x + ' ' + y + ' h18 l-2 -12 h-14 z" fill="#c9ced4"/><path d="M' + (x + 3) + ' ' + (y - 2) + ' l1.6 -8 h10.8 l1.6 8 z" fill="#4a6a8a"/><rect x="' + (x - 2) + '" y="' + y + '" width="22" height="2" rx="1" fill="#a9b0b8"/>';
  const typing = (x, c) => seat(x, 118, 0.95, c) + '<line class="sc-type" x1="' + (x + 7) + '" y1="102" x2="' + (x + 14) + '" y2="98" stroke="' + c + '" stroke-width="3.2" stroke-linecap="round"/>';
  const skyWin = (id, x, y, w, h, view) => '<defs><clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/></clipPath></defs>' +
    '<g clip-path="url(#' + id + ')"><rect class="sc-sky" fill="#bfdde8" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>' +
    '<g class="sc-stars"><circle cx="' + (x + w * 0.25) + '" cy="' + (y + 6) + '" r="1" fill="#f3e3b3"/><circle cx="' + (x + w * 0.7) + '" cy="' + (y + 11) + '" r="1" fill="#f3e3b3"/></g>' + view + '</g>' +
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="#c9ced4" stroke-width="3"/>';
  const towers = (x, w, y1) => Array.from({ length: Math.ceil(w / 22) }, (_, i) => { const h = 34 + (i * 37) % 36, bx = x + i * 22; return '<rect x="' + bx + '" y="' + (y1 - h) + '" width="18" height="' + h + '" fill="' + ['#9fb0c0', '#8597a8', '#a9b6c2'][i % 3] + '"/>' + windows(bx + 3, y1 - h + 4, 3, Math.floor(h / 8), 2.6, 4, 2, '#dfe8ef'); }).join('');
  const sticky = (x, y, c, r) => '<rect x="' + x + '" y="' + y + '" width="9" height="9" fill="' + c + '" transform="rotate(' + (r || 0) + ' ' + (x + 4) + ' ' + (y + 4) + ')"/>';

  const back = '<rect x="0" y="16" width="360" height="84" fill="#d9cdb8"/>' + windows(296, 24, 3, 3, 14, 10, 7, '#9aa9b0') + windows(6, 24, 1, 3, 14, 10, 7, '#9aa9b0');
  // v1.62 노점: 전구를 단 야시장의 푸드트럭. 옆 자리에는 어묵 노점
  const bulbs = '<path d="M20 34 Q100 52 180 34 T340 34" fill="none" stroke="#5a4a3e" stroke-width="1"/>' + [[44, 38.6], [76, 42], [108, 42.6], [142, 39.6], [200, 30], [232, 26.4], [264, 25.6], [298, 27.6], [324, 31.4]].map(([x, y]) => '<circle cx="' + x + '" cy="' + (y + 2.5) + '" r="2.4" fill="#f3d98a"/>').join('');
  A.jobScenes.biz_stall = {
    alt: '전구를 줄줄이 단 야시장. 옆면을 연 푸드트럭에서 앞치마를 두른 주인이 꼬치를 굽고, 손님 셋이 줄을 서 있다. 옆에는 김이 나는 어묵 노점.',
    svg: outdoor({
      back,
      body: '<rect x="18" y="32" width="3" height="66" fill="#6f5a46"/><rect x="339" y="32" width="3" height="66" fill="#6f5a46"/>' +
        // 트럭: 짐칸(열린 옆면)·운전석·바퀴
        '<rect x="66" y="46" width="112" height="50" rx="3" fill="#c2492f"/><path d="M178 60 h20 q6 0 9 7 l6 14 v15 h-35 z" fill="#c2492f"/><path d="M184 65 h13 q3 0 5 5 l4 10 h-22 z" fill="#cfe0e3"/><rect x="208" y="84" width="6" height="5" rx="1" fill="#f3d98a"/>' +
        '<rect x="78" y="58" width="82" height="22" fill="#5a4032"/>' + apron(100, 96, 0.8, '#3f7a5a') + '<rect x="78" y="80" width="82" height="16" fill="#c2492f"/><rect x="74" y="79" width="90" height="4" rx="1" fill="#fffdf8"/>' +
        '<rect x="118" y="73" width="34" height="6" fill="#2b2622"/>' + [122, 130, 138, 146].map(x => '<rect x="' + x + '" y="70" width="4" height="4" rx="1" fill="#d9a05a"/><path d="M' + (x + 2) + ' 74 v4" stroke="#e3d6c0" stroke-width="1"/>').join('') +
        '<path d="M72 58 L166 58 L172 46 L66 46 Z" fill="#fffdf8"/>' + [72, 96, 120, 144].map(x => '<path d="M' + x + ' 46 h12 l-1 12 h-11 z" fill="#e8b04a"/>').join('') + T(119, 92, 7.5, '꼬치 하나 이천원', '#fffdf8') +
        '<g class="sc-steam"><path d="M128 66 q-3 -5 0 -9 M140 66 q3 -5 0 -9" stroke="#fffdf8" stroke-width="1.6" fill="none" opacity=".8"/></g>' +
        [[90, 98], [192, 98]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="8" fill="#2b2622"/><circle cx="' + x + '" cy="' + y + '" r="3.4" fill="#c9ced4"/>').join('') +
        // 어묵 노점
        '<path d="M244 58 h76 l-8 -14 h-60 z" fill="#3f6f8f"/><rect x="250" y="58" width="3" height="38" fill="#6f5a46"/><rect x="311" y="58" width="3" height="38" fill="#6f5a46"/>' + T(282, 54, 7, '어묵', '#fffdf8') + fig(272, 96, 0.76, '#7a5a8a') + '<rect x="246" y="80" width="72" height="16" fill="#8a6a4f"/><rect x="286" y="73" width="22" height="7" rx="1" fill="#c9ced4"/><path d="M291 74 v-6 M297 74 v-6 M303 74 v-6" stroke="#e3d6c0" stroke-width="1.4"/>' +
        bulbs + street + fig(58, 106, 0.76, '#2f5aa0') + fig(42, 107, 0.7, '#e8b04a') + fig(26, 108, 0.78, '#6a8a5a') +
        '<g class="sc-pass"><g transform="translate(0 116)">' + walker('#a0574a', 0.85) + '</g></g>',
      lit: '<rect x="78" y="58" width="82" height="22" fill="#f3d98a" opacity=".55"/><rect x="252" y="58" width="60" height="22" fill="#f3d98a" opacity=".45"/>' + bulbs + windows(296, 24, 3, 3, 14, 10, 7, ['#f3d98a', 'none', 'none'])
    })
  };
  A.jobScenes.biz_shop = {
    alt: '동네의 작은 가게. 줄무늬 차양 아래 통유리 너머로 손님 두엇이 앉아 있고, 주인이 앞치마를 두르고 쟁반을 나른다. 문 앞엔 오늘의 메뉴 입간판, 밤에는 간판에 불이 켜진다.',
    svg: outdoor({
      back,
      body: front(70, 200, '우리 가게', '#3f7a5a', table(106, '#b5654a', '#2f5aa0') + apron(184, 96, 0.8, '#3f7a5a') + '<rect x="190" y="70" width="14" height="2" fill="#c9ced4"/><circle cx="197" cy="68" r="2" fill="#e8b04a"/>') +
        aBoard(40, '오늘의 메뉴') + plant(286, 96) + street +
        '<g class="sc-pass"><g transform="translate(0 112)">' + walker('#7a5a8a', 0.85, '', '<rect x="5" y="-26" width="8" height="10" fill="#e8b04a"/>') + '</g></g>',
      lit: '<rect x="70" y="28" width="200" height="16" fill="#f3d98a" opacity=".5"/><rect x="78" y="60" width="150" height="36" fill="#f3d98a" opacity=".5"/>' + windows(296, 24, 3, 3, 14, 10, 7, ['#f3d98a', 'none', 'none'])
    })
  };
  A.jobScenes.biz_shop2 = {
    alt: '장사가 잘돼 2호점까지 낸 가게. 손님이 가득 찬 가게 앞에 대기 줄이 생겼고, 직원들이 바쁘게 오간다. 배달 오토바이가 주문을 싣고 떠난다. 간판에는 2호점.',
    svg: outdoor({
      back,
      body: front(40, 220, '우리 가게 2호점', '#b5654a', table(72, '#3f6f8f', '#a0574a') + table(122, '#6a8a5a', '#8a5a6a') + apron(172, 96, 0.78, '#b5654a') + apron(196, 96, 0.78, '#b5654a') +
          '<rect x="164" y="70" width="12" height="2" fill="#c9ced4"/>') +
        '<rect x="232" y="64" width="22" height="10" rx="1" fill="#fffdf8"/>' + T(243, 71, 4.4, '배달 접수', '#b5654a') +
        // 대기 줄과 번호표
        [[276, '#2f5aa0'], [292, '#c2492f'], [308, '#6a8a5a'], [324, '#e8b04a']].map(([x, c]) => fig(x, 104, 0.62, c)).join('') +
        '<rect x="268" y="56" width="70" height="10" rx="2" fill="#fffdf8" stroke="#b5654a"/>' + T(303, 63.5, 5, '대기 4팀 · 10분', '#b5654a') + street +
        '<g class="sc-ride"><g transform="translate(0 114)"><circle cx="-14" cy="0" r="5" fill="#2b2622"/><circle cx="14" cy="0" r="5" fill="#2b2622"/><path d="M-16 -4 L10 -4 L18 -12 L12 -14 L4 -8 L-12 -8 Z" fill="#b5654a"/>' +
          '<rect x="-22" y="-22" width="13" height="13" rx="2" fill="#fffdf8" stroke="#b5654a"/><path d="M-4 -24 Q2 -28 8 -24 L8 -10 L-4 -10 Z" fill="#3f4a5a"/><circle cx="2" cy="-30" r="5.6" fill="#fffdf8"/><path d="M-4 -30 a6 6 0 0 1 12 0" fill="#b5654a"/></g></g>',
      lit: '<rect x="40" y="28" width="220" height="16" fill="#f3d98a" opacity=".5"/><rect x="48" y="60" width="170" height="36" fill="#f3d98a" opacity=".5"/>' + windows(296, 24, 3, 3, 14, 10, 7, ['none', '#f3d98a', 'none'])
    })
  };
  // 전국 지도 (간단한 한반도 남쪽 실루엣) 위 가맹점 핀
  const korea = 'M18 4 q8 -3 14 2 q4 6 2 14 q4 10 -2 20 q-6 8 -16 6 q-8 -2 -10 -10 q4 -6 0 -12 q-2 -8 4 -14 q4 -6 8 -6 z';
  A.jobScenes.biz_franchise = {
    alt: '프랜차이즈 본사 사무실. 벽의 전국 지도에 가맹점 핀이 빼곡하고, 회의실에서는 새 메뉴 시식이 한창이다. 진열장에는 우리 가게 로고가 찍힌 포장 용기.',
    svg: svg120('<rect width="360" height="120" fill="#efe8dc"/><rect width="360" height="9" fill="#e3d8c2"/>' + [40, 160, 280].map(x => '<rect x="' + x + '" y="3" width="40" height="3" fill="#fffdf8"/>').join('') +
      '<rect x="12" y="14" width="96" height="18" rx="2" fill="#b5654a"/><circle cx="26" cy="23" r="6" fill="#fffdf8"/><path d="M22 23 h8 M26 19 v8" stroke="#b5654a" stroke-width="2"/>' + T(66, 27, 9, '우리 가게 본사', '#fffdf8') +
      '<rect x="12" y="36" width="96" height="58" fill="#fffdf8" stroke="#c9c0b0" stroke-width="2"/>' + T(60, 45, 5.5, '전국 가맹점 128곳', '#2b2622') +
      '<g transform="translate(40 48) scale(1.0)"><path d="' + korea + '" fill="#cfe0c8" stroke="#8fa38a"/></g>' +
      [[54, 54], [60, 58], [58, 66], [48, 70], [64, 72], [70, 80], [52, 82], [44, 62], [62, 86], [72, 66], [50, 76], [56, 60]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1.8" fill="#c2492f"/>').join('') +
      '<rect x="80" y="52" width="24" height="34" fill="#f6f1e7"/>' + T(92, 60, 4.4, '이번 달', '#6f655c') + T(92, 68, 6, '+6', '#3f7a5a') + '<path d="M84 80 l5 -3 l5 2 l6 -6" stroke="#3f7a5a" stroke-width="1.2" fill="none"/>' +
      // 회의실: 새 메뉴 시식
      '<rect x="122" y="14" width="130" height="80" fill="#cfe2ea" fill-opacity=".45" stroke="#b8c2cc" stroke-width="2"/>' + '<rect x="130" y="22" width="44" height="24" fill="#fffdf8" stroke="#a9b0b8"/>' + T(152, 31, 5, '신메뉴 시식', '#2b2622') + '<path d="M136 38 h32 M136 42 h22" stroke="#a9b0b8"/>' +
      '<rect x="136" y="72" width="104" height="5" fill="#8a6a4f"/>' + seat(150, 94, 0.62, '#3f6f8f') + seat(226, 94, 0.62, '#7a5a8a') + fig(188, 94, 0.7, '#fffdf8') + '<path d="M182 68 h12" stroke="#2b2622" stroke-width="2"/>' +
      [158, 178, 198, 218].map(x => '<ellipse cx="' + x + '" cy="71" rx="6" ry="2" fill="#fffdf8"/><ellipse cx="' + x + '" cy="70" rx="3.6" ry="1.6" fill="#d9a86a"/>').join('') +
      '<line class="sc-arm" x1="156" y1="80" x2="164" y2="72" stroke="#3f6f8f" stroke-width="3" stroke-linecap="round"/>' +
      // 진열장: 로고 찍힌 포장 용기·소스병
      '<rect x="266" y="14" width="86" height="80" fill="#d3c8b4"/>' + [0, 1, 2].map(r => '<rect x="266" y="' + (38 + r * 26) + '" width="86" height="3" fill="#a89a82"/>' +
        [0, 1, 2, 3].map(i => r === 1 ? '<rect x="' + (272 + i * 20) + '" y="' + (24 + r * 26) + '" width="6" height="14" rx="2" fill="#c2492f"/><rect x="' + (280 + i * 20) + '" y="' + (28 + r * 26) + '" width="6" height="10" rx="1" fill="#e8c84a"/>' :
          '<path d="M' + (271 + i * 20) + ' ' + (38 + r * 26) + ' l2 -12 h12 l2 12 z" fill="#fffdf8"/><circle cx="' + (279 + i * 20) + '" cy="' + (31 + r * 26) + '" r="3" fill="#b5654a"/>').join('')).join('') +
      '<rect y="94" width="360" height="26" fill="#b9b0a0"/><rect y="94" width="360" height="2" fill="#a89f8f"/>' +
      '<rect x="20" y="98" width="100" height="4" fill="#e3d6c0"/>' + monitor(30, 84) + monitor(76, 84, '#3f7a5a') + typing(52, '#a0574a') + typing(98, '#3f6f8f') +
      '<rect x="270" y="98" width="80" height="4" fill="#e3d6c0"/>' + monitor(296, 84, '#d9a86a') + typing(318, '#6a8a5a') + plant(254, 104))
  };
  A.jobScenes.biz_startup = {
    alt: '갓 창업한 작은 사무실. 화이트보드에 서비스 구조도와 포스트잇이 가득하고, 노트북 두 대 앞에서 공동 창업자들이 일한다. 바닥엔 피자 상자와 빈백, 창밖은 오래된 건물 골목.',
    svg: svg120('<rect width="360" height="120" fill="#e9e4dc"/><rect width="360" height="6" fill="#d6cfc3"/><path d="M60 6 V0 M300 6 V0" stroke="#6f655c"/><circle cx="60" cy="10" r="3" fill="#fff6cf"/><circle cx="300" cy="10" r="3" fill="#fff6cf"/>' +
      '<path d="M0 30 H360 M0 52 H360 M0 74 H360" stroke="#ddd6ca" stroke-width="1"/>' +
      skyWin('bzW1', 14, 16, 62, 50, '<rect x="14" y="36" width="24" height="30" fill="#b5a48c"/><rect x="40" y="30" width="36" height="36" fill="#c9b8a0"/>' + windows(44, 34, 3, 3, 6, 5, 4, '#eef2f2') + '<path d="M14 40 Q40 30 76 38" stroke="#4a4038" stroke-width=".6" fill="none"/>') +
      // 화이트보드: 상자와 화살표, 포스트잇
      '<rect x="92" y="14" width="140" height="62" fill="#fffdf8" stroke="#a9b0b8" stroke-width="2"/><rect x="92" y="76" width="140" height="3" fill="#a9b0b8"/>' +
      '<rect x="102" y="24" width="26" height="12" fill="none" stroke="#2f5aa0" stroke-width="1.2"/><rect x="146" y="24" width="26" height="12" fill="none" stroke="#2f5aa0" stroke-width="1.2"/><rect x="124" y="50" width="26" height="12" fill="none" stroke="#c2492f" stroke-width="1.2"/>' +
      '<path d="M128 30 H146 M137 36 L137 50" stroke="#2b2622" stroke-width="1" fill="none"/>' + T(115, 32, 4.4, '앱', '#2f5aa0') + T(159, 32, 4.4, '서버', '#2f5aa0') + T(137, 58, 4.4, '유저?', '#c2492f') +
      sticky(184, 20, '#f3d98a', -4) + sticky(196, 22, '#a8d8b0', 3) + sticky(210, 19, '#f3b0c0', -2) + sticky(186, 34, '#a8c8e8', 2) + sticky(200, 36, '#f3d98a', -3) + sticky(214, 34, '#f3d98a', 4) +
      T(204, 60, 5, 'D-30 출시!', '#c2492f') + '<path d="M184 64 h40" stroke="#c2492f" stroke-width=".8"/>' +
      // 벽의 포스터와 시계
      '<rect x="246" y="18" width="30" height="38" fill="#2f5aa0"/>' + T(261, 34, 5, 'JUST', '#fffdf8') + T(261, 42, 5, 'SHIP IT', '#f3d98a') +
      '<circle cx="300" cy="30" r="9" fill="#fffdf8" stroke="#6f655c" stroke-width="2"/><line class="sc-hand" x1="300" y1="30" x2="300" y2="23" stroke="#2b2622" stroke-width="1.3"/>' +
      '<rect x="318" y="18" width="30" height="58" fill="#b9a586"/>' + [0, 1, 2].map(i => '<rect x="318" y="' + (36 + i * 18) + '" width="30" height="2" fill="#8a7458"/><rect x="' + (322 + i * 6) + '" y="' + (24 + i * 18) + '" width="5" height="12" fill="' + ['#c2492f', '#3f7a5a', '#e8b04a'][i] + '"/>').join('') +
      '<rect y="96" width="360" height="24" fill="#a88f72"/><path d="M0 104 H360 M0 112 H360" stroke="#97805f" stroke-width=".6"/>' +
      // 긴 책상 하나에 둘
      '<rect x="40" y="82" width="200" height="4" fill="#d9c7a8"/><rect x="44" y="86" width="3" height="12" fill="#6f655c"/><rect x="233" y="86" width="3" height="12" fill="#6f655c"/>' +
      laptop(70, 82) + laptop(160, 82) + typing(90, '#3f6f8f') + typing(180, '#c2492f') +
      '<rect x="120" y="76" width="7" height="6" rx="1" fill="#fffdf8"/><path class="sc-steam" d="M123 74 q-2 -3 0 -6" stroke="#c9ced4" stroke-width="1" fill="none"/><rect x="130" y="72" width="5" height="10" rx="1" fill="#3f7a5a"/>' +
      // 피자 상자와 빈백
      '<rect x="262" y="92" width="34" height="6" fill="#d9c094"/><rect x="264" y="86" width="30" height="6" fill="#e3cfa4"/>' + T(279, 91, 3.6, 'PIZZA', '#c2492f') +
      '<path d="M306 100 q-2 -20 18 -20 q22 0 20 20 z" fill="#e8b04a"/><path d="M312 92 q12 -6 26 0" stroke="#c99a3a" stroke-width="1" fill="none"/>')
  };
  A.jobScenes.biz_growth = {
    alt: '투자를 받아 넓어진 사무실. 벽 화면의 이용자 그래프가 가파르게 오르고, 열 맞춘 책상마다 사람이 늘었다. 회의 부스에서는 면접이 한창이고, 한쪽 벽에는 회사 로고와 투자 기념 액자.',
    svg: svg120('<rect width="360" height="120" fill="#eef0f2"/><rect width="360" height="8" fill="#dfe3e7"/>' + windows(10, 2, 12, 1, 18, 2.4, 11.6, '#fffdf8') +
      skyWin('bzW2', 6, 14, 90, 60, towers(6, 90, 74)) +
      // 대시보드 화면
      '<rect x="108" y="14" width="104" height="58" rx="2" fill="#1d232c"/><rect x="112" y="18" width="96" height="50" fill="#0d141d"/>' + T(126, 26, 4.4, 'MAU', '#8a929a') + T(194, 27, 6, '1.2M', '#8fd19e') +
      '<path d="M116 64 L132 60 L148 58 L162 50 L176 44 L190 32 L204 24" stroke="#8fd19e" stroke-width="1.8" fill="none"/><path d="M116 64 L132 60 L148 58 L162 50 L176 44 L190 32 L204 24 V66 H116 Z" fill="#8fd19e" fill-opacity=".15"/>' +
      '<circle class="sc-blinkA" cx="204" cy="24" r="2" fill="#8fd19e"/>' +
      // 로고 벽과 투자 기념 액자
      '<rect x="222" y="14" width="60" height="30" rx="3" fill="#2f5aa0"/><path d="M236 34 l6 -12 l6 12 z M246 34 l6 -12 l6 12 z" fill="#fffdf8"/>' + T(266, 32, 7, '🚀', '#fffdf8', 400) +
      '<rect x="226" y="48" width="52" height="22" fill="#8a6a4f"/><rect x="229" y="51" width="46" height="16" fill="#fffdf8"/>' + T(252, 58, 4.2, '시리즈 B 투자 유치', '#2b2622') + T(252, 64, 3.6, '함께해 주신 모든 분께', '#6f655c', 400) +
      // 회의 부스: 면접
      '<rect x="290" y="14" width="64" height="62" rx="4" fill="#3f7a5a"/><rect x="294" y="18" width="56" height="54" rx="3" fill="#cfe2ea" fill-opacity=".55"/>' + seat(306, 70, 0.6, '#2b2f3a') + seat(338, 70, 0.6, '#a0574a') + '<rect x="310" y="58" width="24" height="3" fill="#fffdf8"/>' + '<rect x="314" y="54" width="8" height="4" fill="#fffdf8"/>' +
      '<rect y="76" width="360" height="44" fill="#c9cfd4"/>' +
      // 열 맞춘 책상 (뒤 줄과 앞 줄)
      '<rect x="10" y="80" width="270" height="3" fill="#e3e6e9"/>' + [40, 90, 140, 190, 240].map((x, i) => seat(x + 2, 84, 0.62, ['#6a8a5a', '#3f6f8f', '#8a5a6a', '#a0574a', '#2f5aa0'][i])).join('') +
      [30, 80, 130, 180, 230].map((x, i) => monitor(x, 66, ['#4a8ac0', '#3f7a5a', '#d9a86a', '#4a8ac0', '#7a5a8a'][i])).join('') +
      '<rect x="0" y="100" width="360" height="5" fill="#f1ede6"/><rect x="0" y="105" width="360" height="15" fill="#d9d2c6"/>' + laptop(40, 100) + laptop(140, 100) + laptop(250, 100) +
      typing(62, '#7a5a8a') + typing(164, '#3f6f8f') + typing(272, '#c2492f') + plant(330, 100) +
      '<g class="sc-home"><g transform="translate(0 100)">' + walker('#e8b04a', 0.78, '', '<rect x="4" y="-30" width="9" height="7" fill="#fffdf8"/>') + '</g></g>')
  };
  A.jobScenes.biz_listed = {
    alt: '상장사 대표의 방. 통유리 너머 빌딩 숲 위로, 벽 화면에 우리 회사 주가가 오르내린다. 넓은 책상 위에 상장 기념패와 명패, 대표가 창밖을 보며 전화를 받는다.',
    svg: svg120('<rect width="360" height="120" fill="#e6e2da"/><rect width="360" height="8" fill="#d6d0c4"/>' +
      skyWin('bzW3', 6, 12, 150, 78, towers(6, 150, 90) + '<path d="M56 12 V90 M106 12 V90" stroke="#c9ced4" stroke-width="2.4"/>') +
      // 주가 화면
      '<rect x="168" y="12" width="110" height="56" rx="2" fill="#1d232c"/><rect x="172" y="16" width="102" height="48" fill="#0d141d"/>' + T(196, 25, 5.2, '우리 회사', '#e9eef2') + T(252, 25, 5.2, '▲ 3.2%', '#e2604a') +
      Array.from({ length: 12 }, (_, i) => { const up = [1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1][i], y = 58 - i * 1.7 - (i % 3), h = 4 + (i * 7) % 6; return '<line x1="' + (180 + i * 7.6) + '" y1="' + (y - h - 2) + '" x2="' + (180 + i * 7.6) + '" y2="' + (y + 2) + '" stroke="' + (up ? '#e2604a' : '#5a8ae0') + '" stroke-width=".8"/><rect x="' + (178 + i * 7.6) + '" y="' + (y - h) + '" width="4" height="' + h + '" fill="' + (up ? '#e2604a' : '#5a8ae0') + '"/>'; }).join('') +
      '<rect class="sc-blinkA" x="262" y="30" width="6" height="2" fill="#e2604a"/>' +
      // 상장 기념패 진열장
      '<rect x="288" y="12" width="66" height="78" fill="#7a5a40"/>' + [0, 1, 2].map(r => '<rect x="290" y="' + (36 + r * 24) + '" width="62" height="2" fill="#5a4030"/>').join('') +
      '<rect x="296" y="18" width="20" height="18" fill="#e8c84a"/><rect x="299" y="21" width="14" height="12" fill="#2b2622"/>' + T(306, 29, 3.4, '상장', '#e8c84a') +
      '<path d="M326 36 v-10 h8 v10 z" fill="#c9ced4"/><circle cx="330" cy="22" r="5" fill="#e8c84a"/><rect x="300" y="48" width="44" height="12" fill="#b9a586"/><rect x="304" y="70" width="10" height="14" fill="#3f7a5a"/><rect x="318" y="72" width="24" height="12" fill="#fffdf8"/>' +
      '<rect y="90" width="360" height="30" fill="#8a7a66"/><rect x="0" y="90" width="360" height="2" fill="#6f5f4c"/>' +
      // 창가에 서서 전화하는 대표
      fig(120, 108, 1.0, '#2b2f3a') + '<path d="M117 72 L120 80 L123 72" fill="#fffdf8"/><path d="M119.4 74 l.6 6 l.6 -6 z" fill="#c2492f"/><line x1="126" y1="78" x2="128" y2="64" stroke="#2b2f3a" stroke-width="3.6" stroke-linecap="round"/><rect x="126" y="61" width="3" height="6" rx="1" fill="#1d232c"/>' +
      // 큰 책상과 명패, 의자
      '<path d="M190 82 h-2 v-22 q0 -6 6 -6 h20 q6 0 6 6 v22 z" fill="#2b2622"/>' +
      '<rect x="168" y="80" width="120" height="6" fill="#5a4030"/><rect x="172" y="86" width="112" height="22" fill="#4a3424"/>' +
      '<rect x="200" y="72" width="34" height="8" fill="#e8c84a"/><rect x="202" y="74" width="30" height="4" fill="#3b2a18"/>' + T(217, 77.4, 3.6, '대표이사', '#e8c84a') +
      laptop(246, 80) + '<rect x="178" y="74" width="12" height="6" fill="#fffdf8"/><rect x="180" y="72" width="12" height="6" fill="#f6f1e7"/>' + plant(340, 104))
  };
  A.jobScenes.business = A.jobScenes.biz_shop;   // 단계를 모르는 옛 저장본·엔딩
})();
// v1.32 미술·게임 전향 직업의 일터: 예전엔 미술은 모두 이젤 작업실, 게임은 모두 경기 부스였다.
// 미술: 주목받는 작가 → 전시장, 일러스트레이터 → 태블릿 책상, 디자이너 → 디자인 스튜디오, 학원 강사 → 입시 미술 학원, 웹툰 작가 → 마감 밤 책상
// 게임: 코치·감독 → 연습실, 스트리머 → 방송 방, 해설 → 중계석. jobOf 가 field·stage 로 고른다.
(function () {
  const A = window.GAME_DATA.art;
  const T = (x, y, size, txt, c, w) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="' + (w || 700) + '" font-family="sans-serif" fill="' + c + '">' + txt + '</text>';
  const monitor = (x, y, w, h, scr) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1.5" fill="#22262e"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (w - 4) + '" height="' + (h - 4) + '" fill="' + (scr || '#e9eef2') + '"/><rect x="' + (x + w / 2 - 2) + '" y="' + (y + h) + '" width="4" height="5" fill="#22262e"/><rect x="' + (x + w / 2 - 7) + '" y="' + (y + h + 5) + '" width="14" height="2" fill="#22262e"/>';
  const frame = (x, y, w, h, inner, fc) => '<rect x="' + (x - 2) + '" y="' + (y - 2) + '" width="' + (w + 4) + '" height="' + (h + 4) + '" fill="' + (fc || '#8a6a4f') + '"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#fffdf8"/>' + inner;
  const plant = (x, y) => '<path d="M' + (x - 5) + ' ' + y + ' l1 -9 h8 l1 9 z" fill="#b5654a"/><path d="M' + x + ' ' + (y - 9) + ' q-8 -10 -4 -18 q4 8 4 18 q1 -14 8 -16 q-2 10 -8 16" fill="#4f8a5b"/>';
  const headset = (x, y, s) => '<path d="M' + (x - 7.5 * s) + ' ' + y + ' a' + (7.5 * s) + ' ' + (7.5 * s) + ' 0 0 1 ' + (15 * s) + ' 0" fill="none" stroke="#2b2622" stroke-width="' + (2 * s) + '"/><rect x="' + (x - 9 * s) + '" y="' + (y - 1 * s) + '" width="' + (3.4 * s) + '" height="' + (5 * s) + '" rx="1" fill="#2b2622"/><rect x="' + (x + 5.6 * s) + '" y="' + (y - 1 * s) + '" width="' + (3.4 * s) + '" height="' + (5 * s) + '" rx="1" fill="#2b2622"/>';
  const lamp = (x, y) => '<path d="M' + x + ' ' + y + ' l10 -22 l12 6" stroke="#3a3f46" stroke-width="2" fill="none"/><path d="M' + (x + 18) + ' ' + (y - 20) + ' l10 4 l-4 8 z" fill="#3a3f46"/><path d="M' + (x + 24) + ' ' + (y - 10) + ' l-12 30 h40 z" fill="#f3e3b3" opacity=".35"/><rect x="' + (x - 5) + '" y="' + y + '" width="10" height="2" fill="#3a3f46"/>';
  // 액자 속 작은 그림: 산과 해 / 인물 / 추상
  const pics = [
    (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#bfdde8"/><path d="M' + x + ' ' + (y + h) + ' L' + (x + w * 0.35) + ' ' + (y + h * 0.4) + ' L' + (x + w * 0.6) + ' ' + (y + h * 0.75) + ' L' + (x + w * 0.8) + ' ' + (y + h * 0.5) + ' L' + (x + w) + ' ' + (y + h) + ' Z" fill="#6f8f6a"/><circle cx="' + (x + w * 0.75) + '" cy="' + (y + h * 0.3) + '" r="' + (h * 0.12) + '" fill="#e8b04a"/>',
    (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#2f3a5a"/><circle cx="' + (x + w / 2) + '" cy="' + (y + h * 0.38) + '" r="' + (h * 0.16) + '" fill="#e9c9a8"/><path d="M' + (x + w * 0.25) + ' ' + (y + h) + ' q' + (w * 0.25) + ' ' + (-h * 0.55) + ' ' + (w * 0.5) + ' 0" fill="#c2492f"/>',
    (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#f3e9d6"/><circle cx="' + (x + w * 0.35) + '" cy="' + (y + h * 0.45) + '" r="' + (h * 0.28) + '" fill="#2f5aa0" opacity=".85"/><rect x="' + (x + w * 0.5) + '" y="' + (y + h * 0.2) + '" width="' + (w * 0.35) + '" height="' + (h * 0.55) + '" fill="#e8b04a" opacity=".85"/><path d="M' + (x + w * 0.1) + ' ' + (y + h * 0.85) + ' h' + (w * 0.8) + '" stroke="#c2492f" stroke-width="2"/>'
  ];

  // ── 전시장: 하얀 벽에 조명 받은 그림들, 관람객, 가운데 작가 ──
  A.jobScenes.art_gallery = {
    alt: '개인전이 열린 전시장. 하얀 벽에 조명을 받은 그림들이 걸려 있고, 관람객이 그림 앞에 멈춰 선다. 가운데서 작가가 손님과 이야기를 나눈다.',
    svg: svg120('<rect width="360" height="120" fill="#f4f1eb"/><rect width="360" height="10" fill="#e3ded5"/><rect y="9" width="360" height="2" fill="#3a3f46"/>' +
      [[20, 30, 60, 40, 0], [110, 24, 50, 52, 1], [190, 34, 70, 34, 2], [290, 28, 50, 44, 0]].map(([x, y, w, h, k]) => '<path d="M' + (x + w / 2) + ' 11 l-6 6 h12 z" fill="#3a3f46"/><path d="M' + (x + w / 2 - 4) + ' 17 L' + (x - 6) + ' ' + (y + h + 10) + ' H' + (x + w + 6) + ' L' + (x + w / 2 + 4) + ' 17 Z" fill="#fff6cf" opacity=".45"/>' +
        frame(x, y, w, h, pics[k](x + 3, y + 3, w - 6, h - 6), '#2b2622') + '<rect x="' + (x + w + 4) + '" y="' + (y + h - 8) + '" width="8" height="5" fill="#fffdf8" stroke="#c9c0b0" stroke-width=".5"/>').join('') +
      T(180, 7.6, 4.6, '개인전', '#6f655c') + '<rect y="92" width="360" height="28" fill="#c9b79a"/><path d="M0 100 H360 M0 110 H360" stroke="#b8a688" stroke-width=".6"/>' +
      fig(48, 108, 0.82, '#3f6f8f') + fig(64, 108, 0.74, '#a0574a') + fig(214, 108, 0.82, '#6a8a5a') +
      fig(156, 110, 0.92, '#2b2622') + fig(176, 110, 0.86, '#c9b8a0') + '<line class="sc-arm" x1="162" y1="80" x2="150" y2="66" stroke="#2b2622" stroke-width="3.4" stroke-linecap="round"/>' +
      '<rect x="300" y="84" width="40" height="6" fill="#fffdf8"/><rect x="304" y="90" width="3" height="16" fill="#8a929a"/><rect x="333" y="90" width="3" height="16" fill="#8a929a"/><path d="M310 84 v-6 h4 v6 M320 84 v-8 h4 v8" fill="#e98aa6"/>' + T(320, 74, 4, '방명록', '#6f655c') +
      '<g class="sc-pass sc-late"><g transform="translate(0 112)">' + walker('#7a5a8a', 0.8) + '</g></g>')
  };
  // ── 일러스트레이터: 창가 책상, 액정 태블릿에 그리는 손, 참고 모니터, 조는 고양이 ──
  A.jobScenes.art_illust = {
    alt: '프리랜서 일러스트레이터의 방. 책상에서 액정 태블릿에 펜으로 그림을 그리고, 옆 모니터에는 참고 그림과 의뢰 메일. 벽에는 작업물이 붙어 있고 고양이가 책상 끝에서 존다.',
    svg: room('<rect x="128" y="14" width="190" height="60" fill="#f1e6d2" opacity=".6"/>' +
      [[134, 18, 0], [168, 22, 2], [202, 18, 1], [236, 24, 0], [270, 18, 2]].map(([x, y, k], i) => '<g transform="rotate(' + [-3, 2, -1, 3, -2][i] + ' ' + (x + 13) + ' ' + (y + 14) + ')"><rect x="' + x + '" y="' + y + '" width="26" height="28" fill="#fffdf8"/>' + pics[k](x + 2, y + 2, 22, 24) + '</g><circle cx="' + (x + 13) + '" cy="' + (y + 1) + '" r="1.4" fill="#c2492f"/>').join('') +
      '<rect x="120" y="76" width="200" height="4" fill="#d9c094"/><rect x="124" y="80" width="4" height="16" fill="#8a6a4f"/><rect x="312" y="80" width="4" height="16" fill="#8a6a4f"/>' +
      monitor(236, 50, 40, 24, '#2b3442') + pics[1](241, 54, 14, 16) + '<rect x="258" y="55" width="14" height="2" fill="#e8b04a"/><path d="M258 60 h12 M258 63 h10 M258 66 h12" stroke="#8a929a" stroke-width="1"/>' +
      '<path d="M162 76 l6 -16 h40 l4 16 z" fill="#22262e"/><path d="M166 74 l5 -12 h34 l3 12 z" fill="#f3e9d6"/><path class="sc-chalk" d="M174 70 q8 -8 14 -2 t14 -2" stroke="#2f5aa0" stroke-width="1.6" fill="none"/>' +
      seat(190, 112, 1.1, '#6a8a5a') + '<g class="sc-write"><line x1="198" y1="88" x2="192" y2="72" stroke="#6a8a5a" stroke-width="3.6" stroke-linecap="round"/><line x1="192" y1="72" x2="188" y2="66" stroke="#2b2622" stroke-width="1.4"/></g>' +
      '<rect x="140" y="70" width="8" height="6" rx="1" fill="#fffdf8"/><path class="sc-steam" d="M144 68 q-2 -3 0 -6" stroke="#c9ced4" stroke-width="1" fill="none"/>' +
      '<g class="sc-bob"><path d="M282 76 q0 -10 10 -10 q10 0 10 10 z" fill="#e8a84a"/><circle cx="284" cy="70" r="4.6" fill="#e8a84a"/><path d="M280 66 l1 -4 l3 3 M285 65 l2 -4 l1 4" fill="#e8a84a"/><path d="M302 74 q6 2 4 -6" stroke="#e8a84a" stroke-width="2.4" fill="none"/></g>')
  };
  // ── 디자이너: 큰 모니터의 앱 화면 시안과 색상표, 무드보드, 화면을 가리키는 동료 ──
  A.jobScenes.art_design = {
    alt: '디자인 스튜디오. 큰 모니터에 앱 화면 시안과 색상표가 떠 있고, 벽의 무드보드에는 사진과 색 견본이 붙어 있다. 동료가 화면을 가리키며 의견을 낸다.',
    svg: svg120('<rect width="360" height="120" fill="#f2f2ef"/><rect width="360" height="8" fill="#e2e2dd"/><path d="M0 8 H360" stroke="#d0d0ca"/>' +
      '<rect x="12" y="16" width="100" height="62" fill="#d9cdb8"/>' + [[16, 20, 30, 22, 0], [50, 20, 26, 30, 2], [80, 22, 28, 20, 1], [18, 46, 26, 28, 1], [48, 54, 30, 20, 0]].map(([x, y, w, h, k]) => pics[k](x, y, w, h)).join('') +
      ['#c2492f', '#e8b04a', '#3f7a5a', '#2f5aa0'].map((c, i) => '<rect x="' + (82 + (i % 2) * 13) + '" y="' + (46 + Math.floor(i / 2) * 14) + '" width="11" height="12" fill="' + c + '"/>').join('') +
      '<rect x="128" y="14" width="124" height="66" rx="2" fill="#22262e"/><rect x="132" y="18" width="116" height="58" fill="#e9ecef"/>' +
      [140, 170].map((x, i) => '<rect x="' + x + '" y="22" width="24" height="46" rx="3" fill="#fffdf8" stroke="#c9ced4"/><rect x="' + (x + 2) + '" y="26" width="20" height="10" fill="' + (i ? '#e8b04a' : '#2f5aa0') + '"/><path d="M' + (x + 3) + ' 40 h18 M' + (x + 3) + ' 44 h12 M' + (x + 3) + ' 48 h16" stroke="#a9b0b8" stroke-width="1.2"/><rect x="' + (x + 4) + '" y="56" width="16" height="6" rx="3" fill="' + (i ? '#c2492f' : '#3f7a5a') + '"/>').join('') +
      ['#2f5aa0', '#3f7a5a', '#e8b04a', '#c2492f'].map((c, i) => '<rect x="' + (204 + (i % 2) * 18) + '" y="' + (26 + Math.floor(i / 2) * 18) + '" width="14" height="14" rx="2" fill="' + c + '"/>').join('') +
      '<path class="sc-blinkA" d="M218 60 l0 8 l2 -2 l2 4 l1 -1 l-2 -4 l3 0 z" fill="#2b2622"/>' +
      '<rect x="186" y="80" width="8" height="6" fill="#22262e"/><rect x="176" y="86" width="28" height="2" fill="#22262e"/>' +
      '<rect x="266" y="16" width="36" height="48" fill="#2b2622"/>' + T(284, 34, 7, 'Aa', '#f3d98a') + '<path d="M272 44 h24 M272 50 h18" stroke="#8a929a"/>' +
      '<rect x="312" y="16" width="38" height="28" fill="#fffdf8" stroke="#c9ced4"/>' + T(331, 26, 4.4, '시안 마감', '#c2492f') + T(331, 37, 6, 'D-2', '#2b2622') +
      '<rect y="88" width="360" height="32" fill="#d6d3cc"/><rect x="100" y="86" width="190" height="4" fill="#fffdf8"/><rect x="104" y="90" width="3" height="20" fill="#8a929a"/><rect x="283" y="90" width="3" height="20" fill="#8a929a"/>' +
      seat(180, 124, 1.15, '#2b2622') + '<line class="sc-type" x1="188" y1="96" x2="198" y2="90" stroke="#2b2622" stroke-width="3.6" stroke-linecap="round"/><rect x="196" y="84" width="16" height="3" rx="1" fill="#c9ced4"/>' +
      fig(244, 118, 1.0, '#e8b04a') + '<line x1="238" y1="80" x2="226" y2="60" stroke="#e8b04a" stroke-width="3.6" stroke-linecap="round"/>' + plant(330, 88))
  };
  // ── 미술 학원: 석고상과 정물, 이젤 앞 학생들, 연필로 비례를 재 보이는 선생님, 합격 작품 ──
  A.jobScenes.art_teacher = {
    alt: '입시 미술 학원. 가운데 석고상과 과일 정물을 놓고 학생들이 이젤 앞에서 소묘를 한다. 선생님이 연필을 들어 비례를 재 보인다. 벽에는 합격 작품들.',
    svg: svg120('<rect width="360" height="120" fill="#ece6da"/><rect width="360" height="8" fill="#ddd5c6"/>' + [60, 180, 300].map(x => '<rect x="' + (x - 18) + '" y="3" width="36" height="3" fill="#fffdf8"/>').join('') +
      T(180, 20, 7, '★ 합격 작품 ★', '#c2492f') + [24, 70, 116, 216, 262, 308].map(x => frame(x, 26, 32, 24, '<rect x="' + x + '" y="26" width="32" height="24" fill="#f3efe6"/><path d="M' + (x + 8) + ' 48 q8 -14 16 0 z" fill="#a9a9a9" opacity=".7"/><ellipse cx="' + (x + 16) + '" cy="36" rx="5" ry="6" fill="#bcbcbc"/>', '#6f655c')).join('') +
      '<rect x="160" y="28" width="40" height="22" fill="#fffdf8" stroke="#c9c0b0"/>' + T(180, 37, 4.6, '실기 D-87', '#2b2622') + T(180, 45, 3.8, '오늘: 석고 소묘', '#6f655c', 400) +
      '<rect y="96" width="360" height="24" fill="#b9ad98"/>' +
      '<rect x="160" y="72" width="40" height="24" fill="#fffdf8" stroke="#c9c0b0"/>' +
      '<path d="M174 72 l2 -8 q-6 -2 -4 -10 q2 -8 8 -8 q6 0 8 8 q2 8 -4 10 l2 8 z" fill="#f4f2ee" stroke="#b9b9b9" stroke-width=".7"/>' +
      '<circle cx="168" cy="70" r="3.4" fill="#c2492f"/><circle cx="193" cy="70" r="3" fill="#e8b04a"/>' +
      [[50, '#3f6f8f'], [104, '#a0574a'], [240, '#6a8a5a'], [300, '#7a5a8a']].map(([x, c]) =>
        '<rect x="' + (x + 6) + '" y="56" width="2.4" height="54" fill="#8a6a4f" transform="rotate(-6 ' + (x + 7) + ' 80)"/><rect x="' + (x + 30) + '" y="56" width="2.4" height="54" fill="#8a6a4f" transform="rotate(6 ' + (x + 31) + ' 80)"/>' +
        '<rect x="' + (x + 4) + '" y="58" width="32" height="26" fill="#fffdf8" stroke="#8a6a4f"/><path d="M' + (x + 14) + ' 80 q6 -12 12 0 z" fill="#9a9a9a" opacity=".6"/><ellipse cx="' + (x + 20) + '" cy="69" rx="4" ry="5" fill="none" stroke="#6f6f6f" stroke-width=".8"/>' +
        seat(x - 6, 120, 0.85, c) + '<line class="sc-write" x1="' + x + '" y1="96" x2="' + (x + 12) + '" y2="80" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>').join('') +
      fig(214, 112, 0.95, '#2b2622') + '<path d="M208 76 h12 v14 h-12 z" fill="#c9b79a"/><line x1="208" y1="74" x2="196" y2="62" stroke="#2b2622" stroke-width="3.4" stroke-linecap="round"/><line x1="195" y1="54" x2="195" y2="66" stroke="#e8b04a" stroke-width="1.6"/>')
  };
  // ── 웹툰 작가: 마감 밤, 스탠드 불빛, 모니터 속 세로 컷, 연재 달력, 빈 캔 ──
  A.jobScenes.art_webtoon = {
    alt: '웹툰 작가의 마감 밤. 스탠드 불빛 아래 큰 모니터에 세로로 이어진 컷들이 떠 있고, 액정 태블릿에 펜으로 말풍선을 채운다. 벽의 달력에는 연재 요일마다 동그라미, 책상엔 빈 캔들.',
    svg: svg120('<defs><radialGradient id="atWt" cx=".6" cy=".75" r=".6"><stop offset="0" stop-color="#f3e3b3" stop-opacity=".35"/><stop offset="1" stop-color="#f3e3b3" stop-opacity="0"/></radialGradient></defs><rect width="360" height="120" fill="#2a3048"/><rect width="360" height="120" fill="url(#atWt)"/>' +
      '<rect x="14" y="14" width="64" height="48" fill="#141c2c" stroke="#4a5068" stroke-width="3"/><circle cx="62" cy="26" r="5" fill="#f3e3b3"/>' + windows(20, 36, 4, 2, 6, 6, 8, ['#f3d98a', 'none']) +
      '<rect x="92" y="14" width="44" height="40" fill="#fffdf8"/><rect x="92" y="14" width="44" height="8" fill="#c2492f"/>' + T(114, 20.5, 4.6, '연재', '#fffdf8') +
      Array.from({ length: 20 }, (_, i) => { const cx = 95 + (i % 5) * 8, cy = 25 + Math.floor(i / 5) * 7; return '<rect x="' + cx + '" y="' + cy + '" width="6" height="5" fill="#ece6da"/>' + (i % 5 === 1 ? '<circle cx="' + (cx + 3) + '" cy="' + (cy + 2.5) + '" r="3.4" fill="none" stroke="#c2492f" stroke-width=".9"/>' : '') + (i < 11 ? '<path d="M' + cx + ' ' + cy + ' l6 5" stroke="#6f655c" stroke-width=".6"/>' : ''); }).join('') +
      '<rect x="148" y="12" width="96" height="66" rx="2" fill="#15181e"/><rect x="152" y="16" width="88" height="58" fill="#e9eef2"/>' +
      '<rect x="154" y="18" width="24" height="54" fill="#d6dbe0"/>' + [0, 1, 2, 3, 4].map(i => '<rect x="156" y="' + (20 + i * 10) + '" width="20" height="8" fill="#eef1f4"/>').join('') +
      '<rect x="216" y="18" width="22" height="54" fill="#d6dbe0"/>' + ['#2b2622', '#c2492f', '#2f5aa0', '#e8b04a', '#3f7a5a'].map((c, i) => '<rect x="' + (219 + (i % 2) * 9) + '" y="' + (22 + Math.floor(i / 2) * 9) + '" width="7" height="7" fill="' + c + '"/>').join('') +
      '<rect x="182" y="18" width="30" height="16" fill="#fffdf8" stroke="#2b2622" stroke-width=".8"/>' + pics[1](183, 19, 28, 14) +
      '<rect x="182" y="37" width="30" height="16" fill="#fffdf8" stroke="#2b2622" stroke-width=".8"/>' + pics[0](183, 38, 28, 14) +
      '<rect x="182" y="56" width="30" height="16" fill="#fffdf8" stroke="#2b2622" stroke-width=".8"/><ellipse cx="197" cy="64" rx="11" ry="5.4" fill="#fffdf8" stroke="#2b2622" stroke-width=".8"/><path class="sc-chalk" d="M190 64 h14" stroke="#2b2622" stroke-width="1.2"/>' +
      '<rect x="192" y="78" width="8" height="5" fill="#15181e"/>' +
      '<rect y="84" width="360" height="36" fill="#3a3248"/><rect x="100" y="82" width="200" height="4" fill="#6f5a46"/>' +
      '<g transform="translate(560 0) scale(-1 1)">' + lamp(296, 82) + '</g>' + [[118, 72], [126, 72], [134, 72], [122, 62]].map(([x, y], i) => '<rect x="' + x + '" y="' + y + '" width="6" height="10" rx="1" fill="' + ['#c2492f', '#2f8ad0', '#e8b04a', '#3f7a5a'][i] + '"/>').join('') +
      '<path d="M206 82 l4 -10 h34 l3 10 z" fill="#15181e"/>' + seat(214, 118, 1.15, '#7a5a8a') + '<g class="sc-write"><line x1="222" y1="92" x2="232" y2="78" stroke="#7a5a8a" stroke-width="3.6" stroke-linecap="round"/><line x1="232" y1="78" x2="236" y2="72" stroke="#2b2622" stroke-width="1.4"/></g>' +
      '<rect x="300" y="18" width="44" height="30" fill="#fffdf8" transform="rotate(4 322 33)"/>' + T(323, 30, 4.4, '마감 23:59', '#c2492f') + T(323, 40, 4, '댓글 2,431', '#2f5aa0', 400))
  };

  // ── e스포츠 연습실: 다섯 선수, 작전 화이트보드, 스크림 결과, 트로피 장, 뒤에서 지켜보는 코치 ──
  A.jobScenes.esports_coach = {
    alt: 'e스포츠 팀 연습실. 다섯 선수가 나란히 PC 앞에서 연습 경기를 하고, 뒤에서 코치가 태블릿을 들고 지나며 화면을 본다. 화이트보드에는 세 갈래 길 지도와 작전 화살표.',
    svg: svg120('<rect width="360" height="120" fill="#1f2838"/><rect width="360" height="10" fill="#18202d"/>' + [60, 180, 300].map(x => '<rect x="' + (x - 24) + '" y="4" width="48" height="2" fill="#8ad0f3" opacity=".6"/>').join('') +
      '<path d="M14 16 h44 v30 l-22 8 l-22 -8 z" fill="#c2492f"/>' + T(36, 34, 8, 'WIN', '#fffdf8') +
      '<rect x="72" y="14" width="96" height="54" fill="#fffdf8"/><rect x="78" y="20" width="44" height="44" fill="#e8f0e6"/><path d="M82 60 L82 24 L118 24 M82 60 L118 60 L118 24 M82 60 L118 24" fill="none" stroke="#b9a27a" stroke-width="2"/>' +
      '<circle cx="84" cy="58" r="3" fill="#2f8ad0"/><circle cx="116" cy="26" r="3" fill="#c2492f"/><path d="M90 50 Q100 30 112 30" stroke="#2f8ad0" stroke-width="1.4" fill="none"/><path d="M110 28 l3 2 l-3 2" stroke="#2f8ad0" fill="none"/>' +
      '<path d="M128 26 h30 M128 34 h24 M128 42 h28" stroke="#2b2622" stroke-width="1.2"/>' + T(144, 58, 4.6, '초반 운영', '#c2492f') +
      '<rect x="180" y="14" width="80" height="44" rx="2" fill="#0d141d"/><rect x="184" y="18" width="72" height="36" fill="#26303e"/>' + T(220, 30, 5, '스크림 3승 1패', '#e9eef2') + '<rect x="190" y="38" width="60" height="4" fill="#3a4658"/><rect x="190" y="38" width="45" height="4" fill="#8fd19e"/>' +
      '<rect x="272" y="14" width="78" height="54" fill="#2a3443"/><rect x="272" y="38" width="78" height="2" fill="#3a4658"/>' +
      '<path d="M286 36 v-6 h10 v6 z" fill="#e8c84a"/><path d="M283 20 h16 q0 10 -8 10 q-8 0 -8 -10 z" fill="#e8c84a"/><rect x="308" y="22" width="12" height="14" fill="#c9ced4"/><path d="M328 36 v-12 h8 v12 z" fill="#e8c84a"/><rect x="280" y="50" width="30" height="12" fill="#c2492f"/>' +
      '<rect y="96" width="360" height="24" fill="#2a3443"/><rect x="10" y="88" width="340" height="6" fill="#3a4658"/>' +
      [40, 108, 176, 244, 312].map(x => '<rect x="' + (x - 18) + '" y="66" width="36" height="20" rx="2" fill="#0d141d"/><rect x="' + (x - 15) + '" y="69" width="30" height="14" fill="#2f8ad0" opacity=".75"/>' +
        seat(x, 126, 1.15, '#c2492f') + headset(x, 83, 1) + '<line class="sc-type" x1="' + (x + 5) + '" y1="100" x2="' + (x + 16) + '" y2="94" stroke="#c2492f" stroke-width="3.4" stroke-linecap="round"/>').join('') +
      '<g class="sc-pass"><g transform="translate(0 92)">' + walker('#2b2f3a', 0.9, '', '<rect x="4" y="-34" width="10" height="13" rx="1" fill="#22262e"/><rect x="5" y="-33" width="8" height="11" fill="#4a8ac0"/>') + '</g></g>')
  };
  // ── 스트리머 방: 링 라이트·마이크 암, 방송 화면과 흘러가는 채팅, 보라·파랑 조명, 구독자 기념패 ──
  A.jobScenes.esports_stream = {
    alt: '스트리머의 방송 방. 링 라이트와 마이크 앞에서 헤드셋을 쓴 사람이 손을 흔든다. 모니터에는 방송 화면과 쉴 새 없이 올라가는 채팅, 벽에는 보라·파랑 조명과 구독자 기념패.',
    svg: svg120('<defs><linearGradient id="esSt" x1="0" x2="1"><stop offset="0" stop-color="#8a5ac0" stop-opacity=".35"/><stop offset=".5" stop-color="#241f36" stop-opacity="0"/><stop offset="1" stop-color="#2f8ad0" stop-opacity=".35"/></linearGradient><clipPath id="esChat"><rect x="220" y="20" width="54" height="58"/></clipPath></defs>' +
      '<rect width="360" height="120" fill="#241f36"/><rect width="360" height="120" fill="url(#esSt)"/><rect x="0" y="10" width="360" height="3" fill="#b07ae0" opacity=".9"/>' +
      Array.from({ length: 12 }, (_, i) => '<path d="M' + (14 + (i % 4) * 14) + ' ' + (22 + Math.floor(i / 4) * 14) + ' l6 -5 l6 5 l-6 5 z" fill="#3a3352"/>').join('') +
      '<rect x="290" y="18" width="34" height="42" fill="#e8c84a"/><rect x="294" y="22" width="26" height="28" fill="#c9ced4"/><path d="M302 30 l8 5 l-8 5 z" fill="#c2492f"/>' + T(307, 57, 4, '구독자 10만', '#3b2a18') +
      '<rect x="330" y="22" width="20" height="34" fill="#3a3352"/>' + T(340, 43, 10, '♥', '#e98aa6', 400) +
      '<rect x="88" y="16" width="120" height="66" rx="2" fill="#0d141d"/><rect x="92" y="20" width="112" height="58" fill="#3f6a3a"/><path d="M96 74 L96 24 L200 24 M96 74 L200 74 L200 24 M96 74 L200 24" stroke="#b9a27a" stroke-width="3" fill="none"/>' +
      '<rect x="176" y="56" width="26" height="20" fill="#2a3048" stroke="#fffdf8" stroke-width=".6"/><circle cx="189" cy="64" r="4" fill="#e9c9a8"/><path d="M182 76 q7 -8 14 0" fill="#8a5ac0"/>' +
      '<rect class="sc-blinkA" x="96" y="24" width="16" height="6" rx="1" fill="#e2604a"/>' + T(104, 28.6, 3.6, 'LIVE', '#fffdf8') + '<rect x="114" y="24" width="24" height="6" rx="1" fill="#0d141d" opacity=".6"/>' + T(126, 28.6, 3.6, '3,201명', '#fffdf8', 400) +
      '<rect x="216" y="16" width="62" height="66" rx="2" fill="#0d141d"/><rect x="220" y="20" width="54" height="58" fill="#18181f"/>' +
      '<g clip-path="url(#esChat)"><g class="sc-chat">' + Array.from({ length: 16 }, (_, i) => '<rect x="223" y="' + (22 + i * 7) + '" width="' + (8 + (i * 5) % 9) + '" height="3" rx="1" fill="' + ['#8ad0f3', '#e98aa6', '#f3d98a', '#8fd19e'][i % 4] + '"/><rect x="' + (234 + (i * 5) % 9) + '" y="' + (22 + i * 7) + '" width="' + (14 + (i * 11) % 22) + '" height="3" rx="1" fill="#9aa1a8"/>').join('') + '</g></g>' +
      '<rect y="90" width="360" height="30" fill="#2e2843"/><rect x="60" y="86" width="250" height="5" fill="#141018"/><rect x="150" y="83" width="60" height="3" rx="1" fill="#3a3f46"/>' +
      Array.from({ length: 8 }, (_, i) => '<rect x="' + (152 + i * 7) + '" y="83.5" width="5" height="2" fill="' + ['#e2604a', '#e8b04a', '#8fd19e', '#2f8ad0', '#8a5ac0', '#e98aa6', '#e2604a', '#e8b04a'][i] + '"/>').join('') +
      '<rect x="40" y="58" width="2.4" height="40" fill="#3a3f46"/><circle cx="41" cy="46" r="14" fill="#fff6e0" opacity=".12"/><circle cx="41" cy="46" r="14" fill="none" stroke="#fff6e0" stroke-width="4"/><rect x="36" y="42" width="10" height="7" rx="1" fill="#22262e"/><circle cx="41" cy="45.5" r="2.2" fill="#4a5068"/>' +
      '<path d="M300 86 L290 60 L254 54" stroke="#22262e" stroke-width="2.4" fill="none"/><rect x="248" y="50" width="8" height="14" rx="4" fill="#3a3f46"/>' +
      seat(232, 124, 1.25, '#8a5ac0') + headset(232, 76, 1.1) + '<line class="sc-arm" x1="244" y1="90" x2="258" y2="72" stroke="#8a5ac0" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="306" y="70" width="10" height="16" rx="2" fill="#2f8ad0"/><rect x="306" y="66" width="10" height="4" fill="#c9ced4"/>')
  };
  // ── e스포츠 중계석: 유리 너머 무대와 큰 화면, 양쪽 선수 부스, 응원봉 관중, ON AIR, 해설 둘 ──
  A.jobScenes.esports_caster = {
    alt: 'e스포츠 중계석. 유리 너머 아래로 경기장 무대와 큰 화면, 양쪽 선수 부스가 내려다보인다. ON AIR 불이 들어오고, 헤드셋을 쓴 해설 둘이 손짓하며 경기를 전한다.',
    svg: svg120('<rect width="360" height="120" fill="#141a26"/><rect x="10" y="10" width="340" height="62" fill="#0b1018"/>' +
      Array.from({ length: 30 }, (_, i) => '<circle cx="' + (16 + i * 11.4) + '" cy="' + (63 + (i % 3) * 3) + '" r="3" fill="' + ['#2f8ad0', '#c2492f', '#8a5ac0'][i % 3] + '" opacity=".55"/>').join('') +
      '<rect x="120" y="16" width="120" height="34" fill="#0d141d" stroke="#3a4658"/><rect x="124" y="20" width="112" height="26" fill="#3f6a3a"/><path d="M128 42 L128 24 L232 24 M128 42 L232 42 L232 24 M128 42 L232 24" stroke="#b9a27a" stroke-width="2.4" fill="none"/><circle class="sc-clash" cx="180" cy="33" r="4" fill="#f3d98a"/>' +
      [[40, '#2f8ad0'], [254, '#c2492f']].map(([x, c]) => '<rect x="' + x + '" y="32" width="66" height="22" fill="' + c + '" fill-opacity=".3" stroke="' + c + '"/>' + [0, 1, 2, 3, 4].map(i => '<circle cx="' + (x + 8 + i * 12.5) + '" cy="44" r="3" fill="' + c + '"/>').join('')).join('') +
      '<rect x="150" y="52" width="60" height="6" fill="#3a4658"/>' + T(180, 57, 4.4, 'FINAL', '#e8c84a') +
      '<path d="M60 12 l-20 44 h40 z M300 12 l-20 44 h40 z" fill="#f3e3b3" opacity=".12"/>' +
      '<rect x="10" y="10" width="340" height="62" fill="#8ad0f3" fill-opacity=".05" stroke="#3a4658" stroke-width="3"/><path d="M120 10 V72 M240 10 V72" stroke="#3a4658" stroke-width="2"/>' +
      '<rect x="300" y="76" width="44" height="12" rx="2" fill="#2a1a1a"/><rect class="sc-blinkA" x="302" y="78" width="40" height="8" rx="1" fill="#e2604a"/>' + T(322, 84.5, 5, 'ON AIR', '#fffdf8') +
      '<rect y="94" width="360" height="26" fill="#22293a"/><rect x="60" y="90" width="230" height="6" fill="#3a4658"/>' +
      '<rect x="160" y="76" width="30" height="14" rx="1" fill="#0d141d"/><rect x="162" y="78" width="26" height="10" fill="#2f8ad0" opacity=".7"/>' +
      [[120, '#2b2f3a', 1], [230, '#5a3f6a', -1]].map(([x, c, d]) => seat(x, 128, 1.3, c) + headset(x, 81, 1.2) + '<path d="M' + (x + 9 * d) + ' 85 q' + (6 * d) + ' 4 ' + (8 * d) + ' 2" stroke="#2b2622" stroke-width="1.2" fill="none"/>' +
        '<path d="M' + (x - 4) + ' 92 L' + x + ' 99 L' + (x + 4) + ' 92" fill="#fffdf8"/>').join('') +
      '<line class="sc-arm" x1="132" y1="104" x2="146" y2="84" stroke="#2b2f3a" stroke-width="4.4" stroke-linecap="round"/>' +
      '<rect x="80" y="84" width="20" height="6" fill="#fffdf8"/><rect x="250" y="84" width="16" height="6" fill="#fffdf8" transform="rotate(-6 258 87)"/>')
  };
})();
// v1.33 생계 일터: 예전엔 20~70세 내내 편의점 한 장이었다.
// 편의점(안에서 본 계산대) · 배달(아파트 단지 앞 오토바이와 배달 앱) · 물류센터(높은 선반·컨베이어·스캐너) · 경비실(아파트 경비 초소·택배 더미) · 요양원(요양보호사).
// jobOf 가 고른다: 요양보호사 자격(careWorker) → 요양원, 58세부터 경비실, 그 밖엔 마지막으로 겪은 일(flags.svWork), 없으면 나이대.
(function () {
  const A = window.GAME_DATA.art;
  const T = (x, y, size, txt, c, w) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="' + (w || 700) + '" font-family="sans-serif" fill="' + c + '">' + txt + '</text>';
  const box = (x, y, w, h, c) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (c || '#c89a62') + '"/><path d="M' + (x + w / 2) + ' ' + y + ' v' + (h * 0.35) + '" stroke="#e9d9b8" stroke-width="1.6"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="#a87a48" stroke-width=".7"/>';
  const vest = (x, y, s, c) => fig(x, y, s, c) + '<path d="M' + (x - 7 * s) + ' ' + (y - 30 * s) + ' h' + (14 * s) + '" stroke="#f3f0e6" stroke-width="' + (1.8 * s) + '"/><path d="M' + (x - 7 * s) + ' ' + (y - 24 * s) + ' h' + (14 * s) + '" stroke="#f3f0e6" stroke-width="' + (1.8 * s) + '"/>';

  // ── 편의점: 계산대 안쪽에서 본 가게, 담배 진열장·포스기·온장고, 유리문 밖 거리, 들어오는 손님 ──
  A.jobScenes.sv_store = {
    alt: '편의점 계산대. 뒤로는 진열장과 커피 머신, 앞 유리문 밖으로 거리가 보인다. 조끼를 입은 사람이 포스기로 바코드를 찍고, 손님이 컵라면을 내민다.',
    svg: svg120('<rect width="360" height="120" fill="#eef1ee"/><rect width="360" height="8" fill="#dfe4df"/>' + [50, 170, 290].map(x => '<rect x="' + (x - 30) + '" y="2" width="60" height="4" fill="#fffdf8"/>').join('') +
      '<rect y="8" width="360" height="5" fill="#2f8a5a"/><rect y="13" width="360" height="2" fill="#e8b04a"/>' +
      // 유리문과 바깥 (하늘이 하루를 돈다)
      '<defs><clipPath id="svDoor"><rect x="12" y="22" width="76" height="74"/></clipPath></defs><g clip-path="url(#svDoor)"><rect class="sc-sky" fill="#bfdde8" x="12" y="22" width="76" height="74"/><g class="sc-stars"><circle cx="30" cy="30" r="1" fill="#f3e3b3"/><circle cx="70" cy="34" r="1" fill="#f3e3b3"/></g>' +
      '<rect x="12" y="44" width="30" height="52" fill="#9aa9b0"/><rect x="50" y="52" width="38" height="44" fill="#8a9aa3"/>' + windows(16, 48, 3, 4, 5, 5, 4, '#cfd8dc') + '<rect x="12" y="86" width="76" height="10" fill="#7a746c"/></g>' +
      '<rect x="12" y="22" width="76" height="74" fill="none" stroke="#6f777f" stroke-width="3"/><path d="M50 22 V96" stroke="#6f777f" stroke-width="2"/><rect x="44" y="56" width="2" height="12" fill="#c9ced4"/><rect x="54" y="56" width="2" height="12" fill="#c9ced4"/>' + T(50, 32, 5, 'PUSH', '#6f777f') +
      // 진열장 (과자·음료·라면)
      '<rect x="100" y="20" width="120" height="58" fill="#d9dedb"/>' + [0, 1, 2].map(r => '<rect x="100" y="' + (38 + r * 20) + '" width="120" height="2" fill="#a9b0ac"/>' +
        Array.from({ length: 12 }, (_, i) => '<rect x="' + (103 + i * 9.6) + '" y="' + (24 + r * 20 - (i % 3)) + '" width="7" height="' + (14 + (i % 3)) + '" rx="1" fill="' + ['#c2492f', '#e8b04a', '#2f5aa0', '#3f8a4a', '#e98aa6', '#f3d98a'][(i + r * 2) % 6] + '"/>').join('')).join('') +
      // 커피 머신과 온장고
      '<rect x="232" y="30" width="30" height="40" rx="2" fill="#2b2f3a"/><rect x="236" y="34" width="22" height="10" fill="#4a8ac0"/><rect x="242" y="54" width="10" height="10" fill="#fffdf8"/><path class="sc-steam" d="M247 52 q-2 -3 0 -6" stroke="#c9ced4" stroke-width="1" fill="none"/>' +
      '<rect x="270" y="24" width="38" height="46" fill="#c9d6dc" stroke="#8a929a"/>' + [0, 1].map(r => Array.from({ length: 4 }, (_, i) => '<rect x="' + (273 + i * 9) + '" y="' + (28 + r * 20) + '" width="6" height="14" rx="1" fill="' + ['#c2492f', '#e8b04a', '#8a5a3a', '#3f8a4a'][(i + r) % 4] + '"/>').join('')).join('') +
      '<rect x="316" y="22" width="34" height="28" fill="#fffdf8" stroke="#c9ced4"/>' + T(333, 32, 4.6, '1+1', '#c2492f') + T(333, 42, 4, '이번 주 행사', '#2f8a5a') +
      // 계산대 안쪽의 점원 (허리 아래는 계산대에 가린다)
      vest(180, 104, 1.0, '#2f8a5a') + '<line class="sc-arm" x1="186" y1="70" x2="202" y2="68" stroke="#2f8a5a" stroke-width="3.4" stroke-linecap="round"/><rect x="202" y="64" width="8" height="5" rx="1" fill="#3a3f46"/><path class="sc-blinkA" d="M210 66 l12 8" stroke="#e2604a" stroke-width="1"/>' +
      // 계산대: 포스기·카드기·컵라면
      '<rect y="96" width="360" height="24" fill="#c9c4b8"/><rect x="96" y="78" width="264" height="6" fill="#e9e4da"/><rect x="96" y="84" width="264" height="36" fill="#d6d0c4"/>' +
      '<rect x="140" y="64" width="22" height="14" rx="1" fill="#3a3f46"/><rect x="142" y="66" width="18" height="9" fill="#8fd19e"/><rect x="252" y="70" width="10" height="8" rx="1" fill="#3a3f46"/>' +
      '<path d="M216 78 l2 -8 h12 l2 8 z" fill="#c2492f"/><rect x="217" y="69" width="14" height="2" fill="#fffdf8"/>' +
      // 손님 (계산대 앞, 뒷모습): 컵라면을 내민다, 뒤에 한 사람 더
      fig(250, 124, 1.05, '#5a6a8a') + '<line x1="244" y1="86" x2="232" y2="78" stroke="#5a6a8a" stroke-width="3.6" stroke-linecap="round"/>' + fig(300, 126, 1.0, '#b5654a'))
  };
  // ── 배달: 해 질 녘 아파트 단지 입구, 배달통을 단 오토바이, 휴대폰 거치대의 배달 앱, 지나가는 다른 라이더 ──
  A.jobScenes.sv_delivery = {
    alt: '아파트 단지 입구. 배달통을 단 오토바이를 세워 두고, 헬멧을 쓴 사람이 휴대폰의 배달 앱을 확인한다. 화면에는 다음 콜과 남은 시간. 다른 라이더가 앞을 지나간다.',
    svg: outdoor({
      back: '<rect x="150" y="16" width="56" height="84" fill="#c9c0b0"/><rect x="214" y="26" width="52" height="74" fill="#b9b0a0"/><rect x="274" y="10" width="60" height="90" fill="#d3c8b6"/>' +
        windows(156, 22, 4, 8, 8, 6, 5, '#9aa9b0') + windows(220, 32, 4, 6, 7, 6, 5, '#9aa9b0') + windows(280, 16, 4, 8, 9, 6, 5, '#9aa9b0') + T(304, 26, 6, '101', '#6f655c') +
        '<rect x="0" y="40" width="140" height="60" fill="#a8b4a0"/><path d="M0 40 q20 -12 40 0 q20 -10 40 0 q20 -12 60 0 z" fill="#8fa38a"/>',
      body: '<rect x="100" y="66" width="10" height="34" fill="#8a929a"/><rect x="96" y="60" width="18" height="8" fill="#6f777f"/><path d="M110 70 h40" stroke="#e8b04a" stroke-width="3"/><path d="M110 70 h40" stroke="#2b2622" stroke-width="3" stroke-dasharray="5 5"/>' + T(105, 66, 3.6, '정문', '#fffdf8') +
        '<rect y="96" width="360" height="24" fill="#6a6560"/><rect y="94" width="360" height="3" fill="#b9b2a6"/>' +
        // 세워 둔 오토바이와 배달통
        '<g transform="translate(40 112)"><circle cx="-14" cy="0" r="7" fill="#2b2622"/><circle cx="-14" cy="0" r="3" fill="#8a929a"/><circle cx="18" cy="0" r="7" fill="#2b2622"/><circle cx="18" cy="0" r="3" fill="#8a929a"/>' +
        '<path d="M-18 -6 L12 -6 L22 -16 L16 -18 L8 -10 L-14 -10 Z" fill="#2f5aa0"/><path d="M14 -18 l4 -10 h4" stroke="#2b2622" stroke-width="2" fill="none"/><rect x="-30" y="-34" width="20" height="20" rx="2" fill="#fffdf8" stroke="#c2492f" stroke-width="1.4"/>' + T(-20, -21, 5, '배달', '#c2492f') + '</g>' +
        // 휴대폰을 보는 라이더
        fig(84, 110, 1.0, '#2b3a4a') + '<path d="M76 66 a8 8 0 0 1 16 0 v2 h-16 z" fill="#c2492f"/><rect x="76" y="66" width="16" height="2.4" fill="#2b2622"/>' +
        '<line x1="90" y1="80" x2="100" y2="72" stroke="#2b3a4a" stroke-width="3.4" stroke-linecap="round"/><rect x="98" y="62" width="9" height="14" rx="1.5" fill="#1d232c"/><rect x="99" y="64" width="7" height="10" fill="#e8f0f2"/><rect x="99" y="64" width="7" height="3" fill="#3fbf7a"/><rect class="sc-blinkA" x="100" y="69" width="5" height="1.6" fill="#c2492f"/>' +
        // 큰 앱 화면 말풍선
        '<rect x="110" y="30" width="34" height="26" rx="3" fill="#fffdf8" stroke="#a9b0b8"/><path d="M114 56 l-6 6 l2 -6" fill="#fffdf8"/><rect x="110" y="30" width="34" height="6" rx="2" fill="#3fbf7a"/>' + T(127, 35, 3.6, '다음 콜', '#fffdf8') + T(127, 44, 4.6, '1.2km · 3,500원', '#2b2622') + T(127, 51, 3.8, '남은 시간 12분', '#c2492f', 400) +
        '<g class="sc-ride"><g transform="translate(0 112)"><circle cx="-14" cy="0" r="6" fill="#2b2622"/><circle cx="16" cy="0" r="6" fill="#2b2622"/><path d="M-16 -4 L10 -4 L18 -12 L12 -14 L4 -8 L-12 -8 Z" fill="#e8b04a"/>' +
          '<rect x="-24" y="-26" width="15" height="15" rx="2" fill="#3fbf7a"/><path d="M-4 -26 Q2 -30 8 -26 L8 -10 L-4 -10 Z" fill="#3f4a5a"/><circle cx="2" cy="-32" r="6" fill="#fffdf8"/><path d="M-4 -32 a6 6 0 0 1 12 0" fill="#3fbf7a"/></g></g>',
      lit: windows(156, 22, 4, 8, 8, 6, 5, ['#f3d98a', 'none', 'none', '#f3d98a']) + windows(280, 16, 4, 8, 9, 6, 5, ['none', '#f3d98a', 'none']) + '<rect x="99" y="64" width="7" height="10" fill="#e8f0f2" opacity=".9"/><circle cx="102" cy="69" r="10" fill="#e8f0f2" opacity=".15"/>'
    })
  };
  // ── 물류센터: 끝없는 선반, 천장 등, 컨베이어 위 상자, 스캐너를 든 사람, 롤테이너, 시간당 처리량 전광판 ──
  A.jobScenes.sv_warehouse = {
    alt: '물류센터. 천장까지 닿는 선반 사이로 컨베이어가 상자를 실어 나르고, 조끼를 입은 사람이 스캐너로 송장을 찍는다. 벽의 전광판에는 시간당 처리량, 바퀴 달린 철망 카트에 상자가 쌓인다.',
    svg: svg120('<rect width="360" height="120" fill="#c8ccc6"/><rect width="360" height="12" fill="#6f747a"/>' + [40, 130, 220, 310].map(x => '<rect x="' + (x - 20) + '" y="12" width="40" height="3" fill="#fffdf8"/><path d="M' + (x - 20) + ' 15 l-8 20 h56 l-8 -20 z" fill="#fff6cf" opacity=".25"/>').join('') +
      // 선반 (뒤)
      [0, 1, 2, 3].map(k => { const x = 6 + k * 90; return '<rect x="' + x + '" y="18" width="4" height="78" fill="#2f5aa0"/><rect x="' + (x + 74) + '" y="18" width="4" height="78" fill="#2f5aa0"/>' +
        [0, 1, 2].map(r => '<rect x="' + x + '" y="' + (40 + r * 22) + '" width="78" height="3" fill="#e07b2c"/>' + Array.from({ length: 4 }, (_, i) => box(x + 6 + i * 18, 26 + r * 22 - (i % 2) * 3, 14, 14 + (i % 2) * 3)).join('')).join(''); }).join('') +
      // 전광판
      '<rect x="128" y="18" width="104" height="20" rx="2" fill="#1d232c"/>' + T(156, 31, 5.4, '시간당 처리', '#9aa1a8', 400) + T(206, 32, 8, '1,240', '#e2604a') +
      // 바닥과 컨베이어
      '<rect y="96" width="360" height="24" fill="#a3a79f"/><path d="M0 100 H360" stroke="#e8c84a" stroke-width="2"/>' +
      '<g class="sc-train">' + box(10, 68, 16, 12) + box(90, 70, 14, 10) + box(170, 67, 18, 13) + '</g><g class="sc-train sc-late">' + box(50, 69, 15, 11) + box(130, 68, 16, 12) + '</g>' +
      '<rect y="80" width="250" height="4" fill="#3a3f46"/><rect y="84" width="250" height="6" fill="#6f777f"/>' + Array.from({ length: 18 }, (_, i) => '<circle cx="' + (6 + i * 14) + '" cy="87" r="2" fill="#8a929a"/>').join('') + [30, 130, 230].map(x => '<rect x="' + x + '" y="90" width="4" height="8" fill="#5a6068"/>').join('') +
      // 스캐너를 든 사람
      vest(150, 104, 0.95, '#e8c84a') + '<line x1="156" y1="74" x2="166" y2="70" stroke="#e8c84a" stroke-width="3.2" stroke-linecap="round"/><path d="M164 66 h8 v4 h-4 v4 h-3 z" fill="#2b2622"/><path class="sc-blinkA" d="M172 67 l8 2" stroke="#e2604a" stroke-width="1.2"/>' +
      // 롤테이너(철망 카트)와 상자
      '<rect x="268" y="56" width="44" height="44" fill="none" stroke="#8a929a" stroke-width="1.6"/><path d="M268 70 H312 M268 84 H312 M282 56 V100 M296 56 V100" stroke="#8a929a" stroke-width=".8"/>' + box(271, 74, 18, 24) + box(290, 80, 19, 18) + box(274, 60, 16, 13) +
      '<circle cx="272" cy="104" r="3" fill="#2b2622"/><circle cx="308" cy="104" r="3" fill="#2b2622"/>' +
      vest(330, 104, 0.9, '#e8c84a') + '<line x1="324" y1="76" x2="312" y2="78" stroke="#e8c84a" stroke-width="3.2" stroke-linecap="round"/>')
  };
  // ── 경비실: 아파트 단지 앞 작은 경비 초소, CCTV 화면, 쌓인 택배, 빗자루, 창밖을 보는 경비원, 지나가는 주민 ──
  A.jobScenes.sv_guard = {
    alt: '아파트 경비실. 단지 입구의 작은 초소 안에서 제복을 입은 경비원이 CCTV 화면을 지켜본다. 초소 옆에는 택배 상자가 쌓여 있고, 빗자루와 쓰레받기가 기대어 있다. 주민이 인사하며 지나간다.',
    svg: outdoor({
      back: '<rect x="170" y="12" width="70" height="88" fill="#d3c8b6"/><rect x="250" y="20" width="70" height="80" fill="#c9c0b0"/>' + windows(176, 18, 5, 9, 8, 6, 5, '#9aa9b0') + windows(256, 26, 5, 8, 8, 6, 5, '#9aa9b0') + T(205, 96, 6, '102동', '#6f655c') +
        '<rect x="0" y="50" width="160" height="50" fill="#a8b4a0"/><circle cx="30" cy="54" r="16" fill="#8fa38a"/><circle cx="130" cy="50" r="18" fill="#8fa38a"/><rect x="28" y="60" width="4" height="40" fill="#6f5a46"/><rect x="128" y="58" width="4" height="42" fill="#6f5a46"/>',
      body: '<rect y="96" width="360" height="24" fill="#a59d92"/>' +
        // 초소
        '<rect x="40" y="48" width="96" height="50" fill="#e9e4da"/><path d="M34 48 h108 l-6 -10 h-96 z" fill="#2f5aa0"/><rect x="40" y="48" width="96" height="3" fill="#24467e"/>' + T(88, 46, 6, '경비실', '#fffdf8') +
        '<rect x="48" y="56" width="58" height="30" fill="#cfe0e3" stroke="#8a929a" stroke-width="2"/><path d="M77 56 V86" stroke="#8a929a" stroke-width="1.4"/>' +
        // 초소 안: CCTV 화면과 경비원
        '<rect x="52" y="60" width="20" height="14" fill="#1d232c"/>' + [0, 1, 2, 3].map(i => '<rect x="' + (53 + (i % 2) * 9.6) + '" y="' + (61 + Math.floor(i / 2) * 6.4) + '" width="8.6" height="5.6" fill="#4a6a5a"/>').join('') +
        fig(92, 96, 0.82, '#3a4a6a') + '<path d="M84 64 a8 6 0 0 1 16 0 z" fill="#2a3a5a"/><rect x="82" y="63" width="20" height="2" fill="#2a3a5a"/><rect x="90" y="64" width="4" height="1.4" fill="#e8c84a"/>' +
        '<rect x="112" y="58" width="18" height="38" fill="#b9b0a0"/><circle cx="127" cy="78" r="1.4" fill="#6f655c"/>' +
        '<rect x="48" y="86" width="58" height="12" fill="#d6d0c4"/>' +
        // 택배 더미와 빗자루
        box(140, 78, 20, 18) + box(158, 84, 16, 12) + box(144, 66, 14, 12) + box(162, 72, 12, 12, '#d9b07a') + '<rect x="138" y="96" width="40" height="2" fill="#6f655c"/>' +
        '<line x1="28" y1="96" x2="36" y2="56" stroke="#8a6a4f" stroke-width="2"/><path d="M22 96 l4 -12 h6 l-2 12 z" fill="#c9a24a"/><path d="M14 96 h12 l-2 -6 h-8 z" fill="#3f8a4a"/>' +
        // 인사하며 지나가는 주민
        '<g class="sc-pass"><g transform="translate(0 112)">' + walker('#b5654a', 0.85, '', '<rect x="5" y="-26" width="8" height="10" fill="#fffdf8"/>') + '</g></g>',
      lit: '<rect x="48" y="56" width="58" height="30" fill="#f3e3b3" opacity=".55"/>' + windows(176, 18, 5, 9, 8, 6, 5, ['none', '#f3d98a', 'none', 'none', '#f3d98a']) + windows(256, 26, 5, 8, 8, 6, 5, ['#f3d98a', 'none', 'none'])
    })
  };
  // ── 요양원: 창가 침대, 휠체어의 어르신 곁에 쪼그려 앉아 손을 잡은 요양보호사, 벽의 프로그램 표 ──
  A.jobScenes.sv_care = {
    alt: '요양원의 오후. 창가 침대 옆, 휠체어에 앉은 어르신 곁에 분홍 유니폼의 요양보호사가 쪼그려 앉아 손을 잡고 이야기를 듣는다. 벽에는 이번 주 프로그램 표와 어르신들이 그린 그림.',
    svg: room('<rect x="124" y="16" width="70" height="44" fill="#fffdf8" stroke="#c9c0b0"/>' + T(159, 25, 5, '이번 주 프로그램', '#2b2622') +
      [['월', '노래 교실'], ['수', '종이 접기'], ['금', '산책']].map(([d, p], i) => T(140, 35 + i * 8, 4.2, d, '#c2492f') + T(166, 35 + i * 8, 4.2, p, '#6f655c', 400)).join('') +
      [[206, 18, '#e8b04a'], [236, 20, '#3f8a4a'], [266, 17, '#e98aa6']].map(([x, y, c]) => '<rect x="' + x + '" y="' + y + '" width="24" height="20" fill="#fffdf8" transform="rotate(' + ((x % 7) - 3) + ' ' + (x + 12) + ' ' + (y + 10) + ')"/><circle cx="' + (x + 12) + '" cy="' + (y + 9) + '" r="5" fill="' + c + '"/><path d="M' + (x + 12) + ' ' + (y + 14) + ' v5" stroke="#3f8a4a" stroke-width="1.4"/>').join('') +
      // 침대
      '<rect x="128" y="70" width="90" height="10" rx="2" fill="#fffdf8"/><rect x="128" y="80" width="90" height="10" fill="#c9d6dc"/><rect x="124" y="60" width="6" height="36" fill="#a9b0b8"/><rect x="216" y="66" width="6" height="30" fill="#a9b0b8"/><rect x="134" y="64" width="20" height="8" rx="3" fill="#fffdf8" stroke="#c9ced4"/>' +
      '<rect x="160" y="68" width="54" height="8" rx="2" fill="#e8d0d8"/>' +
      // 휠체어의 어르신
      '<circle cx="262" cy="92" r="12" fill="none" stroke="#5a6068" stroke-width="2.4"/><path d="M252 64 v20 h24" stroke="#5a6068" stroke-width="2.4" fill="none"/>' + seat(262, 90, 0.95, '#8a6a9a', '#d9d4ce') +
      '<path d="M253 54 a9 8 0 0 1 18 0" fill="#e9e6e1"/><rect x="250" y="82" width="26" height="8" rx="2" fill="#c9b8a0"/>' +
      // 쪼그려 앉은 요양보호사 (손을 잡는다)
      '<path d="M226 96 q0 -10 8 -12 h8 q6 2 6 12 z" fill="#e98aa6"/><rect x="228" y="70" width="16" height="16" rx="4" fill="#e98aa6"/><circle cx="236" cy="63" r="7" fill="#e9c9a8"/><path d="M229 60 a7 7 0 0 1 14 0 v2 h-14 z" fill="#4a4038"/>' +
      '<line class="sc-arm" x1="242" y1="78" x2="254" y2="80" stroke="#e98aa6" stroke-width="3.6" stroke-linecap="round"/><circle cx="255" cy="80" r="2.6" fill="#e9c9a8"/>' +
      '<rect x="290" y="74" width="16" height="22" fill="#d9cdb8"/><rect x="292" y="68" width="8" height="6" fill="#fffdf8"/><path class="sc-steam" d="M296 66 q-2 -3 0 -6" stroke="#c9ced4" stroke-width="1" fill="none"/><path d="M300 72 v-6 q4 -2 4 2" stroke="#3f8a4a" stroke-width="1.2" fill="none"/>')
  };
  A.jobScenes.survival = A.jobScenes.sv_store;   // 옛 키 (엔딩 '끝까지 버틴 사람' 등)
})();
// v1.34 대학생·시험 준비생: 예전엔 직업이 없으면 청년 시기 그림(버스 정류장)이었다.
// 캠퍼스(시계탑 본관·중앙도서관·잔디밭·동아리 게시판) / 고시원 책상(기본서·타이머·D-day·컵라면). jobOf 가 직업이 없을 때 플래그로 고른다.
(function () {
  const A = window.GAME_DATA.art;
  const T = (x, y, size, txt, c, w) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="' + (w || 700) + '" font-family="sans-serif" fill="' + c + '">' + txt + '</text>';
  // 가방 멘 학생 (걷는 사람에 백팩)
  const pack = (c) => '<rect x="-11" y="-36" width="7" height="12" rx="2" fill="' + c + '"/>';

  // ── 캠퍼스: 시계탑 본관, 중앙도서관, 잔디밭과 벚나무, 동아리 게시판, 벤치에서 책 읽는 학생, 지나가는 학생들 ──
  A.jobScenes.campus = {
    alt: '대학 캠퍼스. 시계탑이 있는 본관과 중앙도서관 사이 잔디밭에 벚나무가 서 있다. 동아리 게시판에는 모집 포스터가 붙어 있고, 벤치에서 한 학생이 책을 읽는다. 가방을 멘 학생들이 강의실로 걸어간다.',
    svg: outdoor({
      back: // 본관과 시계탑
        '<rect x="120" y="44" width="120" height="56" fill="#c9a88a"/><path d="M114 46 h132 l-8 -8 h-116 z" fill="#8a5a46"/>' +
        '<rect x="164" y="12" width="32" height="36" fill="#d6b89a"/><path d="M160 14 h40 l-20 -12 z" fill="#8a5a46"/><circle cx="180" cy="28" r="9" fill="#fffdf8" stroke="#6f5a46" stroke-width="1.4"/><path d="M180 28 v-6 M180 28 l4 2" stroke="#2b2622" stroke-width="1.2"/>' +
        windows(128, 52, 7, 3, 10, 9, 6, '#9fb6c0') + '<rect x="170" y="78" width="20" height="22" fill="#6f5a46"/><path d="M166 78 h28" stroke="#8a5a46" stroke-width="3"/>' +
        // 중앙도서관 (오른쪽, 유리벽)
        '<rect x="262" y="36" width="88" height="64" fill="#b9c4c8"/><rect x="262" y="32" width="88" height="5" fill="#6f777f"/>' + windows(266, 40, 6, 4, 11, 11, 3.4, '#8fb3c4') + T(306, 30, 5.2, '중앙도서관', '#4a5058') +
        // 왼쪽 학생회관
        '<rect x="8" y="54" width="90" height="46" fill="#d3c8b6"/>' + windows(14, 60, 6, 2, 9, 8, 5, '#9fb6c0') + T(53, 52, 5, '학생회관', '#6f655c'),
      body: '<rect y="94" width="360" height="26" fill="#8fb37a"/><path d="M150 120 L170 94 H190 L210 120 Z" fill="#d9cbb0"/>' +
        // 벚나무
        '<rect x="96" y="70" width="5" height="28" fill="#6f5a46"/><circle cx="98" cy="64" r="16" fill="#f2c4d2"/><circle cx="86" cy="70" r="10" fill="#f6d3de"/><circle cx="110" cy="70" r="11" fill="#eeb7c8"/>' +
        '<g class="sc-sway"><circle cx="120" cy="88" r="1.4" fill="#f2c4d2"/><circle cx="78" cy="92" r="1.2" fill="#f2c4d2"/></g>' +
        // 동아리 게시판
        '<rect x="20" y="70" width="48" height="26" fill="#8a6a4f"/><rect x="22" y="72" width="44" height="22" fill="#d9c094"/>' +
        [[24, 74, '#e98aa6', -4], [36, 73, '#8ad0f3', 3], [48, 75, '#f3d98a', -2], [27, 84, '#8fd19e', 2], [42, 83, '#fffdf8', -3]].map(([x, y, c, r]) => '<rect x="' + x + '" y="' + y + '" width="11" height="9" fill="' + c + '" transform="rotate(' + r + ' ' + (x + 5) + ' ' + (y + 4) + ')"/>').join('') +
        '<rect x="28" y="96" width="3" height="6" fill="#6f5a46"/><rect x="57" y="96" width="3" height="6" fill="#6f5a46"/>' + T(44, 69, 4.2, '동아리 모집', '#fffdf8') +
        // 벤치에서 책 읽는 학생
        '<rect x="226" y="98" width="40" height="4" fill="#8a6a4f"/><rect x="228" y="102" width="3" height="8" fill="#5a4a3a"/><rect x="261" y="102" width="3" height="8" fill="#5a4a3a"/><rect x="226" y="86" width="40" height="3" fill="#8a6a4f"/>' +
        seat(246, 100, 0.85, '#3f7a8a') + '<path d="M250 82 l8 -2 v8 l-8 2 z" fill="#fffdf8" stroke="#c2492f" stroke-width=".6"/>' +
        // 자전거
        '<g transform="translate(320 110)"><circle cx="-9" cy="0" r="6" fill="none" stroke="#2b2622" stroke-width="1.4"/><circle cx="9" cy="0" r="6" fill="none" stroke="#2b2622" stroke-width="1.4"/><path d="M-9 0 L-2 -9 L6 -9 L9 0 M-2 -9 L0 0 L6 -9 M6 -9 l2 -4" stroke="#c2492f" stroke-width="1.4" fill="none"/></g>' +
        // 강의실로 가는 학생들
        '<g class="sc-pass"><g transform="translate(0 114)">' + walker('#5a6a9a', 0.85, pack('#e8b04a')) + '</g></g>' +
        '<g class="sc-pass sc-late"><g transform="translate(0 116)">' + walker('#b5654a', 0.9, pack('#2f5aa0'), '<rect x="4" y="-32" width="7" height="9" fill="#fffdf8"/>') + '</g></g>',
      lit: windows(266, 40, 6, 4, 11, 11, 3.4, ['#f3d98a', '#f3d98a', 'none', '#f3d98a']) + windows(128, 52, 7, 3, 10, 9, 6, ['none', '#f3d98a', 'none', 'none']) + '<circle cx="180" cy="28" r="9" fill="#fff6cf" opacity=".6"/>'
    })
  };

  // ── 고시원 책상: 좁은 방, 책상 위 칸막이 책장의 기본서, 스탠드, 타이머, D-day 메모, 달력의 X 표시, 컵라면, 좁은 침대 ──
  A.jobScenes.gosiwon = {
    alt: '시험 준비생의 좁은 방. 칸막이 책상 위 책장에 두꺼운 기본서와 기출 문제집이 빽빽하고, 스탠드 불빛 아래 타이머가 돌아간다. 벽에는 D-day 메모와 하루하루 X 표시한 달력, 책상 끝엔 식은 컵라면.',
    svg: svg120('<defs><radialGradient id="gsLamp" cx=".55" cy=".7" r=".5"><stop offset="0" stop-color="#fff2c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff2c4" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="360" height="120" fill="#c9c2b4"/><rect x="0" y="0" width="70" height="120" fill="#b8b0a2"/><rect x="290" y="0" width="70" height="120" fill="#b8b0a2"/>' +
      // 왼쪽 좁은 침대와 걸린 옷
      '<rect x="0" y="84" width="66" height="16" fill="#8fa3b8"/><rect x="0" y="80" width="66" height="6" fill="#e9e4da"/><rect x="4" y="74" width="22" height="8" rx="3" fill="#fffdf8"/>' +
      '<path d="M20 14 h34" stroke="#6f655c" stroke-width="1.6"/><path d="M28 14 l-6 6 v24 h16 v-24 z" fill="#5a6a8a"/><path d="M44 14 l-4 6 v20 h12 v-20 z" fill="#c9b79a"/>' +
      // 작은 창 (밤)
      '<rect x="300" y="18" width="44" height="34" fill="#2a3048" stroke="#8a8478" stroke-width="3"/><circle cx="332" cy="28" r="4" fill="#f3e3b3"/>' + windows(304, 36, 4, 1, 6, 6, 4, ['#f3d98a', 'none', '#f3d98a', 'none']) +
      // 달력 X 표시
      '<rect x="300" y="60" width="44" height="34" fill="#fffdf8"/><rect x="300" y="60" width="44" height="7" fill="#2f5aa0"/>' +
      Array.from({ length: 20 }, (_, i) => { const x = 303 + (i % 5) * 8, y = 69 + Math.floor(i / 5) * 6; return i < 14 ? '<path d="M' + x + ' ' + y + ' l5 4 M' + (x + 5) + ' ' + y + ' l-5 4" stroke="#c2492f" stroke-width=".8"/>' : '<rect x="' + x + '" y="' + y + '" width="5" height="4" fill="#ece6da"/>'; }).join('') +
      // 칸막이 책상과 책장
      '<rect x="80" y="10" width="200" height="6" fill="#d9c094"/><rect x="80" y="10" width="4" height="72" fill="#c4a87a"/><rect x="276" y="10" width="4" height="72" fill="#c4a87a"/><rect x="84" y="38" width="192" height="4" fill="#c4a87a"/>' +
      Array.from({ length: 22 }, (_, i) => { const w = 6 + (i * 7) % 5, x = 86 + i * 8.6; return '<rect x="' + x + '" y="' + (18 + (i % 3)) + '" width="' + w + '" height="' + (20 - (i % 3)) + '" fill="' + ['#2f5aa0', '#c2492f', '#3f7a5a', '#e8b04a', '#6f5a8a', '#2b2622'][i % 6] + '"/>'; }).join('') +
      '<rect x="160" y="45" width="40" height="26" fill="#fffdf8" transform="rotate(-3 180 58)"/>' + T(180, 55, 5, '반드시 합격', '#c2492f') + T(180, 65, 7, 'D-142', '#2b2622') +
      '<rect x="236" y="46" width="34" height="22" fill="#f3d98a" transform="rotate(4 253 57)"/><path d="M240 52 h24 M240 57 h20 M240 62 h22" stroke="#8a6a4f" stroke-width=".8"/>' +
      '<rect width="360" height="120" fill="url(#gsLamp)"/>' +
      // 책상 위: 펼친 책, 문제집 더미, 타이머, 스탠드, 컵라면
      '<rect x="76" y="82" width="208" height="5" fill="#d9c094"/><rect x="80" y="87" width="4" height="33" fill="#8a6a4f"/><rect x="276" y="87" width="4" height="33" fill="#8a6a4f"/>' +
      '<path d="M156 82 l2 -6 h22 l2 6 z M180 82 l2 -6 h22 l2 6 z" fill="#fffdf8" stroke="#c9c0b0" stroke-width=".6"/><path d="M162 79 h14 M186 79 h14" stroke="#a9b0b8" stroke-width=".8"/>' +
      [0, 1, 2, 3].map(i => '<rect x="' + (232 - i) + '" y="' + (76 - i * 4) + '" width="30" height="4" fill="' + ['#2f5aa0', '#c2492f', '#3f7a5a', '#e8b04a'][i] + '"/>').join('') +
      '<rect x="216" y="72" width="12" height="10" rx="2" fill="#fffdf8" stroke="#6f777f"/><rect class="sc-blinkA" x="218" y="75" width="8" height="4" fill="#2b2622"/>' +
      '<path d="M100 82 l8 -24 l18 6" stroke="#3a3f46" stroke-width="2" fill="none"/><path d="M122 60 l12 2 l-4 8 z" fill="#3a3f46"/><rect x="94" y="80" width="12" height="2" fill="#3a3f46"/>' +
      '<path d="M134 82 l1.4 -10 h12 l1.4 10 z" fill="#fffdf8" stroke="#c2492f" stroke-width=".8"/><rect x="134" y="70" width="15" height="2" fill="#c2492f"/><path d="M144 70 l6 -10" stroke="#c9a24a" stroke-width="1"/>' +
      // 책상 앞에 앉은 사람 (뒷모습, 펜이 움직인다)
      seat(180, 124, 1.2, '#6f7f6a') + '<g class="sc-write"><line x1="188" y1="98" x2="194" y2="82" stroke="#6f7f6a" stroke-width="3.6" stroke-linecap="round"/></g>' +
      '<rect y="110" width="360" height="10" fill="#9a9284"/>')
  };
})();
// v1.35 옛 일터 그림 다듬기: v0.68 에 처음 그린 경찰·군·공무원·병실·무대·미술 작업실·게임 부스를 같은 이름으로 다시 그린다.
// 움직임(경광등·구보·번호표·심전도·조명·응원봉·붓질·지도)은 그대로, 소품과 사람을 더해 그 자리다운 장면으로.
(function () {
  const A = window.GAME_DATA.art;
  const T = (x, y, size, txt, c, w) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="' + (w || 700) + '" font-family="sans-serif" fill="' + c + '">' + txt + '</text>';
  const cap = (x, y, s, c) => '<path d="M' + (x - 7.5 * s) + ' ' + (y - 46 * s) + ' a' + (7.5 * s) + ' ' + (6 * s) + ' 0 0 1 ' + (15 * s) + ' 0 z" fill="' + c + '"/><rect x="' + (x - 9 * s) + '" y="' + (y - 47 * s) + '" width="' + (18 * s) + '" height="' + (2.2 * s) + '" fill="' + c + '"/>';
  const coat = (x, y, s) => fig(x, y, s, '#fffdf8') + '<path d="M' + x + ' ' + (y - 36 * s) + ' v' + (20 * s) + '" stroke="#c9ced4" stroke-width="' + (1.2 * s) + '"/><path d="M' + (x - 4 * s) + ' ' + (y - 35 * s) + ' q-2 ' + (8 * s) + ' ' + (3 * s) + ' ' + (10 * s) + '" stroke="#3a3f46" stroke-width="' + (1.4 * s) + '" fill="none"/>';
  const chair = (x, y, c) => '<rect x="' + (x - 7) + '" y="' + (y - 2) + '" width="14" height="3" fill="' + c + '"/><rect x="' + (x - 7) + '" y="' + (y - 14) + '" width="3" height="13" fill="' + c + '"/><rect x="' + (x - 6) + '" y="' + (y + 1) + '" width="2" height="8" fill="#6f777f"/><rect x="' + (x + 4) + '" y="' + (y + 1) + '" width="2" height="8" fill="#6f777f"/>';

  // ── 경찰: 지구대 앞, 경광등 순찰차, 길을 묻는 어르신에게 안내하는 경찰, 순찰 자전거, CCTV, 안전 현수막 ──
  A.jobScenes.police = {
    alt: '동네 지구대 앞. 경광등이 깜빡이는 순찰차가 서 있고, 제복 입은 경찰이 길을 묻는 어르신에게 손으로 방향을 알려 준다. 지구대 벽엔 안전 현수막, 골목 모퉁이엔 CCTV. 밤에도 지구대는 불이 켜져 있다.',
    svg: outdoor({
      back: '<rect x="0" y="30" width="56" height="70" fill="#9aa9b0"/>' + windows(6, 36, 4, 6, 8, 6, 5, '#7d8c94') + '<rect x="286" y="20" width="74" height="80" fill="#8a9aa3"/>' + windows(292, 26, 5, 7, 8, 6, 5, '#7d8c94'),
      body: '<rect y="96" width="360" height="24" fill="#5a5550"/><rect y="92" width="360" height="5" fill="#b9b2a6"/><path d="M0 108 H360" stroke="#e8e2d6" stroke-width="1.4" stroke-dasharray="14 10"/>' +
        // 지구대 건물: 감색 띠와 흰 벽, 간판, 유리문, 창
        '<rect x="70" y="34" width="166" height="62" fill="#eeeae2"/><rect x="66" y="28" width="174" height="10" fill="#2f4a6b"/><rect x="70" y="38" width="166" height="3" fill="#f0b048"/>' +
        '<circle cx="98" cy="33" r="3.4" fill="#f0b048"/><path d="M96 33 l2 -2 l2 2 l-2 2 z" fill="#2f4a6b"/>' + T(160, 36, 7.2, '행복동 지구대', '#fffdf8') +
        '<rect x="138" y="54" width="32" height="42" fill="#7f97a6"/><path d="M154 54 V96" stroke="#5f7786" stroke-width="1.4"/><rect x="141" y="64" width="10" height="5" fill="#fffdf8"/>' + T(146, 68, 3.4, '112', '#c2492f') +
        '<rect x="82" y="50" width="44" height="26" fill="#cfe0e3" stroke="#9aa9b0" stroke-width="1.4"/><rect x="182" y="50" width="44" height="26" fill="#cfe0e3" stroke="#9aa9b0" stroke-width="1.4"/>' +
        '<rect x="86" y="80" width="40" height="12" fill="#fffdf8" stroke="#2f4a6b"/>' + T(106, 88, 4, '안전한 우리 동네', '#2f4a6b') +
        // CCTV 기둥
        '<rect x="252" y="34" width="3" height="62" fill="#6f777f"/><path d="M254 40 h10 l2 4 h-12 z" fill="#c9ced4"/><circle class="sc-blinkA" cx="265" cy="43" r="1" fill="#d23c3c"/><rect x="248" y="48" width="11" height="7" fill="#f0b048"/>' + T(253.5, 53.4, 3, 'CCTV', '#2b2622') +
        // 순찰차 (경광등)
        '<rect x="262" y="74" width="88" height="20" rx="6" fill="#fffdf8"/><path d="M276 74 L288 62 L322 62 L336 74 Z" fill="#fffdf8"/><rect x="290" y="65" width="14" height="8" fill="#9fb4c0"/><rect x="306" y="65" width="14" height="8" fill="#9fb4c0"/>' +
        '<rect x="262" y="80" width="88" height="5" fill="#2f4a6b"/><rect x="262" y="85" width="88" height="2" fill="#f0b048"/>' + T(306, 92, 4, 'POLICE 경찰', '#2f4a6b') + '<circle cx="280" cy="95" r="6" fill="#2b2622"/><circle cx="280" cy="95" r="2.4" fill="#8a929a"/><circle cx="332" cy="95" r="6" fill="#2b2622"/><circle cx="332" cy="95" r="2.4" fill="#8a929a"/>' +
        '<rect x="294" y="58" width="24" height="4" rx="1" fill="#3a3f46"/><rect class="sc-blinkA" x="295" y="57" width="10" height="5" rx="1" fill="#d23c3c"/><rect class="sc-blinkA sc-blinkB" x="307" y="57" width="10" height="5" rx="1" fill="#3c6bd2"/>' +
        // 순찰 자전거
        '<g transform="translate(46 104)"><circle cx="-8" cy="0" r="5.4" fill="none" stroke="#2b2622" stroke-width="1.3"/><circle cx="8" cy="0" r="5.4" fill="none" stroke="#2b2622" stroke-width="1.3"/><path d="M-8 0 L-2 -8 L5 -8 L8 0 M-2 -8 L0 0 L5 -8 M5 -8 l1 -4 h3" stroke="#2f4a6b" stroke-width="1.4" fill="none"/><rect x="-12" y="-10" width="8" height="5" fill="#2f4a6b"/></g>' +
        // 길을 알려 주는 경찰과 어르신
        fig(196, 104, 0.95, '#2f4a6b') + cap(196, 104, 0.95, '#1f3550') + '<rect x="190" y="74" width="12" height="2" fill="#f0b048"/><line x1="203" y1="74" x2="218" y2="62" stroke="#2f4a6b" stroke-width="3.2" stroke-linecap="round"/>' +
        fig(226, 106, 0.86, '#8a6a5a', '#e2ddd6') + '<path d="M232 84 l4 22" stroke="#6f5a46" stroke-width="1.6"/>' +
        '<g class="sc-pass"><g transform="translate(0 116)">' + walker('#8a6a4f', 0.82) + '</g></g>',
      lit: windows(6, 36, 4, 6, 8, 6, 5, ['none', '#f3d98a', 'none']) + '<rect x="82" y="50" width="44" height="26" fill="#f3d98a"/><rect x="182" y="50" width="44" height="26" fill="#f3d98a"/><rect x="138" y="54" width="32" height="42" fill="#f3e3b3" opacity=".7"/><rect x="66" y="28" width="174" height="10" fill="#3c6bd2" opacity=".6"/>'
    })
  };

  // ── 군: 산 아래 부대, 태극기와 부대기, '필승' 막사, 단상, 위병소의 초병, 군용 트럭, 구보하는 줄 ──
  A.jobScenes.military = {
    alt: '산 아래 부대 연병장. 깃대에 태극기와 부대기가 날리고, "필승" 현판이 걸린 막사 앞 단상이 비어 있다. 위병소에는 초병이 서 있고, 군용 트럭 옆으로 전투복 입은 장병들이 줄지어 구보한다.',
    svg: outdoor({
      back: '<path d="M0 66 L54 32 L116 62 L188 24 L258 58 L318 34 L360 52 L360 100 L0 100 Z" fill="#7f9a72"/><path d="M0 80 L80 56 L170 78 L250 60 L360 76 L360 100 L0 100 Z" fill="#6c8a61"/>' +
        [30, 66, 104, 140, 300, 336].map((x, i) => '<path d="M' + x + ' ' + (70 + (i % 2) * 4) + ' l6 -14 l6 14 z" fill="#4f6e48"/>').join(''),
      body: '<rect y="90" width="360" height="30" fill="#c9b48a"/><path d="M0 98 H360" stroke="#d9c69c" stroke-width="1"/>' +
        // 막사
        '<rect x="228" y="52" width="128" height="40" fill="#a9b59a"/><path d="M222 52 L292 36 L362 52 Z" fill="#5d6e55"/>' + windows(234, 60, 7, 2, 11, 7, 6.6, '#7d8c94') +
        '<rect x="279" y="70" width="26" height="22" fill="#5d6e55"/><rect x="273" y="62" width="38" height="8" fill="#2b2622"/>' + T(292, 68.4, 5.4, '필 승', '#e8c84a') +
        // 깃대: 태극기·부대기
        '<rect x="46" y="18" width="3" height="76" fill="#6f655c"/>' + taegukgi(49, 19, 28) + '<rect x="84" y="30" width="2.4" height="64" fill="#6f655c"/><path d="M86 31 h22 v14 h-22 z" fill="#5d6e45"/><circle cx="97" cy="38" r="4" fill="#e8c84a"/>' +
        // 단상
        '<rect x="110" y="80" width="50" height="12" fill="#8a7a5a"/><rect x="116" y="74" width="38" height="6" fill="#6f655c"/><rect x="130" y="68" width="10" height="6" fill="#5d6e55"/>' +
        // 위병소와 초병
        '<rect x="0" y="66" width="30" height="28" fill="#8a9a7a"/><path d="M-2 66 h34 l-4 -6 h-26 z" fill="#5d6e55"/><rect x="6" y="72" width="16" height="10" fill="#cfe0e3"/>' + fig(38, 96, 0.82, '#5d6e45') + '<path d="M31 59 a7 5 0 0 1 14 0 z" fill="#4a5a3a"/><line x1="44" y1="70" x2="46" y2="94" stroke="#2b2622" stroke-width="1.6"/>' +
        // 군용 트럭
        '<g transform="translate(202 98)"><rect x="-34" y="-26" width="40" height="20" fill="#5d6e45"/><path d="M-34 -26 q20 -8 40 0" fill="#4a5a3a"/><rect x="6" y="-20" width="16" height="14" fill="#5d6e45"/><rect x="9" y="-18" width="9" height="6" fill="#9fb4c0"/><rect x="-36" y="-8" width="60" height="4" fill="#3a3f2e"/><circle cx="-24" cy="0" r="5" fill="#2b2622"/><circle cx="-10" cy="0" r="5" fill="#2b2622"/><circle cx="14" cy="0" r="5" fill="#2b2622"/></g>' +
        '<g class="sc-pass"><g transform="translate(0 114)">' + [0, 17, 34, 51, 68].map(x => '<g transform="translate(' + (-x) + ' 0)">' + walker('#5d6e45', 0.74, '', '<path d="M-7 -50 a7 5 0 0 1 14 0 z" fill="#4a5a3a"/>') + '</g>').join('') + '</g></g>',
      lit: windows(234, 60, 7, 2, 11, 7, 6.6, ['#f3d98a', 'none', '#f3d98a', '#f3d98a']) + '<rect x="6" y="72" width="16" height="10" fill="#f3d98a"/><path d="M48 18 l-14 70 h30 z" fill="#f3e3b3" opacity=".15"/>'
    })
  };

  // ── 공무원: 주민센터 민원실, 번호표 전광판, 칸막이 창구 셋, 무인민원발급기, 번호표 뽑는 기계, 기다리는 사람들 ──
  A.jobScenes.civil = {
    alt: '주민센터 민원실. 번호표 전광판의 숫자가 바뀌고, 칸막이 창구 안에서 공무원이 서류를 확인하며 자판을 두드린다. 창구 앞엔 서류를 내미는 주민, 대기 의자엔 기다리는 사람들, 벽 쪽엔 무인민원발급기.',
    svg: svg120(
      '<defs><clipPath id="scWinC"><rect x="270" y="12" width="78" height="40"/></clipPath></defs>' +
      '<rect width="360" height="120" fill="#e6e2d6"/><rect width="360" height="7" fill="#d8d3c6"/>' +
      '<g clip-path="url(#scWinC)"><rect class="sc-sky" fill="#bfdde8" width="360" height="120"/><circle class="sc-sunO" r="9" fill="#f0b048"/><circle class="sc-moonO" r="7" fill="#f3e3b3"/></g>' +
      '<rect x="270" y="12" width="78" height="40" fill="none" stroke="#fffdf8" stroke-width="3"/><path d="M309 12 V52" stroke="#fffdf8" stroke-width="2"/>' +
      // 번호표 전광판
      '<rect x="14" y="10" width="78" height="28" rx="3" fill="#2b2622"/>' + T(53, 18, 4.4, '호출 번호', '#9aa1a8', 400) +
      '<text class="sc-num" x="53" y="33" text-anchor="middle" font-size="13" font-weight="700" fill="#e8b04a">0127</text><text class="sc-num sc-num2" x="53" y="33" text-anchor="middle" font-size="13" font-weight="700" fill="#e8b04a">0128</text><text class="sc-num sc-num3" x="53" y="33" text-anchor="middle" font-size="13" font-weight="700" fill="#e8b04a">0129</text>' +
      // 창구 안내판
      [['전입·등본', 106], ['복지 상담', 160], ['여권·인감', 214]].map(([t, x], i) => '<rect x="' + (x - 22) + '" y="14" width="44" height="10" rx="2" fill="' + ['#2f5aa0', '#3f7a5a', '#8a5a3a'][i] + '"/>' + T(x, 21.4, 4.6, (i + 1) + '번 ' + t, '#fffdf8')).join('') +
      '<rect x="226" y="30" width="30" height="20" fill="#fffdf8" stroke="#c9c0b0"/>' + T(241, 38, 4, '청렴 실천', '#2f5aa0') + T(241, 45, 3.4, '친절한 민원실', '#6f655c', 400) +
      // 창구 안 공무원 셋 (가운데가 서류를 본다)
      [[106, '#4a5a6a'], [160, '#7a6a8a'], [214, '#5a6a5a']].map(([x, c], i) => seat(x, 80, 1.0, c) + '<rect x="' + (x + 6) + '" y="50" width="20" height="14" rx="1" fill="#2b2622"/><rect x="' + (x + 8) + '" y="52" width="16" height="10" fill="#cfe0e3"/>' +
        (i === 1 ? '<line class="sc-type" x1="' + (x + 6) + '" y1="66" x2="' + (x + 18) + '" y2="68" stroke="' + c + '" stroke-width="3.6" stroke-linecap="round"/>' : '<line x1="' + (x - 6) + '" y1="64" x2="' + (x - 12) + '" y2="58" stroke="' + c + '" stroke-width="3.4" stroke-linecap="round"/><rect x="' + (x - 18) + '" y="52" width="9" height="11" fill="#fffdf8" stroke="#c9c0b0" stroke-width=".5"/>')).join('') +
      // 창구 책상과 칸막이 유리
      '<rect x="80" y="68" width="160" height="8" fill="#8a6a4f"/><rect x="80" y="76" width="160" height="44" fill="#a88762"/>' + [80, 133, 187, 240].map(x => '<rect x="' + (x - 1) + '" y="40" width="2.4" height="30" fill="#c9d6dc"/>').join('') + '<rect x="80" y="40" width="160" height="28" fill="#cfe0e3" opacity=".25"/>' +
      [106, 160, 214].map(x => '<rect x="' + (x - 6) + '" y="64" width="12" height="4" fill="#fffdf8"/>').join('') +
      // 창구 앞 주민 (서류를 내민다)
      fig(176, 116, 1.05, '#b5654a') + '<line x1="170" y1="80" x2="162" y2="70" stroke="#b5654a" stroke-width="3.4" stroke-linecap="round"/><rect x="156" y="64" width="10" height="7" fill="#fffdf8"/>' +
      // 번호표 기계와 무인민원발급기
      '<rect x="14" y="58" width="16" height="40" rx="2" fill="#c2492f"/><rect x="17" y="62" width="10" height="7" fill="#fffdf8"/><rect x="18" y="74" width="8" height="2" fill="#2b2622"/>' + T(22, 85, 3.4, '번호표', '#fffdf8') +
      '<rect x="40" y="50" width="28" height="50" rx="2" fill="#5a6a7a"/><rect x="43" y="54" width="22" height="16" fill="#8fd19e"/>' + T(54, 64, 3.2, '무인민원', '#2b2622') + '<rect x="44" y="76" width="20" height="2" fill="#2b2622"/><rect x="46" y="84" width="16" height="6" fill="#3a4658"/>' +
      // 대기 의자
      '<rect x="258" y="94" width="96" height="6" rx="2" fill="#6f8796"/>' + [270, 296, 322, 346].map((x, i) => i === 3 ? '' : seat(x, 94, 0.88, ['#3f7a5a', '#8a7a5a', '#a0574a'][i])).join('') + '<rect x="332" y="86" width="8" height="5" fill="#fffdf8"/>' +
      '<rect y="112" width="360" height="8" fill="#b9a58a"/>' +
      '<rect class="sc-dark" width="360" height="120" fill="#141c2c"/><rect class="sc-glow" x="8" y="4" width="92" height="40" rx="8" fill="#e8b04a"/><rect class="sc-glow" x="80" y="36" width="160" height="40" rx="12" fill="#f3d98a"/>'
    )
  };

  // ── 의사: 2인 병실, 커튼 레일, 심전도 모니터, 링거, 차트를 보는 의사와 태블릿 든 간호사, 머리맡 꽃병 ──
  A.jobScenes.medical = {
    alt: '병원 병실. 침대 머리맡 심전도 모니터에 선이 흐르고 링거가 걸려 있다. 흰 가운의 의사가 청진기를 걸고 환자에게 말을 건네고, 간호사가 태블릿에 기록한다. 옆 침대는 커튼이 반쯤 쳐져 있다.',
    svg: svg120(
      '<defs><clipPath id="scWinM"><rect x="20" y="14" width="60" height="44"/></clipPath></defs>' +
      '<rect width="360" height="120" fill="#e3ece7"/><rect y="98" width="360" height="22" fill="#b9c4bd"/><rect y="8" width="360" height="3" fill="#9aa1a8"/>' +
      '<g clip-path="url(#scWinM)"><rect class="sc-sky" fill="#bfdde8" width="360" height="120"/><circle class="sc-sunO" r="9" fill="#f0b048"/><circle class="sc-moonO" r="7" fill="#f3e3b3"/></g>' +
      '<rect x="20" y="14" width="60" height="44" fill="none" stroke="#fffdf8" stroke-width="3"/><path d="M50 14 V58" stroke="#fffdf8" stroke-width="2"/>' +
      // 옆 침대 커튼
      '<path d="M270 11 v84 q8 4 16 0 q8 4 16 0 q8 4 16 0 q8 4 16 0 q8 4 16 0 v-84 z" fill="#b8d0d6"/><path d="M286 14 v78 M302 14 v78 M318 14 v78 M334 14 v78" stroke="#a3bcc3" stroke-width="1.4"/>' +
      // 벽: 호출 버튼·산소 배관·손 소독제
      '<rect x="96" y="40" width="100" height="10" rx="2" fill="#d0dcd6"/><circle cx="110" cy="45" r="2.4" fill="#8fd19e"/><circle cx="120" cy="45" r="2.4" fill="#c9ced4"/><rect class="sc-blinkA" x="186" y="42" width="6" height="6" rx="1" fill="#e2604a"/>' +
      '<rect x="236" y="54" width="8" height="14" rx="2" fill="#fffdf8" stroke="#c9ced4"/><rect x="238" y="50" width="4" height="4" fill="#3f8ad0"/>' +
      // 심전도 모니터 (팔 달린)
      '<rect x="134" y="12" width="62" height="26" rx="3" fill="#2b2622"/><rect x="137" y="15" width="56" height="20" fill="#15302a"/>' +
      '<polyline class="sc-ecg" points="139,27 152,27 156,21 160,33 164,17 168,27 191,27" fill="none" stroke="#5fe08a" stroke-width="1.8"/>' + T(186, 21, 5, '72', '#5fe08a') + T(146, 33, 3.6, 'SpO₂ 98', '#8ad0f3', 400) +
      // 링거
      '<rect x="216" y="16" width="2.4" height="84" fill="#9aa1a8"/><path d="M210 16 h14" stroke="#9aa1a8" stroke-width="2"/><rect x="211" y="18" width="12" height="18" rx="4" fill="#cfe0e3" opacity=".9"/><path d="M217 36 Q214 60 196 74" stroke="#cfe0e3" stroke-width="1" fill="none"/>' +
      // 침대와 환자
      '<rect x="98" y="74" width="116" height="12" rx="3" fill="#fffdf8"/><rect x="98" y="86" width="116" height="8" fill="#9aa1a8"/><rect x="96" y="62" width="5" height="34" fill="#9aa1a8"/><rect x="212" y="68" width="5" height="28" fill="#9aa1a8"/><circle cx="104" cy="98" r="2.4" fill="#6f777f"/><circle cx="208" cy="98" r="2.4" fill="#6f777f"/>' +
      '<rect x="102" y="66" width="24" height="10" rx="4" fill="#fffdf8" stroke="#c9ced4"/><circle cx="116" cy="66" r="6.4" fill="#e9c9a8"/><rect x="126" y="68" width="84" height="10" rx="4" fill="#9fc4d6"/><path d="M130 72 h76" stroke="#8ab3c6" stroke-width="1"/>' +
      // 머리맡 협탁과 꽃병
      '<rect x="74" y="74" width="20" height="24" fill="#d9cdb8"/><rect x="74" y="80" width="20" height="1.4" fill="#bfb29a"/><rect x="80" y="66" width="6" height="8" fill="#cfe0e3"/><circle cx="81" cy="62" r="2.6" fill="#e98aa6"/><circle cx="86" cy="64" r="2.4" fill="#f3d98a"/>' +
      // 의사와 간호사
      '<g class="sc-nod">' + coat(240, 106, 1.1) + '<line x1="232" y1="70" x2="222" y2="76" stroke="#fffdf8" stroke-width="3.4" stroke-linecap="round"/></g>' +
      fig(262, 106, 0.98, '#8ac0d0') + '<rect x="256" y="70" width="11" height="13" rx="1" fill="#2b2f3a"/><rect x="257" y="71" width="9" height="11" fill="#e9eef2"/><line x1="268" y1="76" x2="264" y2="78" stroke="#8ac0d0" stroke-width="3" stroke-linecap="round"/>' +
      '<rect class="sc-dark" width="360" height="120" fill="#141c2c"/>' +
      '<rect class="sc-glow" x="124" y="6" width="84" height="40" rx="10" fill="#5fe08a"/><rect class="sc-glow" x="90" y="56" width="200" height="50" rx="20" fill="#f3d98a"/>'
    )
  };

  // ── 무대: LED 화면과 트러스 조명, 스피커, 가운데 가수와 양옆 댄서, 꽃가루, 응원봉 바다 ──
  A.jobScenes.music = {
    alt: '공연장 무대. 뒤 LED 화면에 공연 이름이 뜨고 트러스 조명이 좌우로 흔들린다. 가운데서 마이크를 든 사람이 노래하고 양옆에서 댄서가 춤춘다. 꽃가루가 흩날리고, 객석은 응원봉 불빛으로 가득하다.',
    svg: svg120(
      '<rect width="360" height="120" fill="#1d1832"/>' +
      // 트러스와 조명
      '<rect x="0" y="4" width="360" height="5" fill="#3a3352"/><path d="M0 4 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5" fill="none" stroke="#4a4266" stroke-width=".8"/>' +
      [40, 100, 160, 200, 260, 320].map(x => '<rect x="' + (x - 4) + '" y="9" width="8" height="6" rx="1" fill="#2b2640"/>').join('') +
      '<g class="sc-sway"><path d="M100 14 L74 90 L126 90 Z" fill="#f3d98a" opacity=".2"/><path d="M320 14 L296 90 L344 90 Z" fill="#8ad0f3" opacity=".18"/></g>' +
      '<g class="sc-sway sc-sway2"><path d="M260 14 L234 90 L286 90 Z" fill="#8ad0f3" opacity=".2"/><path d="M40 14 L16 90 L64 90 Z" fill="#f38ad0" opacity=".18"/></g>' +
      // LED 화면
      '<rect x="120" y="18" width="120" height="48" rx="2" fill="#0d0b18"/><rect x="123" y="21" width="114" height="42" fill="#3a1f5a"/>' + Array.from({ length: 10 }, (_, i) => '<circle cx="' + (128 + i * 11.6) + '" cy="' + (26 + (i % 3) * 14) + '" r="1.4" fill="#f3d98a" opacity=".6"/>').join('') +
      T(142, 30, 6, 'LIVE', '#fffdf8') + T(218, 30, 6, 'TOUR', '#fffdf8') +
      // 스피커
      [14, 320].map(x => '<rect x="' + x + '" y="40" width="26" height="36" fill="#141020"/><circle cx="' + (x + 13) + '" cy="51" r="6" fill="#2b2640"/><circle cx="' + (x + 13) + '" cy="67" r="4" fill="#2b2640"/>').join('') +
      // 무대 바닥
      '<rect y="76" width="360" height="10" fill="#4a3f66"/><path d="M0 76 H360" stroke="#8a7ab0" stroke-width="1.2"/><rect x="164" y="76" width="32" height="3" fill="#f3d98a" opacity=".5"/>' +
      // 가수와 댄서
      '<g class="sc-nod">' + fig(180, 78, 1.1, '#e8b04a') + '<line x1="186" y1="44" x2="192" y2="36" stroke="#2b2622" stroke-width="2.4"/><circle cx="192" cy="35" r="2.6" fill="#2b2622"/><line x1="174" y1="46" x2="164" y2="36" stroke="#e8b04a" stroke-width="3.4" stroke-linecap="round"/></g>' +
      '<g class="sc-cheer">' + fig(130, 78, 0.9, '#f3f0e6') + '<line x1="124" y1="50" x2="116" y2="40" stroke="#f3f0e6" stroke-width="3" stroke-linecap="round"/></g>' +
      '<g class="sc-cheer sc-cheer2">' + fig(230, 78, 0.9, '#f3f0e6') + '<line x1="236" y1="50" x2="244" y2="40" stroke="#f3f0e6" stroke-width="3" stroke-linecap="round"/></g>' +
      // 꽃가루
      '<g class="sc-sway">' + Array.from({ length: 16 }, (_, i) => '<rect x="' + (30 + i * 20) + '" y="' + (20 + (i * 13) % 50) + '" width="2.4" height="3.4" fill="' + ['#f3d98a', '#f38ad0', '#8ad0f3', '#fffdf8'][i % 4] + '" transform="rotate(' + (i * 37 % 90) + ' ' + (31 + i * 20) + ' ' + (22 + (i * 13) % 50) + ')"/>').join('') + '</g>' +
      // 응원봉 객석 두 줄
      [0, 1].map(r => '<g class="sc-cheer' + (r ? ' sc-cheer2' : '') + '">' + Array.from({ length: 13 }, (_, i) => {
        const x = 12 + i * 28 + r * 14, y = 100 + r * 10;
        return '<circle cx="' + x + '" cy="' + y + '" r="6" fill="#120e20"/><path d="M' + (x - 8) + ' ' + (y + 6) + ' h16 v14 h-16 z" fill="#120e20"/>' +
          '<line x1="' + (x + 5) + '" y1="' + (y - 2) + '" x2="' + (x + 9) + '" y2="' + (y - 12) + '" stroke="#5a5070" stroke-width="2"/><circle cx="' + (x + 9) + '" cy="' + (y - 13) + '" r="2.8" fill="' + ['#f38ad0', '#8ad0f3', '#f3d98a'][(i + r) % 3] + '"/><circle cx="' + (x + 9) + '" cy="' + (y - 13) + '" r="6" fill="' + ['#f38ad0', '#8ad0f3', '#f3d98a'][(i + r) % 3] + '" opacity=".18"/>';
      }).join('') + '</g>').join('')
    )
  };

  // ── 미술 작업실: 큰 이젤의 붓질, 벽에 기댄 캔버스들, 물감 선반, 팔레트와 붓통, 앞치마, 개수대 ──
  A.jobScenes.art = {
    alt: '작가의 작업실. 큰 이젤 앞에 앉은 사람이 붓질을 하고, 캔버스에 색이 하나씩 그어진다. 벽엔 완성한 그림과 기대어 둔 캔버스들, 선반엔 물감 통과 붓통, 바닥엔 물감 자국.',
    svg: room(
      // 벽의 완성작
      '<rect x="128" y="14" width="40" height="30" fill="#8a6a4f"/><rect x="130" y="16" width="36" height="26" fill="#bfdde8"/><path d="M130 42 L144 26 L154 36 L160 30 L166 42 Z" fill="#6f8f6a"/><circle cx="158" cy="22" r="3" fill="#e8b04a"/>' +
      '<rect x="296" y="16" width="30" height="40" fill="#2b2622"/><rect x="298" y="18" width="26" height="36" fill="#f3e9d6"/><circle cx="306" cy="32" r="7" fill="#2f5aa0" opacity=".85"/><rect x="312" y="24" width="9" height="18" fill="#e8b04a" opacity=".85"/><path d="M300 48 h22" stroke="#c2492f" stroke-width="2"/>' +
      // 물감 선반
      '<rect x="128" y="54" width="54" height="3" fill="#8a6a4f"/>' + ['#c2492f', '#2f5aa0', '#e8b04a', '#3f7a5a', '#fffdf8', '#2b2622'].map((c, i) => '<rect x="' + (130 + i * 8.6) + '" y="46" width="6" height="8" rx="1" fill="' + c + '" stroke="#6f655c" stroke-width=".4"/>').join('') +
      '<rect x="164" y="40" width="8" height="14" fill="#9aa1a8"/><path d="M166 40 l-2 -8 M168 40 l0 -9 M170 40 l2 -7" stroke="#8a6a4f" stroke-width="1.2"/>' +
      // 이젤과 캔버스 (붓질)
      '<rect x="206" y="20" width="4" height="80" fill="#8a6a4f" transform="rotate(-6 208 60)"/><rect x="262" y="20" width="4" height="80" fill="#8a6a4f" transform="rotate(6 264 60)"/><rect x="233" y="16" width="4" height="84" fill="#7a5a40"/>' +
      '<rect x="198" y="24" width="74" height="54" fill="#fffdf8" stroke="#8a6a4f" stroke-width="2"/><rect x="196" y="78" width="78" height="4" fill="#8a6a4f"/>' +
      '<path class="sc-chalk" d="M206 66 Q222 42 240 58 T264 46" fill="none" stroke="#c2492f" stroke-width="4" stroke-linecap="round"/>' +
      '<path class="sc-chalk" d="M208 48 Q228 34 262 38" fill="none" stroke="#2f5aa0" stroke-width="3" stroke-linecap="round" style="animation-delay:calc(-3s / var(--spd))"/>' +
      '<circle cx="224" cy="40" r="6" fill="#e8b04a" opacity=".85"/>' +
      // 앉아서 그리는 사람 (앞치마), 팔레트
      seat(172, 98, 1.2, '#6f655c') + '<path d="M166 76 h12 v18 h-12 z" fill="#c9b79a"/><g class="sc-write"><line x1="180" y1="76" x2="202" y2="60" stroke="#6f655c" stroke-width="4" stroke-linecap="round"/><line x1="202" y1="60" x2="208" y2="54" stroke="#2b2622" stroke-width="1.5"/></g>' +
      '<ellipse cx="154" cy="82" rx="10" ry="6" fill="#d9c094"/><circle cx="150" cy="80" r="1.6" fill="#c2492f"/><circle cx="155" cy="79" r="1.6" fill="#2f5aa0"/><circle cx="159" cy="82" r="1.6" fill="#e8b04a"/>' +
      // 기대어 둔 캔버스들, 바닥 물감 자국
      '<rect x="286" y="66" width="30" height="30" fill="#d9c094" transform="rotate(-8 300 96)"/><rect x="300" y="62" width="30" height="34" fill="#fffdf8" stroke="#8a6a4f" transform="rotate(-4 314 96)"/><rect x="304" y="66" width="22" height="26" fill="#3f7a5a" opacity=".5" transform="rotate(-4 314 96)"/>' +
      '<ellipse cx="236" cy="108" rx="10" ry="2" fill="#c2492f" opacity=".5"/><ellipse cx="200" cy="112" rx="6" ry="1.6" fill="#2f5aa0" opacity=".5"/><ellipse cx="262" cy="104" rx="5" ry="1.4" fill="#e8b04a" opacity=".6"/>'
    )
  };

  // ── 경기 부스: 큰 화면의 지도와 점수, 양쪽 유리 부스의 다섯 선수, 팀 색 조명, 아래 관중의 응원 ──
  A.jobScenes.esports = {
    alt: 'e스포츠 경기장. 가운데 큰 화면에 지도와 점수가 바뀌고, 양쪽 유리 부스에서 헤드셋을 쓴 선수들이 빠르게 손을 움직인다. 아래 객석에서는 팀 색 응원 도구가 흔들린다.',
    svg: svg120(
      '<defs><clipPath id="scBig"><rect x="120" y="8" width="120" height="46"/></clipPath></defs>' +
      '<rect width="360" height="120" fill="#141c28"/><path d="M40 0 L10 70 H70 Z M320 0 L290 70 H350 Z" fill="#f3e3b3" opacity=".07"/>' +
      '<rect x="114" y="4" width="132" height="54" rx="3" fill="#0d141d"/>' +
      '<g clip-path="url(#scBig)"><rect x="120" y="8" width="120" height="46" fill="#0d141d"/>' +
      '<rect x="122" y="10" width="42" height="42" fill="#3f6a3a"/><path d="M126 48 L126 14 L160 14 M126 48 L160 48 L160 14 M126 48 L160 14" fill="none" stroke="#b9a27a" stroke-width="3"/>' +
      '<path d="M122 22 Q143 32 152 52" fill="none" stroke="#4a8ac0" stroke-width="3" opacity=".8"/><circle cx="127" cy="47" r="4" fill="#2f8ad0"/><circle cx="159" cy="15" r="4" fill="#c2492f"/>' +
      '<g class="sc-minion"><circle cx="132" cy="42" r="1.6" fill="#8ad0f3"/><circle cx="135" cy="39" r="1.6" fill="#8ad0f3"/></g><g class="sc-minion sc-minion2"><circle cx="152" cy="22" r="1.6" fill="#f38a8a"/><circle cx="149" cy="25" r="1.6" fill="#f38a8a"/></g><circle class="sc-clash" cx="143" cy="31" r="5" fill="#f3d98a"/>' +
      T(184, 22, 9, '12', '#8ad0f3') + T(202, 21, 8, ':', '#9aa1a8') + T(220, 22, 9, '9', '#f38a8a') +
      '<rect x="172" y="28" width="62" height="4" fill="#26303e"/><rect class="sc-gold" x="172" y="28" width="34" height="4" fill="#e8b04a"/>' +
      [0, 1, 2, 3].map(i => '<rect x="' + (174 + i * 15) + '" y="37" width="11" height="11" rx="2" fill="' + ['#2f8ad0', '#3f7a5a', '#8a5ac0', '#c2492f'][i] + '"/>').join('') + '</g>' +
      T(180, 64, 5, 'GRAND FINAL', '#e8c84a') +
      // 양쪽 유리 부스와 선수 다섯씩
      [[8, '#2f8ad0', 'BLUE'], [244, '#c2492f', 'RED']].map(([x0, c, nm]) => '<rect x="' + x0 + '" y="40" width="108" height="56" fill="' + c + '" fill-opacity=".12" stroke="' + c + '" stroke-width="1.6"/><rect x="' + x0 + '" y="40" width="108" height="6" fill="' + c + '"/>' + T(x0 + 54, 45, 4.6, nm, '#fffdf8') +
        [0, 1, 2, 3, 4].map(i => { const x = x0 + 12 + i * 21; return '<rect x="' + (x - 8) + '" y="62" width="16" height="11" rx="1" fill="#0d141d"/><rect x="' + (x - 6.5) + '" y="63.5" width="13" height="8" fill="' + c + '" opacity=".7"/>' + seat(x, 100, 0.82, c) + '<path d="M' + (x - 6) + ' 76 a6 6 0 0 1 12 0" fill="none" stroke="#2b2622" stroke-width="1.8"/>' + (i % 2 ? '<line class="sc-type" x1="' + (x + 4) + '" y1="86" x2="' + (x + 10) + '" y2="80" stroke="' + c + '" stroke-width="2.6" stroke-linecap="round"/>' : ''); }).join('')).join('') +
      // 관중
      '<rect y="96" width="360" height="24" fill="#0d121b"/>' + [0, 1].map(r => '<g class="sc-cheer' + (r ? ' sc-cheer2' : '') + '">' + Array.from({ length: 14 }, (_, i) => { const x = 10 + i * 26 + r * 13, y = 106 + r * 8; return '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#1d2636"/><path d="M' + (x - 7) + ' ' + (y + 5) + ' h14 v10 h-14 z" fill="#1d2636"/><rect x="' + (x + 4) + '" y="' + (y - 12) + '" width="3" height="8" rx="1" fill="' + (x < 180 ? '#2f8ad0' : '#c2492f') + '"/>'; }).join('') + '</g>').join('') +
      '<rect class="sc-glow" x="100" y="0" width="160" height="66" rx="16" fill="#2f8ad0"/>'
    )
  };
})();
// v1.37 생애 시기 그림 다듬기: v0.53~v0.55 장면의 사람·움직임은 그대로 두고, 빈 자리에 그 시기다운 소품을 더한다.
// 밤 덮개(sc-dark)가 있으면 그 앞에, 없으면 맨 끝에 넣는다 — 밤이 되면 소품도 함께 어두워진다.
(function () {
  const A = window.GAME_DATA.art;
  const T = (x, y, size, txt, c, w) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="' + (w || 700) + '" font-family="sans-serif" fill="' + c + '">' + txt + '</text>';
  const add = (o, extra) => { const i = o.svg.indexOf('<rect class="sc-dark"'); o.svg = i >= 0 ? o.svg.slice(0, i) + extra + o.svg.slice(i) : o.svg.replace(/<\/svg>$/, extra + '</svg>'); };
  const S = A.scenes, kid = S.childhood.stages;
  const tree = (x, y, r, c) => '<rect x="' + (x - 2) + '" y="' + (y - 4) + '" width="4" height="' + (r + 4) + '" fill="#6f5a46"/><circle cx="' + x + '" cy="' + (y - r) + '" r="' + r + '" fill="' + (c || '#7a9a66') + '"/>';
  const frame = (x, y, w, h, inner) => '<rect x="' + (x - 1.5) + '" y="' + (y - 1.5) + '" width="' + (w + 3) + '" height="' + (h + 3) + '" fill="#8a6a4f"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#fffdf8"/>' + (inner || '');

  // 유년기 0세: 벽의 별·달 스티커, 서랍장과 기저귀 바구니, 곰 인형, 둥근 러그
  add(kid[0], '<path d="M140 22 l1.4 3 3.2 .3 -2.4 2.1 .8 3.1 -3 -1.7 -3 1.7 .8 -3.1 -2.4 -2.1 3.2 -.3 z" fill="#f3d98a"/><path d="M160 30 a6 6 0 1 0 6 8 a5 5 0 1 1 -6 -8 z" fill="#f3d98a"/><circle cx="150" cy="44" r="1.6" fill="#f3d98a"/><circle cx="318" cy="24" r="1.6" fill="#f3d98a"/>' +
    '<ellipse cx="240" cy="108" rx="70" ry="7" fill="#e8c6c9" opacity=".7"/><ellipse cx="240" cy="108" rx="58" ry="5" fill="none" stroke="#fffdf8" stroke-width="1" opacity=".7"/>' +
    '<rect x="306" y="62" width="22" height="34" fill="#f3efe6" stroke="#d9cdb8"/><path d="M306 74 h22 M306 85 h22" stroke="#d9cdb8"/><circle cx="317" cy="69" r="1" fill="#c9a24a"/><circle cx="317" cy="80" r="1" fill="#c9a24a"/><circle cx="317" cy="91" r="1" fill="#c9a24a"/>' +
    '<path d="M310 62 v-6 h14 v6" fill="#c9d6dc"/><circle cx="314" cy="54" r="3.6" fill="#c89a62"/><circle cx="311" cy="51" r="1.6" fill="#c89a62"/><circle cx="317" cy="51" r="1.6" fill="#c89a62"/><circle cx="314" cy="59" r="4.4" fill="#c89a62"/>');
  // 유년기 1~2세: 벽의 가족사진, 낮은 소파, 장난감 상자, 안전문
  add(kid[1], frame(150, 22, 18, 14, '<circle cx="155" cy="29" r="2.4" fill="#e9c9a8"/><circle cx="162" cy="28" r="2.8" fill="#e9c9a8"/><circle cx="159" cy="32" r="1.8" fill="#e9c9a8"/>') + frame(176, 26, 12, 10, '<rect x="176" y="26" width="12" height="10" fill="#bfdde8"/><circle cx="182" cy="31" r="2" fill="#e8b04a"/>') +
    '<rect x="128" y="76" width="74" height="20" rx="5" fill="#8fa3b8"/><rect x="132" y="70" width="66" height="10" rx="4" fill="#9fb3c6"/><rect x="124" y="74" width="9" height="22" rx="4" fill="#7f93a8"/><rect x="198" y="74" width="9" height="22" rx="4" fill="#7f93a8"/><rect x="146" y="72" width="12" height="8" rx="2" fill="#f3d98a"/>' +
    '<rect x="248" y="82" width="22" height="14" fill="#e8b04a"/><rect x="246" y="80" width="26" height="3" fill="#c9922a"/><circle cx="254" cy="78" r="3" fill="#c2492f"/><rect x="260" y="74" width="6" height="6" fill="#3f8ad0"/>' +
    '<path d="M318 64 v32 M330 64 v32 M342 64 v32" stroke="#fffdf8" stroke-width="2"/><path d="M314 64 h32 M314 94 h32" stroke="#fffdf8" stroke-width="2.4"/>');
  // 유년기 3~7세: 키재기 자, 그림책 책장, 러그, 벽에 붙인 크레파스 그림
  add(kid[2], '<rect x="296" y="20" width="8" height="70" fill="#fffdf8" stroke="#e0c08a"/>' + Array.from({ length: 13 }, (_, i) => '<path d="M296 ' + (24 + i * 5) + ' h' + (i % 2 ? 3 : 5) + '" stroke="#c2492f" stroke-width=".8"/>').join('') + '<path d="M296 48 h10" stroke="#3f8ad0" stroke-width="1.4"/>' +
    '<rect x="306" y="58" width="22" height="38" fill="#d9b07a"/><path d="M306 70 h22 M306 83 h22" stroke="#b5894f" stroke-width="1.4"/>' + [0, 1, 2].map(r => [0, 1, 2, 3].map(i => '<rect x="' + (308 + i * 5) + '" y="' + (61 + r * 13) + '" width="4" height="8" fill="' + ['#c2492f', '#3f8ad0', '#e8b04a', '#4f8a5b'][(i + r) % 4] + '"/>').join('')).join('') +
    '<ellipse cx="240" cy="108" rx="66" ry="6" fill="#9fc4d6" opacity=".7"/>' + [0, 1, 2, 3, 4].map(i => '<circle cx="' + (196 + i * 22) + '" cy="108" r="2" fill="#fffdf8" opacity=".8"/>').join('') +
    '<rect x="132" y="30" width="16" height="12" fill="#fffdf8" transform="rotate(-6 140 36)"/><circle cx="137" cy="35" r="3" fill="#e8b04a"/><path d="M134 41 l4 -3 l4 3" stroke="#3f8a4a" stroke-width="1" fill="none"/>');
  // 초등: 교문 간판, 미끄럼틀·그네, 꽃밭, 국기 게양대
  add(S.elementary, '<rect x="30" y="74" width="4" height="26" fill="#8a929a"/><rect x="76" y="74" width="4" height="26" fill="#8a929a"/><rect x="26" y="66" width="58" height="10" fill="#2f5a3a"/>' + T(55, 73.4, 5, '행복초등학교', '#fffdf8') +
    '<path d="M252 96 L262 70 H270 L292 96" fill="none" stroke="#e8b04a" stroke-width="3"/><rect x="258" y="66" width="12" height="4" fill="#c2492f"/><path d="M260 70 V96 M270 70 V96" stroke="#c2492f" stroke-width="2"/>' +
    '<path d="M300 96 V68 H340 V96" fill="none" stroke="#3f7aa0" stroke-width="2.4"/><path d="M312 68 V86 M330 68 V84" stroke="#6f777f" stroke-width=".8"/><rect x="308" y="86" width="8" height="2" fill="#c2492f"/><rect x="326" y="84" width="8" height="2" fill="#c2492f"/>' +
    [100, 112, 124, 136, 148].map((x, i) => '<circle cx="' + x + '" cy="96" r="2.6" fill="' + ['#e98aa6', '#f3d98a', '#c2492f', '#e98aa6', '#f3d98a'][i] + '"/><path d="M' + x + ' 98 v3" stroke="#4f8a5b"/>').join('') + '<rect x="96" y="99" width="56" height="3" fill="#a07a4a"/>');
  // 중등 교실: 칠판 위 태극기, 시간표 게시판, 스피커, 사물함
  add(S.middle, taegukgi(150, 4, 16) + '<rect x="270" y="4" width="16" height="10" rx="2" fill="#4a4038"/><circle cx="278" cy="9" r="3" fill="#6f655c"/>' +
    '<rect x="8" y="24" width="50" height="44" fill="#c9a26a"/><rect x="10" y="26" width="46" height="40" fill="#e8d2a8"/>' + T(33, 33, 5, '시간표', '#2b2622') +
    Array.from({ length: 15 }, (_, i) => '<rect x="' + (13 + (i % 5) * 8.4) + '" y="' + (37 + Math.floor(i / 5) * 8) + '" width="7" height="6" fill="' + ['#fffdf8', '#f3d98a', '#bfdde8'][i % 3] + '"/>').join('') +
    '<rect x="320" y="60" width="36" height="34" fill="#8fa3b8"/>' + [0, 1].map(r => [0, 1, 2].map(i => '<rect x="' + (322 + i * 11.4) + '" y="' + (62 + r * 16) + '" width="10" height="14" fill="#9fb3c6" stroke="#7f93a8" stroke-width=".6"/><circle cx="' + (330 + i * 11.4) + '" cy="' + (69 + r * 16) + '" r=".8" fill="#4a5058"/>').join('')).join(''));
  // 고등 밤 공부: 벽의 포스트잇과 목표 대학 메모, 침대 모서리, 바닥의 가방, 휴대폰 불빛
  add(S.high, '<rect x="238" y="30" width="12" height="10" fill="#f3d98a" transform="rotate(-5 244 35)"/><rect x="254" y="28" width="12" height="10" fill="#e98aa6" transform="rotate(4 260 33)"/><rect x="244" y="44" width="12" height="10" fill="#8fd19e" transform="rotate(3 250 49)"/>' +
    '<rect x="270" y="38" width="30" height="20" fill="#fffdf8" transform="rotate(-3 285 48)"/>' + T(285, 47, 4.6, '목표 대학', '#c2492f') + T(285, 54, 4, '할 수 있다', '#2b2622', 400) +
    '<rect x="0" y="86" width="62" height="26" fill="#3f4a66"/><rect x="0" y="80" width="62" height="8" fill="#5a6a8a"/><rect x="4" y="76" width="20" height="7" rx="3" fill="#c9d0e0"/>' +
    '<path d="M300 112 q0 -16 12 -16 h8 q10 0 10 16 z" fill="#2f5aa0"/><rect x="308" y="100" width="14" height="6" rx="2" fill="#24467e"/>' +
    '<rect x="220" y="86" width="6" height="10" rx="1" fill="#1d232c"/><rect x="221" y="87" width="4" height="7" fill="#8ad0f3"/><circle cx="223" cy="90" r="8" fill="#8ad0f3" opacity=".12"/>');
  // 청년 정류장: 버스 정류장 지붕·광고판·노선도, 가로수, 지나가는 버스
  add(S.youth, '<rect x="226" y="54" width="86" height="4" fill="#3a4658"/><rect x="230" y="58" width="2.4" height="38" fill="#6f777f"/><rect x="306" y="58" width="2.4" height="38" fill="#6f777f"/><rect x="234" y="60" width="70" height="28" fill="#cfe0e3" opacity=".35"/>' +
    '<rect x="290" y="60" width="16" height="26" fill="#2f5aa0"/>' + T(298, 68, 3.6, '버스', '#fffdf8') + '<rect x="292" y="72" width="12" height="10" fill="#fffdf8"/><path d="M294 75 h8 M294 78 h6" stroke="#8a929a" stroke-width=".8"/>' +
    '<rect x="236" y="86" width="40" height="3" fill="#8a929a"/><rect x="240" y="89" width="2" height="7" fill="#6f777f"/><rect x="270" y="89" width="2" height="7" fill="#6f777f"/>' +
    tree(40, 92, 10, '#6f9a5a') + tree(150, 92, 9, '#7aa066') + '<rect x="34" y="92" width="12" height="3" fill="#8a7a5a"/><rect x="144" y="92" width="12" height="3" fill="#8a7a5a"/>' +
    '<g class="sc-ride sc-late"><g transform="translate(0 108)"><rect x="-6" y="-22" width="68" height="20" rx="3" fill="#3f8a5a"/>' + [0, 1, 2, 3, 4].map(i => '<rect x="' + (-2 + i * 12) + '" y="-19" width="9" height="7" fill="#cfe0e3"/>').join('') + '<rect x="-6" y="-9" width="68" height="2" fill="#f3d98a"/><circle cx="8" cy="-1" r="4" fill="#2b2622"/><circle cx="48" cy="-1" r="4" fill="#2b2622"/>' + T(28, -24, 4, '472', '#fffdf8') + '</g></g>');
  // 30대 사무실: 옆자리 칸막이와 동료, 서류철, 화분, 모니터에 붙은 포스트잇, 사원증
  add(S.thirties, '<rect x="300" y="64" width="14" height="22" rx="2" fill="#b5654a"/><path d="M307 64 q-10 -14 0 -28 q10 14 0 28" fill="#5f8a52"/><path d="M307 62 q-6 -8 -12 -8 M307 58 q6 -6 12 -6" stroke="#3f6a3a" stroke-width="1.6" fill="none"/>' +
    '<rect x="0" y="70" width="96" height="30" fill="#a9b0b8"/><rect x="0" y="68" width="96" height="3" fill="#8a929a"/>' + seat(48, 100, 0.95, '#6a7a5a') + '<rect x="0" y="82" width="96" height="18" fill="#b9c0c8"/>' +
    '<rect x="100" y="80" width="6" height="16" fill="#c2492f"/><rect x="107" y="80" width="6" height="16" fill="#2f5aa0"/><rect x="114" y="80" width="6" height="16" fill="#e8b04a"/>' +
    '<rect x="248" y="60" width="7" height="7" fill="#f3d98a"/><rect x="249" y="68" width="7" height="7" fill="#e98aa6"/>');
  // 중년 귀갓길: 아파트 정문과 경비실 불빛, 주차된 차, 화단, 가로수
  add(S.midlife, tree(20, 96, 9, '#6f9a5a') + tree(330, 96, 10, '#7aa066') + '<rect x="164" y="94" width="50" height="4" fill="#a07a4a"/>' + [168, 177, 186, 195, 204, 211].map((x, i) => '<circle cx="' + x + '" cy="92" r="2.4" fill="' + ['#e98aa6', '#f3d98a', '#c2492f'][i % 3] + '"/>').join('') +
    '<g transform="translate(290 108)"><rect x="-26" y="-12" width="54" height="12" rx="4" fill="#c9ced4"/><path d="M-18 -12 l7 -8 h20 l7 8 z" fill="#c9ced4"/><rect x="-10" y="-18" width="9" height="5" fill="#8fa3b0"/><rect x="2" y="-18" width="9" height="5" fill="#8fa3b0"/><circle cx="-14" cy="0" r="4.4" fill="#2b2622"/><circle cx="16" cy="0" r="4.4" fill="#2b2622"/></g>');
  // 노년 공원: 뒤쪽 정자, 야외 운동 기구, 산책로, 꽃
  add(S.senior, '<g transform="translate(48 0)"><path d="M250 68 l30 -12 l30 12 z" fill="#8a4a3a"/><path d="M252 68 h56" stroke="#5a2e22" stroke-width="2"/><rect x="256" y="68" width="3" height="22" fill="#a0574a"/><rect x="301" y="68" width="3" height="22" fill="#a0574a"/><rect x="254" y="82" width="52" height="3" fill="#a07a4a"/></g>' +
    '<path d="M130 96 V74 H170 V96" fill="none" stroke="#e8b04a" stroke-width="2.4"/><circle cx="140" cy="82" r="5" fill="none" stroke="#3f7aa0" stroke-width="2"/><path d="M160 74 v10 l-6 6 M160 84 l6 6" stroke="#3f7aa0" stroke-width="2" fill="none"/>' +
    [20, 34, 330, 344].map((x, i) => '<circle cx="' + x + '" cy="100" r="2.4" fill="' + ['#f3d98a', '#e98aa6'][i % 2] + '"/><path d="M' + x + ' 102 v4" stroke="#4f8a5b"/>').join(''));
  // 황혼 바다: 등대와 바위, 고깃배, 나무 데크 난간, 갯그령
  add(S.twilight, '<path d="M300 96 q8 -12 22 -10 q14 -2 22 10 z" fill="#6f655c"/><rect x="314" y="56" width="12" height="32" fill="#fffdf8"/><rect x="314" y="64" width="12" height="5" fill="#c2492f"/><rect x="314" y="76" width="12" height="5" fill="#c2492f"/><rect x="312" y="52" width="16" height="4" fill="#3a3f46"/><rect x="316" y="46" width="8" height="6" fill="#f3d98a"/><path d="M314 46 l6 -5 l6 5 z" fill="#c2492f"/>' +
    '<g class="sc-bob"><path d="M206 86 h26 l-4 5 h-18 z" fill="#a0574a"/><rect x="216" y="78" width="1.6" height="8" fill="#5a4a3a"/><path d="M217.6 79 l6 5 h-6 z" fill="#fffdf8"/></g>' +
    '<rect x="0" y="104" width="120" height="3" fill="#a07a4a"/>' + [6, 30, 54, 78, 102].map(x => '<rect x="' + x + '" y="98" width="2.4" height="22" fill="#8a6a4f"/>').join('') + '<rect x="0" y="98" width="120" height="2.4" fill="#8a6a4f"/>' +
    [140, 150, 168, 182].map(x => '<path d="M' + x + ' 118 q-2 -8 -4 -12 M' + x + ' 118 q1 -9 4 -12" stroke="#9aa86a" stroke-width="1" fill="none"/>').join(''));
})();
// v1.39 음악 일터 다듬기 (v0.80 연습실·레슨실·작업실·버스킹): 사람과 움직임은 그대로, 벽 소품은 사람 뒤에, 바닥 소품은 앞에 더한다.
(function () {
  const J = window.GAME_DATA.art.jobScenes;
  const T = (x, y, size, txt, c, w) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="' + (w || 700) + '" font-family="sans-serif" fill="' + c + '">' + txt + '</text>';
  // back: marker 바로 뒤(사람보다 먼저) / front: 밤 덮개 앞, 없으면 맨 끝
  const add = (o, marker, back, front) => {
    let s = o.svg;
    const i = s.indexOf(marker);
    if (i < 0) throw new Error('art marker: ' + marker.slice(0, 40));
    s = s.slice(0, i + marker.length) + back + s.slice(i + marker.length);
    const d = s.indexOf('<rect class="sc-dark"');
    o.svg = d >= 0 ? s.slice(0, d) + front + s.slice(d) : s.replace(/<\/svg>$/, front + '</svg>');
  };
  const guitar = (x, y, c) => '<path d="M' + x + ' ' + y + ' q-9 -2 -9 -10 q0 -6 5 -8 q-3 -6 2 -10 q5 -3 9 2 q5 2 4 8 q4 4 2 10 q-2 8 -13 8 z" fill="' + c + '"/><circle cx="' + (x + 1) + '" cy="' + (y - 12) + '" r="2.4" fill="#2b2622"/><rect x="' + x + '" y="' + (y - 40) + '" width="2.4" height="24" fill="#4a3426"/><rect x="' + (x - 1) + '" y="' + (y - 44) + '" width="4.4" height="5" fill="#2b2622"/>';

  // 연습실: 거울 위 연습실 이름, 거울에 붙인 월말 평가 종이, 바닥 위치 표시, 의자에 앉아 지켜보는 트레이너, 바에 걸린 수건
  add(J.music_trainee, '<line x1="16" y1="66" x2="344" y2="66" stroke="#8a929a" stroke-width="2.5"/>',
    
    '<rect x="150" y="1" width="60" height="8" rx="1.5" fill="#2b2622"/>' + T(180, 7.4, 5.4, 'PRACTICE B', '#f3d98a') +
    '<rect x="40" y="18" width="34" height="22" fill="#fffdf8" transform="rotate(-3 57 29)"/>' + T(57, 27, 4.6, '월말 평가', '#c2492f') + T(57, 35, 6, 'D-3', '#2b2622') + '<rect x="52" y="16" width="10" height="3" fill="#e8d28a" opacity=".9"/>' +
    '<rect x="104" y="64" width="10" height="16" fill="#fffdf8" opacity=".9"/><rect x="104" y="64" width="10" height="3" fill="#e98aa6"/>',
    [130, 180, 230].map(x => '<path d="M' + (x - 4) + ' 116 l8 0 M' + x + ' 113 v6" stroke="#e8d28a" stroke-width="1.6"/>').join('') +
    '<rect x="64" y="104" width="22" height="3" fill="#57524b"/><rect x="66" y="107" width="2" height="9" fill="#57524b"/><rect x="82" y="107" width="2" height="9" fill="#57524b"/>' + seat(75, 104, 0.8, '#57524b') +
    '<rect x="84" y="86" width="9" height="12" fill="#fffdf8" stroke="#8a8078" stroke-width=".6" transform="rotate(-12 88 92)"/>' +
    '<path d="M258 114 q0 -10 9 -10 h6 q8 0 8 10 z" fill="#2f2a3a"/><rect x="263" y="101" width="12" height="4" rx="2" fill="#2f2a3a"/>');

  // 레슨실: 흡음판, 피아노 위 메트로놈, 상장 액자, 창 아래 악보 책장, 벽에 기댄 기타, 화분, 바닥 러그
  add(J.music_lesson, '<rect x="300" y="18" width="40" height="34" fill="#bfdde8" stroke="#fffdf8" stroke-width="3"/>',
    [0, 1, 2].map(i => '<rect x="' + (128 + i * 22) + '" y="10" width="18" height="24" rx="2" fill="#c9b49a"/><path d="M' + (131 + i * 22) + ' 14 v16 M' + (137 + i * 22) + ' 14 v16 M' + (143 + i * 22) + ' 14 v16" stroke="#b5a088" stroke-width="1.4"/>').join('') +
    '<rect x="5" y="16" width="20" height="15" fill="#c9a23a"/><rect x="7" y="18" width="16" height="11" fill="#fffdf8"/><path d="M10 22 h10 M10 25 h7" stroke="#8a8078" stroke-width=".8"/><circle cx="20" cy="26" r="1.6" fill="#c2492f"/>' +
    '<rect x="5" y="36" width="20" height="15" fill="#6f4c33"/><rect x="7" y="38" width="16" height="11" fill="#bfdde8"/><circle cx="15" cy="44" r="3" fill="#e9c9a8"/>' +
    '<rect x="296" y="60" width="48" height="36" fill="#8a6a4f"/><path d="M296 72 h48 M296 84 h48" stroke="#6f5640" stroke-width="1.4"/>' +
    [0, 1, 2].map(r => Array.from({ length: 8 }, (_, i) => '<rect x="' + (298 + i * 5.6) + '" y="' + (62 + r * 12) + '" width="4.4" height="9" fill="' + ['#fffdf8', '#e8d2a8', '#c2492f', '#fffdf8', '#2f5aa0', '#e8d2a8', '#fffdf8', '#3f7a5a'][(i + r * 3) % 8] + '"/>').join('')).join('') +
    guitar(278, 96, '#b5713a') +
    '<path d="M106 50 l3 -12 h4 l3 12 z" fill="#5a3f2a"/><path d="M111 48 l3 -9" stroke="#e8d2a8" stroke-width=".9"/>',
    '<ellipse cx="200" cy="110" rx="56" ry="5" fill="#c2492f" opacity=".35"/>' +
    '<rect x="8" y="90" width="12" height="10" rx="2" fill="#b5654a"/><path d="M14 90 q-8 -10 -2 -18 M14 90 q8 -12 2 -20 M14 90 v-14" stroke="#4f8a5b" stroke-width="2" fill="none"/>');

  // 작곡 작업실: 벽의 기념 음반 액자, 모니터 위 녹음 중 불빛, 기타 스탠드, 오른쪽 작은 소파, 책상 위 머그·포스트잇, 바닥 전선
  add(J.music_composer, '<circle cx="180" cy="50" r="70" fill="#8ad0f3" opacity=".07"/>',
    '<rect x="298" y="16" width="44" height="32" fill="#141c2c" stroke="#c9a23a" stroke-width="2"/><circle cx="314" cy="32" r="10" fill="#e8c45a"/><circle cx="314" cy="32" r="3" fill="#141c2c"/><rect x="328" y="22" width="10" height="20" fill="#fffdf8" opacity=".85"/><path d="M330 26 h6 M330 30 h6 M330 34 h4" stroke="#57524b" stroke-width=".7"/>' +
    '<rect x="164" y="20" width="32" height="10" rx="2" fill="#141c2c"/><circle class="sc-blinkA" cx="170" cy="25" r="2.2" fill="#e04040"/>' + T(184, 27.6, 6, 'REC', '#e04040') +
    '<path d="M24 96 l12 -18 l12 18 M36 78 v-6" stroke="#57524b" stroke-width="1.6" fill="none"/>' + guitar(36, 88, '#c2492f'),
    '<rect x="296" y="78" width="60" height="18" rx="5" fill="#4a3f5a"/><rect x="300" y="72" width="52" height="10" rx="4" fill="#5a4e6c"/><rect x="292" y="76" width="9" height="20" rx="4" fill="#3f3550"/><rect x="306" y="74" width="12" height="8" rx="2" fill="#8a6aa0"/>' +
    '<rect x="232" y="68" width="8" height="8" rx="1" fill="#e8b04a"/><path d="M240 70 q4 0 4 3 q0 3 -4 3" stroke="#e8b04a" stroke-width="1.2" fill="none"/>' +
    '<rect x="122" y="60" width="7" height="7" fill="#f3d98a" transform="rotate(-6 125 63)"/>' +
    '<path d="M92 96 q20 14 60 8 q40 -6 70 10" stroke="#141c2c" stroke-width="1.4" fill="none"/>');

  // 버스킹: 건물 사이 전구 줄, 가로등과 '거리 공연' 안내판, 가로수, 열어 둔 기타 케이스와 동전, 휴대폰으로 찍는 관객
  add(J.music_creator, '<path d="M0 94 h360" stroke="#8a8278" stroke-width="2"/>',
    '<path d="M70 40 q40 18 80 6 q40 -12 76 -6" stroke="#57524b" stroke-width="1" fill="none"/>' + [[82, 46], [100, 50], [118, 51], [136, 49], [156, 44], [176, 40], [196, 38], [214, 39]].map(([x, y], i) => '<circle cx="' + x + '" cy="' + (y + 2) + '" r="2" fill="' + ['#f3d98a', '#f38ad0', '#8ad0f3'][i % 3] + '"/>').join('') +
    '<rect x="306" y="40" width="3" height="54" fill="#4a4f57"/><path d="M307 40 q0 -6 10 -6 h6" stroke="#4a4f57" stroke-width="3" fill="none"/><rect x="318" y="34" width="12" height="5" rx="2" fill="#f3d98a"/>' +
    '<rect x="312" y="62" width="34" height="14" rx="2" fill="#2f5aa0"/>' + T(329, 71.6, 5.6, '거리 공연', '#fffdf8') +
    '<rect x="16" y="76" width="3" height="18" fill="#6f5a46"/><circle cx="17" cy="66" r="13" fill="#6f9a5a"/><circle cx="26" cy="72" r="8" fill="#7aa066"/>',
    '<path d="M158 118 l4 -6 h26 l4 6 z" fill="#2b2622"/><path d="M162 112 h26 v-2 h-26 z" fill="#8a3a2a"/>' + [166, 172, 178, 184].map((x, i) => '<circle cx="' + x + '" cy="' + (114 + (i % 2)) + '" r="1.3" fill="#e8c45a"/>').join('') +
    '<rect x="243" y="80" width="5" height="8" rx="1" fill="#1d232c" transform="rotate(-10 245 84)"/><path d="M238 92 l6 -6" stroke="#e8b04a" stroke-width="2"/>');
})();
// v1.40 저녁 집 다듬기 (v0.77): 사는 곳마다 방에 살림살이를 더한다. room() 뒤에 붙여 사람·아이·반려동물보다 뒤에 그린다.
// 내 집(own)은 전셋집 방을 불러 쓰므로 전셋집에 더한 것도 함께 보인다. 따로 사는 자식 사진 자리(photo)는 비워 둔다.
(function () {
  const wrap = (k, extra) => { const r = HOME_LAYOUT[k].room; HOME_LAYOUT[k].room = v => r(v) + extra; };
  const clock = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="6" fill="#fffdf8" stroke="#6f655c" stroke-width="1.4"/><path d="M' + x + ' ' + y + ' v-4 M' + x + ' ' + y + ' l3 1.5" stroke="#2b2622" stroke-width="1"/>';
  const base = '<rect y="95" width="284" height="3" fill="#000" opacity=".08"/>';

  // 월셋방: 작은 냉장고와 전자레인지, 벽걸이 옷걸이의 옷, 달력, 책상 아래 라면 상자, 콘센트 멀티탭
  wrap('monthly', base +
    '<rect x="4" y="62" width="22" height="36" rx="2" fill="#dfe4e8"/><path d="M4 76 h22" stroke="#b9c0c8"/><rect x="22" y="66" width="1.6" height="6" fill="#8a929a"/><rect x="22" y="80" width="1.6" height="8" fill="#8a929a"/>' +
    '<rect x="5" y="52" width="20" height="10" rx="1.5" fill="#57524b"/><rect x="7" y="54" width="12" height="6" fill="#2b2622"/><circle cx="22" cy="57" r="1" fill="#9fd88a"/>' +
    '<path d="M232 22 h44" stroke="#8a8078" stroke-width="1.6"/>' + [[238, '#3f7a5a'], [252, '#e8b04a'], [266, '#5d6e85']].map(([x, c]) => '<path d="M' + x + ' 22 l-7 5 v18 h14 v-18 z" fill="' + c + '"/>').join('') +
    '<rect x="98" y="20" width="16" height="20" fill="#fffdf8" stroke="#c9b9a4" stroke-width=".6"/><rect x="98" y="20" width="16" height="5" fill="#c2492f"/>' + Array.from({ length: 6 }, (_, i) => '<rect x="' + (100 + (i % 3) * 4.4) + '" y="' + (28 + Math.floor(i / 3) * 5) + '" width="3" height="3" fill="#d9cdb8"/>').join('') +
    '<rect x="44" y="88" width="20" height="10" fill="#c9a26a"/><path d="M44 92 h20" stroke="#a07a4a" stroke-width=".8"/>' +
    '<rect x="150" y="95" width="16" height="3" rx="1" fill="#fffdf8"/><circle cx="154" cy="96.5" r=".7" fill="#e04040"/>');

  // 전셋집·내 집 거실: 벽시계, 그림 액자, 스탠드 에어컨, 소파 옆 협탁과 머그, 쿠션
  wrap('jeonse', base + clock(112, 22) +
    '<rect x="166" y="18" width="30" height="20" fill="#8a6a4f"/><rect x="168" y="20" width="26" height="16" fill="#cfe0e3"/><path d="M168 36 l8 -8 6 5 5 -4 7 7 z" fill="#8fa38a"/><circle cx="188" cy="25" r="2.4" fill="#f3d98a"/>' +
    '<rect x="271" y="60" width="12" height="38" rx="3" fill="#f3f3f0" stroke="#d9d9d4"/><path d="M273 66 h8 M273 70 h8" stroke="#b9c0c8" stroke-width="1"/><circle cx="277" cy="78" r="1.4" fill="#3f8ad0"/>' +
    '<rect x="206" y="82" width="10" height="16" fill="#8a6a4f"/><rect x="204" y="80" width="14" height="3" fill="#6f5640"/><rect x="208" y="74" width="6" height="6" rx="1" fill="#fffdf8"/>' +
    '<rect x="108" y="66" width="16" height="12" rx="4" fill="#e8b04a"/><rect x="180" y="66" width="16" height="12" rx="4" fill="#c2492f" opacity=".8"/>');

  // 부모님 집: 벽걸이 달력, 벽시계, 장식장 위 전기밥솥과 과일 바구니, 선풍기
  wrap('parents', base +
    '<rect x="84" y="14" width="22" height="28" fill="#fffdf8" stroke="#c9b9a4" stroke-width=".6"/><rect x="84" y="14" width="22" height="7" fill="#3f7a5a"/>' + Array.from({ length: 9 }, (_, i) => '<rect x="' + (86 + (i % 3) * 6.4) + '" y="' + (23 + Math.floor(i / 3) * 6) + '" width="4" height="4" fill="#d9cdb8"/>').join('') + '<circle cx="99" cy="31" r="2.6" fill="none" stroke="#c2492f" stroke-width=".8"/>' +
    clock(118, 24) +
    '<rect x="2" y="64" width="16" height="34" fill="#7a5236"/><rect x="4" y="68" width="12" height="12" fill="#9fb3c6" opacity=".6"/><rect x="4" y="84" width="12" height="12" fill="#8a6244"/>' +
    '<rect x="5" y="54" width="10" height="10" rx="3" fill="#fffdf8" stroke="#c9b9a4" stroke-width=".6"/><rect x="7" y="52" width="6" height="3" rx="1" fill="#8a8078"/>' +
    '<rect x="252" y="64" width="16" height="6" rx="2" fill="#a07a4a"/><circle cx="256" cy="62" r="2.6" fill="#e04040"/><circle cx="261" cy="61" r="2.6" fill="#e8b04a"/><circle cx="265" cy="63" r="2.2" fill="#9fd88a"/>' +
    '<rect x="211" y="78" width="2" height="20" fill="#d9d9d4"/><rect x="206" y="97" width="12" height="2" rx="1" fill="#d9d9d4"/><circle cx="212" cy="74" r="7" fill="#bfdde8" stroke="#d9d9d4" stroke-width="1.4"/><circle cx="212" cy="74" r="1.6" fill="#8a929a"/>');
})();
})();
