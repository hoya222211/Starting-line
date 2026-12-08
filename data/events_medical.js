// 의사 전공 과와 당직 (v0.34).
// - 인턴 1년을 마치면 과를 고른다 (반드시). 선택지에 실제 통계: 레지던트 지원율(보건복지부 2026 발표),
//   진료과별 전문의 임금(한국보건사회연구원, 2020년 기준). 지원율이 100% 를 넘는 과는 자리 경쟁 판정.
// - 당직 단계(js/career.js dutyLevel)는 지원율이 낮을수록(인원이 모자랄수록) + 응급 환자를 받는 과일수록 높다.
//   해마다 체력·멘탈이 깎이는 양은 게임 값 (data/career.js duty).
// - 당직이 많은 과에서만 나오는 밤 이벤트와, 버티기 어려울 때의 갈림길. 결과는 선택과 판정으로 갈린다.
// 존엄 원칙: 환자·의료진을 자극적으로 그리지 않는다. 장면과 정황만 담담하게.
(function (E) {
  const GD = window.GAME_DATA;
  const SP = GD.stats.specialty, DU = GD.career.duty;
  const won = n => `${Math.floor(n / 10000)}억 ${(n % 10000).toLocaleString('ko-KR')}만원`;
  const applyNote = `(레지던트 지원율 — ${SP.applySource}, ${SP.applyYear}. 필수의료 과목 수도권 ${SP.region.capital}% · 비수도권 ${SP.region.other}%. 전문의 임금 — ${SP.paySource})`;

  // ── 과 고르기 ── 인턴을 마친 해 (수련 중, 아직 과가 없을 때)
  const choices = GD.career.specialties.map(sp => {
    const rate = SP.apply[sp.id];
    const label = `${sp.icon} ${sp.name} · 지원율 ${rate}% · 전문의 임금 ${won(SP.pay[sp.id])}`;
    const pick = { specialty: sp.id };
    if (rate <= 100) return Object.assign({ label, effects: { mental: 1 }, result: `${sp.name} 의국 문을 열었다. 선배들이 반가워했다.` }, pick);
    // 정원보다 지원자가 많다 → 자리 경쟁 판정. 떨어지면 다시 고른다 (next)
    const minus = -Math.ceil((rate - 100) / DU.competeStep);
    return { label, next: 'md_specialty',
      check: { id: 'check_specialty', bonus: [{ label: `지원율 ${rate}%`, value: minus }],
        onSuccess: Object.assign({ effects: { mental: 2 } }, pick),
        onFail: { effects: { mental: -3 } } } };
  });
  E.push({ id: 'md_specialty', title: '전공 과 선택', ageMin: 20, ageMax: 60, route: [], forced: true, priority: 1, weight: 1, once: false,
    condition: { medical: { profession: 'doctor', training: true, specialty: false }, jobYears: { min: 1 } },
    text: `인턴 마지막 달. 의국마다 "우리 과로 오라"는 연락이 왔고, 어떤 과는 아무 연락이 없었다. ${applyNote}`,
    choices });

  // ── 당직이 많은 과의 밤 ── (당직 2단계 이상)
  const CALL = (ok, no) => ({ id: 'check_duty_call', onSuccess: ok, onFail: no });
  E.push({ id: 'md_er_night', title: '응급실의 밤', ageMin: 26, ageMax: 60, route: [], weight: 8, once: true,
    condition: { medical: { specialty: ['er'], dutyMin: 2 } },
    text: '병상은 이미 꽉 찼는데 구급대에서 또 전화가 왔다. "받아 주실 수 있습니까?"',
    choices: [
      { label: '받는다', effects: { health: -3, mental: -2, fame: 2 }, result: '복도 간이침대까지 다 찼다. 아침이 되어서야 의자에 앉았다.' },
      { label: '받을 수 있는 병원을 찾아 연결한다', check: CALL(
        { effects: { mental: 1, social: 1 }, result: '환자는 제때 옮겨졌다. 구급대원이 고맙다며 손을 들어 보였다.' },
        { effects: { mental: -4 }, result: '연결이 늦어졌다. 그날 밤은 오래 잠들지 못했다.' }) }
    ] });
  E.push({ id: 'md_obgy_night', title: '새벽 분만 호출', ageMin: 26, ageMax: 60, route: [], weight: 8, once: true,
    condition: { medical: { specialty: ['obgy'], dutyMin: 2 } },
    text: '새벽 두 시, 분만실에서 호출이 왔다. 이번 달 당직표에 내 이름이 열두 번 적혀 있었다.',
    choices: [
      { label: '달려간다', effects: { health: -3, mental: -1, bond: -1, fame: 2 }, result: '해가 뜰 무렵 첫 울음소리가 들렸다. 피곤이 잠깐 사라졌다.' },
      { label: '근처 사는 동료에게 부탁한다', check: CALL(
        { effects: { social: 2, mental: 1 }, result: '동료가 먼저 도착해 있었다. 다음 당직은 내가 대신 서기로 했다.' },
        { effects: { health: -4, mental: -3 }, result: '아무도 전화를 받지 않았다. 결국 혼자 달려갔다.' }) }
    ] });
  E.push({ id: 'md_peds_night', title: '열이 내리지 않는 밤', ageMin: 26, ageMax: 60, route: [], weight: 8, once: true,
    condition: { medical: { specialty: ['peds'], dutyMin: 2 } },
    text: '근처 병원 세 곳에서 소아 진료가 어렵다며 돌려보낸 아이가 왔다. 보호자의 손이 떨리고 있었다.',
    choices: [
      { label: '밤새 곁을 지킨다', effects: { health: -3, mental: -2, fame: 2, bond: 1 }, result: '새벽 다섯 시, 열이 내렸다. 보호자가 몇 번이고 고개를 숙였다.' },
      { label: '입원할 수 있는 병원을 찾는다', check: CALL(
        { effects: { mental: 1 }, result: '한 시간 거리에 자리가 났다. 구급차가 출발하는 걸 보고 돌아섰다.' },
        { effects: { health: -2, mental: -4 }, result: '자리는 어디에도 없었다. 결국 밤새 곁을 지켰다.' }) }
    ] });
  E.push({ id: 'md_surgery_night', title: '새벽 응급 수술', ageMin: 26, ageMax: 60, route: [], weight: 8, once: true,
    condition: { medical: { specialty: ['cs', 'gs', 'ns'], dutyMin: 2 } },
    text: '퇴근하려고 가운을 벗는데 응급 수술 연락이 왔다. 마취과도 수술방도 한 팀뿐이었다.',
    choices: [
      { label: '다시 수술복을 입는다', effects: { health: -4, mental: -2, fame: 3 }, result: '수술은 새벽 네 시에 끝났다. 환자는 다음 날 눈을 떴다.' },
      { label: '다른 병원 당직의에게 연락한다', check: CALL(
        { effects: { mental: 1, social: 1 }, result: '옆 병원에서 받아 주었다. 오랜만에 집에서 잤다.' },
        { effects: { health: -4, mental: -4 }, result: '받아 줄 곳이 없었다. 결국 다시 수술복을 입었다.' }) }
    ] });

  // ── 버티기 어려울 때 ── 당직이 많은 과에서 몸이나 마음이 바닥일 때
  E.push({ id: 'md_duty_limit', title: '당직실 천장', ageMin: 27, ageMax: 60, route: [], weight: 10, once: true,
    condition: { medical: { dutyMin: 2 }, anyOf: [{ health: { max: 35 } }, { mental: { max: 30 } }] },
    text: `당직실 침대에 누워 천장을 보았다. 이번 주에 집에 간 날을 세다가 그만두었다. (전공의 주당 평균 실제 근무 ${SP.hours.week}시간 — ${SP.hours.source})`,
    choices: [
      { label: '그래도 남는다. 내가 빠지면 남은 사람이 더 힘들다', effects: { mental: -3, bond: -2, fame: 3 },
        result: '다음 날도 같은 시간에 출근했다. 후배가 말없이 커피를 건넸다.' },
      { label: '당직이 적은 병원으로 옮긴다', dutyRelief: true, effects: { mental: 6, health: 3 },
        result: '보수는 줄었지만 저녁을 집에서 먹었다. 그 과를 떠난 자리는 한동안 비어 있었다.' },
      { label: '개원을 알아본다', effects: { money: -5000 }, check: { id: 'check_clinic',
          onSuccess: { ownClinic: true, effects: { mental: 5 }, milestone: { icon: '🏥', text: '내 이름을 건 병원을 열었다' } },
          onFail: { effects: { money: -3000, mental: -5 }, result: '1년 만에 병원으로 돌아갔다. 당직표에 다시 이름이 올라갔다.' } } },
      { label: '1년 쉰다', effects: { money: -3000, health: 8, mental: 12, bond: 3 },
        result: '알람 없이 아침을 맞았다. 일 년 뒤, 조금 덜 지친 얼굴로 돌아갔다.' }
    ] });
})(window.GAME_DATA.events);
