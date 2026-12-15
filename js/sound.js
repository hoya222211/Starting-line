// 효과음·배경음 (v0.50). 브라우저 Audio 로 재생한다. Node 테스트처럼 Audio 가 없으면 아무것도 하지 않는다.
// 설정(켜기/끄기)은 이 기기에 저장한다. 첫 클릭 전에는 브라우저가 소리를 막으므로 재생 실패는 조용히 넘긴다.
(function (root) {
  const LifeSim = root.LifeSim = root.LifeSim || {};
  const KEY = 'hanbeon.sound';
  const has = typeof root.Audio === 'function';
  let conf = null, bgmEl = null, bgmWanted = false;

  function data() { return root.GAME_DATA && root.GAME_DATA.sound; }
  function load() {
    if (conf) return conf;
    const d = data();
    conf = Object.assign({}, d ? d.defaults : { sfx: true, bgm: false });
    try { Object.assign(conf, JSON.parse(root.localStorage.getItem(KEY)) || {}); } catch (e) { /* 저장된 설정이 없거나 못 읽으면 기본값 */ }
    return conf;
  }
  function store() { try { root.localStorage.setItem(KEY, JSON.stringify(conf)); } catch (e) { /* 저장 못 해도 괜찮다 */ } }

  LifeSim.soundSettings = function () { return Object.assign({}, load()); };

  // 배경음 파일을 이 브라우저가 재생할 수 있는지 (아주 오래된 브라우저 대비)
  LifeSim.bgmSupported = function () {
    const d = data();
    if (!has || !d) return false;
    try { return !!new root.Audio().canPlayType(d.bgm.type); } catch (e) { return false; }
  };

  // 효과음 한 번
  LifeSim.sfx = function (name) {
    const d = data();
    if (!has || !d || !load().sfx || !d.sfx[name]) return;
    try {
      const a = new root.Audio(d.sfx[name].file);
      a.volume = d.sfx[name].volume;
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) { /* 소리가 안 나도 게임은 계속 */ }
  };

  // 휴대폰 진동 (v1.16). 효과음을 꺼 두었거나 진동을 못 하는 기기면 아무것도 하지 않는다
  LifeSim.buzz = function (pattern) {
    if (!pattern || !load().sfx || !root.navigator || typeof root.navigator.vibrate !== 'function') return;
    try { root.navigator.vibrate(pattern); } catch (e) { /* 진동이 안 돼도 게임은 계속 */ }
  };

  function bgm() {
    const d = data();
    if (!bgmEl && has && d) { bgmEl = new root.Audio(d.bgm.file); bgmEl.loop = true; bgmEl.volume = d.bgm.volume; }
    return bgmEl;
  }
  // 게임 화면에서 배경음을 틀거나 멈춘다 (설정이 꺼져 있으면 틀지 않는다)
  LifeSim.bgmPlay = function (on) {
    bgmWanted = !!on;
    if (!LifeSim.bgmSupported()) return;
    const a = bgm();
    if (bgmWanted && load().bgm) { const p = a.play(); if (p && p.catch) p.catch(() => {}); } else a.pause();
  };
  // ⏸ 멈춤이면 소리를 줄인다
  LifeSim.bgmQuiet = function (quiet) {
    const d = data();
    if (bgmEl && d) bgmEl.volume = quiet ? d.bgm.pausedVolume : d.bgm.volume;
  };

  LifeSim.toggleSound = function (kind) {
    load()[kind] = !conf[kind];
    store();
    if (kind === 'bgm') LifeSim.bgmPlay(bgmWanted);
    return conf[kind];
  };
})(typeof window !== 'undefined' ? window : globalThis);
