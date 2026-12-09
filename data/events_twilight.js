// 황혼 (80세 이후) 이벤트 (기획서 7-8, v0.11)
// 담담하고 따뜻하게 쓴다. 죽음을 예고하거나 겁주는 문장은 쓰지 않는다.
(function (E) {
  const KIDS = { counters: { childCount: { min: 1 } } };
  const NO_KIDS = { counters: { childCount: { max: 0 } } };

  E.push({ id: 'tw_88', title: '미수(米壽)', ageMin: 88, ageMax: 90, route: [], condition: {}, weight: 14, once: true,
    text: '여든여덟. 쌀 미(米) 자를 풀면 八十八이 된다며, 누군가 떡을 맞추자고 했다.',
    choices: [
      { label: '크게 잔치를 연다', showIf: KIDS, effects: { money: -300, bond: 6, mental: 4 },
        result: '손주들이 노래를 불렀다. 가사를 틀려서 다 같이 웃었다.' },
      { label: '가족끼리 조용히 밥을 먹는다', showIf: KIDS, effects: { bond: 3, mental: 2 },
        result: '미역국 한 그릇이 유난히 따뜻했다.' },
      { label: '이웃들과 떡을 나눈다', showIf: NO_KIDS, effects: { social: 3, bond: 4, mental: 3, money: -50 },
        result: '경로당 사람들이 "오래오래 사세요" 하고 박수를 쳤다.' },
      { label: '평소처럼 보낸다', showIf: NO_KIDS, effects: { mental: 1 },
        result: '저녁에 혼자 케이크 한 조각을 사 먹었다. 나쁘지 않았다.' }
    ] });

  E.push({ id: 'tw_memoir', title: '자서전', ageMin: 80, ageMax: 98, route: [], condition: {}, weight: 8, once: true,
    text: '복지관에 "내 인생 이야기 쓰기" 수업이 생겼다. 첫 문장을 한참 고민했다.',
    choices: [
      { label: '직접 써 본다', effects: { sense: 3, mental: 4, fame: 1 },
        result: '쓰다 보니 잊고 있던 이름들이 하나둘 떠올랐다.' },
      { label: '목소리로 녹음해 둔다', effects: { bond: 3, mental: 2 },
        result: '가족 단톡방에 녹음 파일이 올라갔다. 다들 끝까지 들었다고 했다.' }
    ] });

  E.push({ id: 'tw_will', title: '유언장', ageMin: 80, ageMax: 100, route: [], condition: {}, weight: 7, once: true,
    text: '신문에서 "미리 쓰는 유언장" 기사를 읽었다. 펜을 들었다가 내려놓았다.',
    choices: [
      { label: '차분히 써 둔다', effects: { mental: 4, bond: 2 },
        result: '쓰고 나니 마음이 오히려 가벼워졌다.' },
      { label: '남은 것의 일부를 기부한다고 적는다', effects: { mental: 3, fame: 2 }, setFlag: { bequest: true },
        result: '봉투에 "아이들 공부에 써 주세요"라고 적었다.' },
      { label: '아직은 쓰고 싶지 않다', effects: { mental: 1 }, result: '대신 그날 저녁 산책을 조금 더 길게 했다.' }
    ] });

  E.push({ id: 'tw_phone', title: '스마트폰 배우기', ageMin: 80, ageMax: 95, route: [], condition: {}, weight: 7, once: true,
    text: '영상통화 버튼이 어디 있는지 또 헷갈렸다.',
    choices: [
      { label: '손주에게 배운다', showIf: KIDS, effects: { bond: 4, social: 1 },
        result: '"여기 초록색 누르시면 돼요." 화면 속에서 손주가 손을 흔들었다.' },
      { label: '복지관 디지털 교실에 간다', effects: { social: 3, study: 1, mental: 2 },
        result: '같은 반 어르신과 서로 사진을 찍어 주었다.' },
      { label: '전화만 되면 됐다', effects: { mental: 1 }, result: '단축번호 1번은 여전히 잘 눌렸다.' }
    ] });

  E.push({ id: 'tw_care', title: '돌봄 고민', ageMin: 82, ageMax: 100, route: [], condition: { health: { max: 40 }, flags: { not: ['careTalked'] } }, weight: 9, once: true,
    text: '계단을 오르다 난간을 오래 붙잡고 서 있었다. 혼자 지내는 게 조금씩 버거워졌다.',
    choices: [
      { label: '집으로 오는 돌봄 서비스를 신청한다', effects: { money: -300, health: 3, mental: 2 },
        result: '요양보호사 선생님과 매일 아침 날씨 이야기를 나누었다.' },
      { label: '요양원에 들어간다', effects: { money: -1500, health: 5, social: 2, bond: -1 },
        result: '창가 자리를 받았다. 옆 침대 어르신이 바둑을 둘 줄 알았다.' },
      { label: '가족과 먼저 이야기한다', showIf: KIDS, effects: { bond: 4, mental: 1 },
        result: '아이들이 번갈아 들르기로 했다. 냉장고에 당번표가 붙었다.' },
      { label: '아직은 혼자 해 본다', effects: { mental: 1, health: -2 }, result: '천천히, 그래도 내 손으로 밥을 지었다.' }
    ] });

  E.push({ id: 'tw_trip', title: '미뤄 둔 여행', ageMin: 80, ageMax: 92, route: [], condition: { health: { min: 10 } }, weight: 6, once: true,
    text: '"언젠가 가 봐야지" 하던 곳이 문득 떠올랐다.',
    choices: [
      { label: '고향에 다녀온다', effects: { money: -100, mental: 5, bond: 2 },
        result: '다니던 학교 자리에 새 건물이 들어서 있었다. 운동장 나무만 그대로였다.' },
      { label: '바다를 보러 간다', effects: { money: -200, mental: 4, health: -1 },
        result: '파도 소리를 들으며 의자에 오래 앉아 있었다.' },
      { label: '사진으로 보는 걸로 됐다', effects: { mental: 1 }, result: '돋보기를 쓰고 여행 책을 한 장씩 넘겼다.' }
    ] });

  E.push({ id: 'tw_donor', title: '장기기증 서약', ageMin: 80, ageMax: 95, route: [], condition: {}, weight: 4, once: true,
    text: '보건소 게시판에 장기·조직 기증 희망 등록 안내가 붙어 있었다.',
    choices: [
      { label: '서약한다', effects: { mental: 3, fame: 1 }, result: '지갑 속 신분증 옆에 작은 카드가 한 장 늘었다.' },
      { label: '가족과 먼저 이야기한다', effects: { bond: 3 }, result: '저녁 식탁에서 꺼낸 이야기는 생각보다 길어졌다.' }
    ] });

  E.push({ id: 'tw_reunion', title: '동창회', ageMin: 80, ageMax: 92, route: [], condition: {}, weight: 6, once: true,
    text: '초등학교 동창회 연락이 왔다. 참석자 명단은 해마다 짧아졌다.',
    choices: [
      { label: '나간다', effects: { social: 3, mental: 3, bond: 2 },
        result: '다들 얼굴은 변했는데 웃는 모습은 그대로였다.' },
      { label: '단톡방에 안부만 남긴다', effects: { mental: 1, bond: 1 }, result: '"다들 건강하자"는 말에 하트가 줄줄이 달렸다.' }
    ] });

  E.push({ id: 'tw_grandwed', title: '손주의 결혼식', ageMin: 82, ageMax: 100, route: [], condition: KIDS, weight: 6, once: true,
    text: '손주가 청첩장을 직접 들고 왔다. 봉투에 내 이름이 또박또박 적혀 있었다.',
    choices: [
      { label: '짧은 덕담을 준비한다', effects: { bond: 6, mental: 4 }, result: '떨리는 목소리로 세 문장을 읽었다. 신랑 신부가 울었다.' },
      { label: '축의금을 넉넉히 넣는다', effects: { money: -500, bond: 4, mental: 2 }, result: '봉투가 두툼해서 손주가 깜짝 놀랐다.' }
    ] });

  E.push({ id: 'tw_hospital', title: '입원', ageMin: 80, ageMax: 100, route: [], condition: {}, weight: 7, once: true,
    text: '감기인 줄 알았는데 폐렴이었다. 병실 천장이 낯설었다.',
    choices: [
      { label: '재활 운동을 꾸준히 한다', effects: { health: 4, mental: -1, money: -200 }, result: '복도 끝까지 걸어간 날, 간호사 선생님이 박수를 쳤다.' },
      { label: '병실 사람들과 친해진다', effects: { social: 2, mental: 3, health: 1, money: -200 }, result: '퇴원하는 날 귤 한 봉지를 나눠 주고 나왔다.' }
    ] });

  E.push({ id: 'tw_garden', title: '베란다 화분', ageMin: 80, ageMax: 100, route: [], condition: {}, weight: 5, once: true,
    text: '베란다 화분에 상추 싹이 올라왔다. 아침마다 물을 주는 게 일과가 되었다.',
    choices: [
      { label: '정성껏 키운다', effects: { mental: 3, health: 1 }, result: '첫 수확한 상추로 쌈을 싸 먹었다.' },
      { label: '이웃과 나눈다', effects: { social: 2, bond: 2 }, result: '옆집에서 김치 한 통이 돌아왔다.' }
    ] });

  E.push({ id: 'tw_letter', title: '편지', ageMin: 85, ageMax: 100, route: [], condition: {}, weight: 5, once: true,
    text: '오랜만에 편지지를 샀다. 누구에게 쓸지 정하지 못한 채 첫 줄을 썼다.',
    choices: [
      { label: '가족에게 쓴다', showIf: KIDS, effects: { bond: 5, mental: 2 }, result: '"고마웠다"는 말을 처음으로 글로 썼다.' },
      { label: '오랜 친구에게 쓴다', effects: { bond: 3, social: 1, mental: 2 }, result: '답장이 오기까지 두 주가 걸렸다. 기다리는 것도 좋았다.' },
      { label: '젊은 날의 나에게 쓴다', effects: { mental: 4, sense: 1 }, result: '"너무 걱정하지 마. 그럭저럭 잘 지나간다."' }
    ] });
})(window.GAME_DATA.events);
