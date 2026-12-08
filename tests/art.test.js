// 생애 시기 그림 (v0.52): 모든 시기에 그림과 화면 읽기용 설명이 있다
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

test('시기마다 그림(svg)과 설명(alt)이 있다', () => {
  const { LifeSim, GAME_DATA } = load();
  for (const p of LifeSim.PERIODS) {
    const a = GAME_DATA.art.periods[p.id];
    assert.ok(a && a.svg.startsWith('<svg') && a.svg.endsWith('</svg>'), p.id);
    assert.ok(a.alt.length > 5, p.id);
  }
});
