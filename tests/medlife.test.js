// 의료직 다섯 직업의 전용 이벤트 (v1.56)
const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./load');

const JOBS = { doctor: 'dc_', dentist: 'dt_', kdoctor: 'km_', pharmacist: 'ph_', vet: 'vt_' };
const ev = (D, id) => D.events.find(e => e.id === id);
function medic(LifeSim, D, profession, age, extra) {
  const s = LifeSim.createCharacter({ gender: 'f', region: 'metro', wealth: 'normal', debt: false, parent: 'warm', talents: [], rare: null }, 3, D);
  s.flags.medical = true;
  LifeSim.startJob(s, { kind: 'medical', profession }, D);
  s.age = age; Object.assign(s.job, { training: false, years: 12 }, extra);
  return s;
}

test('직업마다 만날 수 있는 의료 이벤트가 20개 이상이고, 다른 직업의 장면은 섞이지 않는다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  assert.strictEqual(new Set(D.events.map(e => e.id)).size, D.events.length, '겹치는 id');
  // 의료직이 아니면 열리지 않는 이벤트만 센다
  const seen = p => {
    const ids = new Set();
    for (let age = 24; age <= 70; age += 2) for (const own of [false, true]) {
      const s = medic(LifeSim, D, p, age, { ownClinic: own });
      if (own) s.flags.ownClinic = true;
      s.stats.money = 9000;
      const idle = Object.assign({}, s, { job: null, route: 'study' });
      for (const e of D.events) if (LifeSim.isEligible(e, s) && !LifeSim.isEligible(e, idle)) ids.add(e.id);
    }
    return [...ids];
  };
  for (const [p, prefix] of Object.entries(JOBS)) {
    const ids = seen(p).filter(id => /^(md|cl|dc|dt|km|ph|vt)_/.test(id));
    assert.ok(ids.length >= 20, `${p} ${ids.length}`);
    for (const other of Object.values(JOBS)) if (other !== prefix) assert.ok(!ids.some(id => id.startsWith(other)), `${p} ← ${other}`);
  }
});

test('빠진 글이나 없는 판정이 없다', () => {
  const { GAME_DATA: D } = load();
  const checks = new Set(D.checks.map(c => c.id));
  const talents = new Set(D.talents ? D.talents.map(t => t.id) : D.birth.talents.map(t => t.id));
  for (const c of D.checks.filter(c => c.id.startsWith('check_md_'))) for (const t of [c.talent, ...(c.extraTalents || []).map(x => x.talent)]) assert.ok(talents.has(t), t);
  for (const c of D.events.filter(e => /^(dc|dt|km|ph|vt)_/.test(e.id)).flatMap(e => e.choices)) {
    if (c.check) assert.ok(checks.has(c.check.id), c.label);
    else assert.ok(c.result || c.medPay, c.label);
  }
});

test('수련 중 장면은 전공의에게만, 내 병원 장면은 연 사람에게만 나온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  const intern = medic(LifeSim, D, 'doctor', 27, { training: true, years: 0 }), done = medic(LifeSim, D, 'doctor', 34);
  assert.ok(LifeSim.isEligible(ev(D, 'dc_name'), intern) && !LifeSim.isEligible(ev(D, 'dc_name'), done));
  assert.ok(!LifeSim.isEligible(ev(D, 'dc_three'), intern) && LifeSim.isEligible(ev(D, 'dc_three'), done));
  const pay = medic(LifeSim, D, 'pharmacist', 40), own = medic(LifeSim, D, 'pharmacist', 40, { ownClinic: true });
  own.flags.ownClinic = true;
  for (const [id, mine] of [['ph_umbrella', own], ['ph_hospital', pay]]) for (const s of [pay, own]) assert.strictEqual(LifeSim.isEligible(ev(D, id), s), s === mine, id);
  // 새벽 응급 호출은 의사와 수의사에게만
  for (const p of Object.keys(JOBS)) assert.strictEqual(LifeSim.isEligible(ev(D, 'md_night_duty'), medic(LifeSim, D, p, 40)), p === 'doctor' || p === 'vet', p);
});

test('이어지는 이야기는 그 선택을 한 사람에게 몇 해 뒤에 온다', () => {
  const { LifeSim, GAME_DATA: D } = load();
  for (const [p, id, years] of [['doctor', 'dc_letter', 2], ['dentist', 'dt_escape', 3], ['kdoctor', 'km_refer', 3], ['pharmacist', 'ph_same', 3], ['vet', 'vt_left', 3]]) {
    const start = medic(LifeSim, D, p, 35), after = ev(D, id + '_after');
    const s = LifeSim.applyChoice(start, ev(D, id), 0, D, LifeSim.createRng(1)).state;
    assert.ok(!LifeSim.isEligible(after, s), id);
    s.age += years;
    assert.ok(LifeSim.isEligible(after, s), id);
    start.age += years;
    assert.ok(!LifeSim.isEligible(after, start), id);
  }
});
