// Node 테스트에서 브라우저와 같은 순서로 스크립트를 불러오는 도우미.
// 순서는 index.html 의 <script src> 를 그대로 읽는다 (ui.js 제외).
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');

function scriptList() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const re = /<script\s+src="([^"]+)"/g;
  const out = [];
  let m;
  while ((m = re.exec(html))) {
    const src = m[1].split('?')[0];   // 주소 뒤 버전 번호(?v=)는 뗀다
    if (!src.endsWith('ui.js')) out.push(src);
  }
  return out;
}

// 매번 새 컨텍스트에서 불러와 테스트끼리 데이터를 공유하지 않게 한다.
function load() {
  const ctx = { console, Math, JSON, Date };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const src of scriptList()) {
    const code = fs.readFileSync(path.join(ROOT, src), 'utf8');
    vm.runInContext(code, ctx, { filename: src });
  }
  return { LifeSim: ctx.LifeSim, GAME_DATA: ctx.GAME_DATA };
}

module.exports = { load };
