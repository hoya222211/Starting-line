// 스트리머·크리에이터의 생활 (v1.41). 프로게이머 은퇴 뒤 26~69세까지 머무는 자리인데 직업 이벤트가 하나도 없었다.
// - 시작(장비·빈 채팅창) → 자리 잡기(편집자·협찬·소속사·플랫폼) → 오래 하기(몸·휴방·마흔) → 마지막 방송.
// - 이어지는 이야기: 광고 표시를 숨기면 2년 뒤부터 '뒤늦게 올라온 캡처', 소속사에 들어가면 3년 뒤부터 '채널의 주인'.
// - 금액·목표치는 모두 게임 값. 플랫폼·게임·사람 이름은 쓰지 않는다 (14장 규칙 5).
(function (E) {
  // 스트리머일 때만, 군 복무 중에는 나오지 않는다
  const add = (id, title, ageMin, ageMax, weight, text, choices, cond, forced) => {
    E.push({ id, title, ageMin, ageMax, route: ['esports'], weight, forced: !!forced, once: true, text, choices,
      condition: Object.assign({ pro: { field: 'esports', stage: ['streamer'] }, flags: { not: ['inService'] } }, cond) });
  };

  // ── 시작 ──
  add('st_gear', '방송 장비', 18, 36, 16,
    '마이크, 조명, 캠, 방음재. 장바구니 합계가 중고차 값에 가까웠다. 다음 방송은 일주일 뒤로 공지해 두었다.', [
      { label: '제대로 갖춘다 (400만원)', effects: { money: -400, fame: 2, mental: 2 }, result: '채팅에 "목소리 진짜 좋다"가 올라왔다. 마이크 값이 조금 덜 아까웠다.' },
      { label: '은퇴한 동료에게 중고로 산다 (120만원)', effects: { money: -120, bond: 2 }, result: '동료는 케이블 정리까지 해 주고 갔다. "나는 석 달 만에 접었어. 너는 오래 해라."' },
      { label: '선수 때 쓰던 것으로 버틴다', effects: { mental: 1 }, result: '이불을 벽에 걸어 울림을 잡았다. 화면 밖은 아무도 모를 일이었다.' }
    ]);
  add('st_quiet_chat', '채팅이 멈춘 밤', 18, 45, 12,
    '평일 새벽, 시청자 열한 명. 채팅창은 6분째 그대로였다. 혼잣말이 헤드셋 안에서만 울렸다.', [
      { label: '없는 관객에게 계속 말을 건다', check: { id: 'check_stream',
          onSuccess: { effects: { fame: 3, social: 2 }, result: '그날의 혼잣말을 누군가 잘라 올렸다. 제목은 "아무도 없는데 제일 웃긴 사람"이었다.' },
          onFail: { effects: { mental: -2 }, result: '방송을 끄고 나서야 목이 쉰 것을 알았다.' } } },
      { label: '열한 명의 닉네임을 한 명씩 부른다', effects: { bond: 2, social: 1 }, result: '"저 처음 채팅 쳐 봐요." 그 닉네임은 다음 날에도 와 있었다.' },
      { label: '일찍 끄고 잔다', effects: { health: 1, mental: 1 }, result: '오랜만에 해가 뜨기 전에 잠들었다.' }
    ]);

  // ── 자리 잡기 ──
  add('st_editor', '무료로 해 드릴게요', 18, 48, 10,
    '한 시청자가 편집한 영상을 보내왔다. 나보다 나를 더 잘 알았다. "돈은 안 주셔도 돼요. 팬이라서요."', [
      { label: '제값을 주고 정식으로 맡긴다 (600만원)', effects: { money: -600, fame: 4, bond: 2 }, result: '계약서를 쓰자 상대가 오히려 놀랐다. 영상은 매주 같은 시간에 올라왔다.' },
      { label: '고맙다고 하고 그냥 받는다', effects: { fame: 3, bond: -4 }, result: '반년 뒤 연락이 뜸해졌다. 마지막 메시지는 "저도 이제 취업 준비해야 해서요"였다.' },
      { label: '직접 편집을 배운다', effects: { study: 2, sense: 2, health: -2 }, result: '자막 하나에 10분이 걸렸다. 석 달 뒤에는 내가 어디서 웃기는지 알게 되었다.' }
    ]);
  add('st_meme', '3초짜리 장면', 18, 55, 9,
    '게임에서 진 순간의 내 표정 3초가 인터넷을 돌아다녔다. 버스 옆자리 학생이 그 장면을 보고 있었다.', [
      { label: '내가 먼저 따라 한다', check: { id: 'check_stream',
          onSuccess: { effects: { fame: 5, money: 500 }, result: '표정으로 만든 이모티콘이 나왔다. 동네 편의점 직원이 나보다 먼저 샀다.' },
          onFail: { effects: { mental: -2 }, result: '두 번째부터는 재미없다는 댓글이 달렸다. 밈에는 유통기한이 있었다.' } } },
      { label: '하던 방송을 그대로 한다', effects: { mental: 2, fame: 1 }, result: '표정을 보러 온 사람 중 몇이 남았다. 몇이면 충분했다.' }
    ]);
  add('st_sponsor', '작은 글씨', 18, 60, 11,
    '협찬 제안이 왔다. 조건 아래에 한 줄이 더 있었다. "광고 표시는 더보기 맨 아래에 작게 부탁드립니다."', [
      { label: '광고라고 크게 적고 한다 (500만원)', effects: { money: 500, social: 1 }, result: '조회수는 평소보다 낮았다. 댓글에는 "광고인데 끝까지 봄"이 여러 개 있었다.' },
      { label: '업체가 원하는 대로 한다 (1,200만원)', setFlagAge: { stAdOutAt: 2 }, effects: { money: 1200, mental: -2 }, result: '영상은 잘 나갔다. 더보기를 눌러 보는 사람은 거의 없었다.' },
      { label: '거절한다', effects: { mental: 2 }, result: '담당자는 "다들 그렇게 하시는데요"라고 했다. 다들이 누구인지는 묻지 않았다.' }
    ]);
  add('st_hidden_ad', '뒤늦게 올라온 캡처', 20, 68, 50,
    '예전 협찬 영상의 더보기 화면이 캡처되어 올라왔다. 빨간 동그라미가 쳐져 있었다. "이거 광고였네?"', [
      { label: '바로 사과 방송을 켠다', check: { id: 'check_stream',
          onSuccess: { effects: { fame: 1, social: 2 }, result: '변명 없이 15분 만에 껐다. 그 뒤로 모든 영상 첫 화면에 광고 표시를 넣었다.' },
          onFail: { effects: { fame: -5, mental: -4 }, result: '사과하는 표정까지 캡처되었다. 구독자 그래프가 처음으로 꺾였다.' } } },
      { label: '받은 돈을 돌려주고 영상을 내린다 (1,200만원)', effects: { money: -1200, mental: 1 }, result: '통장은 가벼워졌다. 잠은 잘 왔다.' },
      { label: '잠잠해질 때까지 기다린다', effects: { fame: -4, mental: -3 }, result: '일주일 뒤 조용해졌다. 다만 새 영상마다 같은 댓글이 하나씩 달렸다.' }
    ], { ageReached: 'stAdOutAt' });
  add('st_bad_ad', '이상하게 좋은 조건', 20, 60, 8,
    '배너 하나만 걸면 한 달에 천만원. 회사 이름을 검색해도 아무것도 나오지 않았다. 링크를 눌러 보니 불법 도박 사이트였다.', [
      { label: '거절하고 신고한다', effects: { mental: 2, social: 1 }, result: '같은 쪽지를 받은 스트리머가 여럿이었다. 신고 접수 번호를 서로 나눴다.' },
      { label: '방송에서 수법을 알린다', check: { id: 'check_stream',
          onSuccess: { effects: { fame: 4, social: 2 }, result: '"제 동생이 그 사이트 했어요"라는 채팅이 올라왔다. 상담 전화번호를 화면에 오래 띄워 두었다.' },
          onFail: { effects: { mental: -2 }, result: '며칠 동안 욕설 채팅이 몰려왔다. 누가 보냈는지는 짐작이 갔다.' } } },
      { label: '한 달만 건다', effects: { money: -500, fame: -6, mental: -6 }, result: '석 달 뒤 경찰서에서 연락이 왔다. 받은 돈은 모두 추징되고 벌금이 더 나왔다.' }
    ]);
  add('st_big_donation', '남의 카드', 20, 66, 9,
    '매일 큰 후원을 보내던 시청자가 있었다. 어느 날 걸려 온 전화. "우리 애가 중학생이에요. 제 카드로 결제했더라고요. 200만원이나요."', [
      { label: '모두 돌려준다 (200만원)', effects: { money: -200, bond: 2, mental: 2 }, result: '며칠 뒤 채팅이 하나 올라왔다. "죄송해요. 어른 되면 다시 올게요."' },
      { label: '플랫폼 환불 절차를 같이 밟는다', effects: { social: 2, mental: -1 }, result: '서류 네 장과 전화 여섯 통. 한 달이 걸렸지만 그 집에서 귤 한 상자를 보내왔다.' },
      { label: '돌려주고 후원 한도까지 낮춘다 (300만원)', effects: { money: -300, fame: 2, social: 1 }, result: '그달 수입은 줄었다. "그냥 봐 주기만 해도 돼요"가 채널 소개 첫 줄이 되었다.' }
    ]);
  add('st_agency', '소속사 명함', 20, 50, 11,
    '크리에이터 소속사에서 만나자고 했다. 광고도 세금도 알아서 해 준다고 했다. 계약서는 스물두 장이었다.', [
      { label: '그 자리에서 사인한다 (계약금 1,000만원)', setFlagAge: { stAgencyAt: 3 }, effects: { money: 1000, mental: 1 }, milestone: { icon: '🤝', text: '크리에이터 소속사와 계약했다' }, result: '회의실에서 사진을 찍었다. 계약서는 서랍에 넣고 다시 꺼내 보지 않았다.' },
      { label: '조항을 하나씩 고쳐 달라고 한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 1000, fame: 2, social: 2 }, milestone: { icon: '🤝', text: '채널을 지키는 조건으로 소속사와 계약했다' }, result: '"채널은 본인 소유로 한다." 그 한 줄을 넣는 데 한 달이 걸렸다.' },
          onFail: { effects: { mental: -1 }, result: '연락은 그 뒤로 끊겼다. 혼자 하던 대로 했다.' } } },
      { label: '혼자 한다', effects: { mental: 1, study: 1 }, result: '광고 메일에 답장하는 요일을 정했다. 월요일은 사장, 나머지는 스트리머였다.' }
    ]);
  add('st_channel_owner', '채널의 주인', 23, 68, 50,
    '소속사를 나오려 하자 담당자가 계약서 열네 번째 장을 펼쳤다. 채널의 권리는 회사에 있다고 적혀 있었다.', [
      { label: '변호사와 함께 협상한다 (500만원)', effects: { money: -500 }, check: { id: 'check_stream_deal',
          onSuccess: { effects: { mental: 4 }, milestone: { icon: '🔑', text: '소속사에서 채널을 되찾았다' }, result: '비밀번호를 바꾸는 데 걸린 시간은 10초였다.' },
          onFail: { effects: { mental: -4 }, result: '남은 계약 기간을 채우기로 했다. 달력에 날짜를 적었다.' } } },
      { label: '채널을 두고 새로 시작한다', effects: { fame: -5, bond: 3 }, milestone: { icon: '🌱', text: '채널을 두고 나와 구독자 0명부터 다시 시작했다' }, result: '구독자 0명. 첫날 밤 익숙한 닉네임들이 하나씩 이사를 왔다.' },
      { label: '돈을 더 받고 재계약한다 (800만원)', effects: { money: 800, mental: -2 }, result: '금액은 올랐다. 열네 번째 장은 그대로였다.' }
    ], { ageReached: 'stAgencyAt' });
  add('st_platform', '서비스 종료 안내', 22, 62, 9,
    '몇 년을 쓴 방송 플랫폼이 문을 닫는다고 공지했다. 다시보기 영상은 한 달 뒤 모두 지워진다고 했다.', [
      { label: '독점 조건을 걸고 새 플랫폼과 협상한다', check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 2000, fame: 2 }, result: '이적료라는 말을 은퇴하고 다시 듣게 될 줄은 몰랐다.' },
          onFail: { effects: { fame: -2, mental: -1 }, result: '조건 없이 옮겼다. 첫 화면의 낯선 버튼들을 한참 들여다봤다.' } } },
      { label: '여러 곳에 동시에 방송한다', effects: { fame: 2, health: -2 }, result: '채팅창 세 개를 번갈아 읽었다. 한쪽에 한 농담을 다른 쪽에 또 했다.' },
      { label: '지워질 영상부터 내려받는다 (저장 장치 60만원)', effects: { money: -60, mental: 3, bond: 1 }, result: '첫 방송 파일을 열어 보았다. 시청자 네 명에게 어쩔 줄 몰라 인사하는 내가 있었다.' }
    ]);
  add('st_tax', '5월의 영수증', 20, 45, 8,
    '종합소득세 신고 안내문이 왔다. 선수 때는 팀에서 챙겨 주던 일이었다. 서랍에서 영수증이 쏟아졌다.', [
      { label: '세무사에게 맡긴다 (100만원)', effects: { money: -100, mental: 2 }, result: '"게임 산 것도 비용이에요?" "업무용이면요." 게임이 일이라는 것을 처음 인정받은 기분이었다.' },
      { label: '직접 신고한다', effects: { study: 3, mental: -2 }, result: '홈페이지와 사흘을 싸웠다. 이듬해에는 하루면 끝났다.' },
      { label: '후원금은 빼고 신고한다', effects: { money: -400, mental: -4 }, result: '이듬해 가산세가 붙은 고지서가 왔다. 후원 내역은 이미 다 남아 있었다.' }
    ]);

  // ── 게임과 동료 ──
  add('st_old_rival', '라이벌과 합방', 22, 58, 10,
    '선수 시절 나를 가장 많이 이긴 사람이 연락해 왔다. "우리 한번 붙어야지. 방송으로." 그 사람도 은퇴해 방송을 하고 있었다.', [
      { label: '진심으로 이기러 간다', check: { id: 'check_stream_play',
          onSuccess: { effects: { fame: 4, mental: 3 }, result: '채팅창에 "그때 이겼어야지"가 폭포처럼 올라왔다. 나도 같은 생각을 했다.' },
          onFail: { effects: { fame: 2, mental: -1 }, result: '또 졌다. 상대가 웃으며 말했다. "이건 기록에 안 남으니까 괜찮아."' } } },
      { label: '예전 경기를 함께 다시 본다', effects: { bond: 3, fame: 2 }, result: '"너 이때 손 떨었지?" "너도 떨었어." 둘 다 처음 하는 이야기였다.' },
      { label: '정중히 미룬다', effects: { mental: 1 }, result: '아직 그 경기들을 웃으며 볼 자신이 없었다.' }
    ]);
  add('st_game_fades', '사람들이 떠나는 게임', 24, 60, 10,
    '내 이름을 만들어 준 게임의 순위가 해마다 내려갔다. 접속하면 빈 대기실이 더 자주 보였다.', [
      { label: '새로 나온 게임을 밤새 익힌다', effects: { health: -2 }, check: { id: 'check_stream_play',
          onSuccess: { effects: { fame: 4, reflex: 1 }, result: '출시 2주 만에 상위권에 올랐다. 손은 아직 배우는 법을 알고 있었다.' },
          onFail: { effects: { mental: -2, fame: 1 }, result: '연습 모드에서 열 번 떨어졌다. 시청자들은 그 영상을 제일 좋아했다.' } } },
      { label: '게임보다 이야기를 하는 방송으로 바꾼다', effects: { social: 3, fame: -1 }, result: '게임 화면이 작아지고 내 목소리가 커졌다. 라디오 같다는 말을 들었다.' },
      { label: '끝까지 이 게임을 한다', effects: { bond: 3, fame: -2 }, result: '남은 사람들끼리 서로의 아이디를 다 알았다. 작은 동네가 되었다.' }
    ]);
  const TEN = { icon: '📹', text: '구독자 10만 명을 넘겼다' };
  add('st_marathon', '구독자 10만 명', 22, 50, 10,
    '구독자 수가 99,999에서 100,000이 되는 순간을 다 같이 보았다. 예전에 한 약속이 있었다. "10만 되면 24시간 방송 합니다."', [
      { label: '약속대로 24시간을 채운다', effects: { fame: 4, money: 600, health: -5 }, milestone: TEN, result: '스무 시간째부터는 무슨 말을 했는지 기억나지 않았다. 다시보기를 보고 나도 웃었다.' },
      { label: '열두 시간씩 이틀로 나눈다', effects: { fame: 3, money: 300, health: -1 }, milestone: TEN, result: '"합치면 24시간 맞잖아요." 채팅창은 수학 시간이 되었다.' },
      { label: '대신 시청자 대회를 연다 (상금 200만원)', effects: { money: -200, bond: 4, fame: 3 }, milestone: TEN, result: '우승자는 쉰두 살 택배 기사님이었다. 소감은 "내일 새벽 출근이라 이만"이었다.' }
    ]);
  add('st_smear', '짜깁기 영상', 20, 62, 9,
    '내 말을 앞뒤로 자른 영상이 올라왔다. 이런 영상으로 돈을 버는 채널이었다. 조회수가 내 방송보다 높았다.', [
      { label: '원본 전체를 그대로 공개한다', check: { id: 'check_stream',
          onSuccess: { effects: { fame: 3, mental: 2 }, result: '두 시간짜리 원본을 끝까지 본 사람들이 대신 설명해 주었다.' },
          onFail: { effects: { fame: -3, mental: -4 }, result: '두 시간짜리 원본을 보는 사람은 많지 않았다. 사람들은 짧은 쪽을 기억했다.' } } },
      { label: '고소한다 (300만원)', effects: { money: -300, mental: -1, social: 1 }, result: '1년이 걸려 영상이 내려갔다. 사과문은 세 줄이었다.' },
      { label: '대응하지 않고 방송을 켠다', effects: { mental: -3, bond: 2 }, result: '첫 채팅은 "오늘 저녁 뭐 드셨어요"였다. 그 말이 고마워서 메뉴를 길게 설명했다.' }
    ]);

  // ── 화면 밖의 사람들 ──
  add('st_mom_chat', '채팅창의 어머니', 20, 58, 11,
    '낯선 닉네임이 채팅을 쳤다. "밥은 먹고 하니." 프로필 사진은 어머니가 키우는 화분이었다.', [
      { label: '"엄마, 방송 중이야"라고 대답한다', effects: { bond: 4, fame: 2 }, result: '채팅창이 "어머니 안녕하세요"로 뒤덮였다. 어머니는 한 명 한 명에게 답을 달았다.' },
      { label: '모르는 척하고 밥을 먹으러 간다', effects: { bond: 2, health: 1 }, result: '방송을 잠깐 멈추고 냉장고의 반찬을 꺼냈다. "잘 먹었습니다"를 일부러 크게 말했다.' },
      { label: '방송을 끄고 전화를 건다', effects: { bond: 3 }, result: '어머니는 매일 보고 있었다고 했다. "무슨 말인지는 하나도 모르겠는데, 웃으니까 좋더라."' }
    ], { motherHome: true });
  add('st_gate_gift', '문 앞의 선물', 20, 55, 8,
    '현관문 앞에 선물 상자가 놓여 있었다. 방송에서 집 주소를 말한 적은 한 번도 없었다.', [
      { label: '경찰에 신고하고 기록을 남긴다', effects: { mental: 1, social: 1 }, result: '담당 경찰관은 창밖 풍경이 방송에 나갔는지부터 물었다. 그날 커튼을 새로 달았다.' },
      { label: '이사한다 (500만원)', effects: { money: -500, mental: 3 }, result: '새집에서는 방송방의 창문부터 가렸다.' },
      { label: '방송에서 그만해 달라고 말한다', check: { id: 'check_stream',
          onSuccess: { effects: { bond: 2, mental: 2 }, result: '사과 메일이 한 통 왔다. 시청자들이 먼저 "집은 건드리지 말자"는 규칙을 만들었다.' },
          onFail: { effects: { mental: -5 }, result: '다음 주에 상자가 하나 더 왔다. 결국 경찰서에 갔다.' } } }
    ]);
  add('st_school', '저도 스트리머 할래요', 26, 60, 9,
    '중학교 진로 특강에 초대받았다. "장래 희망이 스트리머인 사람?" 손이 교실의 절반쯤 올라왔다.', [
      { label: '수입과 실패담까지 그대로 말한다', effects: { social: 2, mental: 2 }, result: '맨 뒤의 아이가 물었다. "그래도 다시 하실 거예요?" 생각보다 빨리 고개가 끄덕여졌다.' },
      { label: '프로게이머가 되지 못한 친구들 이야기를 한다', effects: { bond: 3, sense: 1 }, result: '같이 연습하던 친구들의 지금 직업을 하나씩 말했다. 소방관, 제빵사, 간호사. 다들 잘 지냈다.' },
      { label: '다 같이 게임을 한 판 한다', check: { id: 'check_stream_play',
          onSuccess: { effects: { fame: 2, mental: 2 }, result: '도전자 열 명을 차례로 이겼다. 사인 줄이 급식실까지 이어졌다.' },
          onFail: { effects: { bond: 2 }, result: '열네 살에게 졌다. 선생님이 그 아이의 이름을 유난히 크게 불렀다.' } } }
    ]);
  add('st_charity', '하루치 후원금', 22, 66, 8,
    '연말 방송을 앞두고 한 시청자가 제안했다. "오늘 들어온 후원금, 전부 어디 보내면 어때요?"', [
      { label: '전부 보내고 내 돈도 보탠다 (300만원)', effects: { money: -300, fame: 3, bond: 3 }, result: '영수증을 화면에 띄웠다. 채팅창의 천원들이 모여 생각보다 긴 숫자가 되었다.' },
      { label: '시청자와 함께 보낼 곳을 고른다', effects: { social: 3, bond: 2 }, result: '투표 끝에 아동 공부방의 난방비가 되었다. 겨울이 끝나고 아이들 그림이 도착했다.' },
      { label: '방송 말고 혼자 조용히 보낸다 (100만원)', effects: { money: -100, mental: 3 }, result: '아무에게도 말하지 않았다. 말하지 않는 일 하나쯤은 있어도 좋았다.' }
    ]);
  add('st_child_asks', '부모 직업란', 28, 58, 14,
    '아이가 가정통신문을 들고 왔다. 부모 직업을 적는 칸이 비어 있었다. "뭐라고 써? 친구들은 다 알던데."', [
      { label: '"방송인"이라고 쓴다', effects: { bond: 3, mental: 1 }, result: '아이는 그 아래에 작게 덧붙였다. "게임 잘함."' },
      { label: '아이와 함께 첫 방송을 다시 본다', effects: { bond: 5 }, result: '"이때는 왜 이렇게 작게 말해?" "아무도 없었거든." 아이가 화면에 손을 흔들었다.' },
      { label: '방송에서는 아이 이야기를 하지 않기로 한다', effects: { bond: 2, mental: 2 }, result: '아이가 크면 스스로 정하게 하기로 했다. 시청자들도 묻지 않았다.' }
    ], { kidAge: [8, 13] });

  // ── 오래 하기 ──
  add('st_dawn_body', '새벽 네 시의 허리', 26, 60, 10,
    '방송을 끄고 일어나다 의자 팔걸이를 붙잡았다. 허리가 펴지지 않았다. 창밖은 벌써 밝아 오고 있었다.', [
      { label: '낮 방송으로 옮긴다', effects: { health: 4, fame: -2 }, result: '학생 시청자는 줄고 가게 사장님과 육아휴직자가 늘었다. 점심 메뉴 이야기가 길어졌다.' },
      { label: '게임에 지면 스쿼트 열 개, 벌칙을 건다', effects: { health: 3, fame: 1 }, result: '그날 백육십 개를 했다. 시청자들은 내가 지기를 진심으로 응원했다.' },
      { label: '약을 먹고 시간표를 지킨다', effects: { health: -4, money: 400 }, result: '개근은 이어졌다. 의자 옆에는 파스 상자가 쌓였다.' }
    ]);
  add('st_pause', '누르지 못한 버튼', 22, 62, 16,
    '방송 시작 버튼에 커서를 올려놓고 20분이 지났다. 누르지 못했다. 빨간 버튼이 유난히 커 보였다.', [
      { label: '한 달 쉰다고 공지한다', effects: { mental: 12, money: -300, fame: -2 }, result: '댓글 첫 줄은 "푹 쉬고 와요"였다. 한 달 뒤에도 그 댓글이 맨 위에 있었다.' },
      { label: '일주일에 이틀은 끄기로 한다', effects: { mental: 7, bond: 2 }, result: '화요일과 수요일이 생겼다. 화요일에는 사람을 만났다.' },
      { label: '상담을 받으러 간다 (40만원)', effects: { money: -40, mental: 9 }, result: '"시청자 수를 안 보는 시간이 하루에 얼마나 되세요?" 대답하지 못했다. 그날 숫자 표시를 껐다.' }
    ], { mental: { max: 40 } });
  add('st_wedding_mc', '오래된 닉네임', 37, 66, 10,
    '10년 넘게 보던 시청자가 청첩장을 보내왔다. "재수할 때도, 취업 떨어졌을 때도 방송 켜 놓고 잤어요. 사회 봐 주실 수 있나요?"', [
      { label: '사회를 본다', effects: { bond: 5, mental: 3 }, result: '하객석 한 줄이 전부 닉네임이었다. 실수로 이름 대신 닉네임을 부르자 양가 어른들만 빼고 모두 웃었다.' },
      { label: '축하 영상을 만들어 보낸다', effects: { bond: 3, sense: 1 }, result: '그 사람이 처음 친 채팅을 찾아 첫 장면에 넣었다. "안녕하세요 처음 왔어요."' },
      { label: '축의금만 보낸다 (20만원)', effects: { money: -20, bond: 1 }, result: '봉투에 이름을 쓸까 채널 이름을 쓸까 잠시 고민했다.' }
    ]);
  add('st_forties', '추천 목록 첫 페이지', 42, 60, 14,
    '추천 목록 첫 페이지에 아는 얼굴이 하나도 없었다. 다들 내가 데뷔할 무렵 태어난 사람들이었다.', [
      { label: '추억의 게임 방송을 연다', check: { id: 'check_stream',
          onSuccess: { effects: { fame: 4, bond: 2 }, result: '"이 배경 음악 듣고 울었어요." 마흔 넘은 시청자들이 아이를 재우고 모여들었다.' },
          onFail: { effects: { mental: -2 }, result: '추억은 사흘이면 다 떨어졌다. 다음 게임을 찾아야 했다.' } } },
      { label: '후배 스트리머들의 제작팀을 만든다 (1,500만원)', effects: { money: -1500 }, check: { id: 'check_stream_deal',
          onSuccess: { effects: { money: 4000, social: 3 }, milestone: { icon: '🎬', text: '후배 스트리머들의 제작팀을 만들었다' }, result: '계약서 첫 줄은 내가 썼다. "채널은 본인 소유로 한다."' },
          onFail: { effects: { mental: -3, bond: 1 }, result: '1년 만에 팀을 접었다. 그중 한 명은 명절마다 전화를 한다.' } } },
      { label: '하던 시간에 하던 방송을 켠다', effects: { mental: 3, bond: 1 }, result: '시청자 수는 줄었지만 이름을 아는 사람의 수는 그대로였다.' }
    ]);
  add('st_silver', '동갑 시청자', 56, 66, 18,
    '채팅창에 "저희 할머니랑 동갑이세요"가 올라왔다. 그 아래로 "우리 할머니도 이 게임 하고 싶대요"가 이어졌다.', [
      { label: '또래를 위한 게임 교실을 연다', check: { id: 'check_stream',
          onSuccess: { effects: { fame: 4, social: 3, bond: 2 }, milestone: { icon: '👓', text: '또래를 위한 온라인 게임 교실을 열었다' }, result: '글씨를 두 배로 키우고 천천히 말했다. 첫 수업은 "마우스 왼쪽 버튼"으로 한 시간이 갔다.' },
          onFail: { effects: { social: 1, bond: 1 }, result: '신청자는 세 명이었다. 세 명 모두 끝까지 남았다.' } } },
      { label: '열일곱 살 선수와 한 팀으로 대회에 나간다', check: { id: 'check_stream_play',
          onSuccess: { effects: { fame: 4, mental: 4 }, result: '예선을 통과했다. "선배님은 언제부터 잘하셨어요?" "네가 태어나기 전부터."' },
          onFail: { effects: { mental: 2 }, result: '첫판에서 졌다. 눈은 보았는데 손이 늦었다. 그래도 헤드셋 안이 시끌벅적해서 좋았다.' } } },
      { label: '조용한 낚시 게임 방송을 한다', effects: { mental: 4, bond: 1 }, result: '아무도 이기지 않는 방송이었다. 틀어 놓고 자는 사람이 제일 많았다.' }
    ]);
  // 일은 70세에 끝난다 (data/career.js survivalUntil) → 그 직전 해에 반드시
  add('st_last_stream', '마지막 방송', 69, 69, 1,
    '방송 제목에 "마지막 방송입니다"라고 썼다가 지웠다. 그 여덟 글자를 다시 쓰는 데 한 시간이 걸렸다.', [
      { label: '첫 방송 때 하던 게임을 켠다', effects: { mental: 5, bond: 3 }, milestone: { icon: '📴', text: '오래된 시청자들과 마지막 방송을 했다' }, result: '여전히 같은 곳에서 떨어졌다. 채팅창의 누군가가 "그때도 여기였어요"라고 했다.' },
      { label: '시청자들의 이름을 부른다', effects: { bond: 6 }, milestone: { icon: '📴', text: '시청자들의 이름을 부르며 방송을 마쳤다' }, result: '세 시간이 지나도 끝나지 않았다. 끄기 직전에 올라온 채팅은 "밥은 먹고 주무세요"였다.' },
      { label: '채널을 후배에게 맡긴다', effects: { social: 3, mental: 3 }, milestone: { icon: '📴', text: '채널을 후배에게 맡기고 방송을 마쳤다' }, result: '비밀번호를 적은 종이를 건넸다. 다음 날 새 방송의 첫 시청자는 나였다.' }
    ], null, true);
})(window.GAME_DATA.events);
