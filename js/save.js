// 자동 저장, 이어하기, 엔딩 도감 (localStorage)
// 저장이 안 되는 환경(개인정보 보호 모드, 용량 초과)에서도 게임은 계속돼야 하므로 모든 접근을 try/catch 한다.
(function (root) {
  const LifeSim = root.LifeSim;
  const SAVE_KEY = 'hanbeon.save.v1';
  const COLLECTION_KEY = 'hanbeon.collection.v1';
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
})(window);
