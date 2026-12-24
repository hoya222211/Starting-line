// 링크 미리보기 그림(1200×630)을 게임 그림으로 만든다: node tools/og-image.js  → assets/images/og.png
// 붉은 출발선 하나에서 서로 다른 인생 셋이 레인처럼 뻗는다. 윈도우의 Edge 를 화면 없이 쓴다.
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const { load } = require('../tests/load');
const { LifeSim, GAME_DATA: D } = load();
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const LANES = ['music', 'sv_store', 'co_office'];
const lane = k => {
  const a = D.art.jobScenes[k], svg = LifeSim.dayArt((a.stages ? a.stages[a.stages.length - 1] : a).svg);
  // 장면마다 <style>이 있으니 서로 섞이지 않게 그림 파일로 넣는다
  return `<img src="data:image/svg+xml;base64,${Buffer.from(svg.includes('xmlns=') ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')).toString('base64')}">`;
};
const html = `<!DOCTYPE html><meta charset="UTF-8"><style>
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css');
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:#f6f1e7;color:#2b2622;font-family:Pretendard,'Malgun Gothic',sans-serif;word-break:keep-all}
.t{position:absolute;left:64px;top:0;height:630px;width:470px;display:flex;flex-direction:column;justify-content:center}
h1{font-size:136px;font-weight:800;letter-spacing:-.05em;line-height:1}
.s{font-size:35px;font-weight:600;margin-top:22px;letter-spacing:-.02em}
.d{font-size:29px;line-height:1.5;margin-top:40px;color:#6f655c}.d b{display:inline-block;margin-top:22px;color:#c2492f;font-weight:700}
.line{position:absolute;left:546px;top:0;width:14px;height:630px;background:#c2492f}
.l{position:absolute;left:560px;top:0;width:640px;height:630px;display:grid;grid-template-rows:repeat(3,1fr);gap:6px;background:#f6f1e7}
.l img{width:640px;height:206px;object-fit:cover;display:block}
</style><div class="t"><h1>출발선</h1><p class="s">대한민국에서 태어난다는 것</p><p class="d">어디서 태어날지는 고를 수 없다.<br>그다음은 선택과 주사위.<br><b>무료 인생 시뮬레이션 웹게임</b></p></div>
<div class="line"></div><div class="l">${LANES.map(lane).join('')}</div>`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'og-')), page = path.join(dir, 'og.html'), out = path.join(__dirname, '..', 'assets', 'images', 'og.png');
fs.writeFileSync(page, html);
execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1200,630', '--virtual-time-budget=6000', `--user-data-dir=${path.join(dir, 'p')}`, `--screenshot=${out}`, 'file:///' + page.replace(/\\/g, '/')], { stdio: 'ignore' });
const png = fs.readFileSync(out);
console.log(`${png.readUInt32BE(16)}×${png.readUInt32BE(20)}, ${Math.round(png.length / 1024)}KB`);
