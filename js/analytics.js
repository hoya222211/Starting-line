// 방문 통계 (v0.75): Google 애널리틱스. 실제 사이트에서만 센다 (내 컴퓨터에서 여는 테스트는 빠진다).
// 주소 뒤에 ?nocount=1 을 붙여 한 번 열면 그 브라우저는 세지 않고, ?nocount=0 이면 다시 센다.
(function (w) {
  const ID = 'G-ZW1TZJ619Q';
  const HOST = 'hoya222211.github.io';   // 개인 도메인으로 옮기면 여기도 바꾼다
  const KEY = 'hanbeon.nocount';
  if (w.location.hostname !== HOST) return;
  const ask = (/[?&]nocount=([01])(?:&|$)/.exec(w.location.search) || [])[1];
  let skip = ask === '1';
  try {
    if (ask === '1') w.localStorage.setItem(KEY, '1');
    if (ask === '0') w.localStorage.removeItem(KEY);
    skip = w.localStorage.getItem(KEY) === '1';
    if (ask) w.alert(skip ? '이 브라우저는 이제 방문자 수에 세지 않습니다.' : '이 브라우저를 다시 방문자 수에 셉니다.');
  } catch (e) {
    if (ask) w.alert('이 브라우저에는 설정을 저장할 수 없습니다.');   // 사생활 보호 모드 등
  }
  if (skip) return;
  w.dataLayer = w.dataLayer || [];
  function gtag() { w.dataLayer.push(arguments); }
  gtag('js', new Date());
  // 방문 수만 본다: 광고용 신호는 끈다
  gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = w.document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  w.document.head.append(s);
})(window);
