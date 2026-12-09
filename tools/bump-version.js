// 배포할 때 index.html 의 css·js 주소 뒤 버전 번호(?v=)를 바꾼다 (v0.73).
// 브라우저가 예전 파일을 10분 동안 들고 있는 것(GitHub Pages 캐시)을 피하려고, 주소가 바뀌면 새 파일을 받게 한다.
// 쓰는 법: node tools/bump-version.js 0.73
const fs = require('fs');
const path = require('path');
const v = process.argv[2];
if (!/^\d+\.\d+$/.test(v || '')) { console.error('버전을 0.73 처럼 적어 주세요'); process.exit(1); }
const f = path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(f, 'utf8');
// 이 사이트 안의 css·js 파일만 (http 로 시작하는 바깥 주소는 건드리지 않는다)
const out = html.replace(/((?:src|href)=")((?:css|js|data)\/[^"?]+\.(?:js|css))(?:\?v=[^"]*)?"/g, (m, a, p) => a + p + '?v=' + v + '"');
fs.writeFileSync(f, out);
console.log('index.html 버전 → ' + v + ' (' + (out.match(/\?v=/g) || []).length + '개)');
