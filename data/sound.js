// 효과음·배경음 (v0.50). 모두 CC0 음원 — 출처는 assets/audio/CREDITS.txt
// volume 은 0~1 (게임 값). 둘 다 기본 켬 (v0.76, 예전엔 배경음 기본 끔)
window.GAME_DATA.sound = {
  sfx: {
    dice:    { file: 'assets/audio/dice.wav',    volume: 0.5 },
    success: { file: 'assets/audio/success.wav', volume: 0.5 },
    fail:    { file: 'assets/audio/fail.wav',    volume: 0.5 },
    event:   { file: 'assets/audio/event.wav',   volume: 0.4 },
    notice:  { file: 'assets/audio/notice.wav',  volume: 0.3 },
    year:    { file: 'assets/audio/year.wav',    volume: 0.2 },
    ending:  { file: 'assets/audio/ending.wav',  volume: 0.5 }
  },
  bgm: { file: 'assets/audio/bgm.mp3', type: 'audio/mpeg', volume: 0.3, pausedVolume: 0.12 },
  defaults: { sfx: true, bgm: true },
  // 주사위 굴림 연출 (v1.16, 게임 값): 굴리는 시간(ms), 목표치와 차이가 closeMargin 이하면 '아슬아슬' — 더 길게, 천천히 멈춘다.
  // 진동(ms 패턴)은 휴대폰에서 효과음이 켜져 있을 때만
  dice: {
    ms: 900, closeMs: 1900, closeMargin: 2,
    buzz: { nat20: [40, 60, 160], nat1: [220], close: [30, 50, 30], ok: [25] },
    text: { nat20: '✨ 20! 하늘이 도왔다', nat1: '💥 1… 하필 지금', closeOk: '아슬아슬하게 넘었다!', closeNo: '한 끗 차이였다', skip: '눌러서 바로 보기' }
  },
  text: {
    sfxOn: '🔊', sfxOff: '🔇', sfxLabel: '효과음 켜기/끄기',
    bgmOn: '🎵 켬', bgmOff: '🎵 끔', bgmLabel: '배경음 켜기/끄기',
    bgmUnsupported: '이 브라우저는 배경음 파일을 재생하지 못합니다',
    credit: '음원: Kenney 「Interface Sounds」, polosik 「Simple menu/background music loop」 (모두 CC0)'
  }
};
