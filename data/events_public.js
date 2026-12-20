// 공직 루트 이벤트 (기획서 7-3-2, v0.9): 사관학교·경찰대, ROTC, 부사관, 진급 심사, 계급 정년, 공무원 시험
// getJob { kind: 'public', branch, rank?, term? } 로 임관·합격한다. 계급·보수는 data/public.js
(function (E) {
  const P = window.GAME_DATA.public;

  // ── 사관학교·경찰대 졸업 → 임관 (진학은 events_study.js 진로 결정에서 고른다) ──
  E.push({ id: 'pub_academy_grad', title: '졸업과 임관', ageMin: 22, ageMax: 40, route: [], forced: true, weight: 1, once: true,
    condition: { flags: { has: ['academy'] }, ageReached: 'academyGrad', jobKind: ['none'] },
    text: '졸업식 날, 연병장에 모자가 일제히 하늘로 날아올랐다. 부모님이 계급장을 달아 주었다.',
    choices: [
      { label: '육군 소위로 임관한다', showIf: { flagIs: { academy: 'officer' } },
        getJob: { kind: 'public', branch: 'officer' }, effects: { mental: 4, bond: 3 },
        result: '첫 부대는 지도에서 한참 찾아야 하는 곳이었다.' },
      { label: '경위로 임관한다', showIf: { flagIs: { academy: 'police' } },
        getJob: { kind: 'public', branch: 'police' }, effects: { mental: 4, bond: 3 },
        result: '첫 발령지 지구대의 야간 근무표에 내 이름이 올라 있었다.' }
    ] });
  E.push({ id: 'pub_academy_life', title: '생도의 하루', ageMin: 20, ageMax: 24, route: ['academy'], weight: 8, once: true,
    condition: { flags: { has: ['academy'] } },
    text: '기상 나팔이 울리고 3분 만에 침구를 각 잡아 개야 했다. 동기 하나가 몰래 웃음을 참았다.',
    choices: [
      { label: '체력 단련에 매달린다', effects: { health: 4, mental: -1 }, result: '구보 기록이 동기 중 열 번째 안에 들었다.' },
      { label: '동기들과 버틴다', effects: { social: 3, bond: 2 }, result: '외박 나간 날 동기들과 국밥집에서 한참 웃었다.' },
      { label: '학과 공부를 챙긴다', effects: { study: 3 }, result: '도서관 불이 꺼질 때까지 앉아 있었다.' }
    ] });

  // ── ROTC: 4년제 대학생이 20~22세에 한 번 (의치한약수·전문대는 제외) ──
  // 남성은 붙으면 따로 입대하지 않으므로 졸업 나이에서 병역 2년을 뺀다
  E.push({ id: 'uni_rotc', title: 'ROTC 모집', ageMin: 20, ageMax: 22, route: ['study'], forced: true, weight: 3, once: true,
    condition: { flags: { has: ['university', 'major'], not: ['medical', 'rotcAsked', 'inService', 'served'] },
      anyOf: ['top', 'mid', 'low', 'national', 'regional'].map(t => ({ flagIs: { uniTier: t } })) },
    text: '학생회관 앞에 ROTC 모집 현수막이 걸렸다. 단복을 입은 선배가 전단지를 건넸다.',
    choices: [
      { label: '지원한다', showIf: { gender: 'm' }, setFlag: { rotcAsked: true }, check: { id: 'check_rotc',
          onSuccess: { setFlag: { rotcPending: true }, incFlag: { gradAge: -2 }, milestone: { icon: '🎖️', text: P.text.rotc },
            result: '졸업하면 소위로 임관한다. 따로 입대하지 않아도 된다.' },
          onFail: { effects: { mental: -2 } } } },
      { label: '지원한다', showIf: { gender: 'f' }, setFlag: { rotcAsked: true }, check: { id: 'check_rotc',
          onSuccess: { setFlag: { rotcPending: true }, milestone: { icon: '🎖️', text: P.text.rotc },
            result: '졸업하면 소위로 임관한다.' },
          onFail: { effects: { mental: -2 } } } },
      { label: '관심 없다', setFlag: { rotcAsked: true }, result: '전단지는 가방 속에서 구겨졌다.' }
    ] });
  E.push({ id: 'pub_rotc_commission', title: 'ROTC 임관', ageMin: 21, ageMax: 30, route: [], forced: true, weight: 2, once: true,
    condition: { graduated: true, flags: { has: ['rotcPending'] }, jobKind: ['none'] },
    text: '졸업식 다음 날 임관식이 있었다. 학사모 대신 정모를 썼다.',
    choices: [
      { label: '소위로 임관한다', setFlag: { rotcPending: false }, getJob: { kind: 'public', branch: 'officer', term: P.rotcTerm },
        effects: { mental: 2, social: 2 }, result: '소대원 대부분이 나보다 한두 살 어렸다.' }
    ] });
  // 의무 복무가 끝나면: 장기 복무 지원 또는 전역해 취업 (전역하면 공채 시즌이 나온다)
  const DISCHARGE = { retire: 'discharged', changeRoute: 'study', setFlag: { employed: false, termDone: false } };
  E.push({ id: 'pub_term_end', title: '의무 복무를 마치며', ageMin: 22, ageMax: 35, route: [], forced: true, weight: 2, once: true,
    condition: { flags: { has: ['termDone'] }, jobKind: ['public'] },
    text: '전역 신고를 앞두고 중대장실에 불려 갔다. "장기 복무, 생각해 봤나?"',
    choices: [
      { label: '장기 복무를 지원한다', setFlag: { termDone: false }, check: { id: 'check_long_service',
          onSuccess: { effects: { mental: 3 }, result: '군복을 조금 더 오래 입게 되었다.' },
          onFail: Object.assign({ effects: { mental: -2 }, result: '전역 날, 위병소를 나서며 한 번 뒤돌아봤다.' }, DISCHARGE) } },
      Object.assign({ label: '전역해 취업을 준비한다', effects: { mental: 2 },
        result: '전역모를 쓰고 부대 정문을 나섰다. 이력서 경력란에 "소대장"이 생겼다.' }, DISCHARGE)
    ] });

  // ── 부사관: 복무 중인 남성 (기획서 7-3-2) ──
  E.push({ id: 'mil_nco', title: '부사관 지원', ageMin: 20, ageMax: 27, route: [], weight: 20, once: true,
    condition: { gender: 'm', flags: { has: ['inService'] } },
    text: '행정반 게시판에 부사관 모집 공고가 붙었다. 분대장이 "너 군대 체질이야"라며 웃었다.',
    choices: [
      { label: '지원한다', check: { id: 'check_nco',
          onSuccess: { getJob: { kind: 'public', branch: 'nco' }, effects: { mental: 2 },
            result: '전역 대신 하사 계급장을 달았다.' },
          onFail: { effects: { mental: -2 }, result: '전역일 달력에 다시 동그라미를 쳤다.' } } },
      { label: '전역 날짜를 센다', effects: { mental: 1 }, result: '관물대 안쪽에 전역까지 남은 날을 적어 두었다.' }
    ] });

  // ── 진급·승진 심사 (장교·부사관·경찰·공무원) ──
  // 제목: "대위 진급 심사", "경감 승진 심사"
  E.push({ id: 'pub_promotion', title: '{nextRank} {promoWord}', ageMin: 20, ageMax: 59, route: [], forced: true, weight: 1, once: false,
    condition: { jobKind: ['public'], promoDue: true },
    text: ['심사 시즌이 돌아왔다. 근무평정 서류를 몇 번이나 다시 확인했다.',
      '심사 명단이 게시판에 붙었다. 이름을 찾는 데 한참 걸렸다.',
      '선배가 "이번엔 될 거야"라며 어깨를 두드렸다. 그 말이 오히려 마음을 무겁게 했다.',
      '심사를 앞두고 지난 몇 년의 일지를 다시 넘겨 보았다.'],
    choices: [
      { label: '평소 하던 대로 한다', check: { id: 'check_pub_promotion',
          onSuccess: { promote: true, effects: { mental: 3 } },
          onFail: { promoteFail: true, effects: { mental: -3 } } } },
      { label: '험지 근무를 자원해 점수를 쌓는다', effects: { health: -2, bond: -2 },
        check: { id: 'check_pub_promotion', bonus: [{ label: '험지 근무', value: 2 }],
          onSuccess: { promote: true },
          onFail: { promoteFail: true, effects: { mental: -3 } } } }
    ] });

  // ── 임명·역량평가 (v0.63): 단순한 승진 심사가 아닌 자리 ──
  // 공무원 4급(과장)·3급(국장, 게임에서는 고위공무원단 입구로 단순화)은 승진 심사 대신 역량평가 (인사혁신처 제도).
  // priority 1 이라 같은 해의 승진 심사(pub_promotion)보다 먼저 나온다. 떨어지면 승진 심사처럼 2년 뒤 다시.
  const GATE = () => ({
    onSuccess: { promote: true, effects: { mental: 4 } },
    onFail: { promoteFail: true, effects: { mental: -3 } } });
  E.push({ id: 'pub_gate_g4', title: '과장급 역량평가', ageMin: 25, ageMax: 59, route: [], forced: true, priority: 1, weight: 1, once: false,
    condition: { jobKind: ['public'], branch: ['civil'], promoDue: true, nextRank: ['g4'] },
    text: ['승진 후보 명단에 이름이 올랐다. 과장 자리에 앉으려면 역량평가를 먼저 통과해야 한다.',
      '다시 역량평가 날이 잡혔다. 지난번 평가위원의 질문을 수첩 첫 장에 적어 두었다.'],
    choices: [
      { label: '평소 하던 대로 본다', check: Object.assign({ id: 'check_gate_g4' }, GATE()) },
      { label: '주말마다 모의 평가 연습을 한다', effects: { mental: -2, bond: -1 },
        check: Object.assign({ id: 'check_gate_g4', bonus: [{ label: '모의 평가 연습', value: 2 }] }, GATE()) }
    ] });
  E.push({ id: 'pub_gate_g3', title: '고위공무원단 역량평가', ageMin: 30, ageMax: 59, route: [], forced: true, priority: 1, weight: 1, once: false,
    condition: { jobKind: ['public'], branch: ['civil'], promoDue: true, nextRank: ['g3'] },
    text: ['국장 자리를 앞두고 고위공무원단 역량평가 통지가 왔다. 하루 동안 모의 직무 과제 네 개를 치른다.',
      '두 번째 고위공무원단 역량평가. 이번엔 과제 순서까지 머릿속에 그려 두었다.'],
    choices: [
      { label: '평소 하던 대로 본다', check: Object.assign({ id: 'check_gate_g3' }, GATE()) },
      { label: '고위공무원단 후보자 과정을 먼저 듣는다', effects: { mental: -2 },
        check: Object.assign({ id: 'check_gate_g3', bonus: [{ label: '후보자 과정', value: 2 }] }, GATE()) }
    ] });
  // 장군: 준장 진급자는 대통령에게 삼정검을 받는다
  E.push({ id: 'pub_samjeong', title: '삼정검', ageMin: 40, ageMax: 60, route: [], forced: true, weight: 1, once: true,
    condition: { jobKind: ['public'], flagIn: { rank_officer: ['gen'] } },
    text: '준장 진급자들이 한 줄로 섰다. 대통령이 한 사람씩 삼정검을 건넸다. 칼집에 새겨진 글자를 손끝으로 더듬었다.',
    choices: [
      { label: '가족을 수여식에 부른다', effects: { bond: 4, mental: 2, fame: 3 }, result: '사진 속 가족들이 나보다 더 긴장한 얼굴이었다.' },
      { label: '식이 끝나자 바로 부대로 돌아간다', effects: { fame: 4, bond: -1 }, result: '여단장실 책상 위에 검을 올려 두고 첫 결재를 했다.' }
    ] });
  // 경찰 총경·경무관: 경찰청장 추천 → 행정안전부장관 제청 → 국무총리 → 대통령 임용 (경찰공무원법)
  E.push({ id: 'pub_police_chief', title: '총경 임용과 첫 서장 발령', ageMin: 35, ageMax: 60, route: [], forced: true, weight: 1, once: true,
    condition: { jobKind: ['public'], flagIn: { rank_police: ['ssupt'] } },
    text: '경찰청장의 추천과 장관의 제청을 거쳐 대통령 명의의 임용장이 나왔다. 곧 첫 경찰서장 발령이 난다.',
    choices: [
      { label: '사건이 많은 도시 경찰서를 맡는다', effects: { fame: 5, mental: -3, health: -1 }, result: '취임 첫 주에 큰 사건이 두 건 터졌다. 서장실 불이 새벽까지 켜져 있었다.' },
      { label: '조용한 지방 경찰서로 간다', effects: { mental: 3, bond: 3, fame: 1 }, result: '취임식이 끝나자 지역 어르신들이 떡을 들고 찾아왔다.' }
    ] });
  E.push({ id: 'pub_police_cmdr', title: '경무관 임용', ageMin: 40, ageMax: 60, route: [], forced: true, weight: 1, once: true,
    condition: { jobKind: ['public'], flagIn: { rank_police: ['cmdr'] } },
    text: '어깨의 무궁화가 태극무궁화로 바뀌었다. 대통령 임용장과 함께 시·도경찰청 부장 발령이 났다.',
    choices: [
      { label: '현장 출신답게 현장을 챙긴다', effects: { fame: 3, social: 2, mental: -1 }, result: '부장실보다 지구대에서 더 자주 보였다.' },
      { label: '후배들이 올라올 길을 닦는다', effects: { bond: 3, social: 1 }, result: '내가 막혔던 자리마다 후배들의 이름을 적어 두었다.' }
    ] });

  // 계급 정년: 진급 심사를 다 떨어지면 전역 (장교 대위부터, 부사관 상사)
  E.push({ id: 'pub_forced_out', title: '계급 정년', ageMin: 25, ageMax: 59, route: [], forced: true, weight: 1, once: true,
    condition: { jobKind: ['public'], promoStuck: true },
    text: '마지막 진급 심사 결과가 나왔다. 계급 정년까지 남은 시간이 손에 잡힐 듯 짧았다.',
    choices: [
      { label: '경력을 살려 재취업한다', retire: 'discharged', check: { id: 'check_job_move',
          onSuccess: { getJob: { kind: 'company', size: 'small', role: 'planning' }, result: '중소기업 관리직으로 새 명함을 받았다.' },
          onFail: { changeRoute: 'survival', effects: { mental: -3 }, result: '경비 일부터 다시 시작했다.' } } },
      { label: '작은 가게를 연다', retire: 'discharged', check: { id: 'check_small_shop',
          onSuccess: { changeRoute: 'business', effects: { money: 2000, mental: 4 } },
          onFail: { effects: { money: -2000, mental: -5 } } } },
      { label: '한동안 쉬다가 다시 일을 찾는다', retire: 'discharged', changeRoute: 'survival', effects: { mental: 4, bond: 3 },
        result: '군화를 신발장 맨 안쪽에 넣었다. 반년 쉬고 나서 물류센터 관리 일을 시작했다.' }
    ] });

  // 60세 정년
  E.push({ id: 'pub_retire', title: '정년 퇴임', ageMin: 60, ageMax: 70, route: [], forced: true, weight: 1, once: true,
    condition: { jobKind: ['public'], branch: ['police', 'civil'] },   // 군인은 아래 pub_retire_mil, 교원은 62세 (events_teacher.js tc_retire)
    text: '퇴임식에서 후배가 감사패를 읽었다. 첫 근무지 이름이 나오자 목이 메었다.',
    choices: [
      { label: '퇴직금을 받고 쉰다', retire: true, effects: { mental: 4, bond: 2 }, result: '다음 날 아침, 제복 대신 등산복을 입었다.' },
      { label: '경비·계약직으로 다시 일한다', retire: true, changeRoute: 'survival', result: '근무 일지를 쓰는 손이 여전히 반듯했다.' }
    ] });

  // 군인은 퇴임·퇴직이 아니라 전역 (v1.52)
  E.push({ id: 'pub_retire_mil', title: '전역식', ageMin: 60, ageMax: 70, route: [], forced: true, weight: 1, once: true,
    condition: { jobKind: ['public'], branch: ['officer', 'nco'] },
    text: '연병장에 부대가 늘어섰다. 마지막 경례를 받는데 첫 부임지의 흙냄새가 떠올랐다. 손을 내리는 데 평소보다 오래 걸렸다.',
    choices: [
      { label: '군복을 벗고 쉰다', retire: 'dischargedAge', effects: { mental: 4, bond: 2 }, result: '다음 날 아침 여섯 시에 저절로 눈이 떠졌다. 기상나팔은 울리지 않았다.' },
      { label: '경비·계약직으로 다시 일한다', retire: 'dischargedAge', changeRoute: 'survival', result: '근무 일지를 쓰는 손이 여전히 반듯했다.' }
    ] });

  // 공직 생활 이야기
  E.push({ id: 'pub_officer_story', title: '훈련', ageMin: 22, ageMax: 59, route: ['public'], weight: 6, once: true,
    condition: { branch: ['officer', 'nco'] },
    text: '혹한기 훈련 첫날 밤, 텐트 안 온도계가 영하 18도를 가리켰다.',
    choices: [
      { label: '병사들 텐트를 한 바퀴 돈다', effects: { social: 3, health: -1 }, result: '핫팩을 나눠 주고 돌아오니 손이 얼얼했다.' },
      { label: '작전 계획을 다시 점검한다', effects: { study: 2 }, result: '다음 날 훈련은 계획대로 굴러갔다.' }
    ] });
  E.push({ id: 'pub_military_move', title: '전속 명령', ageMin: 24, ageMax: 55, route: ['public'], weight: 6, once: true,
    condition: { branch: ['officer', 'nco'] },
    text: '또 전속 명령이 났다. 이번엔 강원도 산골이었다. 가족이 이사 상자를 다시 꺼냈다.',
    choices: [
      { label: '가족과 함께 간다', effects: { bond: 2, mental: -2 }, result: '관사 창밖으로 눈 덮인 산이 보였다.' },
      { label: '혼자 내려간다', effects: { bond: -4, money: 200 }, result: '주말마다 고속버스를 탔다.' }
    ] });
  E.push({ id: 'pub_police_story', title: '야간 출동', ageMin: 22, ageMax: 59, route: ['public'], weight: 6, once: true,
    condition: { branch: ['police'] },
    text: '새벽 3시, 길을 잃은 할머니를 찾는다는 신고가 들어왔다.',
    choices: [
      { label: '골목을 하나하나 뒤진다', effects: { health: -2, bond: 3, mental: 3 }, result: '버스 정류장 벤치에서 할머니를 찾았다. 손이 차가웠다.' },
      { label: 'CCTV부터 확인한다', effects: { study: 2, mental: 2 }, result: '화면 속 걸음걸이를 따라가 한 시간 만에 찾았다.' }
    ] });
  E.push({ id: 'pub_civil_story', title: '민원 창구', ageMin: 22, ageMax: 59, route: ['public'], weight: 6, once: true,
    condition: { branch: ['civil'] },
    text: '민원 창구 앞에서 한 어르신이 서류를 몇 번이나 다시 내밀었다. 무슨 서류가 필요한지 모르겠다고 했다.',
    choices: [
      { label: '처음부터 같이 채워 드린다', effects: { social: 2, bond: 2, mental: 1 }, result: '어르신이 사탕 두 개를 놓고 갔다.' },
      { label: '안내문을 쉽게 고쳐 쓴다', effects: { study: 2, fame: 1 }, result: '다음 달부터 같은 질문이 눈에 띄게 줄었다.' }
    ] });

  // ── 공무원 시험·고시 (기획서 7-3-2): 해마다 시험, 응시 횟수가 쌓인다 ('끝나지 않은 시험' 엔딩: 10회 이상) ──
  const START9 = { setFlag: { examTrack: 'g9' }, setFlagAge: { examAt: 1 }, retire: 'examPath', changeRoute: 'exam' };
  const START5 = { setFlag: { examTrack: 'g5' }, setFlagAge: { examAt: 1 }, retire: 'examPath', changeRoute: 'exam' };
  E.push({ id: 'exam_start', title: '시험 준비', ageMin: 22, ageMax: 38, route: [], weight: 5, once: true,
    condition: { jobKind: ['none', 'survival', 'company'], flags: { not: ['examTrack', 'publicCareer', 'inService', 'musicTrainee', 'academy'] },
      anyOf: [{ graduated: true, flags: { has: ['university'] } }, { flags: { has: ['uniDecided'], not: ['university'] } }] },
    text: '노량진 학원 전단지가 지하철 의자에 놓여 있었다. "안정된 삶, 늦지 않았습니다."',
    choices: [
      Object.assign({ label: '9급 공무원 시험을 준비한다', effects: { mental: -2 }, result: '독서실 한 칸을 끊고 기출문제집을 샀다.' }, START9),
      Object.assign({ label: '5급 공채(고시)를 준비한다', showIf: { study: { min: P.minStudyExam5 } }, effects: { mental: -3 },
        result: '신림동 고시원 방은 책상과 침대 사이가 한 뼘이었다.' }, START5),
      { label: '지금 하던 일을 계속한다', effects: { mental: 1 }, result: '전단지는 다음 역에서 내린 누군가가 가져갔다.' }
    ] });
  // 해마다 시험 (준비를 시작한 다음 해부터)
  const PASS = (rank) => ({ getJob: { kind: 'public', branch: 'civil', rank }, setFlag: { examTrack: false }, effects: { mental: 8, bond: 3 } });
  E.push({ id: 'exam_try', title: '시험 날', ageMin: 22, ageMax: 60, route: ['exam'], forced: true, weight: 1, once: false,
    condition: { flags: { has: ['examTrack'] }, ageReached: 'examAt' },
    text: ['시험장 교실의 시계 초침 소리가 유난히 크게 들렸다.',
      '시험지를 넘기는 소리가 교실을 채웠다. 작년과 같은 자리였다.',
      '수험표를 쥔 손에 땀이 찼다. 이번이 몇 번째인지 세다가 그만두었다.',
      '아침 도시락을 반도 못 먹고 시험장에 들어갔다.',
      '감독관이 "시작하세요"라고 말하는 순간, 머릿속이 하얘졌다가 다시 맑아졌다.'],
    choices: [
      { label: '9급 시험을 본다', showIf: { flagIs: { examTrack: 'g9' } }, incFlag: { examTries: 1 }, setFlagAge: { examAt: 1 },
        check: { id: 'check_exam9', onSuccess: PASS(0), onFail: { effects: { mental: -4 } } } },
      { label: '5급 공채를 본다', showIf: { flagIs: { examTrack: 'g5' } }, incFlag: { examTries: 1 }, setFlagAge: { examAt: 1 },
        check: { id: 'check_exam5', onSuccess: PASS(P.exam5Rank), onFail: { effects: { mental: -5 } } } },
      { label: '9급으로 눈을 낮춘다', showIf: { flagIs: { examTrack: 'g5' }, counters: { examTries: { min: 3 } } },
        setFlag: { examTrack: 'g9' }, incFlag: { examTries: 1 }, setFlagAge: { examAt: 1 },
        check: { id: 'check_exam9', onSuccess: PASS(0), onFail: { effects: { mental: -4 } } } },
      { label: '시험을 그만두고 일을 시작한다', showIf: { counters: { examTries: { min: 2 } } },
        setFlag: { examTrack: false }, changeRoute: 'survival', effects: { mental: 2 },
        result: '수험서를 중고로 팔았다. 생각보다 값을 쳐 주었다.' }
    ] });
  E.push({ id: 'exam_life', title: '수험 생활', ageMin: 22, ageMax: 60, route: ['exam'], weight: 8, once: true,
    condition: { flags: { has: ['examTrack'] } },
    text: '고시원 공용 주방에서 컵라면 물이 끓기를 기다렸다. 옆방 사람과는 인사만 하는 사이였다.',
    choices: [
      { label: '스터디 모임에 들어간다', effects: { study: 2, social: 2 }, result: '모의고사 점수를 서로 숨기지 않게 되었다.' },
      { label: '주말 알바로 생활비를 번다', effects: { money: 300, study: -1 }, result: '편의점 야간 근무 사이사이 단어장을 넘겼다.' },
      { label: '부모님께 연락한다', effects: { bond: 3, mental: 2 }, result: '"밥은 먹니"라는 말에 대답을 한 박자 늦게 했다.' }
    ] });
})(window.GAME_DATA.events);
