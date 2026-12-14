// 고등(17~19)·대학·취업 이벤트
(function (E) {
  E.push({ id: 'hi_mock_exam', title: '모의고사 성적표', ageMin: 17, ageMax: 18, route: [], condition: { study: { max: 50 } }, weight: 8, once: true,
    text: '모의고사 성적표를 받아 든 손이 떨렸다. 엄마는 아무 말 없이 학원 전단지를 식탁에 올려두었다.',
    choices: [
      { label: '학원을 하나 더 다닌다', lockedIf: { wealth: ['poor'] }, lockedReason: '학원비를 더 낼 수 없었다',
        effects: { study: 5, mental: -8, money: -300 }, result: '밤 11시 귀가가 일상이 되었다.' },
      { label: '무료 인강으로 버틴다', effects: { study: 3, mental: -4 }, result: '이어폰 자국이 귀에 남았다.' },
      { label: '내 방식대로 해보겠다고 말한다', effects: { mental: 4, bond: -4 }, result: '엄마는 한숨을 쉬었지만 더는 말하지 않았다.' }
    ] });
  E.push({ id: 'hi_night_study', title: '야간 자율학습', ageMin: 17, ageMax: 18, route: [], condition: {}, weight: 6, once: true,
    text: '밤 10시, 야자 감독 선생님이 복도를 지나갔다. 창밖에는 학원 차들이 줄지어 서 있었다.',
    choices: [
      { label: '끝까지 남는다', effects: { study: 3, health: -1 }, result: '교실 불을 끄고 나오는 게 익숙해졌다.' },
      { label: '몰래 빠져나와 떡볶이를 먹는다', effects: { social: 2, mental: 2 }, result: '그날 떡볶이는 유난히 맛있었다.' }
    ] });
  E.push({ id: 'hi_audition_offer', title: '오디션 공고', ageMin: 17, ageMax: 18, route: [], condition: { sense: { min: 40 }, flags: { not: ['musicTrainee', 'musicPivot'] } }, weight: 6, once: true,
    text: '기획사 공개 오디션 공고를 봤다. 마감은 다음 주였다.',
    choices: [
      { label: '오디션을 본다', check: { id: 'check_music_audition',
          onSuccess: { startMusic: true, effects: { fame: 10 } },
          onFail: { effects: { mental: -5 } } } },
      { label: '공부에 집중한다', effects: { study: 2 }, result: '공고 사진을 휴대폰에 저장만 해 두었다.' }
    ] });
  E.push({ id: 'hi_part_time_family', title: '집안 사정', ageMin: 17, ageMax: 19, route: [], condition: { wealth: ['poor'], parentsAlive: true }, weight: 7, once: true,
    text: '아버지 가게가 문을 닫았다. 저녁 식탁에서 아무도 먼저 말을 꺼내지 않았다.',
    choices: [
      { label: '주말 알바를 늘린다', effects: { money: 300, study: -3, bond: 3 }, result: '번 돈을 봉투째 엄마에게 드렸다.' },
      { label: '공부로 갚겠다고 다짐한다', effects: { study: 3, mental: -5 }, result: '책상 앞 포스트잇에 날짜를 적었다.' }
    ] });
  // 고1 문·이과 선택 (기획서 7-2, v0.7)
  E.push({ id: 'hi_track', title: '문·이과 선택', ageMin: 17, ageMax: 19, route: [], forced: true, priority: 1,
    condition: { flags: { not: ['track'] } }, weight: 1, once: true,
    text: '담임 선생님이 문·이과 희망 조사서를 나눠 주었다. 뒷자리에서 누군가 "이과가 취업 잘 된대" 하고 속삭였다.',
    choices: [
      { label: '문과를 고른다', setFlag: { track: 'liberal' }, effects: { social: 1 },
        result: '사회탐구 문제집을 한 아름 샀다.' },
      { label: '이과를 고른다', setFlag: { track: 'science' }, effects: { study: 1 },
        result: '수학 시간이 두 배로 늘었다.' }
    ] });

  // 수능 결과 단계 (기획서 7-2, v0.6): 점수 차이 = 내 점수 - 목표치
  // minStat (v0.15, 게임 값): 학업이 모자라면 주사위가 높아도 그 단계에 닿지 못한다
  // v0.89: 학교 이름은 패러디 (14장 규칙 5). v1.05: 단계마다 여러 학교 중 한 판에 하나 ({uni:단계}, data/majors.js universities),
  // 지방은 거점 국립대(−1~−2)와 사립대(−3~−4)로 나눈다
  // v0.25: 서울 4년제를 상위권(+8, 의치한약수도 여기서만)·중위권(+4)·하위권(0)으로 나눈다. 상위권 id 는 옛 저장과 맞추려고 'top' 그대로.
  const SUNEUNG_TIERS = [
    { minMargin: 8, minStat: 70, setFlag: { suneungTier: 'top' }, result: '서울의 상위권 대학, {uni:top}에 갈 수 있는 점수였다.' },
    { minMargin: 4, minStat: 62, setFlag: { suneungTier: 'mid' }, result: '서울의 중위권 대학, {uni:mid}에 갈 수 있는 점수였다.' },
    { minMargin: 0, minStat: 55, setFlag: { suneungTier: 'low' }, result: '서울의 하위권 대학, {uni:low}에 갈 수 있는 점수였다.' },
    { minMargin: -2, minStat: 42, setFlag: { suneungTier: 'national' }, result: '지방 거점 국립대에 갈 수 있는 점수였다.' },
    { minMargin: -4, minStat: 35, setFlag: { suneungTier: 'regional' }, result: '지방 사립대에 갈 수 있는 점수였다.' },
    { minMargin: -8, minStat: 20, setFlag: { suneungTier: 'college' }, result: '전문대에 갈 수 있는 점수였다.' },
    { minMargin: -999, setFlag: { suneungTier: 'none' }, result: '갈 수 있는 학교가 마땅치 않았다.' }
  ];
  E.push({ id: 'hi_suneung', title: '수능', ageMin: 19, ageMax: 19, route: [], forced: true, priority: 2,   // 19세 한 번뿐이라 가장 먼저
    condition: { flags: { not: ['musicTrainee', 'proField'] } }, weight: 1, once: true,
    text: '수능 날 아침. 엄마가 싸 준 도시락이 가방 안에서 따뜻했다.',
    choices: [
      { label: '시험장으로 간다', setFlag: { suneungDone: true }, incFlag: { suneungTries: 1 },
        check: { id: 'check_suneung', tiers: SUNEUNG_TIERS } }
    ] });
  // 수능 다음 해: 진학할지, 재수할지, 일을 시작할지 (재수는 최대 2번)
  const RETAKE = { counters: { suneungTries: { max: 2 } } };
  E.push({ id: 'hi_decision', title: '진로 결정', ageMin: 20, ageMax: 30, route: [], forced: true,
    condition: { flags: { has: ['suneungDone'], not: ['uniDecided', 'retaking', 'musicTrainee', 'proField'] } }, weight: 1, once: false,
    text: ['성적표를 앞에 두고 식탁에 둘러앉았다. 이제 정해야 했다.',
      '다시 받은 성적표를 식탁에 올려놓았다. 이번엔 누구도 먼저 입을 열지 않았다.',
      '세 번째 성적표였다. 더 미룰 수는 없다는 걸 모두 알고 있었다.'],
    choices: [
      { label: '{uni:top}(서울 상위권)에 진학한다', showIf: { flagIs: { suneungTier: 'top' } },
        setFlag: { university: true, uniTier: 'top', uniDecided: true }, changeRoute: 'study', next: 'uni_major',
        milestone: { icon: '🎓', text: '{uni:top} 입학' }, result: '입학식 날, 학교 이름이 박힌 점퍼를 입은 신입생들로 정문이 붐볐다.' },
      // 과학기술원 (v1.07): 이과 + 서울 상위권 단계. 한국대급은 학업 80 이상. 공채 연구·개발 가점, 남성은 전문연구요원
      { label: '{uni:sci_top}(과학기술원)에 진학한다', showIf: { flagIs: { suneungTier: 'top', track: 'science' }, study: { min: window.GAME_DATA.majors.sciInst.top.minStudy } },
        setFlag: { university: true, uniTier: 'top', sciInst: 'top', uniDecided: true }, changeRoute: 'study', next: 'uni_major',
        milestone: { icon: '🔬', text: '{uni:sci_top} 입학' }, result: '기숙사 방 책상 위에 전공 서적보다 두꺼운 실험 노트가 먼저 놓였다.' },
      { label: '{uni:sci_mid}(과학기술원)에 진학한다', showIf: { flagIs: { suneungTier: 'top', track: 'science' } },
        setFlag: { university: true, uniTier: 'top', sciInst: 'mid', uniDecided: true }, changeRoute: 'study', next: 'uni_major',
        milestone: { icon: '🔬', text: '{uni:sci_mid} 입학' }, result: '캠퍼스는 도시에서 조금 떨어져 있었다. 밤에도 연구동 불이 꺼지지 않았다.' },
      { label: '{uni:mid}(서울 중위권)에 진학한다', showIf: { flagIs: { suneungTier: 'mid' } },
        setFlag: { university: true, uniTier: 'mid', uniDecided: true }, changeRoute: 'study', next: 'uni_major',
        milestone: { icon: '🎓', text: '{uni:mid} 입학' }, result: '입학식 날, 캠퍼스가 생각보다 넓었다.' },
      { label: '{uni:low}(서울 하위권)에 진학한다', showIf: { flagIs: { suneungTier: 'low' } },
        setFlag: { university: true, uniTier: 'low', uniDecided: true }, changeRoute: 'study', next: 'uni_major',
        milestone: { icon: '🎓', text: '{uni:low} 입학' }, result: '지하철역에서 내려 언덕을 한참 올라가니 학교가 나왔다. 그래도 서울이었다.' },
      { label: '지방 거점 국립대에 진학한다', showIf: { flagIs: { suneungTier: 'national' } },
        setFlag: { university: true, uniTier: 'national', uniDecided: true }, changeRoute: 'study', next: 'uni_major',
        milestone: { icon: '🎓', text: '지방 거점 국립대 입학' }, result: '등록금 고지서를 받아 든 부모님 얼굴이 조금 펴졌다. 국립대였다.' },
      { label: '지방 사립대에 진학한다', showIf: { flagIs: { suneungTier: 'regional' } },
        setFlag: { university: true, uniTier: 'regional', uniDecided: true }, changeRoute: 'study', next: 'uni_major',
        milestone: { icon: '🎓', text: '지방 사립대 입학' }, result: '기숙사 창문 너머로 낯선 도시의 불빛이 보였다.' },
      { label: '전문대에 진학한다', showIf: { flagIs: { suneungTier: 'college' } },
        setFlag: { university: true, uniTier: 'college', uniDecided: true }, changeRoute: 'study', next: 'uni_major',
        milestone: { icon: '🎓', text: '전문대 입학' }, result: '실습실 기계 소리가 생각보다 마음에 들었다.' },
      // 교대 (v1.08): 문·이과 모두, 서울 중위권 단계 이상. 학과는 초등교육과로 바로 정해진다. 졸업하면 임용시험 (events_teacher.js)
      { label: '교대에 진학한다 (초등교사)', showIf: { flagIn: { suneungTier: window.GAME_DATA.public.kyodaeTiers } },
        setFlag: { university: true, uniTier: 'kyodae', kyodae: true, teacherTrack: true, uniDecided: true }, major: 'elem_edu', changeRoute: 'study',
        milestone: { icon: '🍎', text: '교대 입학' }, result: '입학식 날, 선배들이 동요를 개사한 응원가를 불러 주었다.' },
      // 사관학교·경찰대: 학업 90 이상 + 수능 단계 (v0.58), 문·이과 모두 (기획서 7-3-2). 4년 뒤 임관 (events_public.js)
      { label: '사관학교에 진학한다', showIf: { study: { min: window.GAME_DATA.public.minStudyAcademy }, flagIn: { suneungTier: window.GAME_DATA.public.academyTiers.officer } },
        setFlag: { academy: 'officer', uniDecided: true }, setFlagAge: { academyGrad: window.GAME_DATA.public.academyYears }, changeRoute: 'academy',
        milestone: { icon: '🎖️', text: '사관학교 입학' }, result: '가입교 첫날, 머리를 짧게 자르고 거울 속 낯선 얼굴을 봤다.' },
      { label: '경찰대에 진학한다', showIf: { study: { min: window.GAME_DATA.public.minStudyAcademy }, flagIn: { suneungTier: window.GAME_DATA.public.academyTiers.police } },
        setFlag: { academy: 'police', uniDecided: true }, setFlagAge: { academyGrad: window.GAME_DATA.public.academyYears }, changeRoute: 'academy',
        milestone: { icon: '👮', text: '경찰대 입학' }, result: '입학식 날, 제복 단추를 끝까지 잠그는 손이 떨렸다.' },
      // 재수를 고르면 한 해 동안 공부하고, 수능은 다음 해 hi_resuneung 에서 본다
      { label: '학원 재수를 한다', showIf: RETAKE, useRetry: 'check_suneung',
        lockedIf: { noRetries: true }, lockedReason: '재수 학원비를 낼 형편이 아니었다',
        effects: { money: -500, mental: -4, study: 3 }, setFlag: { retaking: 'academy' },
        result: '재수 종합반에 등록했다. 아침 7시 반 셔틀버스를 탔다.' },
      { label: '독학 재수를 한다', showIf: RETAKE,
        effects: { mental: -8, study: 2 }, setFlag: { retaking: 'self' },
        result: '독서실 한 칸을 일 년치 끊었다. 인강 진도표를 벽에 붙였다.' },
      { label: '바로 일을 시작한다', setFlag: { uniDecided: true }, next: 'hs_job',
        result: '문제집을 동생에게 물려주고 구직 사이트에 가입했다.' }
    ] });

  // 재수한 해의 다음 해: 다시 수능
  // 다른 필수 이벤트와 겹쳐 한 해씩 밀릴 수 있어서 나이 범위를 넉넉히 둔다
  E.push({ id: 'hi_resuneung', title: '다시, 수능', ageMin: 21, ageMax: 30, route: [], forced: true,
    condition: { flags: { has: ['retaking'], not: ['musicTrainee', 'proField'] } }, weight: 1, once: false,
    text: ['일 년 만에 다시 수능장 앞에 섰다. 교문 앞 후배들의 응원 소리가 낯설었다.',
      '또 한 해가 지났다. 수험표 사진 속 얼굴이 작년보다 야위어 있었다.'],
    choices: [
      { label: '시험장으로 간다', showIf: { flagIs: { retaking: 'academy' } },
        setFlag: { retaking: false }, incFlag: { suneungTries: 1 },
        check: { id: 'check_suneung', bonus: [{ label: '재수 학원', value: 2 }], tiers: SUNEUNG_TIERS } },
      { label: '시험장으로 간다', showIf: { flagIs: { retaking: 'self' } },
        setFlag: { retaking: false }, incFlag: { suneungTries: 1 },
        check: { id: 'check_suneung', bonus: [{ label: '독학 1년', value: 1 }], tiers: SUNEUNG_TIERS } }
    ] });

  // 진학 직후 학과 고르기 (기획서 7-2, v0.7) — 선택지는 data/majors.js 에서 만든다
  const M = window.GAME_DATA.majors;
  E.push({ id: 'uni_major', title: '학과 선택', ageMin: 20, ageMax: 30, route: [], forced: true,
    condition: { flags: { has: ['university'], not: ['major'] } }, weight: 1, once: true,
    text: '원서 접수 마감 날, 학과 이름이 빼곡한 화면을 한참 내려다보았다.',
    choices: M.list.filter(m => !m.hidden).map(m => ({
      label: m.medical ? `${m.name} — ${m.years}년 과정` : m.name,
      // 의치한약수: 이과 + 수능 '서울' 단계 + 학업 기준. 나머지는 계열만 맞으면 된다.
      // (문·이과를 고르기 전의 옛 저장이면 일반 학과를 모두 보여준다)
      // 미대: 입시 미술(artPrep) 또는 미술 선생님 권유(artTrack)
      showIf: m.medical
        ? { flagIs: { track: m.track, uniTier: 'top' }, study: { min: m.minStudy }, flags: { not: ['sciInst'] } }
        : m.edu ? { flagIs: { track: m.track }, flagIn: { uniTier: window.GAME_DATA.public.sabeomTiers }, flags: { not: ['sciInst'] } }
        : m.art ? { anyOf: [{ flags: { has: ['artPrep'] } }, { flags: { has: ['artTrack'] } }], flags: { not: ['sciInst'] } }
        : { anyOf: [{ flagIs: { track: m.track } }, { flags: { not: ['track'] } }] },
      major: m.id,
      setFlag: m.art ? { artTrack: true } : m.edu ? { sabeom: true, teacherTrack: true } : undefined,
      milestone: { icon: m.icon, text: `${m.name} 입학` },
      result: m.result
    })) });

  // ── 대학·취업 (route: study) ──
  E.push({ id: 'uni_deposit', title: '자취방 보증금', ageMin: 20, ageMax: 21, route: ['study'], condition: {}, weight: 7, once: true,
    text: '학교 근처 원룸 보증금이 생각보다 훨씬 비쌌다.',
    choices: [
      { label: '부모님이 보증금을 내준다', lockedIf: { wealth: ['poor'] }, lockedReason: '보증금을 마련할 방법이 없었다',
        effects: { study: 2, mental: 2, money: -500 }, result: '학교까지 걸어서 5분이었다.' },
      { label: '고시원에 들어간다', effects: { mental: -3, money: -100 }, result: '벽 너머 기침 소리까지 들렸다.' },
      { label: '왕복 3시간 통학한다', effects: { health: -2, study: 1 }, result: '지하철에서 전공 책을 읽는 게 습관이 되었다.' }
    ] });
  E.push({ id: 'uni_life', title: '대학 생활', ageMin: 20, ageMax: 23, route: ['study'], condition: {}, weight: 6, once: true,
    text: '동아리 박람회 날, 캠퍼스가 전단지로 뒤덮였다.',
    choices: [
      { label: '학회에 들어가 스펙을 쌓는다', effects: { study: 3, social: 1 }, result: '이력서에 쓸 한 줄이 생겼다.' },
      { label: '밴드 동아리에 들어간다', effects: { sense: 3, social: 2 }, revealTalent: 'pitch', result: '첫 공연 날 손이 덜덜 떨렸다.' },
      { label: '알바에 집중한다', effects: { money: 600, social: 1 }, result: '학점보다 통장 잔고가 먼저였다.' }
    ] });
  // 공채 시즌은 졸업하는 해에 (의치한약수는 공채 대신 면허 시험·수련으로 간다)
  // 먼저 직무를 고르고(학과 가점이 그 직무에 붙는다), 이어서 job_apply 에서 회사에 지원한다.
  const CR = window.GAME_DATA.career;
  E.push({ id: 'job_season', title: '공채 시즌', ageMin: 20, ageMax: 40, route: ['study'], forced: true,
    condition: { graduated: true, flags: { has: ['university'], not: ['employed', 'medical', 'jobTried', 'rotcPending', 'kyodae', 'sabeom'] } }, weight: 1, once: true,
    text: '하반기 공채가 시작됐다. 자기소개서 첫 줄을 쓰는 데만 사흘이 걸렸다. 어느 직무로 지원할까?',
    choices: CR.roles.map(r => ({
      label: `${r.icon} ${r.name}`, setFlag: { jobTried: true, jobRole: r.id }, next: 'job_apply', result: r.pick
    })) });
  E.push({ id: 'job_apply', title: '지원서 제출', ageMin: 20, ageMax: 40, route: ['study'], chainOnly: true,
    condition: { flags: { has: ['jobRole'], not: ['employed'] } }, weight: 1, once: false,
    text: '마감 10분 전, 제출 버튼 위에서 손가락이 잠깐 멈췄다.',
    choices: [
      { label: '대기업 공채에 지원한다', check: { id: 'check_job_large',
          onSuccess: { getJob: { kind: 'company', size: 'large', role: 'fromFlag' } },
          onFail: { effects: { mental: -5 } } } },
      { label: '중소기업에 지원한다', check: { id: 'check_job_small',
          onSuccess: { getJob: { kind: 'company', size: 'small', role: 'fromFlag' } },
          onFail: { effects: { mental: -5 } } } }
    ] });
  E.push({ id: 'job_season2', title: '다시, 취업 준비', ageMin: 21, ageMax: 40, route: ['study'], forced: true,
    condition: { flags: { has: ['university', 'jobTried'], not: ['employed', 'medical'] } }, weight: 1, once: true,
    text: '졸업 유예를 한 학기 더 했다. 통장 잔고와 자신감이 같이 줄어들었다.',
    choices: [
      { label: '중소기업에 지원한다', check: { id: 'check_job_small',
          onSuccess: { getJob: { kind: 'company', size: 'small', role: 'fromFlag' } },
          onFail: { changeRoute: 'survival' } } },
      { label: '대기업에 한 번 더 도전한다', effects: { mental: -3 }, check: { id: 'check_job_large',
          onSuccess: { getJob: { kind: 'company', size: 'large', role: 'fromFlag' } },
          onFail: { changeRoute: 'survival', effects: { mental: -5 } } } },
      { label: '일단 아르바이트부터 한다', changeRoute: 'survival', effects: { money: 300 }, result: '편의점 조끼가 생각보다 잘 어울렸다.' },
      // 공무원 시험 (기획서 7-3-2, v0.9): 다음 해부터 해마다 시험 (events_public.js exam_try)
      { label: '공무원 시험을 준비한다', setFlag: { examTrack: 'g9' }, setFlagAge: { examAt: 1 }, changeRoute: 'exam', effects: { mental: -2 },
        result: '독서실 한 칸을 끊고 기출문제집을 샀다.' }
    ] });
  // 고졸 취업: 진로 결정에서 "바로 일을 시작한다"를 고르면 이어진다
  E.push({ id: 'hs_job', title: '첫 일자리', ageMin: 20, ageMax: 30, route: [], chainOnly: true,
    condition: { flags: { not: ['employed'] } }, weight: 1, once: true,
    text: '구직 사이트에 "고졸 가능"을 체크하자 공고가 절반으로 줄었다. 그래도 몇 군데는 남아 있었다.',
    choices: [
      { label: '중소기업 생산직에 지원한다', setFlag: { jobRole: 'production' }, check: { id: 'check_job_small',
          onSuccess: { getJob: { kind: 'company', size: 'small', role: 'production' } },
          onFail: { changeRoute: 'survival', effects: { mental: -3 } } } },
      { label: '대기업 생산직 공채에 지원한다', setFlag: { jobRole: 'production' }, check: { id: 'check_job_hs_large',
          onSuccess: { getJob: { kind: 'company', size: 'large', role: 'production' } },
          onFail: { changeRoute: 'survival', effects: { mental: -3 }, result: '결국 아르바이트부터 시작했다.' } } },
      { label: '아르바이트부터 시작한다', changeRoute: 'survival',
        result: '편의점 조끼가 생각보다 잘 어울렸다.' }
    ] });

  // 의치한약수: 졸업하면 면허 시험 (떨어지면 다음 해에 다시)
  E.push({ id: 'md_license', title: '면허 시험', ageMin: 22, ageMax: 45, route: [], forced: true,
    condition: { graduated: true, flags: { has: ['medical'], not: ['licensed'] } }, weight: 1, once: false,
    text: '시험 전날 밤, 6년 동안 쌓인 필기 노트를 한 권씩 다시 넘겼다.',
    choices: [
      { label: '시험장으로 간다', incFlag: { licenseTries: 1 }, check: { id: 'check_license',
          onSuccess: { getJob: { kind: 'medical', profession: 'fromMajor' } },
          onFail: { effects: { mental: -5 } } } }
    ] });

  E.push({ id: 'first_salary', title: '첫 월급', ageMin: 24, ageMax: 29, route: ['company'], condition: {}, weight: 8, once: true,
    text: '첫 월급이 들어왔다. 액수를 확인하는 손가락이 조금 떨렸다.',
    choices: [
      { label: '부모님께 용돈을 드린다', effects: { bond: 4, money: -50 }, result: '엄마는 괜찮다면서 봉투를 오래 쥐고 있었다.' },
      { label: '적금을 든다', effects: { money: 200, mental: 1 }, result: '통장 이름을 "언젠가"라고 지었다.' },
      { label: '나에게 선물한다', effects: { mental: 3, money: -100 }, result: '그날 산 신발을 오래 신었다.' }
    ] });
})(window.GAME_DATA.events);
