// 엔딩 (기획서 9장). order 가 작은 것부터 검사해 처음 맞는 엔딩을 쓴다.
// 주인공은 성별과 무관하게 '그 사람'으로 쓴다 (v0.8).
// quiet: true 인 엔딩은 "다음 생에는…" 문구를 붙이지 않는다.
(function (E) {
  E.push({
    id: 'early_end', order: 0, title: '🕊️ 너무 이른 작별', quiet: true,
    condition: { ageMax: 19 },
    scene: [
      '그 아이의 시간은 다른 아이들보다 훨씬 짧았다.',
      '방에는 다 쓰지 못한 공책과 작아지지 않은 신발이 남았다.',
      '가족들은 오랫동안 그 아이의 생일을 기억했다.'
    ],
    summary: '짧았지만, 분명히 사랑받은 삶.'
  });
  E.push({
    id: 'blaze', order: 1, title: '🔥 불꽃처럼 살다 간 사람',
    condition: { flags: { has: ['ipo'] }, money: { max: -1 } },
    scene: [
      '상장 첫날의 신문 기사는 액자에 넣어 벽에 걸려 있었다.',
      '그 아래 서랍에는 갚지 못한 어음이 겹겹이 쌓여 있었다.',
      '장례식장에는 그 사람을 원망하는 사람과 그리워하는 사람이 함께 왔다.'
    ],
    summary: '가장 높이 올랐고, 가장 크게 떨어졌다.'
  });
  E.push({
    id: 'endless_exam', order: 2, title: '📚 끝나지 않은 시험',
    condition: { counters: { examTries: { min: 10 } } },
    scene: [
      '그 사람의 방 달력은 그 시험 날짜에 동그라미가 쳐진 채였다.',
      '책상 위 수험표들은 해마다 사진 속 얼굴만 조금씩 달랐다.',
      '마지막까지 펼쳐져 있던 문제집에는 연필 자국이 선명했다.'
    ],
    summary: '합격 대신, 끝까지 포기하지 않은 기록을 남겼다.'
  });
  E.push({
    id: 'late_bloom', order: 3, title: '🌱 늦게 핀 꽃',
    condition: { flags: { has: ['lateSuccess'] } },
    scene: [
      '사람들은 그 사람이 쉰이 넘어서야 빛을 봤다고 말했다.',
      '그 사람은 그 전의 시간도 전부 자기 삶이었다고 답했다.',
      '마지막 봄, 그 사람이 심은 화분에 처음으로 꽃이 피었다.'
    ],
    summary: '늦었지만, 늦지 않았다.'
  });
  E.push({
    id: 'dragon', order: 4, title: '🐉 개천에서 난 용',
    condition: { birthWealth: ['poor'], anyOf: [{ fame: { min: 70 } }, { money: { min: 100000 } }] },
    scene: [
      '그 사람이 자란 동네의 낡은 놀이터는 이제 없어졌다.',
      '인터뷰마다 기자들은 "노력의 비결"을 물었다.',
      '그 사람은 매번 "운도 좋았다"고, 그리고 "모두에게 같은 기회가 있진 않았다"고 덧붙였다.'
    ],
    summary: '가장 낮은 출발선에서 가장 멀리 간 사람.'
  });
  E.push({
    id: 'icon', order: 5, title: '🏆 시대의 아이콘',
    condition: { fame: { min: 90 }, bond: { min: 60 } },
    scene: [
      '그 사람의 이름은 한 시대를 설명하는 단어가 되었다.',
      '그래도 그 사람이 가장 자주 꺼내 본 건 가족사진이었다.',
      '추모 행렬은 사흘 동안 이어졌다.'
    ],
    summary: '모두가 알았고, 곁의 사람들이 더 잘 알았다.'
  });
  E.push({
    id: 'lonely_success', order: 6, title: '💼 성공했지만 혼자였다',
    condition: { anyOf: [{ fame: { min: 70 } }, { money: { min: 100000 } }], bond: { max: 29 } },
    scene: [
      '넓은 거실에는 시계 소리만 크게 울렸다.',
      '휴대폰 연락처에는 수백 명이 있었지만, 대부분 거래처였다.',
      '그 사람의 부고는 경제면 한구석에 짧게 실렸다.'
    ],
    summary: '모든 것을 가졌지만, 함께할 사람이 없었다.'
  });
  // ── 직업 엔딩 (v0.8) ──
  E.push({
    id: 'stage_star', order: 7, title: '🎤 무대 위의 별',
    condition: { flags: { has: ['star'] } },
    scene: [
      '추모 공연장 객석은 그 사람의 노래를 따라 부르는 사람들로 가득 찼다.',
      '무명 시절 연습실 벽에 적어 둔 가사가 전시장 한쪽에 걸렸다.',
      '라디오에서는 하루 종일 그 노래가 흘러나왔다.'
    ],
    summary: '한 곡의 노래로 많은 사람의 하루에 남았다.'
  });
  // v0.10: 체육·미술·게임 루트
  E.push({
    id: 'arena_name', order: 7.1, title: '🏟️ 함성 속의 이름',
    condition: { flags: { has: ['sportsStar'] } },
    scene: [
      '경기장 전광판에 그 사람의 옛 등번호가 잠시 떠올랐다.',
      '관중석 어딘가에서 누군가 그 시절 응원가를 낮게 불렀다.',
      '유소년 팀 아이들이 그 사람의 사진 앞에서 모자를 벗었다.'
    ],
    summary: '함성이 가장 컸던 날들을, 평생 조용히 간직했다.'
  });
  E.push({
    id: 'canvas_time', order: 7.2, title: '🖼️ 벽에 걸린 시간',
    condition: { flags: { has: ['artStar'] } },
    scene: [
      '미술관 전시실 한쪽 벽에 그 사람의 그림이 걸려 있었다.',
      '관람객 하나가 그림 앞에서 오래 서 있다가 조용히 자리를 떴다.',
      '작업실 바닥에는 마르지 않은 물감 자국이 그대로 남아 있었다.'
    ],
    summary: '말로 다 못 한 것들을, 색으로 남겼다.'
  });
  E.push({
    id: 'last_game', order: 7.3, title: '🎮 마지막 한 판',
    condition: { flags: { has: ['esportsStar'] } },
    scene: [
      '추모 방송 채팅창에 그 사람의 옛 닉네임이 끝없이 올라갔다.',
      '결승 마지막 세트 영상이 다시 재생되었다. 조회수는 그날 밤 또 올랐다.',
      '어느 PC방 구석 자리에서 누군가 그 사람의 플레이를 따라 하고 있었다.'
    ],
    summary: '가장 빛나던 몇 년을, 평생의 이야기로 삼았다.'
  });
  E.push({
    id: 'exec_room', order: 8, title: '🏢 임원실의 불빛',
    condition: { flags: { has: ['executive'] } },
    scene: [
      '사원증 사진 속 스물몇 살의 얼굴이 액자 안에서 웃고 있었다.',
      '임원실 창밖으로는 그 사람이 처음 출근하던 날과 같은 다리가 보였다.',
      '부하 직원 몇이 장례식장에서 그 사람이 했던 회의 습관을 이야기하며 웃었다.'
    ],
    summary: '가장 늦게까지 불을 켜 두던 사람.'
  });
  // v1.08: 교사(초등 v1.08·중고등 v1.09)로 오래 일했거나 교감·교장이 됨 (제복과 명패보다 먼저)
  E.push({
    id: 'chalk', order: 8.4, title: '🍎 분필 가루',
    condition: { flagIn: { publicCareer: ['teacher', 'teacherSec'] }, anyOf: [{ flagIn: { rank_teacher: ['vp', 'prin'] } }, { flagIn: { rank_teacherSec: ['vp', 'prin'] } }, { counters: { publicYears: { min: 15 } } }] },
    scene: [
      '장례식장 방명록에 서툰 글씨로 "선생님"이라고 쓴 이름이 여럿 있었다.',
      '서랍 속 상자에는 해마다 받은 손 편지가 학년별로 묶여 있었다.',
      '어느 해 졸업 사진 속에서 그 사람만 눈을 감고 있었다. 아이들은 그 사진을 가장 좋아했다.'
    ],
    summary: '수천 번의 3월을 맞으며, 남의 아이들을 내 반 아이로 키웠다.'
  });
  // v0.9: 공직 (장교·부사관·경찰·공무원) — 최고 계급에 올랐거나 20년 넘게 일함
  E.push({
    id: 'uniform', order: 8.5, title: '🎖️ 제복과 명패',
    condition: { anyOf: [{ flags: { has: ['publicTop'] } }, { counters: { publicYears: { min: 20 } } }] },
    scene: [
      '장례식장 입구에 옛 동료들이 보낸 화환이 줄지어 섰다.',
      '서랍 속에는 첫 임용장과 마지막 근무 일지가 나란히 들어 있었다.',
      '누군가 그 사람이 지켜 낸 하루들을 하나씩 꼽다가 말을 멈췄다.'
    ],
    summary: '이름 대신 직함으로 불리던 날들이 쌓여, 한 사람의 인생이 되었다.'
  });
  E.push({
    id: 'white_coat', order: 9, title: '🩺 흰 가운',
    condition: { flags: { has: ['licensed'] } },
    scene: [
      '진료실 옷걸이에는 오래 입어 소매가 해진 가운이 걸려 있었다.',
      '그 사람에게 진료받던 동네 사람들이 하나둘 국화를 들고 왔다.',
      '마지막 진료 기록에는 "다음 주에 다시 보자"고 적혀 있었다.'
    ],
    summary: '수많은 사람의 아픈 날 곁에 있었다.'
  });
  // ── 가장 오래 한 일 (v1.66): 햇수는 LifeSim.countLifeWork 가 센다. 분야는 아래 lifeWork, 햇수 기준은 게임 값 ──
  E.push({
    id: 'credits', order: 9.1, title: '🎬 엔딩 크레딧',
    condition: { flagIs: { lifeWork: 'screen' }, counters: { w_screen: { min: 10 } } },
    scene: [
      '장례식장 한쪽 화면에 그 사람이 나온 장면들이 이어졌다. 주인공이던 날도, 뒷모습뿐이던 날도 있었다.',
      '조문객들은 저마다 다른 이름으로 그 사람을 기억했다. 형사, 빵집 주인, 버스의 세 번째 승객.',
      '영상이 끝나고 이름이 올라가는 동안, 아무도 먼저 일어나지 않았다.'
    ],
    summary: '수많은 사람으로 살았고, 마지막에는 자기 이름으로 남았다.'
  });
  E.push({
    id: 'on_air', order: 9.2, title: '🎙️ 온 에어',
    condition: { flagIs: { lifeWork: 'voice' }, counters: { w_voice: { min: 10 } } },
    scene: [
      '그날 저녁, 옛 동료가 마이크 앞에서 인사말을 하다 잠시 멈췄다.',
      '멈춘 몇 초 동안, 듣던 사람들은 누구를 생각하는 침묵인지 알았다.',
      '오래 쓴 이어폰에는 그 사람의 이름을 적은 테이프가 그대로 붙어 있었다.'
    ],
    summary: '누군가의 심심한 저녁마다, 목소리로 곁에 있었다.'
  });
  E.push({
    id: 'bench', order: 9.3, title: '📋 벤치의 사람',
    condition: { flagIs: { lifeWork: 'bench' }, counters: { w_bench: { min: 10 } } },
    scene: [
      '장례식장에 키도 나이도 다른 사람들이 한 줄로 섰다. 모두 그 사람에게 배운 사람들이었다.',
      '낡은 작전판에는 지우지 않은 화살표 하나가 남아 있었다.',
      '다들 옛날처럼 부르려다, 대답이 없을 것을 알고 고개만 숙였다.'
    ],
    summary: '이긴 날에는 뒤로 물러섰고, 진 날에는 앞에 섰다.'
  });
  E.push({
    id: 'pencil', order: 9.4, title: '✏️ 닳은 연필',
    condition: { flagIs: { lifeWork: 'draw' }, counters: { w_draw: { min: 10 } } },
    scene: [
      '책상 서랍에는 더 깎을 수 없을 만큼 짧아진 연필이 가득했다.',
      '마지막 스케치북은 절반이 비어 있었고, 첫 장에 다음에 그릴 것들이 적혀 있었다.',
      '조문객 하나가 휴대폰에 넣어 다니던 그림을 보여 주었다. 그 사람이 오래전에 그린 것이었다.'
    ],
    summary: '매일 조금씩 그렸고, 그 그림들이 사람들의 하루에 섞였다.'
  });
  E.push({
    id: 'shutter', order: 9.5, title: '🏪 마지막 셔터',
    condition: { flagIs: { lifeWork: 'shop' }, counters: { w_shop: { min: 15 } } },
    scene: [
      '그 가게가 있던 자리에 손글씨 쪽지가 하나둘 붙었다. "덕분에 든든했습니다."',
      '외상 장부의 마지막 장에는 받지 않기로 한 이름들에 줄이 그어져 있었다.',
      '골목 사람들은 한동안 그 앞을 지날 때면 습관처럼 걸음을 늦췄다.'
    ],
    summary: '문을 여는 일과 닫는 일을, 하루도 대충 하지 않았다.'
  });
  E.push({
    id: 'song_goes_on', order: 10, title: '🎶 노래는 계속됐다',
    condition: { anyOf: [{ flags: { has: ['musicPivot'] } }, { flagIs: { lifeWork: 'music' }, counters: { w_music: { min: 10 } } }] },   // v1.66: 데모곡·거리·방송 오디션으로 들어온 사람도
    scene: [
      '큰 무대였던 날도, 관객이 한 명이던 날도 있었다.',
      '그 사람에게서 노래를 배운 사람들이 여기저기서 그 멜로디를 흥얼거렸다.',
      '낡은 악보 가방 안에는 끝내 발표하지 않은 노래가 한 곡 들어 있었다.'
    ],
    summary: '꿈은 모양을 바꿨고, 노래는 멈추지 않았다.'
  });
  E.push({
    id: 'ordinary_happy', order: 12, title: '🏡 평범해서 다행이었다',
    condition: { money: { min: 0, max: 50000 }, bond: { min: 65 } },
    scene: [
      '특별한 일은 별로 없었다.',
      '대신 주말마다 북적이는 식탁이 있었다.',
      '마지막 날에도 누군가 그 사람의 손을 잡고 있었다.'
    ],
    summary: '크게 이룬 건 없지만, 외롭지 않았던 삶.'
  });
  E.push({
    id: 'warm_family', order: 11, title: '👨‍👩‍👧 식탁의 온기',
    condition: { counters: { childCount: { min: 1 } }, bond: { min: 60 } },
    scene: [
      '아이들은 명절마다 그 사람이 끓이던 국을 흉내 내 보았지만 그 맛이 나지 않았다.',
      '냉장고 문에는 손주가 그린 그림이 여러 겹으로 붙어 있었다.',
      '가족사진 속 그 사람은 늘 가장 끝자리에서 웃고 있었다.'
    ],
    summary: '대단한 이름 대신, 따뜻한 식탁을 남겼다.'
  });
  E.push({
    id: 'unknown_end', order: 13, title: '🌙 아무도 모르는 마지막',
    // v0.65: 생계 루트만이 아니라 누구에게나 — 50세 넘어 배우자·자녀 없이 관계 9 이하, 안부 확인 서비스도 없이
    condition: { ageMin: 50, bond: { max: 9 }, counters: { childCount: { max: 0 } }, flags: { not: ['married', 'welfareCheck'] } },
    note: () => { const L = window.GAME_DATA.stats.elder.lonelyDeath; return `2024년 고독사 ${L.count} (전체 사망자 100명 중 ${L.per100}명, ${L.men}이 남성) — ${L.source}`; },
    scene: [
      '작은 방의 우편함에는 고지서가 쌓여 있었다.',
      '편의점 사장님은 요즘 그 손님이 안 보인다고만 생각했다.',
      '창가의 화분은 그래도 꽤 오래 살아 있었다.'
    ],
    summary: '조용히 버텼고, 조용히 떠났다.'
  });
  E.push({
    id: 'endured', order: 14, title: '🧺 끝까지 버틴 사람',
    condition: { route: ['survival'], money: { max: 79999 } },
    scene: [
      '그 사람의 작업 조끼 주머니에는 늘 사탕 몇 개가 들어 있었다.',
      '함께 일하던 사람들은 그 사람이 한 번도 지각한 적이 없다고 기억했다.',
      '마지막 월급 명세서는 깔끔하게 접혀 서랍에 들어 있었다.'
    ],
    summary: '쉽지 않은 날들을, 하루도 빠짐없이 살아냈다.'
  });
  E.push({
    id: 'quiet_wealth', order: 15, title: '🌾 넉넉한 노년',
    condition: { money: { min: 80000 } },
    scene: [
      '마지막 몇 해는 돈 걱정 없이 계절을 따라 여행을 다녔다.',
      '통장에 남은 숫자보다 여행 사진첩이 더 두꺼웠다.',
      '유언장에는 조카들의 등록금 이야기가 적혀 있었다.'
    ],
    summary: '열심히 모았고, 마지막엔 잘 썼다.'
  });
  E.push({
    id: 'name_tag', order: 13.5, title: '📛 목에 걸던 이름',
    condition: { flagIs: { lifeWork: 'company' }, counters: { w_company: { min: 15 } }, money: { max: 79999 } },
    scene: [
      '서랍에서 사원증 목걸이가 나왔다. 사진 속 얼굴은 잔뜩 긴장해 있었다.',
      '옛 동료들은 그 사람의 실적은 잊었지만, 커피를 어떻게 마셨는지는 모두 기억했다.',
      '첫 월급날에 산 볼펜은 아직도 잘 나왔다.'
    ],
    summary: '수천 번 출근했고, 그만큼 집으로 돌아왔다.'
  });
  E.push({
    id: 'default', order: 99, title: '🕯️ 그럭저럭 살았다',
    condition: {},
    scene: [
      '좋은 날도 있었고, 힘든 날도 있었다.',
      '돌이켜 보면 대부분은 그냥 평범한 날이었다.',
      '그 평범함을 지키는 것도 쉽지는 않았다.'
    ],
    summary: '그럭저럭, 하지만 끝까지 살아낸 삶.'
  });
})(window.GAME_DATA.endings);

