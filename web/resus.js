// PedsResus engine. Every number comes from a cited rule; see README for sources.
(function (root) {
  // Normal vital signs: American Red Cross PALS 2025 reference card.
  const VITALS = [
    { group: 'Neonate', max: 1, rr: [35, 55], hr: [100, 205], sbp: [67, 84] },
    { group: 'Infant, 1 to 12 months', max: 12, rr: [30, 53], hr: [100, 180], sbp: [72, 104] },
    { group: 'Toddler, 1 to 2 years', max: 36, rr: [22, 37], hr: [98, 140], sbp: [86, 106] },
    { group: 'Preschooler, 3 to 5 years', max: 72, rr: [20, 29], hr: [80, 120], sbp: [89, 112] },
    { group: 'School age, 6 to 12 years', max: 156, rr: [18, 25], hr: [75, 118], sbp: [97, 120] },
    { group: 'Adolescent, 13 to 17 years', max: 216, rr: [12, 20], hr: [60, 100], sbp: [110, 131] },
  ];
  const half = (x) => Math.floor(x * 2 + 1e-9) / 2; // round down to the nearest 0.5 mm

  // PALS hypotension: <60 term neonate, <70 infant, <70 + 2 x age (1-10 y), <90 from 10 y.
  function hypotension(ageMonths) {
    if (ageMonths < 1) return 60;
    if (ageMonths < 12) return 70;
    const y = Math.floor(ageMonths / 12);
    return y < 10 ? 70 + 2 * y : 90;
  }

  // APLS 2011 weight estimation (three formulae). Not used above 12 years.
  function estimateWeight(ageMonths) {
    if (ageMonths < 12) return { w: 0.5 * ageMonths + 4, f: 'APLS: 0.5 × age in months + 4' };
    const y = Math.floor(ageMonths / 12);
    if (y <= 5) return { w: 2 * y + 8, f: 'APLS: 2 × age in years + 8' };
    if (y <= 12) return { w: 3 * y + 7, f: 'APLS: 3 × age in years + 7' };
    return null;
  }

  // Holliday-Segar 4-2-1 (mL/h)
  function maintenance(w) {
    return w <= 10 ? 4 * w : w <= 20 ? 40 + 2 * (w - 10) : 60 + (w - 20);
  }

  // Cole (uncuffed age/4 + 4) and Duracher (cuffed age/4 + 3.5), rounded down to 0.5 mm; depth age/2 + 12 cm.
  function airway(ageMonths) {
    if (ageMonths < 12) return { cuffed: '3.0–3.5', uncuffed: '3.5', depth: '≈ 10.5', note: 'Under 1 year: cuffed 3.0–3.5 or uncuffed 3.5 mm; depth ≈ 3 × tube ID. Neonates: size and depth by weight and gestation.' };
    const y = Math.floor(ageMonths / 12);
    const cuffed = half(y / 4 + 3.5), uncuffed = half(y / 4 + 4);
    return { cuffed: cuffed.toFixed(1), uncuffed: uncuffed.toFixed(1), depth: (Math.round((y / 2 + 12) * 2) / 2).toFixed(1), note: 'Have 0.5 mm smaller and larger ready. Use a smaller tube for croup or subglottic narrowing. Confirm placement with capnography.' };
  }

  function card({ ageMonths, weight }) {
    const hasAge = ageMonths !== null && ageMonths !== undefined && ageMonths >= 0;
    if (!hasAge && !(weight > 0)) return null;
    const c = {};
    if (weight > 0) { c.weight = weight; c.weightSource = 'measured'; }
    else if (hasAge) {
      const e = estimateWeight(ageMonths);
      if (e) { c.weight = e.w; c.weightSource = 'estimated'; c.weightFormula = e.f; }
      else c.note = 'Age formulas are not used above 12 years. <b>Enter a measured weight</b> for weight-based values.';
    }
    if (c.weight) {
      const w = c.weight, ADULT = 200; // adult biphasic dose is device-specific, typically 120 to 200 J
      c.shock = { first: Math.min(2 * w, ADULT), second: Math.min(4 * w, ADULT), max: Math.min(10 * w, ADULT) };
      c.cardio = { lo: 0.5 * w, hi: 1 * w, max: 2 * w };
      const h = maintenance(w);
      c.fluids = { hourly: h, daily: h * 24, bolus10: 10 * w, bolus20: 20 * w, urine: 1 * w };
    }
    if (hasAge) {
      const v = VITALS.find((r) => ageMonths < r.max) || VITALS[VITALS.length - 1];
      c.vitals = { ...v, hypo: hypotension(ageMonths) };
      c.airway = airway(ageMonths);
      const y = ageMonths / 12;
      c.cpr = { depth: ageMonths < 12 ? '≈ 4 cm' : y < 12 ? '≈ 5 cm' : '5–6 cm', ratio: y < 12 ? '15:2' : '15:2 before puberty, 30:2 after' };
    } else {
      c.cpr = { depth: '≈ 4 cm infant, 5 cm child', ratio: '15:2 before puberty' };
    }
    return c;
  }

  function check(c, kind, v) {
    const r = c.vitals[kind];
    if (kind === 'sbp' && v < c.vitals.hypo) return { level: 'lo', text: 'Hypotension for age' };
    if (v < r[0]) return { level: 'lo', text: 'Below normal for age' };
    if (v > r[1]) return { level: 'hi', text: 'Above normal for age' };
    return { level: 'ok', text: 'Within normal range' };
  }

  const api = { card, check, estimateWeight, maintenance, hypotension, airway, VITALS };
  if (typeof module !== 'undefined') module.exports = api; else root.Resus = api;
})(this);
