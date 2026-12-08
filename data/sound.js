// 효과음·배경음 (v0.50). 모두 CC0 음원 — 출처는 assets/audio/CREDITS.txt
// volume 은 0~1 (게임 값). 효과음은 기본 켬, 배경음은 기본 끔 (대중교통에서 갑자기 음악이 나오지 않게)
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
  bgm: { file: 'assets/audio/bgm.ogg', type: 'audio/ogg', volume: 0.3, pausedVolume: 0.12 },
  defaults: { sfx: true, bgm: false },
  text: {
    sfxOn: '🔊', sfxOff: '🔇', sfxLabel: '효과음 켜기/끄기',
    bgmOn: '🎵 켬', bgmOff: '🎵 끔', bgmLabel: '배경음 켜기/끄기',
    bgmUnsupported: '이 브라우저는 배경음 파일(ogg)을 재생하지 못합니다',
    credit: '음원: Kenney 「Interface Sounds」, polosik 「Simple menu/background music loop」 (모두 CC0)'
  }
};
