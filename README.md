# PedsResus: weight-based pediatric emergency card

**🔗 Live: [peds-resus-card.hsyed6712.workers.dev](https://peds-resus-card.hsyed6712.workers.dev)**. Runs entirely in your browser.

Enter an age, a measured weight, or both. PedsResus builds a one-screen, printable emergency card. Every value on it comes from a cited guideline.

| Card section | Values | Source |
|---|---|---|
| Weight | Measured weight, or an estimate: 0.5 × months + 4 (under 1 y), 2 × years + 8 (1–5 y), 3 × years + 7 (6–12 y) | APLS 2011 |
| Shock energy | Defibrillation 2 J/kg, then 4 J/kg, then ≥4 J/kg up to 10 J/kg or the adult dose. Synchronized cardioversion 0.5–1 J/kg, up to 2 J/kg | AHA 2025 Pediatric Cardiac Arrest Algorithm |
| Airway | Cuffed ETT age/4 + 3.5 (Duracher); uncuffed age/4 + 4 (Cole); both rounded down to 0.5 mm. Oral depth age/2 + 12 cm | PALS |
| Fluids | Maintenance by the 4-2-1 rule; isotonic fluids; boluses of 10–20 mL/kg with reassessment; urine output target ≥1 mL/kg/h | Holliday-Segar 1957; AAP 2018; PALS 2020 |
| Vital signs | Normal heart rate, respiratory rate and systolic BP by age group, with a reading checker | American Red Cross PALS 2025 reference card |
| Hypotension | <60 mmHg (term neonate), <70 (infant), <70 + 2 × age (1–10 y), <90 (>10 y) | PALS |
| CPR | 100–120/min; depth one third of the chest; 15:2 before puberty with two rescuers; with an advanced airway, 1 breath every 2–3 s | AHA 2025 |

**No drug doses are included, on purpose.** Use a verified formulary.

Age-based weight formulas are not used above 12 years. Enter a measured weight instead.

## Deploy

The site is static, in the `web/` folder. `wrangler.jsonc` deploys it as a Cloudflare Worker with static assets.

## Disclaimer

PedsResus is for trained clinicians. It does not replace local protocols, a length-based tape or clinical judgment. Age-based weight estimates can be wrong by 10 to 25% or more, so weigh the child whenever possible.

MIT licensed. Built by **Syed Khawaja Hassan**.
