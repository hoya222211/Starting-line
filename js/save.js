// 자동 저장, 이어하기, 엔딩 도감 (localStorage)
// 저장이 안 되는 환경(개인정보 보호 모드, 용량 초과)에서도 게임은 계속돼야 하므로 모든 접근을 try/catch 한다.
(function (root) {
  const LifeSim = root.LifeSim;
  const SAVE_KEY = 'hanbeon.save.v1';
  const COLLECTION_KEY = 'hanbeon.collection.v1';
  const LIVES_KEY = 'hanbeon.lives.v1';
  const TITLES_KEY = 'hanbeon.titles.v1';
  const RECENT_EVENTS_KEY = 'hanbeon.recentEvents.v1';
  const RECENT_LIVES = 3;   // v0.99: 최근 몇 판의 이벤트를 기억할지
  const MAX_LIVES = 20;   // 첫 화면 '나의 지난 인생'에 남기는 최근 기록 수
  const VERSION = LifeSim.SAVE_VERSION;   // core.js 한 곳에서 관리

  function defaultStorage() {
    try { return root.localStorage || null; } catch (e) { return null; }
  }
  function safe(fn, fallback) {
    try { return fn(); } catch (e) { return fallback; }
  }

  LifeSim.saveGame = function (state, storage) {
    const st = storage || defaultStorage();
    if (!st) return false;
    return safe(() => { st.setItem(SAVE_KEY, JSON.stringify(state)); return true; }, false);
  };

  LifeSim.clearSave = function (storage) {
    const st = storage || defaultStorage();
    if (st) safe(() => st.removeItem(SAVE_KEY));
  };

  LifeSim.loadGame = function (storage) {
    const st = storage || defaultStorage();
    if (!st) return null;
    const raw = safe(() => st.getItem(SAVE_KEY), null);
    if (!raw) return null;
    const parsed = safe(() => JSON.parse(raw), null);
    if (!parsed || parsed.version !== VERSION) {
      LifeSim.clearSave(st);   // 예전 버전·깨진 저장본은 버린다
      return null;
    }
    return parsed;
  };

  LifeSim.loadCollection = function (storage) {
    const st = storage || defaultStorage();
    if (!st) return {};
    const raw = safe(() => st.getItem(COLLECTION_KEY), null);
    const parsed = raw ? safe(() => JSON.parse(raw), null) : null;
    return parsed && typeof parsed === 'object' ? parsed : {};
  };

  LifeSim.recordEnding = function (endingId, age, storage) {
    const st = storage || defaultStorage();
    if (!st) return;
    const c = LifeSim.loadCollection(st);
    const prev = c[endingId] || { count: 0, bestAge: 0 };
    c[endingId] = { count: prev.count + 1, bestAge: Math.max(prev.bestAge, age) };
    safe(() => st.setItem(COLLECTION_KEY, JSON.stringify(c)));
  };

  // 얻은 칭호 모음 (v0.23): { 칭호 id: 얻은 횟수 }
  LifeSim.loadTitles = function (storage) {
    const st = storage || defaultStorage();
    const raw = st ? safe(() => st.getItem(TITLES_KEY), null) : null;
    return safe(() => JSON.parse(raw), null) || {};
  };
  LifeSim.recordTitles = function (ids, storage) {
    const st = storage || defaultStorage();
    if (!st) return;
    const c = LifeSim.loadTitles(st);
    ids.forEach(id => { c[id] = (c[id] || 0) + 1; });
    safe(() => st.setItem(TITLES_KEY, JSON.stringify(c)));
  };

  // 나의 지난 인생 (v0.13): { lives: [최근 순 최대 20개], total: 지금까지 끝낸 인생 수 }
  LifeSim.loadLives = function (storage) {
    const st = storage || defaultStorage();
    const raw = st ? safe(() => st.getItem(LIVES_KEY), null) : null;
    const parsed = raw ? safe(() => JSON.parse(raw), null) : null;
    return parsed && Array.isArray(parsed.lives) ? parsed : { lives: [], total: 0 };
  };

  // v0.99: 최근 인생들에서 본 이벤트 — 다음 판에서 덜 나오게 (매판 같은 장면 줄이기)
  LifeSim.loadRecentEvents = function (storage) {
    const st = storage || defaultStorage();
    const raw = st ? safe(() => st.getItem(RECENT_EVENTS_KEY), null) : null;
    const lives = (raw && safe(() => JSON.parse(raw), null)) || [];
    return Array.isArray(lives) ? [...new Set([].concat(...lives.filter(Array.isArray)))] : [];
  };
  LifeSim.recordRecentEvents = function (ids, storage) {
    const st = storage || defaultStorage();
    if (!st) return;
    const raw = safe(() => st.getItem(RECENT_EVENTS_KEY), null);
    const lives = (raw && safe(() => JSON.parse(raw), null)) || [];
    const next = [ids.slice()].concat(Array.isArray(lives) ? lives : []).slice(0, RECENT_LIVES);
    safe(() => st.setItem(RECENT_EVENTS_KEY, JSON.stringify(next)));
  };

  LifeSim.recordLife = function (entry, storage) {
    const st = storage || defaultStorage();
    if (!st) return;
    const L = LifeSim.loadLives(st);
    L.lives = [entry].concat(L.lives).slice(0, MAX_LIVES);
    L.total = (L.total || 0) + 1;
    safe(() => st.setItem(LIVES_KEY, JSON.stringify(L)));
  };
})(window);
