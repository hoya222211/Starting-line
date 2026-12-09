// 생애 시기 그림 (v0.52). 직접 그린 SVG — 저작권 걱정 없음, 장면 하나 몇 KB.
// 사람은 얼굴 없는 둥근 실루엣으로만 그린다 (성별·외모를 정하지 않는다).
// 새 그림은 periods 에 시기 id 로 더하면 된다. alt 는 화면 읽기용 설명.
(function () {
  // 서 있는 사람: 발끝 (x, y), 크기 s, 옷 색 c
  function fig(x, y, s, c, head) {
    head = head || '#e9c9a8';
    const k = v => (v * s).toFixed(1);
    return `<g><circle cx="${x}" cy="${y - 44 * s}" r="${k(7)}" fill="${head}"/>` +
      `<path d="M${x - 9 * s} ${y - 32 * s} Q${x} ${y - 38 * s} ${x + 9 * s} ${y - 32 * s} L${x + 7 * s} ${y - 14 * s} L${x - 7 * s} ${y - 14 * s} Z" fill="${c}"/>` +
      `<rect x="${x - 6 * s}" y="${y - 14 * s}" width="${k(5)}" height="${k(14)}" rx="${k(2)}" fill="#4a4038"/>` +
      `<rect x="${x + 1 * s}" y="${y - 14 * s}" width="${k(5)}" height="${k(14)}" rx="${k(2)}" fill="#4a4038"/></g>`;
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
    text: { toggle: '🖼️', toggleLabel: '그림 창 접기/펴기' },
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
})();
