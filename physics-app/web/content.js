/* PhyQuest 12 — course content for CBSE / NCERT Class 12 Physics (rationalised syllabus).
 * Question helpers:
 *   M(q, options, correctIndex, explanation)      multiple choice
 *   TF(q, true|false, explanation)                 true / false
 *   N(q, answer, unit, explanation, tol)           typed numerical answer (relative tolerance, default 2%)
 *   P(q, [[left, right], ...])                     tap-to-match pairs
 *   G(fn)                                          generated numerical with random values (fn returns an N question)
 */
const M = (q, o, a, ex) => ({ t: 'mcq', q, o, a, ex });
const TF = (q, a, ex) => ({ t: 'tf', q, a, ex });
const N = (q, a, unit, ex, tol) => ({ t: 'num', q, a, unit, ex, tol: tol || 0.02 });
const P = (q, pairs) => ({ t: 'match', q, pairs });
const G = (fn) => ({ t: 'gen', fn });

const rnd = (arr) => arr[Math.floor(Math.random() * arr.length)];
const r3 = (x) => +x.toPrecision(3);

/* ---------- randomised numerical generators (shared with Practice) ---------- */
const GEN = {
  coulomb: () => {
    const q1 = rnd([1, 2, 3, 4, 5]), q2 = rnd([2, 3, 4, 6]), r = rnd([10, 20, 30, 50]);
    const F = 9e9 * q1 * 1e-6 * q2 * 1e-6 / Math.pow(r / 100, 2);
    return N(`Two point charges of ${q1} μC and ${q2} μC are ${r} cm apart in air. Find the force between them.`,
      r3(F), 'N', `F = kq₁q₂/r² = 9×10⁹ × ${q1}×10⁻⁶ × ${q2}×10⁻⁶ / (${r / 100})² = ${r3(F)} N`);
  },
  pointField: () => {
    const q = rnd([2, 4, 5, 8, 10]), r = rnd([10, 20, 30]);
    const E = 9e9 * q * 1e-9 / Math.pow(r / 100, 2);
    return N(`Find the electric field at ${r} cm from a point charge of ${q} nC (in N/C).`,
      r3(E), 'N/C', `E = kq/r² = 9×10⁹ × ${q}×10⁻⁹ / (${r / 100})² = ${r3(E)} N/C`);
  },
  potential: () => {
    const q = rnd([1, 2, 3, 5]), r = rnd([10, 30, 50, 90]);
    const V = 9e9 * q * 1e-9 / (r / 100);
    return N(`Potential at ${r} cm from a ${q} nC point charge? (in volts)`, r3(V), 'V',
      `V = kq/r = 9×10⁹ × ${q}×10⁻⁹ / ${r / 100} = ${r3(V)} V`);
  },
  capSeries: () => {
    const a = rnd([2, 3, 4, 6]), b = rnd([3, 6, 12]);
    const c = a * b / (a + b);
    return N(`Capacitors of ${a} μF and ${b} μF are joined in series. Equivalent capacitance (μF)?`, r3(c), 'μF',
      `1/C = 1/${a} + 1/${b} → C = ${a}×${b}/(${a}+${b}) = ${r3(c)} μF`);
  },
  capEnergy: () => {
    const C = rnd([2, 5, 10, 20]), V = rnd([50, 100, 200]);
    const U = 0.5 * C * 1e-6 * V * V;
    return N(`A ${C} μF capacitor is charged to ${V} V. Energy stored (in joules)?`, r3(U), 'J',
      `U = ½CV² = ½ × ${C}×10⁻⁶ × ${V}² = ${r3(U)} J`);
  },
  ppCap: () => {
    const A = rnd([0.01, 0.02, 0.05]), d = rnd([1, 2, 5]);
    const C = 8.854e-12 * A / (d * 1e-3) * 1e12;
    return N(`Parallel plate capacitor: plate area ${A} m², separation ${d} mm, air between. Capacitance in pF? (ε₀ = 8.854×10⁻¹² F/m)`,
      r3(C), 'pF', `C = ε₀A/d = 8.854×10⁻¹² × ${A} / ${d}×10⁻³ = ${r3(C)} pF`);
  },
  internalR: () => {
    const E = rnd([6, 9, 12, 24]), r = rnd([0.5, 1, 2]), R = rnd([4, 5, 10, 11]);
    const I = E / (R + r);
    return N(`A cell of emf ${E} V and internal resistance ${r} Ω drives current through a ${R} Ω resistor. Current (A)?`,
      r3(I), 'A', `I = E/(R + r) = ${E}/(${R} + ${r}) = ${r3(I)} A`);
  },
  parallelR: () => {
    const a = rnd([2, 3, 4, 6, 12]), b = rnd([4, 6, 12, 20]);
    const R = a * b / (a + b);
    return N(`Resistors of ${a} Ω and ${b} Ω in parallel. Equivalent resistance (Ω)?`, r3(R), 'Ω',
      `R = R₁R₂/(R₁+R₂) = ${a}×${b}/${a + b} = ${r3(R)} Ω`);
  },
  power: () => {
    const P0 = rnd([40, 60, 100, 200]), V = rnd([110, 220]);
    const R = V * V / P0;
    return N(`A bulb is rated ${P0} W, ${V} V. Its resistance (Ω)?`, r3(R), 'Ω', `R = V²/P = ${V}²/${P0} = ${r3(R)} Ω`);
  },
  wireB: () => {
    const I = rnd([2, 5, 10, 20]), r = rnd([2, 4, 5, 10]);
    const B = 2e-7 * I / (r / 100) * 1e6;
    return N(`Magnetic field (in μT) at ${r} cm from a long straight wire carrying ${I} A?`, r3(B), 'μT',
      `B = μ₀I/(2πr) = 2×10⁻⁷ × ${I} / ${r / 100} = ${r3(B)} μT`);
  },
  solenoid: () => {
    const n = rnd([500, 1000, 2000]), I = rnd([1, 2, 5]);
    const B = 4 * Math.PI * 1e-7 * n * I * 1e3;
    return N(`A long solenoid has ${n} turns per metre and carries ${I} A. Field inside (in mT)?`, r3(B), 'mT',
      `B = μ₀nI = 4π×10⁻⁷ × ${n} × ${I} = ${r3(B)} mT`);
  },
  motional: () => {
    const B = rnd([0.2, 0.5, 1]), l = rnd([0.1, 0.2, 0.5]), v = rnd([2, 5, 10]);
    return N(`A rod of length ${l} m moves at ${v} m/s perpendicular to a ${B} T field. Induced emf (V)?`, r3(B * l * v), 'V',
      `ε = Blv = ${B} × ${l} × ${v} = ${r3(B * l * v)} V`);
  },
  inductorEnergy: () => {
    const L = rnd([0.5, 1, 2, 4]), I = rnd([1, 2, 3, 5]);
    return N(`Energy stored (J) in a ${L} H inductor carrying ${I} A?`, r3(0.5 * L * I * I), 'J',
      `U = ½LI² = ½ × ${L} × ${I}² = ${r3(0.5 * L * I * I)} J`);
  },
  rms: () => {
    const V0 = rnd([100, 141, 200, 311, 400]);
    return N(`Peak AC voltage is ${V0} V. RMS value (V)?`, r3(V0 / Math.SQRT2), 'V', `V_rms = V₀/√2 = ${V0}/1.414 = ${r3(V0 / Math.SQRT2)} V`);
  },
  xl: () => {
    const L = rnd([0.1, 0.2, 0.5]), f = rnd([50, 60, 100]);
    const X = 2 * Math.PI * f * L;
    return N(`Inductive reactance (Ω) of a ${L} H coil at ${f} Hz?`, r3(X), 'Ω', `X_L = 2πfL = 2π × ${f} × ${L} = ${r3(X)} Ω`);
  },
  resonance: () => {
    const L = rnd([1, 4, 10]), C = rnd([1, 4, 10, 25]);
    const f = 1 / (2 * Math.PI * Math.sqrt(L * 1e-3 * C * 1e-6));
    return N(`Series LCR: L = ${L} mH, C = ${C} μF. Resonant frequency (Hz)?`, r3(f), 'Hz',
      `f₀ = 1/(2π√LC) = 1/(2π√(${L}×10⁻³ × ${C}×10⁻⁶)) = ${r3(f)} Hz`);
  },
  transformer: () => {
    const Np = rnd([100, 200, 500]), Ns = rnd([50, 1000, 2000]), Vp = rnd([110, 220, 240]);
    const Vs = Vp * Ns / Np;
    return N(`Ideal transformer: ${Np} primary turns, ${Ns} secondary turns, ${Vp} V input. Output voltage (V)?`, r3(Vs), 'V',
      `Vs = Vp × Ns/Np = ${Vp} × ${Ns}/${Np} = ${r3(Vs)} V`);
  },
  emB0: () => {
    const E0 = rnd([30, 60, 90, 150, 300]);
    return N(`An EM wave in vacuum has E₀ = ${E0} V/m. Find B₀ in nanotesla.`, r3(E0 / 3e8 * 1e9), 'nT',
      `B₀ = E₀/c = ${E0}/(3×10⁸) = ${r3(E0 / 3e8 * 1e9)} nT`);
  },
  mirror: () => {
    const f = rnd([10, 15, 20]), u = rnd([30, 40, 60]);
    const v = 1 / (1 / f - 1 / u);
    return N(`An object is ${u} cm in front of a concave mirror of focal length ${f} cm. How far from the mirror is the image (cm)?`,
      r3(v), 'cm', `1/v + 1/u = 1/f with u = −${u}, f = −${f} → v = −${r3(v)} cm (real, in front)`);
  },
  lens: () => {
    const f = rnd([10, 15, 20, 25]), u = rnd([30, 40, 50, 60]);
    const v = 1 / (1 / f - 1 / u);
    return N(`An object is ${u} cm from a convex lens of focal length ${f} cm. Image distance (cm)?`, r3(v), 'cm',
      `1/v − 1/u = 1/f with u = −${u}, f = +${f} → v = +${r3(v)} cm`);
  },
  lensPower: () => {
    const f = rnd([10, 20, 25, 40, 50]);
    return N(`Power (in dioptre) of a convex lens of focal length ${f} cm?`, r3(100 / f), 'D', `P = 1/f(m) = 100/${f} = ${r3(100 / f)} D`);
  },
  fringe: () => {
    const lam = rnd([500, 600, 650]), D = rnd([1, 1.5, 2]), d = rnd([0.5, 1, 2]);
    const b = lam * 1e-9 * D / (d * 1e-3) * 1e3;
    return N(`YDSE: λ = ${lam} nm, D = ${D} m, slit separation d = ${d} mm. Fringe width (mm)?`, r3(b), 'mm',
      `β = λD/d = ${lam}×10⁻⁹ × ${D} / ${d}×10⁻³ = ${r3(b)} mm`);
  },
  photo: () => {
    const lam = rnd([200, 250, 310, 400]), phi = rnd([1.8, 2.1, 2.5]);
    const K = 1240 / lam - phi;
    return N(`Light of wavelength ${lam} nm falls on a metal of work function ${phi} eV. Max kinetic energy of photoelectrons (eV)? (hc = 1240 eV·nm)`,
      r3(K), 'eV', `K = 1240/λ − φ = ${r3(1240 / lam)} − ${phi} = ${r3(K)} eV`);
  },
  deBroglie: () => {
    const V = rnd([25, 100, 150, 400, 900]);
    return N(`de Broglie wavelength (nm) of an electron accelerated through ${V} V?`, r3(1.227 / Math.sqrt(V)), 'nm',
      `λ = 1.227/√V nm = 1.227/√${V} = ${r3(1.227 / Math.sqrt(V))} nm`);
  },
  hydrogen: () => {
    const n = rnd([2, 3, 4, 5]);
    return N(`Energy of hydrogen's n = ${n} level is −x eV. Enter x.`, r3(13.6 / n / n), 'eV', `Eₙ = −13.6/n² = −13.6/${n * n} = −${r3(13.6 / n / n)} eV`);
  },
  bindingE: () => {
    const dm = rnd([0.01, 0.02, 0.03, 0.05, 0.1]);
    return N(`A nucleus has mass defect ${dm} u. Binding energy (MeV)? (1 u = 931.5 MeV/c²)`, r3(dm * 931.5), 'MeV',
      `BE = Δm × 931.5 = ${dm} × 931.5 = ${r3(dm * 931.5)} MeV`);
  },
  nucRadius: () => {
    const A = rnd([8, 27, 64, 125, 216]);
    return N(`Radius (fm) of a nucleus with mass number ${A}? (R₀ = 1.2 fm)`, r3(1.2 * Math.cbrt(A)), 'fm',
      `R = R₀A^(1/3) = 1.2 × ${Math.round(Math.cbrt(A))} = ${r3(1.2 * Math.cbrt(A))} fm`);
  },
};

