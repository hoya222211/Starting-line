// 배포 캐시 (v0.73): index.html 의 css·js 는 모두 같은 버전 번호를 단다
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

test('index.html 의 css·js 주소에 같은 ?v= 버전', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="((?:css|js|data)\/[^"]+)"/g)].map(m => m[1]);
  assert.ok(refs.length > 50);
  const vs = new Set(refs.map(r => (r.match(/\?v=([\d.]+)$/) || [])[1]));
  assert.ok(!vs.has(undefined), '버전 없는 주소: ' + refs.filter(r => !/\?v=/.test(r)).join(', '));
  assert.strictEqual(vs.size, 1, '버전이 섞여 있다: ' + [...vs].join(', '));
});
