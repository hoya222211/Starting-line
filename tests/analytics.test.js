// 방문 통계 (v0.75): 실제 사이트에서만, 빼 달라고 한 브라우저는 세지 않는다
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const code = fs.readFileSync(path.join(ROOT, 'js/analytics.js'), 'utf8');

function open(hostname, search, store, broken) {
  const added = [], alerts = [];
  const guard = f => (...a) => { if (broken) throw new Error('막힘'); return f(...a); };
  const w = {
    location: { hostname, search }, alert: m => alerts.push(m),
    localStorage: { getItem: guard(k => store[k] || null), setItem: guard((k, v) => { store[k] = v; }), removeItem: guard(k => { delete store[k]; }) },
    document: { createElement: () => ({}), head: { append: s => added.push(s.src) } }
  };
  vm.runInNewContext(code, { window: w, Date });
  return { added, alerts };
}
const LIVE = 'hoya222211.github.io';

test('실제 사이트에서만 센다', () => {
  assert.strictEqual(open(LIVE, '', {}).added.length, 1);
  assert.strictEqual(open('localhost', '', {}).added.length, 0);
  assert.strictEqual(open('127.0.0.1', '', {}).added.length, 0);
});
test('nocount=1 이면 그 브라우저는 계속 빠지고, 0 이면 다시 센다', () => {
  const store = {};
  const off = open(LIVE, '?nocount=1', store);
  assert.deepStrictEqual([off.added.length, off.alerts.length], [0, 1]);
  assert.strictEqual(open(LIVE, '', store).added.length, 0);
  assert.strictEqual(open(LIVE, '?nocount=0', store).added.length, 1);
  assert.strictEqual(open(LIVE, '', store).added.length, 1);
});
test('저장소가 막힌 브라우저에서도 멈추지 않는다', () => {
  assert.strictEqual(open(LIVE, '', {}, true).added.length, 1);
});
test('모든 페이지에 붙어 있다', () => {
  for (const f of ['index.html', 'about.html', 'contact.html', 'privacy.html']) {
    assert.match(fs.readFileSync(path.join(ROOT, f), 'utf8'), /<script defer src="js\/analytics\.js/, f);
  }
});
