// 공통 도구: 네임스페이스, 범위 고정, 시드 고정 난수
(function (root) {
  const LifeSim = (root.LifeSim = root.LifeSim || {});

  // 값을 min~max 사이로 고정한다
  LifeSim.clamp = function (n, min, max) {
    return Math.min(max, Math.max(min, n));
  };

  // 만원 단위 금액을 읽기 쉽게: 149789 → "14억 9,789만원", 30000 → "3억원", -1200 → "-1,200만원"
  LifeSim.won = function (n) {
    n = Math.round(Number(n) || 0);
    const sign = n < 0 ? '-' : '';
    n = Math.abs(n);
    const eok = Math.floor(n / 10000), man = n % 10000;
    const f = v => v.toLocaleString('ko-KR');
    if (!eok) return `${sign}${f(man)}만원`;
    return `${sign}${f(eok)}억${man ? ' ' + f(man) + '만' : ''}원`;
  };

  // 한 줄 안의 스탯 변화를 정리한다 (v0.26): 같은 스탯은 합치고(체력 +2 체력 -1 → 체력 +1), 0 이 되면 지우고,
  // 흩어진 스탯은 처음 나온 자리에 쉼표로 모은다. 자산(만원)은 건드리지 않는다.
  LifeSim.tidyStats = function (text, data) {
    const labels = Object.entries((data || root.GAME_DATA).statLabels).filter(([k]) => k !== 'money').map(([, v]) => v);
    // 스탯 이름 + 정수 (뒤에 숫자·",숫자"·"만"이 오면 금액이라 건너뛴다)
    const tok = new RegExp(String.raw`(?<=^|[\s,])(` + labels.join('|') + String.raw`) ([+-]\d+)(?!\d|,\d|만)`, 'g');
    const sum = new Map();
    const marked = text.replace(tok, (m, label, v) => { sum.set(label, (sum.get(label) || 0) + Number(v)); return '\u0000'; });
    const fix = t => t.replace(/\.,\s*/g, '. ').replace(/\s{2,}/g, ' ').trim();
    if (!sum.size) return fix(text);
    const group = [...sum].filter(([, v]) => v).map(([l, v]) => `${l} ${v > 0 ? '+' : ''}${v}`).join(', ');
    let first = true;
    const out = marked.replace(/([\s,]*)\u0000(?:[\s,]*\u0000)*([\s,]*)/g, (run, lead, tail, at) => {
      const end = at + run.length >= marked.length;
      const pre = at > 0 && lead.includes(',') ? ', ' : ' ';   // 앞이 쉼표 목록이면 쉼표를 지킨다
      const sep = end ? '' : (tail.includes(',') ? ', ' : ' ');
      if (first) { first = false; return group ? `${pre}${group}${sep}` : (end ? '' : pre); }
      return end ? '' : (lead.includes(',') || tail.includes(',') ? ', ' : ' ');
    });
    return fix(out);
  };

  // 저장 형식 버전. 상태 구조가 바뀌면 올린다 (예전 저장본은 이어하기 없이 새로 시작)
  LifeSim.SAVE_VERSION = 2;

  // 0~100 범위로 고정하는 스탯 목록 (money 는 제외: 음수 가능)
  LifeSim.BOUNDED_STATS = ['study', 'health', 'sense', 'reflex', 'social', 'mental', 'bond', 'fame'];

  // 시드 고정 난수 (mulberry32). 같은 시드면 같은 인생이 나온다.
  LifeSim.createRng = function (seed) {
    let s = seed >>> 0;
    function next() {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return {
      next,
      // min~max 정수 (양 끝 포함)
      int(min, max) {
        return min + Math.floor(next() * (max - min + 1));
      },
      pick(arr) {
        return arr[Math.floor(next() * arr.length)];
      },
      // 가중치 추첨. 가중치 합이 0이면 null
      weighted(items, weightOf) {
        let total = 0;
        for (const it of items) total += Math.max(0, weightOf(it));
        if (total <= 0) return null;
        let r = next() * total;
        for (const it of items) {
          const w = Math.max(0, weightOf(it));
          if (r < w) return it;
          r -= w;
        }
        return items[items.length - 1];
      }
    };
  };
})(window);