// 엔딩에 쓰는 '가장 오래 한 일' 분야 (v1.66). 회사·음악 활동처럼 묶어서 햇수를 센다.
// 이름: 음악·체육·미술·게임·장사는 '종류.단계', 그 밖은 일의 종류. 여기 없는 일(생계·공직·의료·현역 선수 등)은 세지 않는다.
window.GAME_DATA.lifeWork = {
  screen: ['music.actor'],
  voice: ['music.broadcaster', 'sports.caster', 'esports.caster', 'esports.streamer'],
  bench: ['sports.coach', 'sports.manager', 'sports.academy', 'esports.coach', 'esports.manager'],
  draw: ['art.emerging', 'art.artist', 'art.star', 'art.illustrator', 'art.designer', 'art.teacher', 'art.webtoon'],
  music: ['music.solo', 'music.composer', 'music.trainer', 'music.teacher', 'music.creator', 'music.academy'],
  shop: ['business.stall', 'business.shop', 'business.shop2', 'business.franchise'],
  company: ['company']
};

// 엔딩의 '끝내 몰랐던 것' 문구 (v0.22). 영아·아동 사망 엔딩에는 보여주지 않는다.
window.GAME_DATA.missed = {
  title: '🔍 끝내 몰랐던 것',
  talent: '당신에게는 {talent} 재능이 있었습니다. 끝내 알지 못했습니다.',
  talentLocked: '당신에게는 {talent} 재능이 있었습니다. 그 재능을 알아봐 줄 수 있던 {plans}의 문은 형편 때문에 닫혀 있었습니다.',
  noTalent: '숨겨진 재능은 없었습니다. 가진 것만으로 끝까지 살아낸 인생이었습니다.',
  allFound: '숨겨진 재능을 모두 찾아냈습니다.',
  lockedTitle: '형편 때문에 잠겨 있던 길',
  lockedLine: '{age}세 🔒 {name} — {reason}'
};

