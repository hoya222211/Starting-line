// 엔딩 공유 카드 (v0.20): 카드에 들어갈 줄을 만드는 부분만 여기 둔다 (그리는 건 ui.js).
(function (root) {
  const LifeSim = root.LifeSim = root.LifeSim || {};
  const fill = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));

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
      events: (s.milestones || []).slice(-3).map(m => `${m.age}세 ${m.icon} ${m.text}`),
      record: fill(S.record, { locked: s.record.lockedPlanCount, penalty: s.record.wealthPenaltyTotal }),
      ask: S.ask,
      url: S.url,
      text: fill(S.text, { born, age: s.age, title: ending.title })
    };
  };
})(window);
