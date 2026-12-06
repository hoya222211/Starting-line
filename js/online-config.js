// 온라인 기능 설정 (기획서 3-9, v0.14). Firebase 실시간 데이터베이스 주소.
// 이 값은 사이트에 공개돼도 된다 (누가 무엇을 쓸 수 있는지는 database.rules.json 보안 규칙이 정한다).
// null 로 두면 온라인 기능을 끄고 게임만 돌아간다.
window.ONLINE_CONFIG = {
  databaseURL: 'https://starting-line-21e4d-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'starting-line-21e4d'
};
