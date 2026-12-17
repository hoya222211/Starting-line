// 엔딩 공유 카드 (v0.20): 카드에 들어갈 줄을 만드는 부분만 여기 둔다 (그리는 건 ui.js).
(function (root) {
  const LifeSim = root.LifeSim = root.LifeSim || {};
  const fill = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));

  // v1.24: 장면 그림을 그림 파일로 바꿀 때는 페이지 CSS 가 없어 밤 덮개(sc-dark)·불빛(sc-glow)·별·해·달이 다 보였다.
  // 공유 카드에는 낮 장면으로: 그 층들을 감추는 스타일을 그림 안에 넣는다
  // 페이지 CSS(css/style.css)에서 처음에 감춰 두는 장면 층 + 움직임으로만 자리를 잡는 해·달 (tests/share.test.js 가 CSS 와 맞는지 본다)
  const DAY_HIDE = LifeSim.DAY_HIDE = ['sc-homeL', 'sc-stars', 'sc-glow', 'sc-dark', 'sc-num', 'sc-clash', 'sc-blk', 'sc-lit', 'sc-ballday', 'sc-alert', 'sc-note', 'sc-parent', 'sc-plateH', 'sc-leaf', 'sc-pose', 'sc-sunO', 'sc-moonO'];
  LifeSim.dayArt = svg => svg.replace(/^<svg[^>]*>/, m => m + '<style>' + DAY_HIDE.map(c => '.' + c).join(',') + '{display:none}</style>');

  LifeSim.shareCardInfo = function (s, ending, data) {
    const S = data.share;
    const main = data.titles && LifeSim.lifeTitles ? LifeSim.lifeTitles(s, data).main : null;
    const born = LifeSim.buildStartRecord(s, data).lines[0];   // 예: 빠듯한 집 · 여자 · 농어촌에서 태어남
    return {
      born,
      died: fill(S.died, { age: s.age }),
      badge: main ? main.name : '',
      // 계급 칭호면 계급장 그림 (v0.62)
      insignia: main && main.insignia && data.art ? data.art.insignia(main.insignia) : '',
      title: ending.title,
      summary: ending.summary,
      // 큰 사건은 최근 3개까지만 (카드 아래 질문과 겹치지 않게)
      events: (s.milestones || []).filter(m => m.icon !== '🏷️').slice(-3).map(   // v1.24: 칭호 핀은 칭호 줄과 겹쳐서 빼고 큰 사건만
        m => `${m.age}세 ${m.icon} ${m.text}`),
      record: fill(S.record, { locked: s.record.lockedPlanCount, penalty: s.record.wealthPenaltyTotal }),
      ask: S.ask,
      url: S.url,
      text: fill(S.text, { born, age: s.age, title: ending.title })
    };
  };
})(window);