// 도감·다음 목표 힌트 (v0.24): 아직 못 본 엔딩에 한 줄로 보여 준다. 영아·아동 사망 엔딩(early_end)은 목표로 내세우지 않는다.
window.GAME_DATA.endingHints = {
  blaze: '회사를 상장까지 키웠는데, 마지막엔 빈손이라면…',
  endless_exam: '공무원 시험이나 고시를 열 번 넘게 본다면…',
  late_bloom: '쉰이 넘어서야 꽃이 핀다면…',
  dragon: '빠듯한 집에서 태어나 크게 성공한다면…',
  icon: '모두가 아는 이름이 되고, 곁에 사람도 많이 남는다면…',
  lonely_success: '크게 성공했지만 곁에 아무도 없다면…',
  stage_star: '무대 위에서 스타가 된다면…',
  arena_name: '경기장에서 스타가 된다면…',
  canvas_time: '그림으로 이름을 알린다면…',
  last_game: '프로게이머로 정상에 선다면…',
  exec_room: '회사에서 임원까지 오른다면…',
  uniform: '제복을 입고 오래, 또는 가장 높이 간다면…',
  chalk: '교실에서 오래 아이들을 만난다면…',
  white_coat: '흰 가운을 입게 된다면…',
  song_goes_on: '큰 스타가 아니어도, 오래 음악 곁에 있는다면…',
  credits: '이름이 알려지든 아니든, 오래 연기를 한다면…',
  on_air: '방송이나 중계석에서 오래 이야기한다면…',
  bench: '선수가 아니라 선수를 키우는 사람으로 오래 산다면…',
  pencil: '스타 작가가 아니어도, 오래 그림을 그린다면…',
  shutter: '가게 문을 오래 여닫는다면…',
  name_tag: '임원이 되지 못해도, 회사를 오래 다닌다면…',
  ordinary_happy: '큰돈은 없어도 사람들과 가깝게 산다면…',
  warm_family: '아이를 키우며 가족과 가깝게 산다면…',
  unknown_end: '나이 들어 혼자, 아무와도 연락하지 않고 지낸다면…',
  endured: '생계를 위해 끝까지 일한다면…',
  quiet_wealth: '노년에 넉넉한 재산이 남는다면…',
  default: '어디에도 속하지 않는, 그럭저럭의 삶이라면…'
};
window.GAME_DATA.dexText = {
  title: '📖 도감',
  endings: '엔딩',
  titles: '🏷️ 칭호',
  collected: '{seen} / {all} 수집',
  unseenTitle: '❔ 아직 얻지 못한 칭호',
  nextGoal: '🎯 다음 목표',
  nextGoalNote: '아직 보지 못한 엔딩 {left}개'
};
