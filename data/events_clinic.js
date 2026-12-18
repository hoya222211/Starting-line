// 의료직의 갈림길과 개원 뒤 이야기 (v1.27). 기획자 피드백: 치과의사로 60년을 살았는데 개원도 이직도 없었다.
// - 개원 갈림길: 면허 뒤 몇 해가 지나면 반드시 한 번 (단독 개원 🎲 / 동기와 공동 개원 🎲 / 병원을 옮긴다 / 남는다).
//   약사는 같은 갈림길을 약국으로 (check_pharmacy). 지나친 뒤에도 '개원'(events_adult.js md_open_clinic)이 두 번째 기회로 남는다.
// - 봉직 중엔 이직 제안, 개원한 뒤엔 직원·리뷰·임대료·확장·병원 넘기기. 직업마다 장면 하나씩.
// - medPay 는 보수 배율(곱해 쌓인다), 금액·배율은 모두 게임 값. 존엄 원칙: 환자를 자극적으로 그리지 않는다.
(function (E) {
  const done = p => ({ medical: { profession: p, training: false } });
  const CLINIC = ['doctor', 'dentist', 'kdoctor', 'vet'].map(done);   // 약국이 아닌 곳 (병원·의원·동물병원)
  const ANY = CLINIC.concat([done('pharmacist')]);

  // ── 개원 갈림길 (반드시 한 번) ──
  const crossroads = (id, who, place, check, extra) => E.push(Object.assign({
    id, title: '개원 갈림길', ageMin: 34, ageMax: 48, route: [], forced: true, weight: 1, once: true,
    choices: [
      { label: `대출을 받아 내 ${place}을 연다 (계약금 5,000만원)`, effects: { money: -5000 }, check: { id: check,
          onSuccess: { ownClinic: true, effects: { fame: 5, mental: 3 }, milestone: { icon: '🏥', text: `내 이름을 건 ${place}을 열었다` } },
          onFail: { effects: { money: -5000, mental: -6 }, result: '2년 만에 문을 닫고 다시 월급을 받는 자리로 돌아갔다.' } } },
      { label: `동기와 함께 ${place}을 연다 (2,500만원 · 이익은 나눈다)`, effects: { money: -2500 }, check: { id: check,
          onSuccess: { ownClinic: true, medPay: 0.85, effects: { social: 3, mental: 2 }, milestone: { icon: '🤝', text: `동기와 함께 ${place}을 열었다` } },
          onFail: { effects: { money: -2500, mental: -4, bond: -2 }, result: '운영 방식을 두고 다투다 지분을 정리했다. 동기와는 한동안 연락하지 않았다.' } } },
      { label: '조건이 좋은 곳으로 옮긴다', medPay: 1.1, effects: { mental: -1 },
        milestone: { icon: '🔁', text: `더 좋은 조건으로 ${who} 자리를 옮겼다` },
        result: '새 직장의 출근길은 낯설었지만, 월급 명세서는 확실히 달라졌다.' },
      { label: '지금 자리에 남는다', effects: { mental: 2, bond: 1 }, result: '월급날이 정해진 삶도 나쁘지 않았다. 퇴근하면 저녁이 있었다.' }
    ]
  }, extra));
  crossroads('md_crossroads', '진료', '병원', 'check_clinic', {
    condition: { anyOf: CLINIC, flags: { not: ['ownClinic'] }, jobYears: { min: 3 } },
    text: '면허를 딴 지 몇 해. 동기 단톡방에 개원 소식이 하나둘 올라왔다. 선배는 "할 거면 지금"이라고 했고, 은행은 대출 상품 안내를 보내왔다.'
  });
  crossroads('ph_crossroads', '약사', '약국', 'check_pharmacy', {
    condition: { medical: { profession: 'pharmacist', training: false }, flags: { not: ['ownClinic'] }, jobYears: { min: 3 } },
    text: '근무하던 약국 약사님이 귀띔했다. "길 건너 새 병원 1층 자리가 나왔대. 약국 하기 딱 좋은 데야." 권리금 이야기에 숨이 막혔다.'
  });

  // ── 봉직 중: 이직 제안 ──
  E.push({ id: 'md_headhunt', title: '이직 제안', ageMin: 30, ageMax: 58, route: [], weight: 7, once: true,
    condition: { anyOf: ANY, flags: { not: ['ownClinic'] } },
    text: '모르는 번호로 전화가 왔다. "지방 병원에서 좋은 조건으로 모시고 싶어 합니다. 수도권 큰 병원 자리도 하나 있고요."',
    choices: [
      { label: '지방 병원으로 간다 (보수 +20%)', medPay: 1.2, effects: { bond: -3, mental: 1 },
        milestone: { icon: '🔁', text: '지방 병원으로 자리를 옮겼다' },
        result: '관사 창밖으로 산이 보였다. 주말마다 서울 가는 기차를 탔다.' },
      { label: '수도권 큰 병원으로 간다 (보수 +5%, 경력)', medPay: 1.05, effects: { fame: 3, mental: -2 },
        milestone: { icon: '🔁', text: '큰 병원으로 자리를 옮겼다' },
        result: '복도가 끝없이 길었다. 명함의 병원 이름을 보고 친척들이 한마디씩 했다.' },
      { label: '지금 자리에 남는다', effects: { bond: 2 }, result: '전화를 끊고 오후 진료를 시작했다. 오래 본 얼굴들이 대기실에 앉아 있었다.' }
    ] });

  // ── 개원한 뒤 ──
  E.push({ id: 'cl_staff', title: '실장님의 사직서', ageMin: 35, ageMax: 70, route: [], weight: 7, once: true,
    condition: { anyOf: ANY, flags: { has: ['ownClinic'] } },
    text: '개원 때부터 함께한 실장님이 봉투를 내밀었다. "더 좋은 조건을 제안받았어요."',
    choices: [
      { label: '월급을 올려 붙잡는다 (해마다 보수 −3%)', medPay: 0.97, effects: { mental: 2, social: 1 }, result: '실장님은 다음 날 아무 일 없었다는 듯 예약 전화를 받았다.' },
      { label: '고맙다고 보내 드리고 새로 뽑는다', effects: { mental: -3, social: 2 }, result: '석 달 동안 예약이 꼬였다. 새 직원이 자리를 잡는 데 반년이 걸렸다.' }
    ] });
  E.push({ id: 'cl_review', title: '별점 하나', ageMin: 35, ageMax: 70, route: [], weight: 6, once: true,
    condition: { anyOf: ANY, flags: { has: ['ownClinic'] } },
    text: '지도 앱에 별점 하나짜리 리뷰가 올라왔다. "대기 시간 40분. 다시는 안 감."',
    choices: [
      { label: '정중하게 답글을 단다', effects: { social: 2, fame: 1 }, result: '"불편을 드려 죄송합니다. 예약제를 늘리겠습니다." 그 아래로 단골들의 별점 다섯 개가 이어졌다.' },
      { label: '못 본 척한다', effects: { mental: -1 }, result: '자기 전에 그 리뷰를 몇 번이고 다시 읽었다.' },
      { label: '예약 시스템을 들인다 (300만원)', effects: { money: -300, mental: 2 }, result: '대기실 의자가 반쯤 비었다. 이상하게 마음이 놓였다.' }
    ] });
  E.push({ id: 'cl_rent', title: '건물주의 전화', ageMin: 37, ageMax: 68, route: [], weight: 6, once: true,
    condition: { anyOf: ANY, flags: { has: ['ownClinic'] } },
    text: '건물주가 커피를 사 들고 왔다. 웃으며 꺼낸 이야기는 임대료였다.',
    choices: [
      { label: '올려 주고 자리를 지킨다 (보수 −5%)', medPay: 0.95, effects: { mental: -1 }, result: '간판도, 단골도 그대로였다. 통장만 조금 가벼워졌다.' },
      { label: '근처로 옮긴다 (이전 비용 3,000만원)', effects: { money: -3000, mental: -2, social: 1 }, result: '이사 안내문을 붙였다. 단골 대부분이 새 주소로 찾아왔다.' }
    ] });
  E.push({ id: 'cl_expand', title: '한 층 더', ageMin: 40, ageMax: 60, route: [], weight: 5, once: true,
    condition: { anyOf: ANY, flags: { has: ['ownClinic'] }, money: { min: 5000 } },
    text: '위층이 비었다. 진료실을 넓히고 한 명을 더 들이면 대기가 줄 것 같았다.',
    choices: [
      { label: '넓히고 한 명을 더 들인다 (4,000만원 · 보수 +15%)', medPay: 1.15, effects: { money: -4000, mental: -2, social: 2 }, result: '공사 소음 사과 떡을 돌렸다. 석 달 뒤 대기실이 두 배가 되었다.' },
      { label: '지금 규모로 간다', effects: { mental: 2, bond: 1 }, result: '저녁 7시면 불을 끄고 집에 갔다.' }
    ] });
  E.push({ id: 'cl_handover', title: '병원을 넘기는 날', ageMin: 62, ageMax: 72, route: [], forced: true, weight: 1, once: true,   // 65세 '진료실 정리'보다 먼저
    condition: { anyOf: ANY, flags: { has: ['ownClinic'] } },
    text: '후배가 찾아왔다. "선배님 자리, 제가 이어받고 싶습니다. 환자분들도 그대로 모시고요."',
    choices: [
      { label: '넘기고 은퇴한다 (권리금 6,000만원)', retire: true, effects: { money: 6000, mental: 3, bond: 2 },
        milestone: { icon: '🗝️', text: '오래 지킨 자리를 후배에게 넘겼다' },
        result: '마지막 날, 단골들이 화분을 들고 왔다. 간판의 이름만 바뀌었다.' },
      { label: '아직은 내가 본다', effects: { health: -1 }, result: '"몇 년만 더요." 후배는 웃으며 명함을 두고 갔다.' }
    ] });

  // ── 직업마다 한 장면 ──
  E.push({ id: 'dt_kid', title: '울지 않기로 한 아이', ageMin: 30, ageMax: 65, route: [], weight: 6, once: true,
    condition: done('dentist'),
    text: '진료 의자에 앉은 일곱 살이 입을 꾹 다물었다. 엄마 뒤에 숨어 있다가 겨우 올라온 참이었다.',
    choices: [
      { label: '기구를 하나씩 보여 주며 천천히', effects: { bond: 2, social: 2, mental: 1 }, result: '"이건 바람 나오는 거, 이건 간지러운 거." 아이는 끝나고 스티커를 두 장 골랐다.' },
      { label: '빨리 끝내는 게 낫다', effects: { mental: 1 }, result: '눈물 한 방울이 떨어지기 전에 끝났다. 아이는 문을 나서며 손을 흔들었다.' }
    ] });
  E.push({ id: 'dt_implant', title: '상담실의 숫자', ageMin: 32, ageMax: 65, route: [], weight: 6, once: true,
    condition: done('dentist'),
    text: '경영 컨설턴트가 상담 매뉴얼을 내밀었다. "임플란트는 하나보다 둘을 권하셔야 합니다."',
    choices: [
      { label: '필요한 만큼만 권한다', effects: { fame: 3, mental: 2 }, result: '"다른 데서는 세 개 하라던데요." 환자는 그 뒤로 가족을 다 데려왔다.' },
      { label: '매뉴얼대로 한다 (+800만원)', effects: { money: 800, mental: -3 }, result: '그달 매출 그래프가 올랐다. 이상하게 퇴근길이 길었다.' }
    ] });
  E.push({ id: 'km_tonic', title: '수능 보약 철', ageMin: 30, ageMax: 65, route: [], weight: 6, once: true,
    condition: done('kdoctor'),
    text: '가을이 되자 "수험생 총명탕 있나요?" 전화가 하루에 열 통씩 왔다.',
    choices: [
      { label: '잠과 밥이 먼저라고 말해 준다', effects: { fame: 2, social: 2 }, result: '약 대신 생활표를 적어 줬다. 수능 끝나고 그 집 엄마가 귤 한 상자를 보냈다.' },
      { label: '찾는 대로 지어 준다 (+500만원)', effects: { money: 500 }, result: '약탕기가 밤늦게까지 돌았다.' }
    ] });
  E.push({ id: 'ph_regular', title: '단골 할머니의 약 봉투', ageMin: 30, ageMax: 70, route: [], weight: 6, once: true,
    condition: done('pharmacist'),
    text: '매달 오시는 할머니가 약 봉투 다섯 개를 카운터에 쏟았다. 병원 세 곳에서 받은 약이 섞여 있었다.',
    choices: [
      { label: '하나하나 정리해 드린다', effects: { bond: 3, fame: 2, mental: 1 }, result: '겹치는 약을 빼고 아침·저녁 칸을 나눠 드렸다. 다음 달, 할머니가 식혜를 들고 왔다.' },
      { label: '줄이 길어 다음에 오시라고 한다', effects: { mental: -1 }, result: '저녁 내내 그 봉투들이 마음에 걸렸다.' }
    ] });
  E.push({ id: 'vt_night', title: '밤 열한 시의 강아지', ageMin: 30, ageMax: 65, route: [], weight: 6, once: true,
    condition: done('vet'),
    text: '문을 닫으려는데 강아지를 안은 사람이 뛰어 들어왔다. "초콜릿을 먹었어요. 큰일 났죠?"',
    choices: [
      { label: '불을 다시 켠다', effects: { health: -1, fame: 2, bond: 2 }, result: '새벽 한 시, 강아지가 꼬리를 흔들었다. 보호자는 대기실 의자에서 잠들어 있었다.' },
      { label: '24시 동물병원을 알려 준다', effects: { mental: 1 }, result: '주소를 적어 주고 전화까지 걸어 두었다. 다음 날 "괜찮대요" 문자가 왔다.' }
    ] });
})(window.GAME_DATA.events);
