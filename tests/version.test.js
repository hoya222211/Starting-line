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

test('검색엔진이 읽는 index.html 원본에 읽을거리 링크가 모두 있다', () => {
  const { GAME_DATA: D } = require('./load').load();
  const html = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
  for (const [, href] of D.intro.guides.items) assert.ok(html.includes('href="' + href + '"'), href);
});

test('모든 페이지에 링크 미리보기 그림과 제목이 있다 (v1.68)', () => {
  const root = path.join(__dirname, '..');
  const png = fs.readFileSync(path.join(root, 'assets/images/og.png'));
  assert.strictEqual([png.readUInt32BE(16), png.readUInt32BE(20)].join(), '1200,630');
  for (const f of fs.readdirSync(root).filter(x => x.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(root, f), 'utf8');
    assert.ok(html.includes('content="https://hoya222211.github.io/Starting-line/assets/images/og.png"') && html.includes('property="og:title"'), f);
  }
});
