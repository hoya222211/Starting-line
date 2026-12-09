// 온라인 기능 (기획서 3-9, v0.14): 지금 접속한 사람 수, 다른 사람들의 실제 인생, 출발선별 재산 탑3.
// Firebase SDK 는 설정이 있을 때만 그때 불러온다 → 오프라인·설정 없음이면 아무 것도 하지 않고 게임은 그대로.
(function (root) {
  const LifeSim = root.LifeSim;
  const SDK = 'https://www.gstatic.com/firebasejs/13.4.0/';
  const WEALTHS = ['rich', 'normal', 'poor'];
  const TIMEOUT = 8000;   // 서버가 대답이 없으면 이 시간 뒤 포기 (once() 는 연결될 때까지 기다리기 때문)
  let dbPromise = null;

  LifeSim.onlineEnabled = function () { return !!(root.ONLINE_CONFIG && root.document); };

  function loadScript(src) {
    return new Promise((ok, fail) => {
      const s = root.document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = fail;
      root.document.head.append(s);
    });
  }
  function withTimeout(p) {
    return Promise.race([p, new Promise((_, fail) => setTimeout(() => fail(new Error('timeout')), TIMEOUT))]);
  }
  function db() {
    if (!LifeSim.onlineEnabled()) return Promise.reject(new Error('off'));
    if (!dbPromise) {
      dbPromise = loadScript(SDK + 'firebase-app-compat.js')
        .then(() => loadScript(SDK + 'firebase-database-compat.js'))
        .then(() => { root.firebase.initializeApp(root.ONLINE_CONFIG); return root.firebase.database(); });
      dbPromise.catch(() => {});
    }
    return dbPromise;
  }

  // 한 판이 끝났을 때 올리는 익명 요약: 성별·지역·태어난 형편·사망 나이·엔딩·최종 재산(순자산, 만원)
  LifeSim.lifeSummary = function (s, endingId) {
    return { w: s.birth.wealth, g: s.birth.gender, r: s.birth.region, a: s.age, e: endingId, n: Math.round(LifeSim.netWorth(s)) };
  };

  // 페이지를 연 동안 online/ 아래에 내 자리를 하나 둔다. 창을 닫으면 서버가 지운다.
  let joined = false;
  LifeSim.onlineJoin = function () {
    if (joined || !LifeSim.onlineEnabled()) return;
    joined = true;
    db().then(d => {
      const me = d.ref('online').push();
      d.ref('.info/connected').on('value', snap => {
        if (snap.val() === true) { me.onDisconnect().remove(); me.set(true); }
      });
    }).catch(() => {});
  };

  LifeSim.onlineCount = function () {
    return withTimeout(db().then(d => d.ref('online').once('value')).then(snap => snap.numChildren()));
  };

  LifeSim.onlinePostLife = function (sum) {
    const rec = { g: sum.g, r: sum.r, a: sum.a, e: sum.e, n: sum.n };
    return withTimeout(db().then(d => {
      rec.t = root.firebase.database.ServerValue.TIMESTAMP;
      return d.ref('lives/' + sum.w).push(rec);
    }));
  };

  function list(d, w, key, k) {
    return d.ref('lives/' + w).orderByChild(key).limitToLast(k).once('value').then(snap => {
      const a = [];
      snap.forEach(c => { a.push(Object.assign({ w }, c.val())); });
      return a.reverse();   // 큰 값(재산·최근)부터
    });
  }
  // 오늘(한국 시간) 0시의 시각 (ms). 탑3는 매일 0시에 새로 시작한다 (v0.72)
  LifeSim.kstDayStart = function (now) {
    const KST = 9 * 3600 * 1000, DAY = 24 * 3600 * 1000;
    return Math.floor((now + KST) / DAY) * DAY - KST;
  };
  // 출발선별 재산 탑3 (오늘 끝난 인생만): [{ wealth, list: [...] }]
  // shortcut: 오늘 기록을 모두 받아 재산순으로 고른다 — 하루에 수천 판이 넘으면 날짜별 경로(lives/날짜)로 나눈다
  LifeSim.onlineTop = function (k) {
    const from = LifeSim.kstDayStart(Date.now());
    return withTimeout(db().then(d => Promise.all(WEALTHS.map(w =>
      d.ref('lives/' + w).orderByChild('t').startAt(from).once('value').then(snap => {
        const a = [];
        snap.forEach(c => { a.push(Object.assign({ w }, c.val())); });
        return { wealth: w, list: a.sort((x, y) => y.n - x.n).slice(0, k) };
      })))));
  };
  // 최근에 끝난 인생 k 개 (세 형편을 합쳐 최근 순)
  LifeSim.onlineRecent = function (k) {
    return withTimeout(db().then(d => Promise.all(WEALTHS.map(w => list(d, w, 't', k)))))
      .then(all => [].concat(...all).sort((a, b) => b.t - a.t).slice(0, k));
  };
  // 의견 보내기 (v0.31): 버그 제보·업데이트 의견. 보안 규칙상 쓰기만 되고 읽기는 Firebase 콘솔(기획자)만 된다.
  // 보낼 수 있는 모양으로 만든다. 맞지 않으면 null (규칙 database.rules.json feedback 과 같은 기준)
  LifeSim.FEEDBACK_KINDS = ['bug', 'idea', 'etc'];
  LifeSim.FEEDBACK_LEN = { min: 5, max: 1000 };
  LifeSim.FEEDBACK_GAP = 60 * 1000;   // 같은 기기에서 1분에 한 번
  LifeSim.feedbackRecord = function (kind, text, age, mobile) {
    const m = String(text || '').trim();
    if (!LifeSim.FEEDBACK_KINDS.includes(kind) || m.length < LifeSim.FEEDBACK_LEN.min || m.length > LifeSim.FEEDBACK_LEN.max) return null;
    const rec = { k: kind, m, d: mobile ? 'mobile' : 'pc' };
    if (Number.isInteger(age) && age >= 0 && age <= 120) rec.a = age;
    return rec;
  };
  LifeSim.onlineSendFeedback = function (rec) {
    return withTimeout(db().then(d => {
      rec = Object.assign({}, rec, { t: root.firebase.database.ServerValue.TIMESTAMP });
      return d.ref('feedback').push(rec);
    }));
  };
})(window);
