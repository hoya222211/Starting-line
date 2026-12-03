// 게임 콘텐츠 데이터를 담는 전역 객체. 다른 data/*.js 파일이 여기에 push 한다.
window.GAME_DATA = {
  stats: {},
  birth: {},
  plans: [],
  checks: [],
  events: [],
  endings: [],
  // 화면에 보이는 스탯 이름
  statLabels: {
    study: '학업', health: '체력', sense: '감성', reflex: '반응', social: '사회성',
    mental: '멘탈', bond: '관계', money: '자산', fame: '명성'
  }
};
