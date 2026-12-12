// 음악 루트 이벤트 (기획서 7-4, v0.8): 오디션 → 연습생 → 데뷔 평가 → 활동(컴백·히트) → 나이 압박 → 전향
// startMusic: 연습생이 된다, musicStage: 음악 일의 단계가 바뀐다, setFlagAge: { 플래그: n } → 지금 나이 + n
(function (E) {
  // 성인 오디션 (20~26세, 아직 직장이 없을 때)
  E.push({ id: 'mu_audition_adult', title: '오디션 공고', ageMin: 20, ageMax: 26, route: [], weight: 5, once: true,
    condition: { jobKind: ['none', 'survival'], sense: { min: 35 }, flags: { not: ['musicTrainee', 'musicPivot'] } },
    text: '알바가 끝나고 버스 정류장에서 기획사 오디션 공고를 봤다. 나이 제한은 아슬아슬하게 맞았다.',
    choices: [
      { label: '오디션을 본다', check: { id: 'check_music_audition',
          onSuccess: { startMusic: true, effects: { fame: 5 } },
          onFail: { effects: { mental: -4 } } } },
      { label: '노래는 취미로 남긴다', effects: { mental: 1 }, result: '그날 밤 노래방에서 혼자 두 시간을 불렀다.' }
    ] });

  // '음악 활동' 계획을 고른 청년에게는 오디션 기회가 반드시 한 번 온다
  E.push({ id: 'mu_audition_plan', title: '공개 오디션', ageMin: 21, ageMax: 27, route: [], forced: true, weight: 1, once: true,
    condition: { plan: ['yo_music'], jobKind: ['none', 'survival'], flags: { not: ['musicTrainee', 'musicPivot', 'inService', 'retaking'] } },
    text: '합주실 사장님이 전단지 한 장을 건넸다. "이번 공개 오디션, 너 나가 봐."',
    choices: [
      { label: '오디션을 본다', check: { id: 'check_music_audition',
          onSuccess: { startMusic: true, effects: { fame: 5 } },
          onFail: { effects: { mental: -4 } } } },
      { label: '아직 준비가 덜 됐다', effects: { sense: 1 }, result: '전단지를 합주실 벽에 붙여 두었다.' }
    ] });

  // ── 아이돌로 가는 길 (v0.42) ──
  const NOT_YET = { not: ['musicTrainee', 'musicPivot', 'proField'] };
  // 길거리 캐스팅: 외모 재능이 있으면 (드러나지 않았어도) 14~22세에 가끔
  E.push({ id: 'mu_street_cast', title: '길거리 캐스팅', ageMin: 14, ageMax: 22, route: [], weight: 4, once: true,
    condition: { hiddenTalent: ['looks'], jobKind: ['none', 'survival'], flags: NOT_YET },
    text: '학원 앞 횡단보도에서 누군가 명함을 내밀었다. "기획사에서 나왔어요. 혹시 연예 쪽에 관심 있어요?"',
    choices: [
      { label: '연습생 테스트를 받아 본다', revealTalent: 'looks', check: { id: 'check_cast_test',
          onSuccess: { startMusic: true, effects: { fame: 5, mental: 3 } },
          onFail: { effects: { mental: -2 }, result: '테스트는 떨어졌지만, 그날 받은 명함은 오래 지갑에 있었다.' } } },
      { label: '명함만 받고 지나간다', revealTalent: 'looks', effects: { mental: 2, social: 1 },
        result: '집에 와서 거울을 한 번 더 봤다.' }
    ] });
  // 초등학생 엔터사 오디션: 외모 재능이 있는 아이에게 (v0.43: 외모만 있어도. 춤·음감이 있으면 판정 가점)
  E.push({ id: 'mu_kid_audition', title: '어린이 오디션', ageMin: 9, ageMax: 13, route: [], weight: 4, once: true,
    condition: { hiddenTalent: ['looks'], flags: NOT_YET },
    text: '학교 장기자랑 사진이 동네 단톡방에 돌았다. 며칠 뒤, 엔터테인먼트 회사에서 부모님께 연락이 왔다.',
    choices: [
      { label: '오디션을 본다', revealTalent: ['looks', 'dance', 'pitch'], check: { id: 'check_kid_audition',
          onSuccess: { startMusic: true, effects: { fame: 3, mental: 2 } },
          onFail: { effects: { mental: -2 } } } },
      { label: '부모님이 "아직 어리다"며 거절한다', revealTalent: ['looks', 'dance', 'pitch'], effects: { bond: 2 },
        result: '그날 저녁, 거실 거울 앞에서 장기자랑을 혼자 다시 해 봤다.' }
    ] });
  // 외모 재능이 드러나는 어린 시절 장면
  E.push({ id: 'mu_photo_studio', title: '사진관 진열장', ageMin: 5, ageMax: 12, route: [], weight: 3, once: true,
    condition: { hiddenTalent: ['looks'] },
    text: '가족사진을 찍은 동네 사진관 사장님이 진열장에 사진을 걸어도 되겠냐고 물었다.',
    choices: [
      { label: '걸어도 된다고 한다', revealTalent: 'looks', effects: { social: 2, mental: 1 }, result: '등굣길마다 진열장 앞을 일부러 지나갔다.' },
      { label: '부끄러워서 싫다고 한다', revealTalent: 'looks', effects: { mental: 1 }, result: '사장님은 웃으며 사진을 봉투에 넣어 주었다.' }
    ] });

  // 데뷔 평가 (연습생, 평가 나이가 되면 반드시)
  E.push({ id: 'mu_debut', title: '데뷔 평가', ageMin: 16, ageMax: 40, route: [], forced: true, weight: 1, once: false,
    condition: { musicStage: ['trainee'], ageReached: 'debutAt', counters: { debutTries: { max: 2 } }, flags: { not: ['pivotNow', 'inService'] } },
    text: ['월말 평가 날. 연습실 거울 앞에 선 동기들의 얼굴이 하얗게 질려 있었다.',
      '다시 평가 날. 지난번에 지적받은 부분만 수백 번 연습했다.',
      '평가실 문 앞에서 이름이 불리기를 기다렸다. 함께 들어온 동기 몇은 이미 회사를 떠났다.'],
    choices: [
      { label: '평가 무대에 선다', incFlag: { debutTries: 1 }, check: { id: 'check_music_debut',
          onSuccess: { musicStage: 'debut', setFlagAge: { comebackAt: 2 }, effects: { fame: 15, mental: 5 } },
          onFail: { setFlagAge: { debutAt: 2 }, effects: { mental: -5 } } } },
      { label: '연습생을 그만둔다', setFlag: { pivotNow: true }, next: 'mu_pivot', effects: { mental: -2 },
        result: '숙소 짐을 싸는 데 한 시간도 걸리지 않았다.' }
    ] });

  // 컴백 (데뷔한 아이돌, 2년마다)
  E.push({ id: 'mu_comeback', title: '컴백', ageMin: 17, ageMax: 50, route: [], forced: true, weight: 1, once: false,
    condition: { musicStage: ['debut', 'mid', 'hot'], ageReached: 'comebackAt', flags: { not: ['pivotNow', 'inService'] } },
    text: ['새 앨범 녹음이 끝났다. 회사는 타이틀곡을 두고 회의를 세 번 했다.',
      '컴백 티저가 올라갔다. 댓글 창을 새로고침하는 손이 멈추지 않았다.',
      '이번 곡은 직접 가사를 썼다. 녹음실에서 몇 번이나 다시 불렀다.',
      '안무 연습실 거울 앞에서 새벽 세 시를 넘겼다. 컴백이 일주일 남았다.',
      '오랜만의 앨범이었다. 쇼케이스 대기실에서 물만 몇 병을 비웠다.'],
    choices: [
      { label: '내가 쓴 곡으로 승부를 건다', setFlagAge: { comebackAt: 2 }, check: { id: 'check_music_hit',
          onSuccess: { musicUp: true, effects: { fame: 15, mental: 5 } },
          onFail: { effects: { fame: 2, mental: -3 } } } },
      { label: '회사가 고른 안전한 곡으로 간다', setFlagAge: { comebackAt: 2 }, effects: { fame: 3 },
        result: '음원 차트 중간쯤에서 조용히 내려왔다.' }
    ] });

  // 나이 압박 (30세가 넘도록 히트가 없을 때, 한 번)
  E.push({ id: 'mu_age_pressure', title: '서른의 무대', ageMin: 30, ageMax: 45, route: [], forced: true, weight: 1, once: true,
    condition: { musicStage: ['debut', 'mid'] },
    text: '음악 방송 대기실에서 신인 그룹이 깍듯하게 인사했다. 그 아이들은 나보다 열 살이 어렸다.',
    choices: [
      { label: '그래도 계속 노래한다', effects: { mental: -3, sense: 2 }, result: '작은 공연장의 객석이 반쯤 찼다. 그래도 노래했다.' },
      { label: '다른 길을 찾는다', setFlag: { pivotNow: true }, next: 'mu_pivot', result: '마지막 공연이 끝나고 무대 바닥을 한참 내려다봤다.' }
    ] });

  // 전향 (데뷔 평가 3번 탈락, 또는 스스로 그만둘 때)
  const PIVOT = { pivotNow: false, musicPivot: true };
  E.push({ id: 'mu_pivot', title: '음악 다음의 길', ageMin: 19, ageMax: 60, route: [], forced: true, weight: 1, once: true,
    condition: { jobKind: ['music'], anyOf: [{ musicStage: ['trainee'], counters: { debutTries: { min: 3 } } }, { flags: { has: ['pivotNow'] } }] },   // v0.79: 세 번째 평가에 붙으면 전향이 아니다
    text: '노래로 먹고사는 일은 생각보다 여러 모양이었다. 무엇을 할까?',
    choices: [
      { label: '보컬 트레이너가 된다', musicStage: 'trainer', setFlag: PIVOT, effects: { social: 2 },
        result: '첫 수강생이 고음에서 음이탈을 냈다. 예전의 내가 보였다.' },
      { label: '작곡가에 도전한다', setFlag: PIVOT, check: { id: 'check_composer',
          onSuccess: { musicStage: 'composer', effects: { fame: 5 } },
          onFail: { musicStage: 'teacher', result: '작곡 의뢰는 드물었다. 대신 학원에서 아이들을 가르쳤다.' } } },
      { label: '음악 학원 강사가 된다', musicStage: 'teacher', setFlag: PIVOT, effects: { mental: 2 },
        result: '아이들 발표회 날, 객석에서 누구보다 크게 박수를 쳤다.' },
      { label: '버스킹·영상으로 내 음악을 한다', setFlag: PIVOT, check: { id: 'check_creator',
          onSuccess: { musicStage: 'creator', effects: { fame: 10 } },
          onFail: { musicStage: 'teacher', result: '조회수는 오르지 않았다. 주중엔 학원 강의를 맡았다.' } } },
      { label: '음악을 내려놓고 일을 찾는다', changeRoute: 'survival', setFlag: PIVOT, effects: { mental: -3 },
        result: '이어폰으로 듣는 노래가 한동안 아팠다.' }
    ] });

  // 활동 중 이야기
  E.push({ id: 'mu_fan_letter', title: '팬레터', ageMin: 20, ageMax: 60, route: ['music'], weight: 6, once: true,
    condition: { musicStage: ['debut', 'mid', 'hot', 'star', 'creator'] },
    text: '"힘든 날마다 당신 노래를 들었어요." 삐뚤빼뚤한 글씨였다.',
    choices: [
      { label: '답장을 쓴다', effects: { bond: 3, mental: 4 }, result: '답장을 쓰는 데 밤을 새웠다.' },
      { label: '대기실 거울에 붙여 둔다', effects: { mental: 3 }, result: '무대에 오르기 전마다 그 편지를 봤다.' }
    ] });
  E.push({ id: 'mu_hard_times', title: '연습생의 겨울', ageMin: 19, ageMax: 30, route: ['music'], weight: 6, once: true,
    condition: { musicStage: ['trainee'] },
    text: '숙소 냉장고에는 닭가슴살과 물만 있었다. 집에서 걸려 온 전화를 받지 못했다.',
    choices: [
      { label: '주말 알바를 몰래 한다', effects: { money: 200, health: -2 }, result: '모자를 깊이 눌러쓰고 계산대에 섰다.' },
      { label: '부모님께 전화를 건다', effects: { bond: 4, mental: 2 }, result: '"밥은 먹고 다니니"라는 말에 목이 메었다.' }
    ] });
  E.push({ id: 'mu_teach_kid', title: '재능 있는 아이', ageMin: 28, ageMax: 70, route: ['music'], weight: 6, once: true,
    condition: { musicStage: ['trainer', 'teacher'] },
    text: '레슨비를 몇 달째 못 낸 아이가 연습실 앞에서 머뭇거렸다. 음정이 놀랄 만큼 정확한 아이였다.',
    choices: [
      { label: '레슨비 없이 가르친다', effects: { money: -150, bond: 5, mental: 4 }, result: '몇 년 뒤, 그 아이가 오디션에 붙었다는 문자가 왔다.' },
      { label: '장학 프로그램을 알아봐 준다', effects: { social: 2, bond: 3 }, result: '서류를 같이 쓰느라 저녁이 늦어졌다.' }
    ] });
})(window.GAME_DATA.events);
