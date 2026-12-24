// 미술 루트 이벤트 (기획서 7-4-2, v0.10): 공모전 → 신진 작가 → 개인전 → 전업 작가 → 큰 상 → 주목받는 작가
// 정년은 없다. 35세 무렵 압박이 오고, 일러스트레이터·디자이너·학원 강사·웹툰 작가로 전향할 수 있다.
(function (E) {
  const ATH = window.GAME_DATA.pro.fields.art.athleteStages;
  const START = { retire: 'ownPath', startPro: { field: 'art', stage: 'emerging' }, effects: { fame: 3, mental: 4 } };
  const PRE = { jobKind: ['none', 'survival', 'company'], flags: { not: ['proField', 'inService', 'musicTrainee', 'academy'] } };

  // 공모전 (감성이 높은 청년에게 가끔, '작업에 몰두' 계획이면 반드시 한 번)
  E.push({ id: 'ar_contest', title: '미술 공모전', ageMin: 20, ageMax: 35, route: [], weight: 5, once: true,
    condition: Object.assign({ sense: { min: 40 } }, PRE),
    text: '미술관 앞 게시판에 신진 작가 공모전 포스터가 붙어 있었다. 마감은 한 달 뒤였다.',
    choices: [
      { label: '작품을 낸다', check: { id: 'check_art_contest', onSuccess: START, onFail: { effects: { mental: -3 } } } },
      { label: '그림은 취미로 남긴다', effects: { mental: 1 }, result: '주말마다 공원에서 스케치를 했다.' }
    ] });
  E.push({ id: 'ar_contest_plan', title: '첫 공모전', ageMin: 20, ageMax: 35, route: [], forced: true, weight: 1, once: true,
    condition: Object.assign({ plan: ['yo_art'] }, PRE),
    text: '작업실 벽에 기대 놓은 그림들 가운데 하나를 골랐다. 공모전에 내 보기로 했다.',
    choices: [
      { label: '작품을 낸다', check: { id: 'check_art_contest', onSuccess: START, onFail: { effects: { mental: -3 } } } },
      { label: '아직 보여 줄 때가 아니다', effects: { sense: 1 }, result: '그림 뒷면에 날짜만 적어 두었다.' }
    ] });

  // v0.12: 미술 선생님이 알아본다 (감성이 높거나 미적 감각 재능). 받아들이면 청년기에 첫 공모전이 반드시 온다
  E.push({ id: 'ar_scout', title: '미술 선생님의 말', ageMin: 15, ageMax: 18, route: [], weight: 9, once: true,
    condition: { flags: { not: ['artTrack', 'proField'] }, anyOf: [{ sense: { min: 50 } }, { hiddenTalent: ['aesthetic'] }] },
    text: '미술 시간, 선생님이 내 스케치북을 한참 넘겨 보았다. "너, 그림 계속 그려 볼 생각 없니?"',
    choices: [
      { label: '그려 본다', setFlag: { artTrack: true }, revealTalent: 'aesthetic', effects: { sense: 3, mental: 2 },
        result: '그날부터 가방에 작은 스케치북이 늘 들어 있었다.' },
      { label: '취미로만 둔다', effects: { mental: 1 }, result: '스케치북은 책상 서랍 맨 아래 칸에 들어갔다.' }
    ] });
  E.push({ id: 'ar_contest_track', title: '첫 공모전', ageMin: 20, ageMax: 30, route: [], forced: true, weight: 1, once: true,
    condition: Object.assign({}, PRE, { flags: { has: ['artTrack'], not: ['proField', 'inService', 'musicTrainee', 'academy'] } }),
    text: '고등학교 때 미술 선생님에게서 문자가 왔다. "신진 작가 공모전 공고 봤니? 너 생각이 나더라."',
    choices: [
      { label: '작품을 낸다', check: { id: 'check_art_contest', onSuccess: START, onFail: { effects: { mental: -3 } } } },
      { label: '지금은 다른 일을 한다', effects: { mental: -1 }, result: '답장으로 "언젠가는요"라고 적었다.' }
    ] });

  // 신진 작가 → 개인전 (2년마다, 3번까지). 다 실패하면 다른 길을 찾는다
  E.push({ id: 'ar_solo', title: '첫 개인전', ageMin: 21, ageMax: 68, route: ['art'], forced: true, weight: 1, once: false,
    condition: { pro: { field: 'art', stage: ['emerging'] }, ageReached: 'proNext', counters: { proTries: { max: 2 } }, flags: { not: ['inService', 'proPivotNow'] } },
    text: ['작은 갤러리에서 전시 제안이 왔다. 벽 세 면을 내 그림으로 채울 수 있었다.',
      '다른 갤러리에서 다시 전시 제안이 왔다. 이번엔 새로 그린 그림만 걸기로 했다.',
      '작업실 구석에 쌓인 캔버스를 보던 친구가 전시를 열어 보자고 했다.'],
    choices: [
      { label: '전시를 연다', incFlag: { proTries: 1 }, check: { id: 'check_art_solo',
          onSuccess: { proStage: 'artist', effects: { fame: 8, mental: 4 } },
          onFail: { setFlagAge: { proNext: 2 }, effects: { mental: -3 } } } }
    ] });
  E.push({ id: 'ar_stuck', title: '작업실 계약 만료', ageMin: 22, ageMax: 68, route: ['art'], forced: true, weight: 1, once: true,
    condition: { pro: { field: 'art', stage: ['emerging'] }, counters: { proTries: { min: 3 } } },
    text: '작업실 계약이 끝났다. 쌓인 캔버스를 어디로 옮길지부터 정해야 했다.',
    choices: [
      { label: '다른 길을 찾는다', setFlag: { proPivotNow: true }, next: 'ar_pivot', effects: { mental: -3 }, result: '그림 몇 점은 친구들에게 나눠 주었다.' },
      { label: '그래도 계속 그린다', effects: { mental: -2, sense: 2 }, result: '방 한 칸을 작업실로 바꿨다.' }
    ] });

  // 전업 작가 → 큰 상 (3년 뒤, 2번까지)
  E.push({ id: 'ar_award', title: '미술상 후보', ageMin: 24, ageMax: 70, route: ['art'], forced: true, weight: 1, once: false,
    condition: { pro: { field: 'art', stage: ['artist'] }, ageReached: 'starAt', counters: { starTries: { max: 1 } } },
    text: ['큰 미술상 후보에 올랐다는 연락을 받았다. 전화를 끊고 한참 붓을 들지 못했다.',
      '다시 미술상 후보에 올랐다. 이번엔 담담하게 작업실 불을 켰다.'],
    choices: [
      { label: '결과를 기다린다', incFlag: { starTries: 1 }, setFlagAge: { starAt: 3 }, check: { id: 'check_art_award',
          onSuccess: { proStage: 'star', effects: { fame: 25, mental: 6 } },
          onFail: { effects: { mental: -2 } } } }
    ] });

  // 35세 무렵의 압박 (한 번)
  E.push({ id: 'ar_age', title: '서른다섯의 작업실', ageMin: 35, ageMax: 45, route: ['art'], forced: true, weight: 1, once: true,
    condition: { pro: { field: 'art', stage: ['emerging', 'artist'] }, flags: { not: ['proPivotNow', 'noArtAge'] } },
    text: '동창 모임에서 누군가 "아직도 그림 그려?"라고 물었다. 악의는 없었다.',
    choices: [
      { label: '그래도 계속 그린다', effects: { mental: -2, sense: 2 }, result: '그날 밤 작업실에 돌아가 새 캔버스를 폈다.' },
      { label: '다른 길을 찾는다', setFlag: { proPivotNow: true }, next: 'ar_pivot', result: '마지막 그림에 서명을 하고 붓을 씻었다.' }
    ] });

  // 전향
  const DONE = { proPivotNow: false };
  E.push({ id: 'ar_pivot', title: '그림 다음의 길', ageMin: 21, ageMax: 70, route: ['art'], forced: true, weight: 1, once: false,   // v1.63: 다시 작가가 되었다가 또 전향할 수 있다
    condition: { pro: { field: 'art', stage: ATH }, flags: { has: ['proPivotNow'] } },
    text: '그림으로 먹고사는 방법은 생각보다 여러 가지였다. 무엇을 할까?',
    choices: [
      { label: '일러스트레이터가 된다', proStage: 'illustrator', setFlag: DONE, effects: { mental: 2 }, result: '첫 의뢰는 동화책 표지였다.' },
      { label: '디자인 회사에 들어간다', proStage: 'designer', setFlag: DONE, effects: { social: 2, mental: -1 }, result: '수정 요청 메일이 하루에 열 통씩 왔다.' },
      { label: '미술 학원 강사가 된다', proStage: 'teacher', setFlag: DONE, effects: { bond: 2 }, result: '아이들 그림을 보며 처음 붓을 잡던 때를 떠올렸다.' },
      { label: '웹툰에 도전한다', setFlag: DONE, check: { id: 'check_webtoon',
          onSuccess: { proStage: 'webtoon', effects: { fame: 8 } },
          onFail: { proStage: 'illustrator', result: '연재는 무산됐다. 대신 웹툰 배경 외주를 맡았다.' } } },
      { label: '붓을 내려놓고 일을 찾는다', changeRoute: 'survival', setFlag: Object.assign({ proPivot: 'art' }, DONE), effects: { mental: -3 },
        result: '작업실 열쇠를 반납하는 날, 비가 왔다.' }
    ] });

  // 작가 생활 이야기
  E.push({ id: 'ar_sold', title: '그림이 팔렸다', ageMin: 21, ageMax: 70, route: ['art'], weight: 10, once: true,
    condition: { pro: { field: 'art', stage: ['emerging', 'artist'] } },
    text: '모르는 사람에게서 메일이 왔다. 전시에서 본 그림을 사고 싶다고 했다.',
    choices: [
      { label: '판다', effects: { money: 500, mental: 4 }, result: '포장한 그림을 건네는데 마음 한쪽이 비었다.' },
      { label: '그 그림만은 남긴다', effects: { mental: 2, sense: 1 }, result: '그 그림은 지금도 작업실 입구에 걸려 있다.' }
    ] });
  E.push({ id: 'ar_hard', title: '작가의 겨울', ageMin: 21, ageMax: 50, route: ['art'], weight: 10, once: true,
    condition: { pro: { field: 'art', stage: ['emerging', 'artist'] } },
    text: '작업실 난방비가 밀렸다. 손이 곱아서 붓질이 자꾸 흔들렸다.',
    choices: [
      { label: '야간 알바를 한다', effects: { money: 400, health: -3 }, result: '새벽에 돌아와 남은 기운으로 몇 시간 그렸다.' },
      { label: '가족에게 도움을 청한다', effects: { money: 300, bond: 2, mental: -2 }, result: '"그림은 잘 돼 가니"라는 물음에 대답을 아꼈다.' }
    ] });
  E.push({ id: 'ar_student', title: '미술 학원의 아이', ageMin: 25, ageMax: 70, route: ['art'], weight: 8, once: true,
    condition: { pro: { field: 'art', stage: ['teacher', 'illustrator', 'designer', 'webtoon'] } },
    text: '학원비를 몇 달째 못 낸 아이가 교실 구석에서 혼자 그림을 그리고 있었다. 선이 놀랄 만큼 살아 있었다.',
    choices: [
      { label: '수업이 끝나고 따로 봐 준다', effects: { bond: 4, mental: 3 }, result: '몇 년 뒤, 그 아이가 공모전에 붙었다는 문자가 왔다.' },
      { label: '무료 미술 교실을 알아봐 준다', effects: { social: 2, bond: 2 }, result: '구청 문화센터 신청서를 같이 썼다.' }
    ] });
})(window.GAME_DATA.events);
