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

test('인생 창 장면: 나이 단계는 나이 순서이고, 시기 끝 나이까지 덮는다', () => {
  const { LifeSim, GAME_DATA } = load();
  for (const [id, sc] of Object.entries(GAME_DATA.art.scenes)) {
    const p = LifeSim.PERIODS.find(x => x.id === id);
    assert.ok(p, id);
    const stages = sc.stages || [{ to: p.to, ...sc }];
    stages.forEach((st, i) => {
      assert.ok(st.svg.startsWith('<svg') && st.alt, `${id} ${i}`);
      if (i) assert.ok(st.to > stages[i - 1].to, `${id} 순서`);
    });
    assert.strictEqual(stages[stages.length - 1].to, p.to, `${id} 끝 나이`);
  }
});
