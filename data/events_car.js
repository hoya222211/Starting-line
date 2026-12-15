// 🚗 차 이벤트 (v1.12): 차는 나이로 사라지지 않는다. 사람들은 사고가 나거나 고치는 값이 더 들 때 차를 바꾼다.
// 선택지의 car: { lose: 중고값 비율 또는 'scrap'(폐차), fix: 찻값 대비 수리비 비율, min: 최소 수리비(만원) } — js/events.js
// 비율·금액은 모두 게임 값. 사고는 다친 사람 없이 담담하게 (2장 원칙 6).
(function (E) {
  const HAS = { flags: { has: ['car'], not: ['inService'] } };
  const IMPORTED = window.GAME_DATA.shop.items.filter(i => i.imported).map(i => i.id);
  const ev = (o) => E.push(Object.assign({ ageMin: 20, ageMax: 90, route: [], parentWords: false, condition: HAS }, o));

  ev({ id: 'car_scratch', title: '접촉 사고', weight: 8, once: false,
    text: ['마트 주차장에서 후진하다 옆 차와 살짝 부딪쳤다. 범퍼에 긁힌 자국 한 줄.',
      '신호 대기 중에 뒤차가 툭 박았다. 둘 다 내려서 범퍼부터 들여다봤다.',
      '좁은 골목에서 사이드미러끼리 스쳤다. 상대 운전자와 동시에 "괜찮으세요?" 했다.'],
    choices: [
      { label: '보험으로 처리한다', effects: { money: -40, mental: -1 }, result: '보험료 갱신 문자에 숫자가 조금 올라 있었다.' },
      { label: '내 돈으로 조용히 고친다', car: { fix: 0.02, min: 50 }, result: '공업사 사장님이 "이 정도면 새것 같죠" 하고 웃었다.' }
    ] });

  ev({ id: 'car_total', title: '전손 처리', weight: 4, once: false,
    text: ['빗길 교차로에서 사고가 났다. 다친 사람은 없었다. 견인차에 실려 가는 {car} 뒤로 보험사 직원이 "전손 처리하셔야겠어요" 했다.',
      '주차해 둔 {car} 위로 밤새 내린 비에 불어난 물이 차올랐다. 보험사는 침수차로 전손 처리했다.'],
    choices: [
      { label: '보험금으로 새 차를 알아본다', car: { lose: 0.9 }, effects: { mental: -3 }, result: '중고차 사이트와 대리점 견적을 번갈아 들여다보는 저녁이 이어졌다.' },
      { label: '이참에 차 없이 살아 본다', car: { lose: 0.9 }, effects: { mental: -2, health: 2 }, result: '버스 정류장까지 걷는 10분이 생각보다 나쁘지 않았다.' }
    ] });

  // 탄 지 10년이면 반드시: 고치는 값이 찻값보다 더 나오는 날 (고쳐 타면 3년 뒤 다시)
  ev({ id: 'car_fix_bill', title: '정비소 견적서', forced: true, priority: 5, weight: 1, once: false,
    condition: { flags: { has: ['car'], not: ['inService'] }, ageReached: 'carOldAt' },
    text: ['{car}, 탄 지 10년이 넘었다. 정비소 견적서의 합계가 이 차 중고 시세보다 컸다.',
      '또 정비소. 변속기 수리 견적을 받아 들고 한참 계산기를 두드렸다.',
      '겨울 아침, {car} 시동이 세 번 만에 걸렸다. 정비사는 "이제 하나씩 다 갈 때예요" 했다.'],
    choices: [
      { label: '그래도 고쳐서 더 탄다', car: { fix: 0.12, min: 150 }, setFlagAge: { carOldAt: 3 }, result: '고친 차는 다시 잘 굴러갔다. 정이 들어서 보내기 싫었다.' },
      { label: '폐차하고 보낸다', car: { lose: 'scrap' }, effects: { mental: -1 }, result: '폐차장에 넘기기 전에 마지막으로 블랙박스 메모리를 빼 왔다.' }
    ] });

  // 15년쯤 타면 반드시 한 번은 갈림길 (더 타면 4년 뒤 다시)
  ev({ id: 'car_old', title: '오래 탄 차', forced: true, priority: 5, weight: 1, once: false,
    condition: { flags: { has: ['car'], not: ['inService'] }, ageReached: 'carForceAt' },
    text: ['{car} 계기판의 주행거리가 30만 km를 넘었다. 처음 탔던 날의 새 차 냄새가 떠올랐다.',
      '정기 검사에서 "다음 검사는 장담 못 한다"는 말을 들었다. {car}와 보낸 시간이 길었다.'],
    choices: [
      { label: '조금만 더 탄다', car: { fix: 0.05, min: 80 }, setFlagAge: { carForceAt: 4 }, result: '부품 몇 개를 갈고 와이퍼도 새로 달았다. 아직은 같이 갈 수 있었다.' },
      { label: '고맙다고 하고 보내 준다', car: { lose: 'scrap' }, effects: { mental: -1, bond: 1 }, result: '마지막으로 가족들과 차 앞에서 사진을 한 장 찍었다.' }
    ] });

  // 수입차: 부품과 공임이 비싸다
  ev({ id: 'car_import_fix', title: '수입차 경고등', weight: 5, once: false,
    condition: { flags: { has: ['car'], not: ['inService'] }, flagIn: { car: IMPORTED } },
    text: ['{car} 계기판에 처음 보는 경고등이 떴다. 공식 서비스센터 예약은 3주 뒤, 부품은 배로 온다고 했다.',
      '{car} 타이어 네 짝 견적을 받고 다시 한번 숫자를 셌다.'],
    choices: [
      { label: '공식 서비스센터에서 고친다', car: { fix: 0.06, min: 200 }, effects: { mental: 1 }, result: '대기실 커피는 맛있었다. 영수증은 맛이 없었다.' },
      { label: '수입차 전문 사설 정비소에 맡긴다', car: { fix: 0.03, min: 100 }, effects: { mental: -1 }, result: '사장님은 "정품이랑 똑같아요"라고 했다. 반쯤 믿기로 했다.' }
    ] });

  // 고령 운전자 운전면허 자진 반납 (지자체 교통비 지원 제도, 금액은 지역마다 달라 적지 않는다)
  ev({ id: 'car_license', title: '운전면허 반납 안내', ageMin: 75, weight: 10, once: true,
    text: '주민센터 게시판에 고령 운전자 운전면허 자진 반납 안내문이 붙어 있었다. 반납하면 지자체에서 교통비를 지원해 준다고 했다.',
    choices: [
      { label: '면허를 반납하고 차를 판다', car: { lose: 1 }, setFlag: { licenseReturned: true }, effects: { mental: -2, social: 1 },
        milestone: { icon: '🪪', text: '운전면허 반납' }, result: '마지막으로 세차를 하고 차 열쇠를 넘겼다. 버스 노선도를 냉장고에 붙였다.' },
      { label: '아직은 운전하겠다', effects: { mental: 1 }, result: '대신 밤 운전과 고속도로는 하지 않기로 스스로 정했다.' }
    ] });
})(window.GAME_DATA.events);
