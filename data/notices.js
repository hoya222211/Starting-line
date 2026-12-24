// 한 해 중 랜덤 알림 (기획서 3-7). 대부분은 분위기 한 줄, 가끔 작은 변화(effects).
// cond 는 이벤트 조건과 같은 형식 + months(해당 달에만). 수치는 게임 밸런스 값.
(function (N) {
  const add = (id, text, cond, effects, weight) => N.push({ id, text, cond: cond || {}, effects: effects || null, weight: weight || 1 });
  const kid = { ageMin: 1, ageMax: 7 }, school = { ageMin: 8, ageMax: 13 }, teen = { ageMin: 14, ageMax: 19 };
  const adult = { ageMin: 20 }, senior = { ageMin: 60 };
  const C = (...objs) => Object.assign({}, ...objs);

  // ── 계절 (모든 나이) ──
  add('season_spring', '벚꽃이 피었다. 잠깐 걷기 좋은 날이었다.', { months: [3, 4] });
  add('season_yellowdust', '미세먼지 "매우 나쁨". 마스크를 챙겼다.', { months: [3, 4, 5] }, { health: -1 });
  add('season_rain', '장마. 신발이 마를 날이 없었다.', { months: [6, 7] }, { health: -1 });
  add('season_heat', '열대야로 밤새 뒤척였다.', { months: [7, 8] }, { mental: -1 });
  add('season_autumn', '하늘이 높아졌다. 괜히 기분이 좋았다.', { months: [9, 10] }, { mental: 1 });
  add('season_snow', '첫눈이 왔다.', { months: [11, 12] });
  add('season_cold', '한파 특보. 귀가 떨어질 것 같았다.', { months: [12, 1, 2] });
  add('season_chuseok', '추석. 송편을 빚었다.', { months: [9, 10], parentsAlive: true }, { bond: 1 });
  add('season_seollal', '설날. 떡국을 먹고 한 살을 더 먹었다.', { months: [1, 2] });

  // ── 유년기 ──
  add('kid_cartoon', '아침마다 만화 주제가를 따라 불렀다.', C(kid, { ageMin: 2 }));
  add('kid_playground', '놀이터에서 해 질 때까지 놀았다.', C(kid, { ageMin: 3 }), { health: 1 });
  add('kid_cold', '감기에 걸려 일주일 동안 콧물을 달고 살았다.', kid);
  add('kid_question', '"하늘은 왜 파래?"라고 묻다가 혼자 잠들었다.', C(kid, { ageMin: 3 }));
  add('kid_veggie', '시금치를 몰래 밥그릇 밑에 숨겼다.', C(kid, { ageMin: 2 }));
  add('kid_grandma', '할머니 댁에 다녀왔다. 주머니가 사탕으로 가득했다.', C(kid, { parentsAlive: true }), { bond: 1 });
  add('kid_busy_parents', '오늘도 어린이집에 마지막까지 남았다.', C(kid, { parent: ['busy'] }));
  add('kid_rich_trip', '가족 해외여행 사진이 거실에 한 장 늘었다.', C(kid, { wealth: ['rich'] }), { bond: 1 });
  add('kid_poor_toy', '친구가 가진 장난감을 한참 바라보다 집에 왔다.', C(kid, { wealth: ['poor'] }));

  // ── 초등 ──
  add('el_homework', '방학 숙제 일기를 개학 전날 몰아서 썼다.', C(school, { months: [8, 2] }));
  add('el_newclass', '새 학년, 새 반. 짝이 바뀌었다.', C(school, { months: [3] }));
  add('el_allowance', '세뱃돈을 받았다. 엄마가 "맡아 주겠다"고 했다.', C(school, { months: [1, 2] }));
  add('el_pcroom', '친구들과 처음으로 PC방에 가 봤다.', C(school, { ageMin: 11 }), { reflex: 1 });
  add('el_sports_day', '운동회 날, 청군이 이겼다.', C(school, { months: [5, 10] }), { social: 1 });
  add('el_phone', '반에서 휴대폰 없는 사람이 몇 명 안 남았다.', C(school, { wealth: ['poor'] }));
  add('el_academy_bus', '학원 버스가 동네를 세 바퀴 돌았다.', C(school, { wealth: ['rich', 'normal'] }));
  add('el_lunch_free', '급식 시간이 하루 중 제일 기다려졌다.', school);
  add('el_comic', '쉬는 시간마다 만화책을 돌려 봤다.', school, { sense: 1 });

  // ── 중고등 ──
  add('tn_midterm', '중간고사 기간. 독서실이 꽉 찼다.', C(teen, { months: [4, 5] }), { study: 1, mental: -1 });
  add('tn_final', '기말고사가 끝나자 다 같이 노래방에 갔다.', C(teen, { months: [7, 12] }), { mental: 1 });
  add('tn_crush', '좋아하는 사람이 생겼다. 아무에게도 말하지 않았다.', teen);
  add('tn_idol', '좋아하는 가수의 신곡이 나왔다. 하루 종일 들었다.', teen, { mental: 1 });
  add('tn_late_night', '새벽 두 시까지 휴대폰을 봤다.', teen, { health: -1 });
  add('tn_uniform', '교복 바지가 짧아졌다. 키가 컸다.', C(teen, { ageMax: 17 }));
  add('tn_mock', '모의고사 성적표가 나왔다.', C(teen, { ageMin: 17, months: [3, 6, 9] }));
  add('tn_suneung_100', '수능 D-100. 교실 칠판 숫자가 하루씩 줄었다.', C(teen, { ageMin: 19, months: [8] }), { mental: -1 });
  add('tn_parttime_pay', '알바비가 들어왔다. 엄마 생일 선물을 샀다.', C(teen, { ageMin: 16, wealth: ['poor'] }), { bond: 1 });
  add('tn_academy_fee', '학원비 고지서를 보는 엄마의 표정이 굳었다.', C(teen, { wealth: ['normal'] }));
  add('tn_tutor', '과외 선생님이 한 명 더 왔다.', C(teen, { wealth: ['rich'] }), { study: 1 });

  // ── 대학·청년 ──
  add('yo_tuition', '등록금 고지서가 나왔다.', C(adult, { ageMax: 25, route: ['study'], months: [2, 8] }));
  add('yo_scholarship_poor', '국가장학금이 들어왔다. 한숨 돌렸다.', C(adult, { ageMax: 25, route: ['study'], wealth: ['poor'], months: [3, 9] }), { money: 150, mental: 1 });
  add('yo_mt', 'MT에서 밤새 이야기했다.', C(adult, { ageMax: 24, route: ['study'], months: [3, 4] }), { social: 1 });
  add('yo_library', '시험 기간, 중앙도서관 자리 전쟁에서 졌다.', C(adult, { ageMax: 26, route: ['study'], months: [4, 6, 10, 12] }));
  add('yo_spec', '동기들이 하나둘 인턴에 붙었다.', C(adult, { ageMin: 22, ageMax: 27, route: ['study'] }), { mental: -1 });
  add('yo_rent_up', '원룸 월세가 또 올랐다.', C(adult, { ageMax: 45, housing: ['monthly'] }), { money: -20 });
  add('yo_parents_nag', '부모님이 "언제 독립할 거냐"고 물었다.', C(adult, { ageMin: 26, ageMax: 45, housing: ['parents'], parentsAlive: true }));
  add('yo_jeonse_renew', '전세 계약 갱신 날짜가 다가왔다.', C(adult, { housing: ['jeonse'] }));
  add('yo_convenience', '편의점 도시락으로 저녁을 해결했다.', C(adult, { ageMax: 35, money: { max: 2000 } }));
  add('yo_friend_wedding', '친구 결혼식 축의금으로 10만원이 나갔다.', C(adult, { ageMin: 26, ageMax: 40 }), { money: -10, social: 1 });
  add('yo_alone', '혼자 먹는 밥이 익숙해졌다.', C(adult, { ageMax: 45, housing: ['monthly', 'jeonse'], flags: { not: ['married'] } }));
  add('yo_debt_call', '모르는 번호로 전화가 왔다. 받지 않았다.', C(adult, { money: { max: -3000 } }), { mental: -1 });
  add('yo_savings', '통장 잔고를 확인하고 조용히 웃었다.', C(adult, { money: { min: 10000 } }), { mental: 1 });
  add('yo_parents_money', '부모님이 "필요하면 말해라"라고 하셨다.', C(adult, { ageMax: 32, wealth: ['rich'], parentsAlive: true }));
  add('yo_send_money', '이번 달도 부모님께 생활비를 조금 보냈다.', C(adult, { wealth: ['poor'], parentsAlive: true }), { money: -30, bond: 1 });

  // ── 회사 ──
  add('co_monday', '월요일 아침 회의가 두 시간을 넘겼다.', { route: ['company'] }, { mental: -1 });
  add('co_bonus', '성과급이 들어왔다.', { route: ['company'], months: [1, 2], flags: { has: ['employed'] } }, { money: 200, mental: 1 });
  add('co_dinner', '회식이 2차, 3차까지 이어졌다.', { route: ['company'] }, { health: -1, social: 1 });
  add('co_overtime', '이번 주는 매일 야근이었다.', { route: ['company'] }, { health: -1 });
  add('co_vacation', '연차를 내고 바다에 다녀왔다.', { route: ['company'], months: [7, 8] }, { mental: 2 });
  add('co_junior', '신입 후배가 들어왔다. 내가 벌써 선배라니.', { route: ['company'], ageMin: 27 });
  add('co_restructure', '회사에 구조조정 소문이 돌았다.', { route: ['company'], ageMin: 40 }, { mental: -1 });
  add('co_payday', '월급날. 통장을 스쳐 지나갔다.', { route: ['company'] });

  // ── 생계·장사 ──
  add('sv_shift', '새벽 근무가 끝나고 첫차를 탔다.', { route: ['survival'] }, { health: -1 });
  add('sv_rain_delivery', '비 오는 날 배달 콜이 몰렸다.', { route: ['survival'], months: [6, 7, 8] }, { money: 30, health: -1 });
  add('sv_minimum_wage', '최저임금이 올랐다는 뉴스를 봤다.', { route: ['survival'], months: [1] });
  add('sv_regular', '단골손님이 "오늘도 수고해요"라고 했다.', { anyOf: [{ route: ['survival'] }, { bizStage: ['stall', 'shop', 'shop2'] }] }, { mental: 1 });
  add('sv_contract', '계약서의 "계약 기간" 칸을 오래 들여다봤다.', { route: ['survival'] });
  add('bz_rent', '가게 월세 날이 돌아왔다.', { bizStage: ['shop', 'shop2'] }, { money: -50 });
  add('bz_review', '가게에 좋은 리뷰가 달렸다.', { bizStage: ['stall', 'shop', 'shop2', 'franchise'] }, { mental: 1, fame: 1 });
  add('bz_wet', '비 예보를 보고 재료를 반만 준비했다. 해가 떴다.', { bizStage: ['stall'] }, { money: -10 });
  add('bz_same_time', '손님 셋이 동시에 들어와 동시에 "여기요"라고 했다.', { bizStage: ['shop', 'shop2'] });
  add('bz_franchise_song', '가맹점마다 나오는 우리 노래를 꿈에서도 들었다.', { bizStage: ['franchise'] });
  add('su_coffee', '회의에서 "일단 해 보죠"가 열한 번 나왔다.', { bizStage: ['startup', 'growth'] });
  add('su_night_mail', '밤 열한 시에 이용자가 고맙다는 메일을 보냈다.', { bizStage: ['startup', 'growth', 'listed'] }, { mental: 1 });
  add('su_stock', '회사의 주가를 엘리베이터 화면에서 보았다. 못 본 척했다.', { bizStage: ['listed'] });
  add('mu_practice', '연습실 불을 마지막으로 껐다.', { musicStage: ['trainee', 'debut', 'mid', 'hot', 'star', 'solo', 'trainer', 'teacher', 'academy'] }, { sense: 1 });
  add('mu_busking', '거리에서 노래를 불렀다. 세 명이 멈춰 섰다.', { musicStage: ['creator'] }, { fame: 1 });

  // v1.45: 배우·방송인에게는 음악 이야기 대신
  add('ac_bus_ad', '버스 옆면에서 함께 촬영한 사람의 얼굴을 봤다.', { musicStage: ['actor'] });
  add('ac_lines', '설거지를 하며 대사를 외웠다. 그릇이 오늘따라 깨끗했다.', { musicStage: ['actor'] }, { sense: 1 });
  add('bc_taxi', '택시 기사님이 목소리를 먼저 알아들었다.', { musicStage: ['broadcaster'] }, { mental: 1 });
  add('bc_water', '녹화가 길어져 저녁을 김밥 한 줄로 때웠다.', { musicStage: ['broadcaster'] });
  // v1.46: 작곡가
  add('cm_hum', '버스에서 떠오른 가락을 휴대폰에 대고 흥얼거렸다. 앞자리 사람이 돌아봤다.', { musicStage: ['composer'] }, { sense: 1 });
  add('cm_file', '"최종"이라는 이름의 파일이 일곱 개가 되었다.', { musicStage: ['composer'] });
  // v1.47: 체육 해설
  add('sc_scarf', '경기장 앞 노점에서 목도리를 샀다. 어느 팀 것도 아닌 회색으로.', { pro: { field: 'sports', stage: ['caster'] } });
  add('sc_dishes', '설거지하는 소리를 나도 모르게 중계하고 있었다.', { pro: { field: 'sports', stage: ['caster'] } }, { mental: 1 });
  // v1.48: 게임 코치·감독
  add('gc_posture', '식당에서도 남의 앉은 자세를 고쳐 주고 싶어졌다.', { pro: { field: 'esports', stage: ['coach', 'manager'] } });
  add('gc_cushion', '선수들이 생일 선물로 허리 쿠션을 주었다. 카드에는 "오래 앉으세요"라고 적혀 있었다.', { pro: { field: 'esports', stage: ['coach', 'manager'] } }, { mental: 1 });
  // v1.50: 일러스트레이터·디자이너
  add('il_cafe', '카페에서 앞사람의 손을 그리다가 눈이 마주쳤다. 커피잔을 그리는 척했다.', { pro: { field: 'art', stage: ['illustrator'] } });
  add('ds_menu', '식당 메뉴판의 줄이 안 맞아서 밥맛이 조금 없었다.', { pro: { field: 'art', stage: ['designer'] } });
  // v1.64: 게임 선수
  add('pg_elevator', '엘리베이터 단추를 1초에 여덟 번 눌렀다. 엘리베이터는 그대로였다.', { pro: { field: 'esports', stage: ['semi', 'pro', 'star'] } });
  add('pg_ramen', '컵라면 3분을 재지 않고 맞혔다. 직업병이었다.', { pro: { field: 'esports', stage: ['semi', 'pro', 'star'] } }, { mental: 1 });
  add('pg_dream', '꿈에서도 졌다. 일어나서 리플레이를 찾았다.', { pro: { field: 'esports', stage: ['semi', 'pro', 'star'] } });
  // v1.63: 미술 작가
  add('hw_sleeve', '면접도 결혼식도 아닌데 옷장의 옷마다 물감이 조금씩 묻어 있었다.', { pro: { field: 'art', stage: ['emerging', 'artist', 'star'] } });
  add('hw_sky', '노을을 보다가 "저건 너무 과하다"고 중얼거렸다.', { pro: { field: 'art', stage: ['emerging', 'artist', 'star'] } }, { sense: 1 });
  add('hw_water', '붓 씻은 물을 커피인 줄 알고 마실 뻔했다. 색이 비슷했다.', { pro: { field: 'art', stage: ['emerging', 'artist', 'star'] } });
  // v1.61: 솔로 가수
  add('sl_shower', '욕실에서 부른 노래가 제일 좋았다. 욕실에는 관객석이 없었다.', { musicStage: ['solo'] });
  add('sl_cafe', '카페에서 내 노래가 나왔다. 옆자리 사람이 이어폰을 꽂았다.', { musicStage: ['solo'] });
  // v1.60: 연습생·아이돌
  const mst = (...m) => ({ musicStage: m });
  add('tr_step', '횡단보도의 하얀 줄을 여덟 박자에 맞춰 건넜다.', mst('trainee'));
  add('tr_mirror', '유리창만 보면 저절로 안무가 시작됐다. 안에서 식사하던 손님이 박수를 쳤다.', mst('trainee'));
  add('id_wake', '알람 소리가 우리 타이틀곡이었다. 이제 전주만 들어도 졸렸다.', mst('debut', 'mid', 'hot', 'star'));
  add('id_wave', '택시가 섰는데 나도 모르게 손을 흔들어 주었다. 택시가 그냥 갔다.', mst('debut', 'mid', 'hot', 'star'));
  // v1.59: 회사원 직무
  const role = r => ({ role: [r] });
  add('wr_mk', '친구의 문자에 맞춤법보다 문구를 먼저 고쳐 주었다.', role('marketing'));
  add('wr_hr', '소개팅에서 "본인의 장단점은요?"라고 물었다. 정적이 흘렀다.', role('hr'));
  add('wr_fi', '모임 회비가 1원까지 맞았다. 혼자 기뻐했다.', role('finance'));
  add('wr_sl', '택시에서 내리며 기사님께 명함을 드렸다.', role('sales'));
  add('wr_pn', '가족 여행 일정표에 "기대 효과" 칸을 만들었다.', role('planning'));
  add('wr_dv', '엘리베이터가 멈추자 다들 나를 보았다. 개발자라는 이유였다.', role('dev'));
  add('wr_rs', '라면 물을 비커로 재고 싶어졌다.', role('research'));
  add('wr_pd', '마트 계산대의 벨트가 조금 느리다는 생각을 했다.', role('production'));
  add('wr_ds', '식당 메뉴판의 줄 간격 때문에 주문을 늦게 했다.', role('design'));
  // v1.58: 공직
  const pub = b => ({ branch: [b] });
  add('of_salute', '편의점 문을 나서다 유리에 비친 나에게 경례할 뻔했다.', pub('officer'));
  add('nc_towel', '집에서 수건을 개는데 모서리가 칼 같았다. 가족이 자로 재 보았다.', pub('nco'));
  add('pl_siren', '텔레비전에서 사이렌 소리가 났다. 신발을 신고 있었다.', pub('police'));
  add('cv_stamp', '아이 숙제장을 보고 나도 모르게 "검토하였음"이라고 말했다.', pub('civil'));
  // v1.56: 의료직
  const med = p => ({ medical: { profession: p } });
  add('md_handwash', '집에 와서도 손을 40초 동안 씻었다. 가족이 물을 잠갔다.', med('doctor'));
  add('dt_movie', '영화 속 주인공이 울고 있는데 어금니가 먼저 보였다.', med('dentist'));
  add('km_tea', '카페에서 대추차를 시켰다. 한 모금 마시고 무엇이 빠졌는지 알았다.', med('kdoctor'));
  add('ph_beans', '저녁밥의 콩을 다섯 알씩 밀어 세고 있었다.', med('pharmacist'));
  add('vt_hair', '검은 옷을 새로 샀다. 십 분 만에 회색이 되었다.', med('vet'));
  // v1.55: 음악을 가르치는 사람, 거리·영상의 가수
  add('ml_elevator', '엘리베이터 안내음이 반음 낮다는 것을 혼자 알아챘다. 아무에게도 말하지 않았다.', { musicStage: ['trainer', 'teacher', 'academy'] });
  add('ml_hum', '길에서 학생이 내가 가르친 노래를 흥얼거리며 지나갔다. 부르지 않고 끝까지 들었다.', { musicStage: ['trainer', 'teacher', 'academy'] }, { mental: 1 });
  add('mk_coin', '세탁기에서 백 원짜리 여섯 개가 나왔다. 공연 때 입은 바지였다.', { musicStage: ['creator'] });
  add('mk_weather', '일기 예보를 하루에 네 번 봤다. 비 올 확률 30퍼센트는 참 어려운 숫자였다.', { musicStage: ['creator'] });
  // v1.54: 체육 코치·감독, 입시 체육학원
  add('ct_whistle_home', '집에서 물을 달라고 하면서 손뼉을 두 번 쳤다. 가족들이 모였다.', { pro: { field: 'sports', stage: ['coach', 'manager'] } });
  add('ct_kids_shoes', '신발장에 선수들이 놓고 간 음료수가 하나 있었다. 뚜껑에 "코치님 거"라고 적혀 있었다.', { pro: { field: 'sports', stage: ['coach'] } }, { mental: 1 });
  add('pa_tape', '주머니에서 동전을 꺼내려다 줄자가 나왔다. 편의점 직원이 놀랐다.', { pro: { field: 'sports', stage: ['academy'] } });
  add('pa_puddle', '비 온 길에서 물웅덩이를 뛰어넘었다. 무심코 거리를 재고 있었다.', { pro: { field: 'sports', stage: ['academy'] } }, { mental: 1 });
  // v1.53: 미술 학원 강사·웹툰 작가
  add('at_apron', '마트 계산대에서 점원이 물었다. "볼에 파란 물감 묻으셨어요." 아침부터였다.', { pro: { field: 'art', stage: ['teacher'] } });
  add('wt_bus', '버스에서 싸우는 두 사람의 대사가 너무 좋아서 한 정거장을 더 갔다.', { pro: { field: 'art', stage: ['webtoon'] } });

  // ── 결혼·육아·가족 ──
  add('fm_anniversary', '결혼기념일을 깜빡할 뻔했다.', { flags: { has: ['married'] } });
  add('fm_spouse_cook', '배우자가 끓여 준 된장찌개가 맛있었다.', { flags: { has: ['married'] } }, { bond: 1 });
  add('fm_fight', '사소한 일로 배우자와 다퉜다.', { flags: { has: ['married'] } }, { mental: -1 });
  add('fm_kid_sick', '아이가 열이 나서 회사에 반차를 냈다.', { counters: { childCount: { min: 1 } }, ageMax: 50 });
  add('fm_kid_drawing', '아이가 그린 그림이 냉장고에 붙었다.', { counters: { childCount: { min: 1 } }, ageMax: 50 }, { bond: 1 });
  add('fm_kid_academy', '아이 학원비가 또 올랐다.', { counters: { childCount: { min: 1 } }, ageMin: 35, ageMax: 60 }, { money: -50 });
  add('fm_parents_call', '어머니에게서 "밥은 먹었니" 전화가 왔다.', { ageMin: 20, parentsAlive: true }, { bond: 1 });
  add('fm_parents_old', '부모님 뒷모습이 많이 작아 보였다.', { ageMin: 35, parentsAlive: true });
  add('fm_grave', '부모님 산소에 다녀왔다.', { ageMin: 30, parentsAlive: false, months: [4, 9, 10] }, { bond: 1 });

  // ── 중년·노년 ──
  add('md_back', '허리가 예전 같지 않다.', { ageMin: 40 }, { health: -1 });
  add('md_glasses', '돋보기를 맞췄다. 글씨가 커졌다.', { ageMin: 45, ageMax: 60 });
  add('md_reunion', '동창회에서 다들 건강 이야기만 했다.', { ageMin: 45, ageMax: 65 });
  add('md_mortgage', '대출 이자 알림 문자가 왔다.', { ageMin: 33, ageMax: 60, money: { max: 20000 } });
  add('sn_park', '공원 벤치에 앉아 비둘기를 셌다.', senior, { mental: 1 });
  add('sn_hospital', '병원 가는 날이 달력에 늘었다.', senior, { health: -1 });
  add('sn_pension', '연금이 들어왔다.', C(senior, { months: [1, 4, 7, 10] }), { money: 50 });
  add('sn_pension_low', '연금만으로는 한 달이 빠듯했다.', C(senior, { money: { max: 3000 } }));
  add('sn_tv', '오래된 드라마 재방송을 봤다.', senior);
  add('sn_grandchild', '손주 사진이 휴대폰 배경 화면이 되었다.', C(senior, { counters: { childCount: { min: 1 } } }), { bond: 1 });
  add('sn_alone', '하루 종일 아무와도 말하지 않은 날이었다.', C(senior, { bond: { max: 30 } }), { mental: -1 });
  add('sn_friend_gone', '오랜 친구의 부고 문자를 받았다.', { ageMin: 70 }, { mental: -1 });
  // 황혼 (80~, v0.11)
  const tw = { ageMin: 80 };
  add('tw_glasses', '돋보기를 써야 문자가 읽혔다.', tw);
  add('tw_lunch', '복지관 점심 메뉴가 은근히 기다려졌다.', tw, { mental: 1 });
  add('tw_janggi', '경로당에서 장기를 두다 한 판 이겼다.', tw, { mental: 1, social: 1 });
  add('tw_calendar', '오늘이 무슨 요일인지 달력을 한 번 더 보았다.', tw);
  add('tw_video', '손주가 보낸 영상을 몇 번이고 다시 보았다.', C(tw, { counters: { childCount: { min: 1 } } }), { bond: 1 });
  add('tw_sun', '볕 좋은 날, 의자를 내놓고 햇볕을 쬐었다.', C(tw, { months: [3, 4, 5, 9, 10] }), { mental: 1 });
  add('tw_name', '아는 얼굴인데 이름이 금방 떠오르지 않았다.', tw);
  add('tw_radio', '라디오에서 젊은 날 듣던 노래가 나왔다.', tw, { mental: 1 });
  add('tw_snow', '첫눈이 왔다. 미끄러질까 오늘은 집에 있었다.', C(tw, { months: [12, 1] }));
  add('tw_call', '안부 전화가 왔다. "밥은 드셨어요?"', C(tw, { counters: { childCount: { min: 1 } } }), { bond: 1 });

  // ── 형편·돈 (나이 무관) ──
  add('mn_price', '장바구니 물가가 또 올랐다.', { ageMin: 20 });
  add('mn_lotto', '로또를 샀다. 역시나였다.', { ageMin: 20 }, { money: -1 });
  add('mn_rich_gift', '가족 모임에서 비싼 선물이 오갔다.', { wealth: ['rich'] });
  add('mn_poor_bill', '관리비 고지서를 두 번 확인했다.', { wealth: ['poor'], ageMin: 20 });
})(window.GAME_DATA.notices = []);
