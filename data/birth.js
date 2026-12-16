// 출생 가챠 목록. 여기 있는 가중치·금액은 모두 "게임 밸런스 값, 통계 아님".
// (형편 비율만 data/stats.js 의 공식 통계를 쓴다)
window.GAME_DATA.birth = {
  genders: [
    { id: 'm', label: '남자', weight: 1 },
    { id: 'f', label: '여자', weight: 1 }
  ],

  // 게임 밸런스 값, 통계 아님
  regions: [
    { id: 'capital_school', label: '수도권 학군지', weight: 15 },
    { id: 'capital', label: '수도권', weight: 35 },
    { id: 'metro', label: '지방 광역시', weight: 30 },
    { id: 'rural', label: '농어촌', weight: 20 }
  ],

  wealthLabels: { rich: '넉넉한 집', normal: '평범한 집', poor: '빠듯한 집' },

  // 빚이 있을 확률과 빚 크기(만원) — 게임 밸런스 값, 통계 아님
  debtChance: { rich: 0.03, normal: 0.15, poor: 0.35 },
  debtAmount: { rich: 8000, normal: 3000, poor: 1500 },

  // 내 돈은 0에서 시작한다. 8~19세 용돈(만원/년), 20세 독립 지원(만원) — 게임 밸런스 값, 통계 아님
  allowance: { rich: 60, normal: 30, poor: 10 },
  independence: { rich: 3000, normal: 500, poor: 0 },
  goldSpoonBonus: 20000,
  // 20세 독립 문장 ({n} = 지원 금액)
  independenceText: { some: '독립. 집에서 {n}을 보태 주었다.', none: '독립. 집에서 보태 줄 돈은 없었다.', alone: '독립. 보태 줄 부모님은 이제 없었다. 혼자 첫 짐을 쌌다.' },   // 금수저 특성: 독립 때 추가 지원
  wealthOrder: ['poor', 'normal', 'rich'],
  // 부모님 나이(태어날 때) — 게임 밸런스 값
  parentAge: { min: 29, max: 35 },

  // 재도전 기회 (기획서 6-3)
  retries: { rich: 2, normal: 1, poor: 0 },

  parents: [
    { id: 'edu_high', label: '교육열 높은 부모', weight: 1, childGrowth: { study: 2 } },
    { id: 'laissez', label: '방임형 부모', weight: 1, childGrowth: { social: 1 } },
    { id: 'business', label: '사업가 집안', weight: 1, childGrowth: { social: 2 } },
    { id: 'busy', label: '맞벌이로 바쁜 부모', weight: 1, childGrowth: { health: 1 } },
    { id: 'warm', label: '다정한 부모', weight: 1, childGrowth: { bond: 2, mental: 1 } }
  ],

  // 숨겨진 재능 개수 (게임 값, v0.10): 없을 수도, 여러 개일 수도 있다. 플레이어는 몇 개인지 모른다.
  talentCount: [
    { n: 0, weight: 15 },
    { n: 1, weight: 30 },
    { n: 2, weight: 30 },
    { n: 3, weight: 18 },
    { n: 4, weight: 7 }
  ],
  talentUnknown: '숨겨진 재능 (몇 개인지 아직 모름)',
  talentMaybe: '아직 모르는 재능이 있을지도',
  // 재능 발견 카드 (v1.17): 숨겨진 재능이 드러나면 화면 위에 잠깐 뜨는 카드와 인생 핀
  talentCard: {
    kicker: '✨ 숨겨진 재능 발견',
    body: '{stat} 성장 1.5배 · 관련 판정 +3',
    pin: '숨겨진 재능 발견: {talent}',
    close: '닫기'
  },

  // 숨겨진 재능 목록. stat 은 재능이 성장 1.5배를 주는 스탯
  talents: [
    { id: 'math', label: '수리', stat: 'study' },
    { id: 'language', label: '언어', stat: 'study' },
    { id: 'athletic', label: '운동신경', stat: 'health' },
    { id: 'aesthetic', label: '미적 감각', stat: 'sense' },
    // v0.42 아이돌 루트: 외모·춤 (음감과 함께 기획사 판정에 가점)
    { id: 'looks', label: '외모', stat: 'social' },
    { id: 'dance', label: '춤', stat: 'health' },
    { id: 'pitch', label: '음감', stat: 'sense' },
    { id: 'reflex', label: '반응속도', stat: 'reflex' },
    { id: 'business', label: '사업 감각', stat: 'social' },
    { id: 'speech', label: '말솜씨', stat: 'social' }
  ],

  // 희귀 특성 — 각 3% 내외. onlyWealth 가 있으면 그 형편에서만 나온다.
  rares: [
    { id: 'genius', label: '천재', chance: 0.03 },
    { id: 'iron_mental', label: '강철 멘탈', chance: 0.03 },
    { id: 'gold_spoon', label: '금수저', chance: 0.03, onlyWealth: 'rich' },
    { id: 'unlucky', label: '불운 체질', chance: 0.03 },
    { id: 'late_bloomer', label: '대기만성', chance: 0.03 }
  ]
};