/* ---------- chapters ---------- */
const CHAPTERS = [
  {
    title: 'Electric Charges & Fields', icon: '⚡', color: '#6C5CE7',
    formulas: ['q = ne, e = 1.6×10⁻¹⁹ C', 'F = kq₁q₂/r², k = 1/(4πε₀) = 9×10⁹ N m²/C²', 'E = F/q₀ = kq/r²',
      'Dipole moment p = q × 2a', 'Torque on dipole τ = pE sinθ', 'Axial field = 2kp/r³, equatorial = kp/r³',
      'Gauss: Φ = q_enc/ε₀', 'Line charge E = λ/(2πε₀r)', 'Sheet E = σ/(2ε₀)'],
    lessons: [
      { title: 'Charge & Coulomb’s law',
        learn: `<p>Charge is <b>quantised</b> — it comes in whole multiples of <b>e = 1.6×10⁻¹⁹ C</b>: <code>q = ne</code>.</p>
          <p>Charge is <b>conserved</b>: it is only transferred, never created or destroyed.</p>
          <div class="formula">F = k q₁q₂ / r²</div><p>with k = 9×10⁹ N m²/C². Like charges repel, unlike attract. In a medium of dielectric constant K the force becomes F/K.</p>`,
        qs: [
          M('The charge on any body can be:', ['Any value', 'An integral multiple of e', 'Only positive', 'A multiple of e/2'], 1, 'Quantisation: q = ne where n is an integer.'),
          M('How many electrons make up −1 C of charge?', ['6.25×10¹⁸', '1.6×10¹⁹', '9×10⁹', '6.02×10²³'], 0, 'n = q/e = 1/(1.6×10⁻¹⁹) = 6.25×10¹⁸'),
          M('If the distance between two charges is halved, the force becomes:', ['F/2', 'F/4', '2F', '4F'], 3, 'F ∝ 1/r². Halving r multiplies F by 4.'),
          TF('Placing a third charge nearby changes the force between the first two charges.', false, 'Superposition: the force between any pair is independent of other charges. Only the NET force on each changes.'),
          N('Two charges of 1 μC each are 1 m apart in air. Force between them in millinewtons?', 9, 'mN', 'F = 9×10⁹ × 10⁻⁶ × 10⁻⁶ / 1² = 9×10⁻³ N = 9 mN'),
          M('Two charges are placed in water (K = 80) instead of air. The force becomes:', ['80 F', 'F/80', 'F', 'F/√80'], 1, 'In a medium F_medium = F_air / K.'),
          G(GEN.coulomb),
        ] },
      { title: 'Electric field & dipoles',
        learn: `<p>Electric field <code>E = F/q₀</code> is force per unit positive test charge. For a point charge:</p>
          <div class="formula">E = kq / r²</div>
          <p><b>Field lines</b> start on + charges, end on − charges, never cross, and are closer where the field is stronger.</p>
          <p>A <b>dipole</b> (±q separated by 2a) has moment <code>p = q·2a</code>, pointing − to +. In a uniform field it feels torque <code>τ = pE sinθ</code> but zero net force.</p>`,
        qs: [
          TF('Two electric field lines can cross each other.', false, 'At a crossing, the field would have two directions at one point — impossible.'),
          M('The direction of a dipole moment is:', ['From + to −', 'From − to +', 'Perpendicular to the axis', 'Along the field always'], 1, 'By convention p points from the negative charge to the positive charge.'),
          M('Net force on a dipole in a UNIFORM electric field is:', ['pE', 'pE sinθ', 'Zero', '2qE'], 2, 'Forces +qE and −qE cancel; only a torque acts.'),
          M('Torque on a dipole is maximum when the angle between p and E is:', ['0°', '45°', '90°', '180°'], 2, 'τ = pE sinθ, maximum at θ = 90°.'),
          M('At the same distance r (r ≫ a), the axial field of a dipole compared with its equatorial field is:', ['Equal', 'Twice', 'Half', 'Four times'], 1, 'Axial 2kp/r³ vs equatorial kp/r³.'),
          N('A dipole has charges ±2 μC separated by 1 cm. Dipole moment in units of 10⁻⁸ C m?', 2, '×10⁻⁸ C m', 'p = q × 2a = 2×10⁻⁶ × 0.01 = 2×10⁻⁸ C m'),
          G(GEN.pointField),
        ] },
      { title: 'Gauss’s law',
        learn: `<p>Electric flux through a <b>closed</b> surface depends only on the charge enclosed:</p>
          <div class="formula">Φ = q_enclosed / ε₀</div>
          <p>Useful results: infinite line <code>E = λ/2πε₀r</code>, infinite sheet <code>E = σ/2ε₀</code> (independent of distance), charged shell: <code>kq/r²</code> outside, <b>zero inside</b>.</p>
          <p>Inside a conductor in electrostatics, E = 0 and all excess charge sits on the surface.</p>`,
        qs: [
          M('A charge q sits at the centre of a cube. Flux through ONE face is:', ['q/ε₀', 'q/6ε₀', '6q/ε₀', 'Zero'], 1, 'Total flux q/ε₀ shares equally over 6 faces by symmetry.'),
          TF('Charges outside a closed surface contribute to the net flux through it.', false, 'Field lines from outside charges enter and leave — net contribution zero.'),
          M('Field inside a uniformly charged spherical shell is:', ['kq/r²', 'kq/R²', 'Zero', 'Infinite'], 2, 'No charge is enclosed by a Gaussian sphere inside the shell.'),
          M('Field of an infinite plane sheet of charge depends on distance as:', ['1/r', '1/r²', 'Independent of r', 'r'], 2, 'E = σ/(2ε₀) — the same everywhere.'),
          M('Electric field due to an infinite line charge varies as:', ['1/r', '1/r²', '1/r³', 'constant'], 0, 'E = λ/(2πε₀r).'),
          P('Match the charge distribution with its field', [['Point charge', '∝ 1/r²'], ['Infinite line', '∝ 1/r'], ['Infinite sheet', 'constant'], ['Inside a conductor', 'zero']]),
        ] },
    ],
  },
  {
    title: 'Potential & Capacitance', icon: '🔋', color: '#0984E3',
    formulas: ['V = kq/r', 'W = q(V_B − V_A)', 'E = −dV/dr', 'U = kq₁q₂/r (two charges)', 'C = Q/V', 'C = ε₀A/d, with dielectric C = Kε₀A/d',
      'Series: 1/C = 1/C₁ + 1/C₂ + …', 'Parallel: C = C₁ + C₂ + …', 'U = ½CV² = Q²/2C = ½QV', 'Energy density u = ½ε₀E²'],
    lessons: [
      { title: 'Electric potential',
        learn: `<p>Potential is work done per unit charge in bringing a test charge from infinity: <code>V = kq/r</code> (a scalar!).</p>
          <p>Work moving charge q between points: <code>W = qΔV</code>. Field and potential: <code>E = −dV/dr</code> — field points toward <b>decreasing</b> potential.</p>
          <p><b>Equipotential surfaces</b> are always perpendicular to field lines, and no work is done moving along them.</p>`,
        qs: [
          M('Work done moving a 5 μC charge along an equipotential surface is:', ['5 J', 'Depends on path', 'Zero', 'Infinite'], 2, 'ΔV = 0 on an equipotential, so W = qΔV = 0.'),
          M('Electric potential is a:', ['Vector', 'Scalar', 'Tensor', 'Unit vector'], 1, 'Potentials add algebraically.'),
          M('The angle between field lines and an equipotential surface is:', ['0°', '45°', '90°', '180°'], 2, 'If E had a component along the surface, work would be done moving along it.'),
          TF('Electric field points from lower to higher potential.', false, 'E = −dV/dr: field points along decreasing potential.'),
          N('A 2 C charge moves through a potential difference of 12 V. Work done (J)?', 24, 'J', 'W = qΔV = 2 × 12 = 24 J'),
          M('1 electron-volt equals:', ['1.6×10⁻¹⁹ J', '1 J', '9×10⁹ J', '1.6×10¹⁹ J'], 0, 'Energy gained by charge e through 1 V: 1.6×10⁻¹⁹ J.'),
          G(GEN.potential),
        ] },
      { title: 'Capacitors',
        learn: `<p>A capacitor stores charge: <code>Q = CV</code>. Parallel plates: <div class="formula">C = ε₀A / d</div></p>
          <p><b>Series</b>: 1/C = 1/C₁ + 1/C₂ (same charge). <b>Parallel</b>: C = C₁ + C₂ (same voltage).</p>
          <p>Energy stored: <code>U = ½CV²</code>.</p>`,
        qs: [
          N('2 μF and 3 μF in series. Equivalent capacitance (μF)?', 1.2, 'μF', '1/C = 1/2 + 1/3 = 5/6 → C = 1.2 μF'),
          N('Three 6 μF capacitors in parallel. Equivalent (μF)?', 18, 'μF', 'Parallel capacitances add: 6+6+6 = 18 μF'),
          M('If plate separation of a parallel plate capacitor is doubled, C becomes:', ['2C', 'C/2', '4C', 'C/4'], 1, 'C = ε₀A/d, so C ∝ 1/d.'),
          M('In a series combination, which quantity is the same for every capacitor?', ['Voltage', 'Charge', 'Energy', 'Capacitance'], 1, 'The same charge Q flows onto each plate in series.'),
          N('Energy stored (J) in a 10 μF capacitor at 100 V?', 0.05, 'J', 'U = ½CV² = ½ × 10⁻⁵ × 10⁴ = 0.05 J'),
          G(GEN.capSeries),
          G(GEN.ppCap),
        ] },
      { title: 'Dielectrics',
        learn: `<p>A dielectric slab gets <b>polarised</b>, reducing the field inside by factor K. So capacitance rises: <code>C = Kε₀A/d</code>.</p>
          <p><b>Battery disconnected</b> (Q fixed): V falls to V/K, energy falls to U/K.</p>
          <p><b>Battery connected</b> (V fixed): Q rises to KQ, energy rises to KU.</p>`,
        qs: [
          M('A charged capacitor is disconnected from the battery and a dielectric (K) is inserted. Its charge:', ['Increases K times', 'Decreases', 'Remains the same', 'Becomes zero'], 2, 'Isolated capacitor — charge has nowhere to go.'),
          M('Same situation (battery disconnected). The energy stored:', ['Becomes KU', 'Becomes U/K', 'Unchanged', 'Becomes K²U'], 1, 'U = Q²/2C and C → KC, so U → U/K.'),
          M('With the battery still connected, inserting a dielectric makes the charge:', ['K times larger', 'K times smaller', 'Unchanged', 'Zero'], 0, 'V fixed, C → KC so Q = CV → KQ.'),
          TF('A dielectric reduces the electric field between the plates.', true, 'Induced surface charges on the dielectric oppose the applied field: E → E₀/K.'),
          N('A 4 μF air capacitor is filled with a dielectric of K = 5. New capacitance (μF)?', 20, 'μF', 'C = KC₀ = 5 × 4 = 20 μF'),
          G(GEN.capEnergy),
        ] },
    ],
  },
  {
    title: 'Current Electricity', icon: '💡', color: '#E17055',
    formulas: ['I = neAv_d', 'V = IR', 'R = ρL/A', 'Mobility μ = v_d/E', 'Series R = R₁ + R₂, parallel 1/R = 1/R₁ + 1/R₂',
      'I = E/(R + r)', 'Terminal voltage V = E − Ir', 'P = VI = I²R = V²/R', 'Wheatstone balance: P/Q = R/S'],
    lessons: [
      { title: 'Current & resistance',
        learn: `<p>Current comes from the slow <b>drift</b> of electrons: <div class="formula">I = n e A v_d</div></p>
          <p>Ohm’s law <code>V = IR</code>, with <code>R = ρL/A</code>. Resistivity ρ depends on material and temperature, not shape.</p>
          <p>Metals: ρ increases with temperature. Semiconductors: ρ decreases.</p>`,
        qs: [
          M('A wire is stretched to twice its length (volume constant). Its resistance becomes:', ['2R', '4R', 'R/2', 'R'], 1, 'L doubles and A halves: R = ρL/A → 4R.'),
          M('Resistivity of a wire depends on:', ['Length', 'Area', 'Material and temperature', 'Applied voltage'], 2, 'Resistivity is a material property.'),
          TF('Resistance of a semiconductor increases with temperature.', false, 'More charge carriers are freed, so resistance falls.'),
          M('Drift velocity of electrons in a wire is typically about:', ['10⁸ m/s', '10⁻⁴ m/s', '3×10⁸ m/s', '1 m/s'], 1, 'It is tiny, ~mm/s. Current starts instantly because the field is set up at nearly the speed of light.'),
          N('A 10 Ω resistor carries 0.5 A. Voltage across it (V)?', 5, 'V', 'V = IR = 0.5 × 10 = 5 V'),
          G(GEN.power),
        ] },
      { title: 'Cells & combinations',
        learn: `<p>A real cell has an internal resistance r: <div class="formula">I = E / (R + r)</div>
          Terminal voltage <code>V = E − Ir</code> (less than emf while current flows).</p>
          <p>Series: R = R₁ + R₂ + … Parallel: 1/R = 1/R₁ + 1/R₂ + …</p>`,
        qs: [
          N('4 Ω and 12 Ω in parallel. Equivalent (Ω)?', 3, 'Ω', '4×12/(4+12) = 48/16 = 3 Ω'),
          N('Cell: E = 12 V, r = 1 Ω, external R = 5 Ω. Terminal voltage (V)?', 10, 'V', 'I = 12/6 = 2 A, V = E − Ir = 12 − 2 = 10 V'),
          M('Terminal voltage equals emf when:', ['Current is maximum', 'No current is drawn', 'R = r', 'Always'], 1, 'V = E − Ir → V = E when I = 0 (open circuit).'),
          M('Maximum current from a cell flows when:', ['R is infinite', 'R = 0 (short circuit)', 'R = r', 'R = 2r'], 1, 'I = E/(R + r) is largest for R = 0: I = E/r.'),
          G(GEN.internalR),
          G(GEN.parallelR),
        ] },
      { title: 'Kirchhoff’s rules & bridge',
        learn: `<p><b>Junction rule</b>: sum of currents into a junction = sum out (conservation of <b>charge</b>).</p>
          <p><b>Loop rule</b>: sum of potential changes around a closed loop = 0 (conservation of <b>energy</b>).</p>
          <p><b>Wheatstone bridge</b> is balanced (no galvanometer current) when <code>P/Q = R/S</code>.</p>`,
        qs: [
          M('Kirchhoff’s junction rule is based on conservation of:', ['Energy', 'Charge', 'Momentum', 'Mass'], 1, 'Charge cannot pile up at a junction.'),
          M('Kirchhoff’s loop rule is based on conservation of:', ['Energy', 'Charge', 'Momentum', 'Current'], 0, 'Net work per unit charge round a closed loop is zero.'),
          N('Wheatstone bridge: P = 10 Ω, Q = 20 Ω, R = 15 Ω. Value of S for balance (Ω)?', 30, 'Ω', 'P/Q = R/S → S = RQ/P = 15×20/10 = 30 Ω'),
          TF('At balance, swapping the cell and galvanometer keeps the bridge balanced.', true, 'The balance condition P/Q = R/S is symmetric under this swap.'),
          N('Currents of 3 A and 2 A enter a junction; one wire leaves. Its current (A)?', 5, 'A', 'In = out: 3 + 2 = 5 A'),
        ] },
    ],
  },
  {
    title: 'Moving Charges & Magnetism', icon: '🧲', color: '#00B894',
    formulas: ['F = q(v × B), |F| = qvB sinθ', 'r = mv/(qB), T = 2πm/(qB)', 'F on wire = I(L × B)', 'Long wire: B = μ₀I/(2πr)',
      'Loop centre: B = μ₀I/(2R)', 'Solenoid: B = μ₀nI', 'μ₀ = 4π×10⁻⁷ T m/A', 'Parallel wires: F/L = μ₀I₁I₂/(2πd)',
      'Torque on coil τ = NIAB sinθ', 'Shunt S = I_gG/(I − I_g)', 'Voltmeter series R = V/I_g − G'],
    lessons: [
      { title: 'Magnetic force on charges',
        learn: `<p>Lorentz force on a moving charge: <div class="formula">F = q (v × B)</div> It is perpendicular to v, so it does <b>no work</b> and cannot change speed.</p>
          <p>A charge moving ⟂ to uniform B moves in a circle: <code>r = mv/qB</code>, period <code>T = 2πm/qB</code> (independent of speed).</p>`,
        qs: [
          M('Work done by a magnetic field on a moving charge is:', ['qvB', 'Positive', 'Negative', 'Zero'], 3, 'Force is always perpendicular to velocity.'),
          M('A charge moves parallel to a magnetic field. The magnetic force is:', ['qvB', 'Zero', 'Maximum', 'qvB/2'], 1, 'F = qvB sinθ with θ = 0.'),
          M('If the speed of a charge in a uniform field doubles, its circular orbit radius:', ['Halves', 'Doubles', 'Is unchanged', 'Quadruples'], 1, 'r = mv/(qB) ∝ v.'),
          TF('The time period of circular motion in a magnetic field depends on the speed.', false, 'T = 2πm/(qB) — independent of v.'),
          M('A stationary charge in a magnetic field experiences:', ['Maximum force', 'Zero force', 'Force along B', 'A torque'], 1, 'v = 0 → F = 0.'),
        ] },
      { title: 'Fields from currents',
        learn: `<p><b>Biot–Savart</b> and <b>Ampère’s law</b> give:</p>
          <p>Long straight wire <code>B = μ₀I/2πr</code> · Circular loop centre <code>B = μ₀I/2R</code> · Long solenoid <code>B = μ₀nI</code></p>
          <p>Parallel currents in the same direction <b>attract</b>; opposite directions repel.</p>`,
        qs: [
          N('Field (μT) 5 cm from a long wire carrying 10 A?', 40, 'μT', 'B = 2×10⁻⁷ × 10/0.05 = 4×10⁻⁵ T = 40 μT'),
          M('Two parallel wires carry current in the same direction. They:', ['Repel', 'Attract', 'Feel no force', 'Rotate'], 1, 'Like currents attract.'),
          M('The field inside a long solenoid is:', ['Zero', 'Uniform', 'Strongest at the ends', 'Radial'], 1, 'B = μ₀nI, nearly uniform inside.'),
          M('Doubling the radius of a circular loop (same current) makes the field at its centre:', ['Double', 'Half', 'Four times', 'Unchanged'], 1, 'B = μ₀I/(2R) ∝ 1/R.'),
          G(GEN.wireB),
          G(GEN.solenoid),
        ] },
      { title: 'Galvanometer, ammeter, voltmeter',
        learn: `<p>A current loop in a field feels torque <code>τ = NIAB sinθ</code>; this deflects a <b>moving-coil galvanometer</b>.</p>
          <p><b>Ammeter</b> = galvanometer + small <b>shunt in parallel</b>: <code>S = I_gG/(I − I_g)</code>.</p>
          <p><b>Voltmeter</b> = galvanometer + large <b>resistance in series</b>: <code>R = V/I_g − G</code>.</p>`,
        qs: [
          M('To convert a galvanometer into an ammeter, connect:', ['Large R in series', 'Small R in parallel', 'Large R in parallel', 'Small R in series'], 1, 'Most current bypasses through the low-resistance shunt.'),
          M('An ideal voltmeter has resistance:', ['Zero', 'Infinite', 'Equal to the circuit', '1 Ω'], 1, 'It should draw no current from the circuit.'),
          N('G = 100 Ω, full-scale current 1 mA. Series resistance (Ω) to make a 0–10 V voltmeter?', 9900, 'Ω', 'R = V/I_g − G = 10/0.001 − 100 = 9900 Ω'),
          M('Radial magnetic field in a galvanometer makes the deflection:', ['∝ I²', '∝ I (linear scale)', '∝ √I', 'Independent of I'], 1, 'sinθ = 1 always, so torque NIAB ∝ I.'),
          P('Match the instrument', [['Ammeter', 'Low R, in series'], ['Voltmeter', 'High R, in parallel'], ['Shunt', 'Parallel to galvanometer']]),
        ] },
    ],
  },
  {
    title: 'Magnetism & Matter', icon: '🧭', color: '#A29BFE',
    formulas: ['Torque τ = m × B', 'Potential energy U = −m·B', 'Gauss (magnetism): ∮B·dA = 0', 'μ_r = 1 + χ', 'Curie law: χ ∝ 1/T (paramagnets)'],
    lessons: [
      { title: 'Bar magnets & dipoles',
        learn: `<p>A bar magnet behaves like a magnetic dipole with moment <b>m</b> (S → N inside). In a uniform field: <code>τ = m × B</code>, <code>U = −m·B</code>.</p>
          <p>Magnetic field lines form <b>closed loops</b> (outside N → S, inside S → N). Isolated magnetic monopoles don’t exist, so net flux through any closed surface is <b>zero</b>.</p>`,
        qs: [
          M('Net magnetic flux through any closed surface is:', ['μ₀I', 'Zero', 'm/μ₀', 'Infinite'], 1, 'Gauss’s law for magnetism — no monopoles.'),
          TF('Magnetic field lines inside a bar magnet go from N to S.', false, 'Inside the magnet they run S → N, completing closed loops.'),
          M('A dipole is in stable equilibrium when the angle between m and B is:', ['0°', '90°', '180°', '45°'], 0, 'U = −mB cosθ is minimum at θ = 0.'),
          M('Cutting a bar magnet in half gives:', ['Separate N and S poles', 'Two smaller magnets', 'No magnet', 'Only N poles'], 1, 'Each piece has both poles — monopoles don’t exist.'),
        ] },
      { title: 'Magnetic materials',
        learn: `<p><b>Diamagnetic</b> (Cu, Bi, water): χ small &amp; negative, weakly repelled. Superconductors are perfect diamagnets (Meissner effect).</p>
          <p><b>Paramagnetic</b> (Al, O₂): χ small &amp; positive, follows <b>Curie’s law</b> χ ∝ 1/T.</p>
          <p><b>Ferromagnetic</b> (Fe, Ni, Co): χ very large; above the <b>Curie temperature</b> it becomes paramagnetic.</p>
          <p>Permanent magnets need high retentivity &amp; coercivity (steel); electromagnet cores need low coercivity (soft iron).</p>`,
        qs: [
          M('Susceptibility of a diamagnetic material is:', ['Large positive', 'Small positive', 'Small negative', 'Zero'], 2, 'Diamagnets are weakly magnetised opposite to the field.'),
          M('Above its Curie temperature, a ferromagnet becomes:', ['Diamagnetic', 'Paramagnetic', 'Superconducting', 'More ferromagnetic'], 1, 'Thermal agitation destroys domain alignment.'),
          M('Best material for the core of an electromagnet:', ['Steel', 'Soft iron', 'Copper', 'Bismuth'], 1, 'Low coercivity & high permeability — easy to magnetise and demagnetise.'),
          TF('For a paramagnet, susceptibility increases as temperature rises.', false, 'Curie’s law: χ ∝ 1/T.'),
          P('Match the material with its type', [['Bismuth', 'Diamagnetic'], ['Aluminium', 'Paramagnetic'], ['Iron', 'Ferromagnetic'], ['Superconductor', 'Perfect diamagnet']]),
        ] },
    ],
  },
  {
    title: 'Electromagnetic Induction', icon: '🌀', color: '#FD79A8',
    formulas: ['Φ = BA cosθ', 'ε = −N dΦ/dt (Faraday + Lenz)', 'Motional emf ε = Blv', 'ε = −L dI/dt', 'Solenoid L = μ₀n²Al',
      'U = ½LI²', 'Mutual: ε₂ = −M dI₁/dt', 'AC generator ε = NBAω sin ωt'],
    lessons: [
      { title: 'Faraday & Lenz',
        learn: `<p>A changing magnetic flux <code>Φ = BA cosθ</code> induces an emf: <div class="formula">ε = −N dΦ/dt</div></p>
          <p><b>Lenz’s law</b> (the minus sign): induced current opposes the <b>change</b> that causes it — a consequence of energy conservation.</p>
          <p>A rod moving across a field: <code>ε = Blv</code>.</p>`,
        qs: [
          M('Lenz’s law is a consequence of conservation of:', ['Charge', 'Energy', 'Momentum', 'Flux'], 1, 'If the induced current aided the change, you would get energy for free.'),
          M('A magnet’s N pole is pushed toward a coil. The near face of the coil becomes:', ['North', 'South', 'Neither', 'Alternating'], 0, 'It repels the approaching N pole, opposing the change.'),
          N('Flux through a coil of 100 turns falls from 0.05 Wb to 0 in 0.1 s. Average emf (V)?', 50, 'V', 'ε = NΔΦ/Δt = 100 × 0.05 / 0.1 = 50 V'),
          TF('A constant, large flux through a coil induces a large emf.', false, 'Only a CHANGING flux induces emf.'),
          G(GEN.motional),
        ] },
      { title: 'Inductance & eddy currents',
        learn: `<p><b>Self-inductance</b>: a coil opposes changes in its own current, <code>ε = −L dI/dt</code>. Energy stored: <code>U = ½LI²</code>.</p>
          <p><b>Eddy currents</b> are loops induced in bulk conductors. Uses: electromagnetic braking, induction furnaces, dampers. Reduced by <b>laminating</b> cores.</p>
          <p>An <b>AC generator</b> produces <code>ε = NBAω sin ωt</code>.</p>`,
        qs: [
          M('Transformer cores are laminated to reduce:', ['Copper loss', 'Eddy current loss', 'Flux leakage', 'Hysteresis'], 1, 'Insulated thin sheets break up eddy current paths.'),
          M('SI unit of inductance:', ['Weber', 'Tesla', 'Henry', 'Farad'], 2, '1 H = 1 V s/A = 1 Wb/A.'),
          N('Current in a 2 H coil changes at 5 A/s. Magnitude of induced emf (V)?', 10, 'V', '|ε| = L dI/dt = 2 × 5 = 10 V'),
          M('Peak emf of an AC generator is:', ['NBA', 'NBAω', 'BAω', 'NBω'], 1, 'ε = NBAω sin ωt, peak NBAω.'),
          G(GEN.inductorEnergy),
        ] },
    ],
  },
  {
    title: 'Alternating Current', icon: '〰️', color: '#FDCB6E',
    formulas: ['I_rms = I₀/√2, V_rms = V₀/√2', 'X_L = ωL, X_C = 1/(ωC)', 'Z = √(R² + (X_L − X_C)²)', 'tan φ = (X_L − X_C)/R',
      'Resonance ω₀ = 1/√(LC)', 'P_avg = V_rms I_rms cos φ', 'Power factor cos φ = R/Z', 'Q = ω₀L/R', 'Vs/Vp = Ns/Np = Ip/Is'],
    lessons: [
      { title: 'RMS & reactance',
        learn: `<p>AC values are quoted as <b>rms</b>: <code>V_rms = V₀/√2</code>. Mains 220 V rms → peak ≈ 311 V.</p>
          <p>Resistor: V and I in phase. Inductor: current <b>lags</b> V by 90°, <code>X_L = ωL</code>. Capacitor: current <b>leads</b> V by 90°, <code>X_C = 1/ωC</code>.</p>`,
        qs: [
          N('Household supply is 220 V rms. Peak voltage (V)?', 311, 'V', 'V₀ = √2 × 220 ≈ 311 V'),
          M('In a pure inductor, current:', ['Leads V by 90°', 'Lags V by 90°', 'Is in phase', 'Lags by 180°'], 1, 'Remember “ELI the ICE man”: in L, E leads I.'),
          M('A capacitor blocks:', ['AC', 'DC', 'Both', 'Neither'], 1, 'X_C = 1/(ωC) → ∞ when ω = 0 (DC).'),
          M('If frequency doubles, inductive reactance:', ['Halves', 'Doubles', 'Unchanged', 'Quadruples'], 1, 'X_L = 2πfL ∝ f.'),
          G(GEN.rms),
          G(GEN.xl),
        ] },
      { title: 'LCR circuits & resonance',
        learn: `<p>Impedance <div class="formula">Z = √(R² + (X_L − X_C)²)</div></p>
          <p>At <b>resonance</b> X_L = X_C, so Z = R (minimum), current is maximum and <code>ω₀ = 1/√LC</code>.</p>
          <p>Average power <code>P = V_rms I_rms cos φ</code>. Pure L or C: cos φ = 0, so no power is used — <b>wattless current</b>.</p>`,
        qs: [
          M('At resonance in a series LCR circuit, impedance is:', ['Maximum', 'Equal to R', 'Zero', 'X_L + X_C'], 1, 'X_L − X_C = 0 so Z = R.'),
          M('Power factor at resonance:', ['0', '0.5', '1', '√2'], 2, 'φ = 0, cos φ = 1.'),
          M('Average power in a purely inductive circuit is:', ['V I', 'V I/2', 'Zero', 'I²X_L'], 2, 'cos 90° = 0 — wattless current.'),
          N('R = 3 Ω, X_L = 8 Ω, X_C = 4 Ω in series. Impedance (Ω)?', 5, 'Ω', 'Z = √(3² + (8−4)²) = √25 = 5 Ω'),
          G(GEN.resonance),
        ] },
      { title: 'Transformers',
        learn: `<p>A transformer works by <b>mutual induction</b> — so it needs AC.</p>
          <div class="formula">Vs/Vp = Ns/Np = Ip/Is</div>
          <p>Step-up: Ns &gt; Np (voltage up, current down). Losses: eddy currents (laminate), hysteresis (soft iron), copper resistance (thick wires), flux leakage.</p>`,
        qs: [
          M('A transformer cannot work on DC because:', ['DC is too large', 'No changing flux', 'Core melts', 'Turns ratio fails'], 1, 'Steady current gives constant flux — no induced emf.'),
          M('A step-up transformer increases:', ['Power', 'Current', 'Voltage', 'Frequency'], 2, 'Power stays (ideally) the same; voltage up, current down.'),
          TF('A transformer changes the frequency of AC.', false, 'Frequency is unchanged.'),
          N('Ideal transformer: Np = 100, Ns = 2000, Vp = 220 V. Vs (V)?', 4400, 'V', 'Vs = 220 × 2000/100 = 4400 V'),
          G(GEN.transformer),
        ] },
    ],
  },
  {
    title: 'Electromagnetic Waves', icon: '📡', color: '#00CEC9',
    formulas: ['Displacement current I_d = ε₀ dΦ_E/dt', 'c = 1/√(μ₀ε₀) = 3×10⁸ m/s', 'E₀/B₀ = c', 'c = fλ',
      'Spectrum (increasing f): radio < micro < IR < visible < UV < X-ray < γ'],
    lessons: [
      { title: 'Nature of EM waves',
        learn: `<p>Maxwell added the <b>displacement current</b> <code>I_d = ε₀ dΦ_E/dt</code> — a changing electric field also makes a magnetic field.</p>
          <p>EM waves are produced by <b>accelerated charges</b>. E and B oscillate ⟂ to each other and to the direction of travel (transverse), in phase, with <code>E₀/B₀ = c</code>.</p>
          <p>In vacuum all EM waves travel at <code>c = 1/√μ₀ε₀ = 3×10⁸ m/s</code>. They need no medium.</p>`,
        qs: [
          M('EM waves are produced by:', ['Stationary charges', 'Charges in uniform motion', 'Accelerated charges', 'Neutral atoms only'], 2, 'Only accelerating charges radiate.'),
          M('EM waves are:', ['Longitudinal', 'Transverse', 'Both', 'Neither'], 1, 'E and B are perpendicular to the direction of propagation.'),
          TF('EM waves need a material medium to travel.', false, 'Light reaches us from the Sun through vacuum.'),
          M('The displacement current was introduced to make which law consistent?', ['Gauss’s law', 'Ampère’s circuital law', 'Faraday’s law', 'Coulomb’s law'], 1, 'Ampère’s law failed for a charging capacitor without it.'),
          G(GEN.emB0),
        ] },
      { title: 'The EM spectrum',
        learn: `<p>In order of increasing frequency (decreasing wavelength):</p>
          <div class="formula">Radio → Microwave → Infrared → Visible → UV → X-rays → γ-rays</div>
          <p>Microwaves: radar, ovens. IR: remote controls, heat. UV: mostly absorbed by ozone. X-rays: medical imaging. γ-rays: from nuclei, cancer therapy.</p>`,
        qs: [
          M('Which has the highest frequency?', ['Microwaves', 'X-rays', 'γ-rays', 'UV'], 2, 'γ-rays sit at the top of the spectrum.'),
          M('TV remote controls use:', ['UV', 'Infrared', 'X-rays', 'Microwaves'], 1),
          M('The ozone layer absorbs most of the Sun’s:', ['Infrared', 'Visible', 'Ultraviolet', 'Radio'], 2),
          M('Radar systems use:', ['Microwaves', 'γ-rays', 'Visible light', 'UV'], 0),
          P('Match the radiation with its use', [['X-rays', 'Bone imaging'], ['Microwaves', 'Ovens & radar'], ['Infrared', 'Night vision'], ['γ-rays', 'Cancer therapy']]),
          N('An FM station broadcasts at 100 MHz. Wavelength (m)?', 3, 'm', 'λ = c/f = 3×10⁸ / 10⁸ = 3 m'),
        ] },
    ],
  },
  {
    title: 'Ray Optics', icon: '🔍', color: '#74B9FF',
    formulas: ['Mirror: 1/v + 1/u = 1/f, f = R/2, m = −v/u', 'n = c/v, Snell: n₁ sin i = n₂ sin r', 'Apparent depth = real depth / n',
      'Critical angle sin C = 1/n', 'Prism: n = sin((A + δm)/2) / sin(A/2)', 'Lens: 1/v − 1/u = 1/f, m = v/u',
      'Lens maker: 1/f = (n − 1)(1/R₁ − 1/R₂)', 'P = 1/f (m), P = P₁ + P₂', 'Telescope m = f_o/f_e, L = f_o + f_e'],
    lessons: [
      { title: 'Mirrors',
        learn: `<p>Cartesian sign convention: distances measured from the pole; along incident light are +, against are −.</p>
          <div class="formula">1/v + 1/u = 1/f,  f = R/2,  m = −v/u</div>
          <p>Concave mirrors can form real or virtual images; convex mirrors always form virtual, erect, diminished images (wide field — used as rear-view mirrors).</p>`,
        qs: [
          M('A convex mirror always forms an image that is:', ['Real & inverted', 'Virtual, erect & diminished', 'Virtual & magnified', 'Real & same size'], 1),
          N('Radius of curvature of a mirror is 30 cm. Focal length (cm)?', 15, 'cm', 'f = R/2 = 15 cm'),
          M('Object at the centre of curvature of a concave mirror. Image is at:', ['Focus', 'Infinity', 'Centre of curvature', 'Behind the mirror'], 2, 'Real, inverted, same size at C.'),
          M('Rear-view mirrors of vehicles are:', ['Concave', 'Convex', 'Plane', 'Cylindrical'], 1, 'Wide field of view.'),
          G(GEN.mirror),
        ] },
      { title: 'Refraction & TIR',
        learn: `<p>Refractive index <code>n = c/v</code>; Snell’s law <code>n₁ sin i = n₂ sin r</code>. Apparent depth = real depth / n.</p>
          <p><b>Total internal reflection</b> needs light going denser → rarer with angle &gt; critical angle: <code>sin C = 1/n</code>. Used in optical fibres; makes diamonds sparkle.</p>
          <p>In a prism, <b>violet deviates most</b>, red least (dispersion).</p>`,
        qs: [
          N('A coin lies 12 cm deep in water (n = 4/3). Apparent depth (cm)?', 9, 'cm', '12 / (4/3) = 9 cm'),
          N('Critical angle (degrees) for glass with n = √2?', 45, '°', 'sin C = 1/√2 → C = 45°'),
          M('TIR can occur when light travels from:', ['Air to glass', 'Glass to air', 'Air to water', 'Any direction'], 1, 'Must go from optically denser to rarer.'),
          M('In dispersion by a prism, which colour deviates the most?', ['Red', 'Yellow', 'Green', 'Violet'], 3, 'n is largest for violet.'),
          TF('Frequency of light changes when it enters water.', false, 'Speed and wavelength change; frequency stays the same.'),
          M('Optical fibres work on the principle of:', ['Refraction', 'Dispersion', 'Total internal reflection', 'Diffraction'], 2),
        ] },
      { title: 'Lenses & instruments',
        learn: `<p>Thin lens: <div class="formula">1/v − 1/u = 1/f</div> Power <code>P = 1/f</code> (f in metres, unit dioptre). Lenses in contact: <code>P = P₁ + P₂</code>.</p>
          <p>Lens maker: <code>1/f = (n − 1)(1/R₁ − 1/R₂)</code>.</p>
          <p>Astronomical telescope (normal adjustment): <code>m = f_o/f_e</code>, length <code>f_o + f_e</code>.</p>`,
        qs: [
          N('Power (D) of a convex lens with f = 25 cm?', 4, 'D', 'P = 1/0.25 = +4 D'),
          N('Lenses of +3 D and −1 D are in contact. Net power (D)?', 2, 'D', 'P = 3 + (−1) = 2 D'),
          N('Telescope: f_o = 100 cm, f_e = 5 cm. Magnifying power in normal adjustment?', 20, '', 'm = f_o/f_e = 100/5 = 20'),
          M('A convex lens is dipped in a liquid of the SAME refractive index. Its focal length becomes:', ['Zero', 'Infinite', 'Halved', 'Unchanged'], 1, '(n_lens/n_liquid − 1) = 0 → P = 0, f = ∞. It becomes invisible!'),
          G(GEN.lens),
          G(GEN.lensPower),
        ] },
    ],
  },
  {
    title: 'Wave Optics', icon: '🌈', color: '#E84393',
    formulas: ['Path diff: bright nλ, dark (n + ½)λ', 'Fringe width β = λD/d', 'n-th bright fringe y = nλD/d',
      'Single slit 1st minimum: a sinθ = λ', 'Central max width = 2λD/a', 'Malus: I = I₀ cos²θ', 'Unpolarised through polaroid: I₀/2'],
    lessons: [
      { title: 'Huygens & interference',
        learn: `<p><b>Huygens</b>: every point on a wavefront is a source of secondary wavelets.</p>
          <p>Interference needs <b>coherent</b> sources (constant phase difference). Bright: path difference <code>nλ</code>; dark: <code>(n + ½)λ</code>.</p>
          <p>Young’s double slit fringe width: <div class="formula">β = λD / d</div></p>`,
        qs: [
          N('YDSE: λ = 600 nm, D = 1 m, d = 1 mm. Fringe width (mm)?', 0.6, 'mm', 'β = 600×10⁻⁹ × 1 / 10⁻³ = 0.6 mm'),
          M('If slit separation d is doubled, fringe width:', ['Doubles', 'Halves', 'Unchanged', 'Quadruples'], 1, 'β ∝ 1/d.'),
          M('Two independent bulbs don’t give interference because they are:', ['Too bright', 'Not coherent', 'Not monochromatic', 'Too far'], 1),
          M('Condition for a dark fringe:', ['Path diff = nλ', 'Path diff = (n + ½)λ', 'Path diff = 0', 'Path diff = 2nλ'], 1),
          TF('If the whole YDSE apparatus is immersed in water, the fringes get narrower.', true, 'λ in water = λ/n, so β decreases.'),
          G(GEN.fringe),
        ] },
      { title: 'Diffraction & polarisation',
        learn: `<p><b>Single slit</b>: first minimum at <code>a sinθ = λ</code>. Central maximum is twice as wide as the others: <code>2λD/a</code>.</p>
          <p><b>Polarisation</b> proves light is <b>transverse</b>. Unpolarised light through a polaroid → I₀/2. <b>Malus’s law</b>: <div class="formula">I = I₀ cos²θ</div></p>`,
        qs: [
          M('Polarisation shows that light waves are:', ['Longitudinal', 'Transverse', 'Stationary', 'Matter waves'], 1),
          M('Polarised light of intensity I₀ passes a polaroid at 60° to its axis. Transmitted intensity:', ['I₀/2', 'I₀/4', '3I₀/4', 'Zero'], 1, 'I₀ cos²60° = I₀/4'),
          M('Unpolarised light (I₀) passes two polaroids whose axes are at 60°. Final intensity:', ['I₀/2', 'I₀/4', 'I₀/8', '3I₀/8'], 2, 'First gives I₀/2, then × cos²60° = ¼ → I₀/8.'),
          M('Narrowing the slit in single-slit diffraction makes the central maximum:', ['Narrower', 'Wider', 'Unchanged', 'Disappear'], 1, 'Width 2λD/a ∝ 1/a.'),
          TF('Sound waves can be polarised.', false, 'Sound in air is longitudinal.'),
        ] },
    ],
  },
  {
    title: 'Dual Nature of Radiation & Matter', icon: '🌗', color: '#55EFC4',
    formulas: ['E = hν = hc/λ, hc = 1240 eV nm', 'K_max = hν − φ₀', 'Threshold ν₀ = φ₀/h', 'eV₀ = K_max', 'de Broglie λ = h/p = h/mv',
      'Electron through V volts: λ = 1.227/√V nm', 'λ = h/√(2mK)'],
    lessons: [
      { title: 'Photoelectric effect',
        learn: `<p>Light behaves as <b>photons</b> of energy <code>E = hν</code>. Einstein’s equation: <div class="formula">K_max = hν − φ₀ = eV₀</div></p>
          <p>Below the <b>threshold frequency</b> ν₀ no electrons are emitted, however intense the light. Emission is instantaneous.</p>
          <p><b>Intensity</b> controls the number of electrons (current); <b>frequency</b> controls their maximum KE.</p>`,
        qs: [
          M('Increasing light intensity (same frequency) increases:', ['Max KE', 'Stopping potential', 'Photocurrent', 'Work function'], 2, 'More photons → more electrons, same energy each.'),
          N('Photon energy 4 eV, work function 2.5 eV. Stopping potential (V)?', 1.5, 'V', 'K_max = 4 − 2.5 = 1.5 eV → V₀ = 1.5 V'),
          N('Wavelength (nm) of a 2 eV photon? (hc = 1240 eV nm)', 620, 'nm', 'λ = 1240/2 = 620 nm'),
          TF('Very intense red light can eject electrons from a metal whose threshold frequency is in the blue.', false, 'Below threshold frequency, no emission regardless of intensity.'),
          M('Stopping potential depends on:', ['Intensity', 'Frequency of light', 'Exposure time', 'Area of plate'], 1),
          G(GEN.photo),
        ] },
      { title: 'Matter waves',
        learn: `<p>de Broglie: every moving particle has a wavelength <div class="formula">λ = h / p = h / mv</div></p>
          <p>For an electron accelerated through V volts: <code>λ = 1.227/√V nm</code>.</p>
          <p>Heavier or faster particles have shorter wavelengths, which is why we don’t notice the wave nature of cricket balls!</p>`,
        qs: [
          N('de Broglie wavelength (nm) of an electron accelerated through 100 V?', 0.1227, 'nm', '1.227/√100 = 0.1227 nm'),
          M('An electron and a proton have the same kinetic energy. Which has the longer wavelength?', ['Proton', 'Electron', 'Equal', 'Can’t say'], 1, 'λ = h/√(2mK) — smaller mass, longer λ.'),
          M('An electron and a proton have the same momentum. Their wavelengths are:', ['Equal', 'Electron’s longer', 'Proton’s longer', 'Zero'], 0, 'λ = h/p depends only on momentum.'),
          M('If the accelerating voltage is made 4 times, the electron’s wavelength:', ['Doubles', 'Halves', '×4', '÷4'], 1, 'λ ∝ 1/√V.'),
          G(GEN.deBroglie),
        ] },
    ],
  },
  {
    title: 'Atoms', icon: '⚛️', color: '#FAB1A0',
    formulas: ['Bohr: L = nh/2π', 'Eₙ = −13.6/n² eV (hydrogen)', 'rₙ = 0.529 n² Å', 'hν = E_i − E_f', '1/λ = R(1/n_f² − 1/n_i²), R = 1.097×10⁷ m⁻¹',
      'Lyman (→1) UV, Balmer (→2) visible, Paschen (→3) IR'],
    lessons: [
      { title: 'Rutherford’s model',
        learn: `<p>In the <b>α-particle scattering</b> experiment most α-particles went straight through gold foil; a very few bounced back.</p>
          <p>Conclusion: the atom is mostly empty space, with its positive charge and almost all its mass in a tiny <b>nucleus</b> (~10⁻¹⁵ m vs atom ~10⁻¹⁰ m).</p>
          <p>Flaw: an orbiting (accelerating) electron should radiate and spiral into the nucleus.</p>`,
        qs: [
          M('Most α-particles passing straight through the foil shows that:', ['Atoms are solid', 'Atom is mostly empty space', 'Nucleus is negative', 'Electrons are heavy'], 1),
          M('A few α-particles bouncing back shows:', ['A small dense positive nucleus', 'Electrons repel them', 'Foil is thick', 'α-particles are negative'], 0),
          TF('Rutherford’s model explains why atoms are stable.', false, 'Classically the electron would radiate and spiral inward.'),
          M('Size of a nucleus is about:', ['10⁻¹⁰ m', '10⁻¹⁵ m', '10⁻⁵ m', '10⁻²⁰ m'], 1),
        ] },
      { title: 'Bohr model & spectra',
        learn: `<p>Bohr: electrons move in orbits with <code>L = nh/2π</code> without radiating; light is emitted when jumping between levels: <code>hν = E_i − E_f</code>.</p>
          <div class="formula">Eₙ = −13.6/n² eV,  rₙ = 0.529 n² Å</div>
          <p>Series: <b>Lyman</b> (to n=1, UV), <b>Balmer</b> (to n=2, visible), <b>Paschen</b> (to n=3, IR).</p>`,
        qs: [
          N('Ionisation energy (eV) of hydrogen from its ground state?', 13.6, 'eV', 'E₁ = −13.6 eV, so 13.6 eV is needed to free the electron.'),
          N('Energy (eV) of the photon emitted when hydrogen goes from n = 3 to n = 2?', 1.89, 'eV', '−1.51 − (−3.4) = 1.89 eV (the red Hα line, ≈ 656 nm)'),
          N('Radius of the n = 2 orbit of hydrogen (Å)?', 2.12, 'Å', 'r = 0.529 × 4 = 2.12 Å'),
          M('The Balmer series lies in the:', ['UV', 'Visible', 'Infrared', 'X-ray'], 1),
          M('Which series ends on n = 1?', ['Balmer', 'Paschen', 'Lyman', 'Brackett'], 2),
          G(GEN.hydrogen),
        ] },
    ],
  },
  {
    title: 'Nuclei', icon: '☢️', color: '#636E72',
    formulas: ['R = R₀A^(1/3), R₀ ≈ 1.2 fm', 'Δm = [Zm_p + (A − Z)m_n] − M', 'BE = Δm c², 1 u = 931.5 MeV/c²', 'E = mc²',
      'BE/A peaks near Fe-56 (~8.75 MeV)'],
    lessons: [
      { title: 'Nuclear structure',
        learn: `<p>A nucleus has Z protons and N neutrons; mass number A = Z + N. Radius <code>R = R₀A^(1/3)</code>, so nuclear <b>density is the same</b> for all nuclei (~2.3×10¹⁷ kg/m³).</p>
          <p><b>Isotopes</b>: same Z. <b>Isobars</b>: same A. <b>Isotones</b>: same N.</p>
          <p>The <b>nuclear force</b> is the strongest force, short-ranged (few fm) and charge-independent.</p>`,
        qs: [
          M('Nuclear density as mass number increases:', ['Increases', 'Decreases', 'Stays the same', 'Varies randomly'], 2, 'Mass ∝ A and volume ∝ R³ ∝ A.'),
          N('Ratio of radii of nuclei with A = 64 and A = 8?', 2, '', '(64/8)^(1/3) = 8^(1/3) = 2'),
          P('Match', [['Isotopes', 'Same Z'], ['Isobars', 'Same A'], ['Isotones', 'Same N']]),
          TF('Nuclear force between two protons is the same as between two neutrons.', true, 'Nuclear force is charge-independent.'),
          G(GEN.nucRadius),
        ] },
      { title: 'Binding energy, fission & fusion',
        learn: `<p>A nucleus weighs <b>less</b> than its separate nucleons. The mass defect Δm is the binding energy: <code>BE = Δm c²</code> (1 u ↔ 931.5 MeV).</p>
          <p>BE per nucleon peaks near <b>Fe-56</b>. So heavy nuclei release energy by splitting (<b>fission</b>, reactors) and light nuclei by joining (<b>fusion</b>, the Sun).</p>`,
        qs: [
          M('Energy in the Sun comes from:', ['Fission', 'Fusion', 'Chemical burning', 'Radioactive decay'], 1),
          M('Binding energy per nucleon is maximum for nuclei near:', ['Hydrogen', 'Helium', 'Iron', 'Uranium'], 2),
          N('Mass defect 0.03 u. Binding energy (MeV)?', 27.9, 'MeV', '0.03 × 931.5 = 27.9 MeV'),
          TF('The mass of a nucleus is greater than the sum of its separate nucleons.', false, 'It is less — the difference is the mass defect.'),
          M('Nuclear reactors produce energy by:', ['Fusion', 'Controlled fission', 'Combustion', 'Electrolysis'], 1),
          G(GEN.bindingE),
        ] },
    ],
  },
  {
    title: 'Semiconductor Electronics', icon: '🔌', color: '#0097A7',
    formulas: ['Intrinsic: n_e = n_h = n_i', 'n_e × n_h = n_i²', 'Band gap: Si ≈ 1.1 eV, Ge ≈ 0.7 eV', 'Barrier: Si ≈ 0.7 V, Ge ≈ 0.3 V',
      'Half-wave output freq = f, full-wave = 2f'],
    lessons: [
      { title: 'Bands & doping',
        learn: `<p><b>Band gap</b>: conductors — bands overlap; semiconductors — small gap (~1 eV); insulators — large gap (&gt; 3 eV).</p>
          <p><b>n-type</b>: pentavalent dopant (P, As, Sb) — donors, majority carriers electrons. <b>p-type</b>: trivalent dopant (B, Al, Ga, In) — acceptors, majority carriers holes.</p>
          <p>Doped semiconductors are still <b>electrically neutral</b>.</p>`,
        qs: [
          M('Doping Si with arsenic gives a:', ['p-type', 'n-type', 'Intrinsic', 'Insulator'], 1, 'As is pentavalent — donates an electron.'),
          M('Majority carriers in p-type are:', ['Electrons', 'Holes', 'Protons', 'Ions'], 1),
          TF('An n-type semiconductor is negatively charged.', false, 'Donor atoms are neutral; every free electron leaves behind a fixed positive ion.'),
          M('Band gap of an insulator is typically:', ['0 eV', '~1 eV', '> 3 eV', 'Negative'], 2),
          P('Match the dopant', [['Boron', 'p-type (acceptor)'], ['Phosphorus', 'n-type (donor)'], ['Gallium', 'p-type (acceptor)'], ['Antimony', 'n-type (donor)']]),
        ] },
      { title: 'p-n junction & rectifiers',
        learn: `<p>At a p-n junction, diffusion creates a <b>depletion layer</b> and a potential barrier (~0.7 V for Si).</p>
          <p><b>Forward bias</b> (p to +) lowers the barrier — large current. <b>Reverse bias</b> widens it — tiny current until breakdown.</p>
          <p>Rectifiers convert AC → DC. Half-wave output frequency = input (50 Hz); full-wave = double (100 Hz).</p>`,
        qs: [
          M('In forward bias, the depletion layer:', ['Widens', 'Narrows', 'Unchanged', 'Disappears forever'], 1),
          N('A full-wave rectifier is fed 50 Hz AC. Output ripple frequency (Hz)?', 100, 'Hz', 'Both halves are used: 2 × 50 = 100 Hz'),
          M('A diode is forward biased when:', ['p is at higher potential than n', 'n is at higher potential', 'Both equal', 'Always'], 0),
          M('Barrier potential of a silicon diode is about:', ['0.1 V', '0.3 V', '0.7 V', '5 V'], 2),
          TF('Reverse-bias current is mainly due to minority carriers.', true, 'The barrier stops majority carriers; minority carriers drift across.'),
        ] },
    ],
  },
];

/* Numeric generators grouped by chapter for "Chapter test" & numerical practice */
const CHAPTER_GENS = [
  ['coulomb', 'pointField'], ['potential', 'capSeries', 'capEnergy', 'ppCap'], ['internalR', 'parallelR', 'power'],
  ['wireB', 'solenoid'], [], ['motional', 'inductorEnergy'], ['rms', 'xl', 'resonance', 'transformer'], ['emB0'],
  ['mirror', 'lens', 'lensPower'], ['fringe'], ['photo', 'deBroglie'], ['hydrogen'], ['bindingE', 'nucRadius'], [],
];
