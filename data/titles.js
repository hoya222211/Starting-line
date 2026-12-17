// 칭호 (v0.23). 한 판이 끝나면 조건에 맞는 칭호 중 등급(rank)이 가장 높은 것이 대표 칭호, 다음 3개가 배지가 된다.
// condition 은 이벤트·엔딩과 같은 조건 형식이다 (money 는 순자산, age 는 생을 마친 나이).
// 등급: 5 전설 · 4 희귀 · 3 특별 · 2 보통 · 1 흔함. 등급과 조건은 모두 게임 값이다.
// 존엄 원칙: 가난·실패를 놀리는 칭호는 만들지 않는다.
window.GAME_DATA.titles = [
  // ── 공직 계급 칭호 (v0.61): 그 갈래에서 오른 가장 높은 계급 하나만 맞는다. insignia 는 계급장 그림 (data/art.js insignia)
  //    계급장 모양: 장교 위관 다이아몬드·영관 무궁화·장성 별, 부사관 무궁화 받침 위 갈매기, 경찰 경위~총경 무궁화 1~4·경무관 태극무궁화 (경찰청 안내).
  //    일반 공무원은 계급장이 없어 명패로 그린다.
  { id: 'rank_gen', name: '⭐ 장군', desc: '육군 장교로 장군(준장)까지', rank: 5, insignia: { kind: 'star', n: 1 }, condition: { flagIn: { rank_officer: ['gen'] } } },
  { id: 'rank_col', name: '🎖️ 대령', desc: '육군 장교로 대령까지', rank: 4, insignia: { kind: 'flower', n: 3 }, condition: { flagIn: { rank_officer: ['col'] } } },
  { id: 'rank_field', name: '🎖️ 영관 장교', desc: '육군 장교로 소령·중령까지', rank: 3, insignia: { kind: 'flower', n: 1 }, condition: { flagIn: { rank_officer: ['maj', 'ltc'] } } },
  { id: 'rank_sgm', name: '🎖️ 원사', desc: '부사관으로 원사까지', rank: 4, insignia: { kind: 'chevron', n: 3, top: true }, condition: { flagIn: { rank_nco: ['sgm'] } } },
  { id: 'rank_msg', name: '🎖️ 상사', desc: '부사관으로 상사까지', rank: 2, insignia: { kind: 'chevron', n: 3 }, condition: { flagIn: { rank_nco: ['msg'] } } },
  { id: 'rank_cmdr', name: '👮 경무관', desc: '경찰로 경무관까지', rank: 5, insignia: { kind: 'police5', n: 1 }, condition: { flagIn: { rank_police: ['cmdr'] } } },
  { id: 'rank_ssupt', name: '👮 총경', desc: '경찰로 총경까지', rank: 4, insignia: { kind: 'police', n: 4 }, condition: { flagIn: { rank_police: ['ssupt'] } } },
  { id: 'rank_supt', name: '👮 경정', desc: '경찰로 경정까지', rank: 3, insignia: { kind: 'police', n: 3 }, condition: { flagIn: { rank_police: ['supt'] } } },
  { id: 'rank_g3', name: '🏛️ 3급 부이사관', desc: '공무원으로 3급까지', rank: 5, insignia: { kind: 'plate', label: '3급' }, condition: { flagIn: { rank_civil: ['g3'] } } },
  { id: 'rank_g4', name: '🏛️ 4급 서기관', desc: '공무원으로 4급까지', rank: 4, insignia: { kind: 'plate', label: '4급' }, condition: { flagIn: { rank_civil: ['g4'] } } },
  { id: 'rank_prin', name: '🍎 교장 선생님', desc: '교사로 교장까지', rank: 4, insignia: { kind: 'plate', label: '교장' }, condition: { anyOf: [{ flagIn: { rank_teacher: ['prin'] } }, { flagIn: { rank_teacherSec: ['prin'] } }] } },
  { id: 'rank_vp', name: '🍎 교감 선생님', desc: '교사로 교감까지', rank: 3, insignia: { kind: 'plate', label: '교감' }, condition: { anyOf: [{ flagIn: { rank_teacher: ['vp'] } }, { flagIn: { rank_teacherSec: ['vp'] } }] } },
  { id: 'rank_g5', name: '🏛️ 5급 사무관', desc: '공무원으로 5급까지', rank: 3, insignia: { kind: 'plate', label: '5급' }, condition: { flagIn: { rank_civil: ['g5'] } } },

  // ── 전설 ──
  { id: 'hundred_billion', name: '💎 백억 자산가', desc: '순자산 100억 이상', rank: 5, condition: { money: { min: 1000000 } } },
  { id: 'dice_god', name: '🎲 주사위의 신', desc: '판정에서 20이 세 번 이상', rank: 5, condition: { counters: { nat20: { min: 3 } } } },
  { id: 'from_zero', name: '🐉 맨손에서 정상까지', desc: '빠듯한 집에서 태어나 순자산 15억 이상', rank: 5, condition: { birthWealth: ['poor'], money: { min: 150000 } } },
  { id: 'listed', name: '📈 상장사 창업자', desc: '스타트업을 상장시켰다', rank: 5, condition: { flags: { has: ['ipo'] } } },

  // ── 희귀 ──
  { id: 'star', name: '🌟 이름이 불리던 사람', desc: '아이돌·선수·작가·프로게이머로 스타가 되었다', rank: 4,
    condition: { anyOf: [{ flags: { has: ['star'] } }, { flags: { has: ['sportsStar'] } }, { flags: { has: ['artStar'] } }, { flags: { has: ['esportsStar'] } }] } },
  // v0.96 체육: 한 구단
  { id: 'retired_number', name: '🎽 영구결번', desc: '한 구단의 상징이 되어 등번호가 영구결번되었다', rank: 5, condition: { flags: { has: ['retiredNumber'] } } },
  { id: 'one_club', name: '🧣 원클럽맨', desc: '한 구단에서만 10년 넘게 뛰었다', rank: 3, condition: { flags: { has: ['oneClub'] } } },
  // v0.97 종목별 기록
  { id: 'king_baseball', name: '⚾ 홈런왕', desc: '야구에서 한 시즌 홈런 1위에 올랐다', rank: 4, condition: { flags: { has: ['kingBaseball'] } } },
  { id: 'king_soccer', name: '⚽ 득점왕', desc: '축구에서 한 시즌 득점 1위에 올랐다', rank: 4, condition: { flags: { has: ['kingSoccer'] } } },
  { id: 'king_basketball', name: '🏀 트리플더블 머신', desc: '농구에서 트리플더블을 해냈다', rank: 4, condition: { flags: { has: ['kingBasketball'] } } },
  { id: 'king_volleyball', name: '🏐 철벽', desc: '배구에서 한 시즌 블로킹 1위에 올랐다', rank: 4, condition: { flags: { has: ['kingVolleyball'] } } },
  { id: 'esports_one_team', name: '🖱️ 원팀 프로게이머', desc: '이적 없이 한 팀에서만 프로 생활을 마쳤다', rank: 3, condition: { flags: { has: ['oneTeamGamer'] } } },
  // v0.97 아이돌: 오래 함께한 그룹
  { id: 'idol_national', name: '👑 국민 그룹', desc: '톱스타 그룹으로 10년 넘게 무대를 지켰다', rank: 5, condition: { flags: { has: ['nationalGroup'] } } },
  { id: 'idol_long', name: '💿 장수 그룹', desc: '한 그룹으로 10년 넘게 활동했다', rank: 3, condition: { flags: { has: ['longIdol'] } } },
  { id: 'idol_whole', name: '🫶 완전체', desc: '한 명도 떠나지 않고 7년 재계약을 함께했다', rank: 3, condition: { flags: { has: ['stayTogether'], not: ['memberLeft'] } } },
  // v0.83 아이돌
  { id: 'idol_viral', name: '📈 역주행의 주인공', desc: '잊힌 노래가 다시 불려 대세 아이돌이 되었다', rank: 4, condition: { flags: { has: ['viralHit'] } } },
  { id: 'idol_second', name: '🎬 두 번째 막', desc: '아이돌 다음에 솔로·배우·방송인으로 다시 섰다', rank: 3, condition: { flags: { has: ['secondAct'] } } },
  { id: 'idol_debut', name: '🎤 그룹의 이름으로', desc: '아이돌로 데뷔했다', rank: 2, condition: { flags: { has: ['idolDebut'] } } },
  { id: 'executive', name: '🏢 임원실의 주인', desc: '회사에서 임원이 되었다', rank: 4, condition: { flags: { has: ['executive'] } } },
  { id: 'licensed', name: '🩺 면허를 딴 사람', desc: '의사·치과의사·한의사·약사·수의사 면허', rank: 4, condition: { flags: { has: ['licensed'] } } },
  { id: 'medal', name: '🏅 나라를 대표한 몸', desc: '메달로 병역 특례를 받았다', rank: 4, condition: { flags: { has: ['milExempt'] } } },
  { id: 'centenarian', name: '💯 백 년을 산 사람', desc: '100세까지 살았다', rank: 4, condition: { ageMin: 100 } },
  { id: 'ten_billion', name: '💰 10억 자산가', desc: '순자산 10억 이상', rank: 4, condition: { money: { min: 100000 } } },

  // ── 특별 ──
  { id: 'n_suneung', name: '📚 세 번 본 수능', desc: '수능을 세 번 이상 봤다', rank: 3, condition: { counters: { suneungTries: { min: 3 } } } },
  { id: 'exam_grit', name: '📝 끝까지 본 시험', desc: '공무원 시험·고시를 다섯 번 이상 봤다', rank: 3, condition: { counters: { examTries: { min: 5 } } } },
  { id: 'sub_win', name: '🎫 청약 당첨자', desc: '청약에 당첨되었다', rank: 3, condition: { flags: { has: ['subWin'] } } },
  { id: 'unlucky_dice', name: '🌧️ 주사위가 등을 돌린 사람', desc: '판정에서 1이 세 번 이상', rank: 3, condition: { counters: { nat1: { min: 3 } } } },
  { id: 'giver', name: '🎁 20년 동안 나눈 사람', desc: '기부를 20년 넘게 했다', rank: 3, condition: { counters: { donateYears: { min: 20 } } } },
  { id: 'late_bloom', name: '🌱 늦게 핀 꽃', desc: '50세가 넘어 성공했다', rank: 3, condition: { flags: { has: ['lateSuccess'] } } },
  { id: 'scholar', name: '🧠 걸어 다니는 백과사전', desc: '학업 95 이상', rank: 3, condition: { study: { min: 95 } } },
  { id: 'networker', name: '🤝 모르는 사람이 없는 사람', desc: '사회성 90 이상', rank: 3, condition: { social: { min: 90 } } },
  { id: 'beloved', name: '❤️ 사랑받은 사람', desc: '관계 80 이상으로 생을 마쳤다', rank: 3, condition: { bond: { min: 80 } } },

  // ── 보통 ──
  { id: 'two_kids', name: '👨‍👩‍👧‍👦 두 아이의 부모', desc: '아이 둘을 키웠다', rank: 2, condition: { counters: { childCount: { min: 2 } } } },
  { id: 'home_owner', name: '🏠 내 집 마련', desc: '내 집이 생겼다', rank: 2, condition: { flags: { has: ['homeOwner'] } } },
  { id: 'boss', name: '🏪 사장님', desc: '내 가게나 회사를 열었다', rank: 2, condition: { flags: { has: ['business'] } } },
  { id: 'pet_parent', name: '🐾 평생 집사', desc: '반려동물을 둘 이상 들였다', rank: 2, condition: { counters: { petsEver: { min: 2 } } } },
  { id: 'second_act', name: '🔁 인생 2막', desc: '하던 일을 접고 다른 길로 갔다', rank: 2, condition: { flags: { has: ['proPivot'] } } },
  { id: 'lucky_dice', name: '🍀 주사위가 웃어 준 사람', desc: '판정에서 20이 두 번 이상', rank: 2, condition: { counters: { nat20: { min: 2 } } } },
  { id: 'long_life', name: '🌳 천수를 누린 사람', desc: '90세 넘게 살았다', rank: 2, condition: { ageMin: 90 } },
  { id: 'worker40', name: '🧰 40년을 일한 사람', desc: '일한 햇수 40년 이상', rank: 1, condition: { counters: { workYears: { min: 40 } } } },

  // ── 흔함 (누구나 하나는 받도록) ──
  { id: 'parent', name: '👶 누군가의 부모', desc: '아이가 있었다', rank: 1, condition: { counters: { childCount: { min: 1 } } } },
  { id: 'married', name: '💍 함께 걸은 사람', desc: '결혼했다', rank: 1, condition: { flags: { has: ['married'] } } },
  { id: 'served', name: '🪖 군필', desc: '병역을 마쳤다', rank: 1, condition: { flags: { has: ['served'] } } },
  { id: 'survivor', name: '🕯️ 끝까지 살아낸 사람', desc: '한 생을 끝까지 살았다', rank: 1, condition: {} }
];

window.GAME_DATA.titleText = {
  label: '칭호',
  rankNames: { 5: '전설', 4: '희귀', 3: '특별', 2: '보통', 1: '흔함' },
  // 게임 중 칭호 알림 (v1.21): 한 번 얻으면 사라지지 않는 칭호를 얻는 순간 뜨는 카드와 인생 핀
  card: { kicker: '🏷️ 칭호 획득 · {rank}', pin: '칭호 획득: {name}' }
};
