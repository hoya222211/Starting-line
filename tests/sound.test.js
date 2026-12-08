// 효과음·배경음 (v0.50): Audio 가 없는 곳(Node)에서도 게임이 멈추지 않고, 데이터의 파일이 실제로 있다
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { load } = require('./load');

test('Audio 가 없으면 소리 함수는 조용히 아무것도 하지 않는다', () => {
  const { LifeSim } = load();
  assert.doesNotThrow(() => { LifeSim.sfx('dice'); LifeSim.bgmPlay(true); LifeSim.bgmQuiet(true); });
  assert.strictEqual(LifeSim.bgmSupported(), false);
});

test('소리 데이터의 파일이 모두 있다', () => {
  const { GAME_DATA } = load();
  const S = GAME_DATA.sound;
  for (const f of Object.values(S.sfx).map(x => x.file).concat(S.bgm.file)) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', f)), f);
  }
});
