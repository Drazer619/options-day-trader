/* SciQuest 12 — Physics (CBSE Class 12, current rationalised syllabus) */
SUBJECTS.push({ id: 'phy', name: 'Physics', icon: '⚛️', color: '#5B4BDB', chapters: [

CH('Electric Charges & Fields', '⚡', '#6C5CE7', [
  'Electric charges', 'Conservation of charge', 'Coulomb’s law: force between two point charges', 'Forces between multiple charges; superposition principle',
  'Continuous charge distribution', 'Electric field; field due to a point charge', 'Electric field lines', 'Electric dipole; field due to a dipole',
  'Torque on a dipole in a uniform field', 'Electric flux', 'Gauss’s theorem', 'Field of an infinitely long straight wire', 'Field of a uniformly charged infinite plane sheet',
  'Field of a uniformly charged thin spherical shell (inside and outside)'], [
  L('Electric charge', [
    HOOK('💇', 'Why does your hair stand up after you pull off a woollen sweater?', 'Rubbing moves <b>electrons</b> from one material to the other. Your hairs end up with the <b>same</b> kind of charge, and like charges <b>repel</b>, so each hair pushes the others away!'),
    CARD('Two kinds of charge', '<p>Rub a glass rod with silk: the rod becomes <b>positive</b> (loses electrons). Rub plastic with wool: it becomes <b>negative</b> (gains electrons).</p><p><b>Like charges repel, unlike charges attract.</b></p><p><b>Conductors</b> (metals, our body, earth) let charge move freely. <b>Insulators</b> (glass, plastic) hold charge in place.</p>',
      'Charge is like money in a bank account. Rubbing doesn’t create money; it just transfers it from one account to another.'),
    CARD('Three basic properties', '<p>1. <b>Additive</b>: total charge = algebraic sum, e.g. +3 + (−5) + 1 = −1 μC.</p><p>2. <b>Quantised</b>: q = ne with e = 1.6×10⁻¹⁹ C and n a whole number. You can’t have 1.5 electrons!</p><p>3. <b>Conserved</b>: the total charge of an isolated system never changes.</p>'),
    M('A glass rod rubbed with silk becomes positive because it:', ['Gains protons', 'Loses electrons', 'Gains electrons', 'Loses protons'], 1, 'Only electrons move in rubbing; protons are locked in nuclei.'),
    N('How many electrons must be removed to give a body +3.2×10⁻¹⁸ C?', 20, 'electrons', 'n = q/e = 3.2×10⁻¹⁸ / 1.6×10⁻¹⁹ = 20'),
    TF('A body can carry a charge of 2.4×10⁻¹⁹ C.', false, '2.4×10⁻¹⁹ / 1.6×10⁻¹⁹ = 1.5 — not a whole number, so impossible (quantisation).'),
    M('Charges +2 μC, −5 μC and +1 μC sit on one body. Net charge:', ['8 μC', '−2 μC', '2 μC', '−8 μC'], 1, 'Charge is additive: 2 − 5 + 1 = −2 μC.'),
    SUM(['Two kinds of charge; like repel, unlike attract', 'Charge is additive, quantised (q = ne) and conserved', 'Rubbing transfers electrons, it never creates charge']),
  ], [['What is the charge of one electron?', '−1.6 × 10⁻¹⁹ C'], ['State quantisation of charge.', 'q = ne, where n is an integer'], ['What does conservation of charge mean?', 'Total charge of an isolated system stays constant']]),

  L('Coulomb’s law & superposition', [
    HOOK('🧲', 'If you move two charges twice as far apart, does the force become half… or something else?'),
    CARD('Coulomb’s law', '<div class="formula">F = k q₁q₂ / r²</div><p>k = 1/(4πε₀) = 9×10⁹ N m²/C², ε₀ = 8.854×10⁻¹² C²/N m² (permittivity of free space).</p><p>The force acts along the line joining the charges. In a medium of dielectric constant K: F<sub>medium</sub> = F/K.</p>',
      'Like light from a bulb spreading over a bigger and bigger sphere, the force “thins out” as 1/r².'),
    POE('Two charges are moved to TWICE the distance. The force becomes…', ['Half', 'One-quarter', 'Double', 'Unchanged'], 1, 'coulomb',
      'F ∝ 1/r². Doubling r divides F by 2² = 4. Tripling r makes it F/9. This <b>inverse-square law</b> appears again in gravity and light!', 'Set r = 30 cm, note F. Then set r = 60 cm.'),
    CARD('Many charges: superposition', '<p>The force on one charge due to many others is the <b>vector sum</b> of the individual forces, each found as if the others weren’t there.</p><div class="formula">F₁ = F₁₂ + F₁₃ + F₁₄ + …</div><p><b>Continuous charge</b>: for charge spread out, use densities: linear λ = q/L (C/m), surface σ = q/A (C/m²), volume ρ = q/V (C/m³), and add (integrate) small pieces.</p>'),
    WORK('Charges +1 μC at x = 0 and +4 μC at x = 3 m. Where on the line between them is a test charge in equilibrium?', [
      'At equilibrium the two forces on the test charge are equal and opposite.',
      ['Set up the condition (distance x from the 1 μC charge):', ['k(1)/x² = k(4)/(3 − x)²', 'k(1)/x = k(4)/(3 − x)', 'x = 3/2', '1·x² = 4·(3 − x)²'], 0],
      ['Take square roots:', ['1/x = 2/(3 − x)', '1/x = 4/(3 − x)', 'x = 2(3 − x)', 'x = 4(3 − x)'], 0],
      'So 3 − x = 2x → <b>x = 1 m</b> from the 1 μC charge (closer to the smaller charge).']),
    G(GEN.coulomb),
    M('Force between two charges in water (K = 80) compared to air:', ['80 times more', '1/80 of it', 'Same', '√80 times less'], 1),
    TF('The force between two charges changes if a third charge is brought near them.', false, 'Superposition: each pair force is independent. Only the net force changes.'),
    SUM(['F = kq₁q₂/r², inverse square, along the joining line', 'In a medium F becomes F/K', 'Superposition: add forces as vectors', 'λ, σ, ρ describe continuous charge']),
  ], [['Write Coulomb’s law.', 'F = q₁q₂ / (4πε₀ r²)'], ['Value of k = 1/4πε₀?', '9 × 10⁹ N m² C⁻²'], ['Principle of superposition?', 'Net force = vector sum of individual forces from each charge']]),

  L('Electric field & field lines', [
    HOOK('🌩️', 'A charge feels a force without touching anything. How does it “know” another charge is there?', 'Each charge creates an <b>electric field</b> around it, an invisible “zone of influence”. Any other charge placed in that zone feels a force.'),
    CARD('Electric field', '<div class="formula">E = F / q₀</div><p>Force per unit positive test charge. Unit N/C (= V/m). It is a <b>vector</b>.</p><p>Point charge: <code>E = kq/r²</code>, pointing <b>away</b> from + and <b>towards</b> −.</p>',
      'Like the smell around a cake shop, the field is strongest near the source and fades with distance.'),
    CARD('Field lines', '<p>• Start on + charges, end on − charges (or at infinity).<br>• <b>Never cross</b> (a point can’t have two field directions).<br>• Closer lines = stronger field.<br>• No closed loops for electrostatic fields.<br>• Meet a conductor’s surface at 90°.</p>'),
    G(GEN.pointField),
    M('Electric field lines are crowded in a region. The field there is:', ['Weak', 'Strong', 'Zero', 'Uniform'], 1),
    TF('Electrostatic field lines can form closed loops.', false, 'They start on + and end on −. (Magnetic field lines are the ones that form loops.)'),
    M('SI unit of electric field:', ['N/C', 'C/N', 'N·C', 'J/C²'], 0),
    SUM(['E = F/q₀, a vector, unit N/C', 'Point charge: E = kq/r²', 'Field lines: + to −, never cross, denser = stronger']),
  ], [['Define electric field.', 'Force per unit positive test charge, E = F/q₀'], ['Why can’t field lines cross?', 'The field would have two directions at the crossing point'], ['Field of a point charge?', 'E = kq/r², radially outward for +q']]),

  L('Electric dipole', [
    HOOK('💧', 'Why does a thin stream of water bend toward a charged comb?', 'Water molecules are tiny <b>dipoles</b> (one end slightly +, the other slightly −). The comb’s non-uniform field pulls them in.'),
    CARD('Dipole & dipole moment', '<p>Two equal and opposite charges ±q separated by 2a.</p><div class="formula">p = q × 2a</div><p>Vector from <b>−q to +q</b>. Unit C m. Total charge is zero, but the field is not!</p>'),
    CARD('Field of a dipole (r ≫ a)', '<p>On the <b>axis</b>: <code>E = 2kp/r³</code>, along p.</p><p>On the <b>equatorial line</b>: <code>E = kp/r³</code>, opposite to p.</p><p>Falls as <b>1/r³</b>, faster than a single charge’s 1/r².</p>'),
    CARD('Dipole in a uniform field', '<p>Forces +qE and −qE cancel → <b>no net force</b>. But they form a couple:</p><div class="formula">τ = p × E,  |τ| = pE sinθ</div><p>The torque turns the dipole to line up with E. Max at θ = 90°, zero at 0° (stable) and 180° (unstable).</p><p>In a <b>non-uniform</b> field there is also a net force.</p>',
      'A compass needle in Earth’s field: it twists to align but isn’t dragged anywhere.'),
    WORK('A dipole of moment 4×10⁻⁹ C m is at 30° to a uniform field of 5×10⁴ N/C. Find the torque.', [
      ['Which formula?', ['τ = pE sinθ', 'τ = pE cosθ', 'τ = qE', 'τ = pE/r³'], 0],
      'τ = 4×10⁻⁹ × 5×10⁴ × sin 30°',
      'τ = 2×10⁻⁴ × 0.5 = <b>1×10⁻⁴ N m</b>']),
    M('Net force on a dipole in a uniform field:', ['pE', 'Zero', '2qE', 'pE sinθ'], 1),
    M('At the same large distance, axial field : equatorial field =', ['1 : 1', '2 : 1', '1 : 2', '4 : 1'], 1),
    N('Charges ±5 nC are 4 mm apart. Dipole moment in units of 10⁻¹¹ C m?', 2, '×10⁻¹¹ C m', 'p = 5×10⁻⁹ × 4×10⁻³ = 2×10⁻¹¹ C m'),
    SUM(['p = q·2a, from − to +', 'Axial 2kp/r³, equatorial kp/r³', 'Uniform field: zero net force, torque τ = pE sinθ']),
  ], [['Direction of dipole moment?', 'From −q to +q'], ['Torque on a dipole in a uniform field?', 'τ = pE sinθ (vector: p × E)'], ['How does a dipole field fall with distance?', 'As 1/r³']]),

  L('Flux & Gauss’s law', [
    HOOK('🌧️', 'Rain falls on a tilted sheet. When does the most water pass through it?', 'When the sheet faces the rain directly. Tilt it and less passes through. That’s exactly the idea of <b>flux</b>.'),
    CARD('Electric flux', '<div class="formula">Φ = E·A = EA cosθ</div><p>θ is between E and the area vector (normal to the surface). Unit N m²/C. It counts how many field lines pass through a surface.</p>'),
    CARD('Gauss’s law', '<div class="formula">∮E·dA = q<sub>enclosed</sub> / ε₀</div><p>Total flux out of <b>any closed surface</b> depends only on the charge inside. Charges outside contribute zero net flux.</p><p>Pick a symmetric “Gaussian surface” where E is constant, and E pops out easily.</p>'),
    CARD('Three famous results', '<p><b>Infinite line charge</b> (cylinder surface): <code>E = λ/(2πε₀r)</code> → falls as 1/r.</p><p><b>Infinite plane sheet</b> (pillbox): <code>E = σ/(2ε₀)</code> → same at every distance!</p><p><b>Thin spherical shell</b>: outside <code>E = kq/r²</code> (as if all charge at centre); inside <b>E = 0</b>.</p>'),
    EXPL('Why is the electric field zero inside a charged hollow metal sphere?', 'A Gaussian sphere drawn inside the shell encloses no charge, so the total flux is zero. By symmetry E would be the same everywhere on that sphere, so E itself must be zero. That’s why you are safe inside a car during lightning (electrostatic shielding).'),
    M('A charge q is at the centre of a cube. Flux through one face:', ['q/ε₀', 'q/6ε₀', '6q/ε₀', 'zero'], 1),
    P('Match each charge distribution with its field', [['Infinite line', 'λ/2πε₀r'], ['Infinite sheet', 'σ/2ε₀'], ['Shell, outside', 'kq/r²'], ['Shell, inside', 'zero']]),
    TF('Flux through a closed surface with no charge inside is always zero.', true),
    SUM(['Φ = EA cosθ', 'Gauss: closed-surface flux = q_enc/ε₀', 'Line: λ/2πε₀r; sheet: σ/2ε₀; shell: kq/r² outside, 0 inside']),
  ], [['State Gauss’s law.', 'Flux through a closed surface = q_enclosed / ε₀'], ['Field of an infinite plane sheet?', 'σ/2ε₀, independent of distance'], ['Field inside a charged spherical shell?', 'Zero']]),
]),

CH('Electrostatic Potential & Capacitance', '🔋', '#0984E3', [
  'Electric potential and potential difference', 'Potential due to a point charge, a dipole and a system of charges', 'Equipotential surfaces',
  'Electrical potential energy of a system of two point charges and of an electric dipole in an electrostatic field', 'Conductors and insulators; free and bound charges inside a conductor',
  'Dielectrics and electric polarisation', 'Capacitors and capacitance', 'Combination of capacitors in series and parallel', 'Capacitance of a parallel plate capacitor with and without a dielectric',
  'Energy stored in a capacitor'], [
  L('Electric potential', [
    HOOK('🏔️', 'Water flows downhill. What makes charge “flow downhill”?', 'A difference in <b>electric potential</b>. Positive charges naturally move from high potential to low potential, like water from high ground to low.'),
    CARD('Potential & potential difference', '<p><b>Potential</b> V at a point = work done per unit positive charge to bring it from infinity (without acceleration). Unit volt (J/C). It is a <b>scalar</b>.</p><div class="formula">V<sub>B</sub> − V<sub>A</sub> = W<sub>AB</sub> / q</div>',
      'Potential is like height. Potential difference is the height difference that makes water (charge) flow.'),
    CARD('Point charge, dipole, many charges', '<p>Point charge: <code>V = kq/r</code> (falls as 1/r).</p><p>Dipole: <code>V = kp cosθ / r²</code>. On the equatorial line (θ = 90°) V = 0.</p><p>Many charges: just <b>add</b> the potentials (scalars!): V = k(q₁/r₁ + q₂/r₂ + …).</p>'),
    CARD('Equipotential surfaces & E', '<p>A surface where V is the same everywhere. No work is done moving charge along it.</p><p>Field lines are always <b>perpendicular</b> to equipotentials. Point charge: concentric spheres. Uniform field: parallel planes.</p><div class="formula">E = −dV/dr</div><p>E points toward decreasing potential.</p>'),
    G(GEN.potential),
    N('Charges +2 nC and −2 nC sit 1 m from point P each. Potential at P (V)?', 0, 'V', 'Scalar sum: k(2 − 2)/1 = 0', 0.0001),
    M('Work done moving 3 C along an equipotential surface of 10 V:', ['30 J', '3.3 J', 'Zero', '10 J'], 2),
    M('Potential on the equatorial line of a dipole is:', ['Maximum', 'Zero', 'kp/r²', 'Infinite'], 1),
    SUM(['V = W/q, a scalar (volt = J/C)', 'Point charge V = kq/r; potentials add algebraically', 'Equipotentials ⟂ field lines; E = −dV/dr']),
  ], [['Potential due to a point charge?', 'V = kq/r'], ['Angle between field lines and equipotentials?', '90°'], ['Relation between E and V?', 'E = −dV/dr']]),

  L('Potential energy of charges', [
    CARD('Two charges', '<div class="formula">U = k q₁q₂ / r</div><p>Work needed to assemble the charges from infinity. Like charges: U positive (you must push them together). Unlike: U negative (they attract).</p><p>For many charges, add U for <b>every pair</b>: three charges → three terms.</p>'),
    CARD('Dipole in a uniform field', '<div class="formula">U = −p·E = −pE cosθ</div><p>Minimum (−pE) when aligned (θ = 0°, stable). Maximum (+pE) when anti-aligned (θ = 180°, unstable).</p><p>Work to rotate from θ₁ to θ₂: W = pE(cosθ₁ − cosθ₂).</p>',
      'A ball in a bowl (θ = 0) vs a ball balanced on a hilltop (θ = 180°).'),
    WORK('Charges 4 μC and −2 μC are 30 cm apart. Find the potential energy of the system.', [
      ['Use:', ['U = kq₁q₂/r', 'U = kq₁q₂/r²', 'U = ½qV', 'U = q₁q₂/r'], 0],
      'U = 9×10⁹ × 4×10⁻⁶ × (−2×10⁻⁶) / 0.3',
      'U = −72×10⁻³ / 0.3 = <b>−0.24 J</b> (negative: the system is bound, they attract)']),
    M('Potential energy of a dipole is minimum when θ =', ['0°', '90°', '180°', '45°'], 0),
    TF('Three charges have three pair terms in their total potential energy.', true, 'Pairs: (1,2), (1,3), (2,3).'),
    N('A dipole p = 2×10⁻⁸ C m is in E = 10⁴ N/C. Work (in units of 10⁻⁴ J) to turn it from 0° to 180°?', 4, '×10⁻⁴ J', 'W = pE(cos0 − cos180) = 2pE = 4×10⁻⁴ J'),
    SUM(['Two charges: U = kq₁q₂/r', 'System: add U over every pair', 'Dipole: U = −pE cosθ; stable at 0°, unstable at 180°']),
  ], [['PE of two point charges?', 'U = kq₁q₂/r'], ['PE of dipole in a uniform field?', 'U = −pE cosθ'], ['Work to rotate a dipole from 0° to 180°?', '2pE']]),

  L('Conductors, dielectrics & polarisation', [
    HOOK('🚗', 'Why is sitting inside a car safe during a lightning storm?', 'The metal body is a <b>conductor</b>: charges rearrange on its outer surface and the field inside stays <b>zero</b>. This is electrostatic shielding.'),
    CARD('Conductors in electrostatics', '<p>Metals have <b>free electrons</b>. In equilibrium:</p><p>• E = 0 inside the conductor<br>• Excess charge lives only on the outer <b>surface</b><br>• E just outside is ⟂ to the surface (E = σ/ε₀)<br>• The whole conductor is at one potential<br>• Charge density is highest at sharp points (lightning rods!)</p>'),
    CARD('Dielectrics & polarisation', '<p>In insulators (dielectrics), electrons are <b>bound</b>. A field only stretches molecules into tiny dipoles (polar molecules like water already are dipoles and just align).</p><p>This <b>polarisation</b> creates surface charges that oppose the field: E inside → E₀/K.</p><div class="formula">K = ε/ε₀ (dielectric constant)</div>',
      'A crowd of people (molecules) all turning slightly to face a stage: nobody leaves their seat (bound charge), but the crowd has a direction.'),
    M('Excess charge on a conductor resides:', ['Uniformly inside', 'On its outer surface', 'At its centre', 'Nowhere'], 1),
    M('A dielectric placed in an electric field:', ['Increases the field inside', 'Reduces the field inside', 'Makes it zero', 'Has no effect'], 1),
    TF('Charges in a dielectric are free to move through the material.', false, 'They are bound; they only shift slightly (polarisation).'),
    P('Match', [['Free charges', 'Conductors'], ['Bound charges', 'Dielectrics'], ['E inside conductor', 'Zero'], ['Sharp points', 'Highest charge density']]),
    SUM(['Conductor: E = 0 inside, charge on surface, equipotential', 'Dielectric: bound charges polarise, field reduces by K', 'Electrostatic shielding protects inside a conducting shell']),
  ], [['Field inside a conductor in electrostatics?', 'Zero'], ['What is polarisation?', 'Induced alignment of molecular dipoles in a dielectric due to a field'], ['Define dielectric constant.', 'K = ε/ε₀, factor by which the field is reduced']]),

  L('Capacitors', [
    HOOK('📸', 'A camera flash needs a huge burst of energy in a millisecond. Batteries are too slow. What stores it?', 'A <b>capacitor</b>! It stores charge on two plates and can dump it almost instantly.'),
    CARD('Capacitance', '<div class="formula">C = Q / V</div><p>Unit farad (F). 1 F is huge; we usually see μF, nF, pF.</p><p><b>Parallel plates</b> (area A, gap d): <code>C = ε₀A/d</code>. With a dielectric filling the gap: <code>C = Kε₀A/d</code>.</p>',
      'A capacitor is like a water tank: C is the tank’s width, V the water height, Q the amount of water stored.'),
    POE('You double the gap between the plates (same area, same battery). The charge stored will…', ['Double', 'Halve', 'Stay the same', 'Become four times'], 1, 'capacitor',
      'C = ε₀A/d, so doubling d halves C. With V fixed, Q = CV halves too. Now try increasing K: C goes up K times!', 'Change gap d from 4 mm to 8 mm and watch C and Q.'),
    N('Plates of area 0.02 m² are 1 mm apart in air. C in pF? (ε₀ = 8.85×10⁻¹² F/m)', 177, 'pF', 'C = 8.85×10⁻¹² × 0.02 / 10⁻³ = 1.77×10⁻¹⁰ F = 177 pF'),
    M('Filling a capacitor with a dielectric of K = 4 makes its capacitance:', ['C/4', '4C', '16C', 'unchanged'], 1),
    TF('Capacitance depends on the charge given to the capacitor.', false, 'C depends only on geometry and the medium (A, d, K).'),
    SUM(['C = Q/V (farad)', 'Parallel plates: C = ε₀A/d; with dielectric: Kε₀A/d', 'Bigger plates, smaller gap, higher K → more C']),
  ], [['Capacitance of parallel plates?', 'C = ε₀A/d (×K with dielectric)'], ['Define capacitance.', 'C = Q/V'], ['Effect of dielectric on C?', 'C increases K times']]),

  L('Combinations & energy stored', [
    CARD('Series & parallel', '<p><b>Series</b>: same Q on each; voltages add. <code>1/C = 1/C₁ + 1/C₂ + …</code> (smaller than the smallest).</p><p><b>Parallel</b>: same V; charges add. <code>C = C₁ + C₂ + …</code></p><p>Note: this is the <b>opposite</b> of resistors!</p>'),
    CARD('Energy stored', '<div class="formula">U = ½CV² = Q²/2C = ½QV</div><p>The energy lives in the electric field between the plates. Energy density: <code>u = ½ε₀E²</code>.</p>'),
    WORK('2 μF and 3 μF in series across 10 V. Find the charge and energy stored.', [
      ['Equivalent capacitance:', ['1.2 μF', '5 μF', '6 μF', '0.83 μF'], 0, 'C = 2×3/(2+3) = 1.2 μF'],
      'Q = CV = 1.2 μF × 10 V = 12 μC (the same on both)',
      ['Energy stored:', ['U = ½CV² = 60 μJ', 'U = CV = 12 μJ', 'U = CV² = 120 μJ', 'U = ½QV = 6 μJ'], 0]]),
    G(GEN.capSeries),
    G(GEN.capEnergy),
    M('Battery disconnected, dielectric inserted. The stored energy:', ['Increases', 'Decreases', 'Same', 'Becomes zero'], 1, 'Q fixed, C → KC, so U = Q²/2C falls to U/K.'),
    SUM(['Series: 1/C adds, same Q', 'Parallel: C adds, same V', 'U = ½CV² = Q²/2C; u = ½ε₀E²']),
  ], [['Equivalent capacitance in series?', '1/C = 1/C₁ + 1/C₂ + …'], ['Energy stored in a capacitor?', 'U = ½CV² = Q²/2C'], ['Energy density of a field?', 'u = ½ε₀E²']]),
]),

CH('Current Electricity', '💡', '#E17055', [
  'Electric current, flow of electric charges in a metallic conductor', 'Drift velocity, mobility and their relation with electric current', 'Ohm’s law; V-I characteristics (linear and non-linear)',
  'Electrical energy and power', 'Electrical resistivity and conductivity', 'Temperature dependence of resistance', 'Internal resistance of a cell; potential difference and emf of a cell',
  'Combination of cells in series and in parallel', 'Kirchhoff’s rules', 'Wheatstone bridge'], [
  L('Current & drift velocity', [
    HOOK('🐌', 'Electrons in a wire drift at less than 1 mm per second. So why does a bulb light up the instant you flip the switch?', 'The <b>electric field</b> travels through the wire at nearly the speed of light and pushes all the electrons at once, everywhere in the circuit.'),
    CARD('Current', '<div class="formula">I = Q / t</div><p>Unit ampere (A = C/s). Direction of conventional current = direction of + charge flow (opposite to electrons).</p>'),
    CARD('Drift velocity & mobility', '<p>Free electrons move randomly at high speed, but a field gives them a tiny average <b>drift velocity</b> v<sub>d</sub> = eEτ/m (τ = relaxation time).</p><div class="formula">I = n e A v<sub>d</sub></div><p><b>Mobility</b> μ = v<sub>d</sub>/E = eτ/m (m²/V s).</p>',
      'A crowd jostling randomly in a hall, with a gentle slope making everyone slowly shuffle toward one exit.'),
    WORK('A copper wire of area 1×10⁻⁶ m² carries 1.5 A. n = 8.5×10²⁸ m⁻³. Find v_d.', [
      ['Rearrange I = neAv_d:', ['v_d = I/(neA)', 'v_d = neA/I', 'v_d = IneA', 'v_d = I/(nA)'], 0],
      'v_d = 1.5 / (8.5×10²⁸ × 1.6×10⁻¹⁹ × 10⁻⁶)',
      'v_d ≈ <b>1.1×10⁻⁴ m/s</b>, about 0.1 mm/s!']),
    M('Mobility is defined as:', ['v_d × E', 'v_d / E', 'E / v_d', 'I / A']  , 1),
    TF('Electrons flow in the same direction as conventional current.', false),
    M('If the current in a wire is doubled, the drift velocity:', ['Halves', 'Doubles', 'Is unchanged', 'Quadruples'], 1, 'I = neAv_d ∝ v_d.'),
    SUM(['I = Q/t; conventional current opposite to electron flow', 'I = neAv_d; v_d is tiny (~mm/s)', 'Mobility μ = v_d/E']),
  ], [['Relation of current and drift velocity?', 'I = neAv_d'], ['Define mobility.', 'Drift velocity per unit field: μ = v_d/E'], ['Expression for drift velocity?', 'v_d = eEτ/m']]),

  L('Ohm’s law & resistivity', [
    CARD('Ohm’s law', '<div class="formula">V = IR</div><p>At constant temperature, current through a conductor ∝ voltage. The V-I graph is a straight line for <b>ohmic</b> conductors.</p><p><b>Non-ohmic</b> devices have curved or one-way V-I graphs: diodes, thermistors, a bulb filament as it heats up.</p>'),
    CARD('Resistivity & conductivity', '<div class="formula">R = ρL / A</div><p>ρ (Ω m) depends on the material and temperature, not on shape. Conductivity σ = 1/ρ. Also ρ = m/(ne²τ).</p><p><b>Temperature</b>: metals ρ = ρ₀[1 + α(T − T₀)] (rises). Semiconductors: ρ falls (more carriers). Alloys (nichrome, manganin) barely change: used in standard resistors.</p>',
      'Resistance is like a narrow corridor: longer (L) and narrower (A) means more crowding.'),
    M('A wire stretched to 3× its length (same volume). New resistance:', ['3R', '9R', 'R/3', 'R/9'], 1, 'L ×3, A ÷3 → R ×9.'),
    M('Which is NON-ohmic?', ['Copper wire at constant T', 'Nichrome wire', 'Semiconductor diode', 'Manganin'], 2),
    TF('Resistivity of a wire doubles if its length doubles.', false, 'Resistance doubles; resistivity is a material property.'),
    N('A wire of resistivity 1.7×10⁻⁸ Ω m, length 10 m, area 1×10⁻⁶ m². R in Ω?', 0.17, 'Ω', 'R = ρL/A = 1.7×10⁻⁸ × 10 / 10⁻⁶ = 0.17 Ω'),
    SUM(['V = IR; ohmic = straight V-I line', 'R = ρL/A; σ = 1/ρ', 'Metals: ρ rises with T; semiconductors: falls']),
  ], [['State Ohm’s law.', 'V ∝ I at constant temperature (V = IR)'], ['Resistance formula?', 'R = ρL/A'], ['How does resistivity of a metal change with temperature?', 'Increases: ρ = ρ₀[1 + α(T − T₀)]']]),

  L('Power, EMF & cells', [
    CARD('Electrical energy & power', '<div class="formula">P = VI = I²R = V²/R</div><p>Energy W = Pt. Commercial unit: 1 kWh = 3.6×10⁶ J (“1 unit” on your bill).</p>'),
    CARD('EMF & internal resistance', '<p><b>EMF</b> E: the energy given by the cell per unit charge (voltage with no current).</p><p>Real cells have internal resistance r:</p><div class="formula">I = E/(R + r),  V = E − Ir</div><p>Terminal voltage V < E while current flows.</p>'),
    LAB('circuit', 'Set r = 0 and then r = 4 Ω. Watch the terminal voltage and the bulb brightness.'),
    CARD('Combining cells', '<p><b>Series</b> (n cells): E<sub>eq</sub> = E₁ + E₂ + …, r<sub>eq</sub> = r₁ + r₂ + … → more voltage.</p><p><b>Parallel</b> (two cells): E<sub>eq</sub> = (E₁r₂ + E₂r₁)/(r₁ + r₂), 1/r<sub>eq</sub> = 1/r₁ + 1/r₂. Identical cells in parallel: same E, less r → more current capacity.</p>'),
    G(GEN.internalR),
    G(GEN.power),
    N('3 identical cells (1.5 V, 0.5 Ω each) in series. Total emf (V)?', 4.5, 'V'),
    M('Terminal voltage of a cell equals its emf when:', ['Short-circuited', 'No current is drawn', 'R = r', 'Always'], 1),
    SUM(['P = VI = I²R = V²/R; 1 kWh = 3.6 MJ', 'I = E/(R+r); V = E − Ir', 'Series cells add emf; parallel identical cells share current']),
  ], [['Terminal voltage of a cell delivering current?', 'V = E − Ir'], ['1 kWh in joules?', '3.6 × 10⁶ J'], ['Equivalent emf of identical cells in parallel?', 'Same E, internal resistance r/n']]),

  L('Kirchhoff’s rules & Wheatstone bridge', [
    HOOK('🚦', 'Cars entering a roundabout = cars leaving it. Does the same idea work for current?', 'Yes! That is <b>Kirchhoff’s junction rule</b>: charge can’t pile up at a junction.'),
    CARD('Kirchhoff’s rules', '<p><b>Junction rule</b> (charge conservation): ΣI<sub>in</sub> = ΣI<sub>out</sub>.</p><p><b>Loop rule</b> (energy conservation): around any closed loop, Σ(potential changes) = 0. Going through a resistor along the current: −IR. Through a cell from − to +: +E.</p>'),
    CARD('Wheatstone bridge', '<p>Four resistors P, Q (one arm) and R, S (other arm) with a galvanometer across the middle.</p><div class="formula">Balanced when P/Q = R/S</div><p>Then no current flows through the galvanometer. Used to find an unknown resistance precisely.</p>'),
    WORK('Wheatstone bridge: P = 5 Ω, Q = 10 Ω, R = 8 Ω. Find S for balance.', [
      ['Balance condition:', ['P/Q = R/S', 'P/R = S/Q', 'PQ = RS', 'P + Q = R + S'], 0],
      'S = RQ/P = 8 × 10 / 5',
      '<b>S = 16 Ω</b>']),
    M('The loop rule follows from conservation of:', ['Charge', 'Energy', 'Momentum', 'Mass'], 1),
    N('Currents 2 A and 3 A enter a junction; 1 A leaves by one wire. Current in the other leaving wire (A)?', 4, 'A'),
    TF('At balance, the galvanometer in a Wheatstone bridge shows maximum current.', false, 'It shows zero current.'),
    SUM(['Junction: ΣI in = ΣI out (charge)', 'Loop: Σ ΔV = 0 (energy)', 'Bridge balanced: P/Q = R/S, no galvanometer current']),
  ], [['Kirchhoff’s junction rule is based on?', 'Conservation of charge'], ['Kirchhoff’s loop rule is based on?', 'Conservation of energy'], ['Balance condition of a Wheatstone bridge?', 'P/Q = R/S']]),
]),

CH('Moving Charges & Magnetism', '🧲', '#00B894', [
  'Concept of magnetic field; Oersted’s experiment', 'Biot–Savart law and its application to a current-carrying circular loop', 'Ampère’s law and its applications to an infinitely long straight wire',
  'Straight solenoid (qualitative)', 'Force on a moving charge in uniform magnetic and electric fields', 'Force on a current-carrying conductor in a uniform magnetic field',
  'Force between two parallel current-carrying conductors; definition of ampere', 'Torque on a current loop in a uniform magnetic field', 'Current loop as a magnetic dipole and its magnetic dipole moment',
  'Moving coil galvanometer: current sensitivity and conversion to ammeter and voltmeter'], [
  L('Oersted & Biot–Savart', [
    HOOK('🧭', 'In 1820, Oersted saw a compass needle twitch every time he switched on a current nearby. What did that prove?', 'That <b>electric currents create magnetic fields</b>. Electricity and magnetism are linked!'),
    CARD('Magnetic field', '<p>Moving charges (currents) produce a magnetic field B. Unit tesla (T). Earth’s field ≈ 10⁻⁵ T.</p><p>Around a straight wire, field lines are <b>circles</b>. <b>Right-hand thumb rule</b>: thumb along current, curled fingers show B.</p>'),
    CARD('Biot–Savart law', '<div class="formula">dB = (μ₀/4π) I dl sinθ / r²</div><p>μ₀ = 4π×10⁻⁷ T m/A. Each small current element adds a little field.</p><p>Centre of a circular loop (radius R, N turns): <code>B = μ₀NI/(2R)</code>. On the axis at distance x: <code>B = μ₀IR²/[2(x² + R²)^(3/2)]</code>.</p>',
      'Like Coulomb’s law for magnetism: a small source, inverse-square fall-off, but with a direction from the cross product.'),
    N('Field at the centre of a loop of radius 10 cm carrying 5 A, in μT? (μ₀ = 4π×10⁻⁷)', 31.4, 'μT', 'B = μ₀I/2R = 4π×10⁻⁷ × 5 / 0.2 = 3.14×10⁻⁵ T'),
    M('Oersted’s experiment showed that:', ['Magnets attract iron', 'A current produces a magnetic field', 'Charges repel', 'Light is a wave'], 1),
    M('Doubling the number of turns of a coil (same I, R) makes B at its centre:', ['Half', 'Double', 'Four times', 'Same'], 1),
    SUM(['Currents create magnetic fields (Oersted)', 'Biot–Savart: dB = (μ₀/4π) I dl sinθ/r²', 'Loop centre: B = μ₀NI/2R']),
  ], [['Field at the centre of a circular loop?', 'B = μ₀NI/(2R)'], ['Value of μ₀?', '4π × 10⁻⁷ T m A⁻¹'], ['What did Oersted discover?', 'Electric current produces a magnetic field']]),

  L('Ampère’s law, wires & solenoids', [
    CARD('Ampère’s circuital law', '<div class="formula">∮B·dl = μ₀ I<sub>enclosed</sub></div><p>Like Gauss’s law but for magnetism: choose a symmetric loop around the current.</p><p><b>Infinitely long straight wire</b>: <code>B = μ₀I/(2πr)</code>.</p>'),
    LAB('wirefield', 'Reverse the current and watch the field direction. Then double the distance: what happens to B?'),
    CARD('Solenoid (qualitative)', '<p>A long coil of wire. Inside, the field is strong and nearly <b>uniform</b>: <code>B = μ₀nI</code> (n = turns per metre). Outside, it is almost zero.</p><p>A solenoid behaves like a <b>bar magnet</b>.</p>',
      'A solenoid “funnels” the field lines of many loops into a straight, strong beam inside.'),
    G(GEN.wireB),
    G(GEN.solenoid),
    M('Field of a long straight wire varies with distance as:', ['1/r', '1/r²', 'r', 'constant'], 0),
    TF('The field inside a long solenoid is nearly uniform.', true),
    SUM(['∮B·dl = μ₀I_enc', 'Long wire: B = μ₀I/2πr', 'Solenoid: B = μ₀nI inside, like a bar magnet']),
  ], [['State Ampère’s circuital law.', '∮B·dl = μ₀ I_enclosed'], ['Field of a long straight wire?', 'B = μ₀I / (2πr)'], ['Field inside a long solenoid?', 'B = μ₀nI']]),

  L('Force on a moving charge', [
    HOOK('🌌', 'Why do the northern lights (aurora) appear near the poles?', 'Charged particles from the Sun are deflected by Earth’s magnetic field and spiral along field lines toward the poles.'),
    CARD('Lorentz force', '<div class="formula">F = q(E + v × B)</div><p>Magnetic part: |F| = qvB sinθ, perpendicular to both v and B. So it <b>does no work</b> and can’t change speed.</p><p>Zero if the charge is at rest or moves parallel to B.</p>'),
    POE('A charged particle moves in a uniform magnetic field. If you DOUBLE its speed, the time for one full circle will…', ['Double', 'Halve', 'Stay the same', 'Become four times'], 2, 'lorentz',
      'r = mv/qB doubles, but the particle is also twice as fast, so the period T = 2πm/qB is unchanged. This speed-independence is used in the cyclotron.', 'Change the speed and watch how long each lap takes.'),
    CARD('Circular & helical motion', '<p>v ⟂ B: circle of radius <code>r = mv/(qB)</code>, frequency <code>ν = qB/(2πm)</code>.</p><p>v at an angle to B: <b>helix</b> (circle + steady drift along B).</p>'),
    M('Magnetic force on a charge moving parallel to B:', ['qvB', 'Zero', 'Maximum', 'qE'], 1),
    M('A proton and an electron enter the same field with the same speed. Which circle is bigger?', ['Electron', 'Proton', 'Equal', 'Neither moves in a circle'], 1, 'r = mv/qB; the proton is ~1836 times heavier.'),
    TF('A magnetic field can increase the kinetic energy of a charge.', false),
    SUM(['F = q(E + v × B)', 'Magnetic force ⟂ v: no work, speed constant', 'r = mv/qB; T = 2πm/qB independent of speed']),
  ], [['Lorentz force formula?', 'F = q(E + v × B)'], ['Radius of circular path in a B field?', 'r = mv/(qB)'], ['Does a magnetic force do work?', 'No, it is always perpendicular to velocity']]),

  L('Force on conductors & parallel wires', [
    CARD('Force on a current-carrying wire', '<div class="formula">F = I (L × B),  |F| = BIL sinθ</div><p><b>Fleming’s left-hand rule</b>: Forefinger = Field, seCond finger = Current, thuMb = Motion (force). This is how motors work.</p>'),
    CARD('Two parallel wires', '<div class="formula">F/L = μ₀I₁I₂ / (2πd)</div><p>Currents in the <b>same direction attract</b>; opposite directions repel. (The opposite of charges!)</p><p><b>Definition of 1 ampere</b>: the current which, flowing in two infinitely long parallel wires 1 m apart in vacuum, produces a force of 2×10⁻⁷ N per metre between them.</p>'),
    WORK('Two long parallel wires 10 cm apart carry 5 A and 10 A in the same direction. Find force per metre.', [
      ['Use:', ['F/L = μ₀I₁I₂/2πd', 'F/L = μ₀I/2πd', 'F = BIL', 'F/L = kI₁I₂/d²'], 0],
      'F/L = 2×10⁻⁷ × 5 × 10 / 0.1',
      'F/L = <b>1×10⁻⁴ N/m</b>, attractive (same direction)']),
    M('Two parallel wires carry currents in opposite directions. They:', ['Attract', 'Repel', 'No force', 'Rotate'], 1),
    N('A 0.5 m wire carrying 4 A is perpendicular to a 0.2 T field. Force (N)?', 0.4, 'N', 'F = BIL = 0.2 × 4 × 0.5 = 0.4 N'),
    M('In Fleming’s left-hand rule, the thumb shows:', ['Field', 'Current', 'Force/motion', 'Voltage'], 2),
    SUM(['F = BIL sinθ (Fleming’s left-hand rule)', 'Parallel wires: F/L = μ₀I₁I₂/2πd; like currents attract', '1 A ↔ 2×10⁻⁷ N/m at 1 m separation']),
  ], [['Force on a current-carrying conductor?', 'F = BIL sinθ'], ['Force per unit length between parallel wires?', 'μ₀I₁I₂ / (2πd)'], ['Define 1 ampere.', 'Current giving 2×10⁻⁷ N/m between two long parallel wires 1 m apart in vacuum']]),

  L('Torque on a loop & the galvanometer', [
    CARD('Current loop as a magnetic dipole', '<p>A loop of N turns, area A, current I has magnetic moment</p><div class="formula">m = NIA</div><p>(direction by right-hand rule). In a uniform field: <b>net force zero</b>, torque <code>τ = m × B</code>, |τ| = NIAB sinθ.</p>'),
    CARD('Moving coil galvanometer', '<p>A coil in a <b>radial</b> field (so sinθ = 1) twists against a spring: NIAB = kφ → <b>φ ∝ I</b> (linear scale).</p><p><b>Current sensitivity</b> φ/I = NAB/k. Increase it with more turns, stronger field, bigger area or weaker spring.</p>'),
    LAB('galvanometer', 'Make an ammeter of range 5 A, then switch to a voltmeter of 5 V. Compare the extra resistances.'),
    CARD('Ammeter & voltmeter', '<p><b>Ammeter</b>: small <b>shunt</b> S in <b>parallel</b>: S = I<sub>g</sub>G/(I − I<sub>g</sub>). Low total resistance, connected in series.</p><p><b>Voltmeter</b>: large R in <b>series</b>: R = V/I<sub>g</sub> − G. High total resistance, connected in parallel.</p>'),
    M('To make an ammeter from a galvanometer, connect:', ['High R in series', 'Low R in parallel', 'High R in parallel', 'Low R in series'], 1),
    N('Coil: 100 turns, area 0.01 m², current 2 A, B = 0.5 T, plane parallel to B. Torque (N m)?', 1, 'N m', 'τ = NIAB = 100 × 2 × 0.01 × 0.5 = 1 N m'),
    M('Why is the magnetic field in a galvanometer made radial?', ['To increase resistance', 'So deflection ∝ current (linear scale)', 'To reduce weight', 'To make B zero'], 1),
    SUM(['Loop moment m = NIA; τ = m × B', 'Radial field → deflection ∝ current', 'Ammeter: shunt in parallel; voltmeter: big series R']),
  ], [['Magnetic moment of a current loop?', 'm = NIA'], ['Current sensitivity of a galvanometer?', 'φ/I = NAB/k'], ['Shunt for an ammeter of range I?', 'S = I_g G / (I − I_g)']]),
]),

CH('Magnetism & Matter', '🧭', '#A29BFE', [
  'Bar magnet; bar magnet as an equivalent solenoid (qualitative)', 'Magnetic field intensity due to a magnetic dipole along its axis and perpendicular to its axis (qualitative)',
  'Torque on a magnetic dipole in a uniform magnetic field (qualitative)', 'Magnetic field lines', 'Magnetic properties of materials: para-, dia- and ferromagnetic substances with examples', 'Effect of temperature on magnetic properties'], [
  L('Bar magnets & field lines', [
    HOOK('✂️', 'Cut a bar magnet in half. Do you get a lone N pole and a lone S pole?', 'No! You get two smaller magnets, each with N and S. Isolated magnetic poles (<b>monopoles</b>) have never been found.'),
    CARD('A bar magnet is like a solenoid', '<p>The field pattern of a bar magnet is exactly like that of a current-carrying solenoid. Both behave as <b>magnetic dipoles</b> with moment m (S → N inside the magnet).</p><p>Field of a dipole (far away): on the axis B = μ₀·2m/(4πr³); on the equator B = μ₀m/(4πr³), opposite to m. (Same 2:1 pattern as the electric dipole.)</p>'),
    CARD('Field lines & Gauss’s law for magnetism', '<p>Magnetic field lines form <b>closed loops</b>: outside N → S, inside S → N. They never cross.</p><div class="formula">∮B·dA = 0</div><p>Net magnetic flux through any closed surface is zero, because there are no monopoles.</p><p><b>Torque</b> in a uniform field: τ = m × B (it aligns like a compass), U = −m·B.</p>'),
    M('Magnetic field lines inside a bar magnet go from:', ['N to S', 'S to N', 'Don’t exist', 'Centre outwards'], 1),
    M('Net magnetic flux through a closed surface around a bar magnet:', ['Positive', 'Negative', 'Zero', 'Infinite'], 2),
    TF('A bar magnet and a solenoid carrying current produce similar field patterns.', true),
    SUM(['Bar magnet ≈ solenoid ≈ magnetic dipole', 'Field lines are closed loops; no monopoles', '∮B·dA = 0; torque τ = m × B']),
  ], [['Gauss’s law for magnetism?', 'Net magnetic flux through any closed surface is zero'], ['Inside a bar magnet, field lines run?', 'From S to N'], ['Torque on a magnetic dipole?', 'τ = m × B']]),

  L('Magnetic materials', [
    HOOK('🐸', 'Scientists have levitated a living frog in a strong magnetic field. How?', 'Water (and frogs) are weakly <b>diamagnetic</b>: they are pushed away from strong fields. A strong enough field can balance gravity!'),
    CARD('Three types', '<p><b>Diamagnetic</b> (Bi, Cu, water, N₂): χ small, <b>negative</b>; weakly repelled; move to weaker field. Superconductors are perfect diamagnets (Meissner effect).</p><p><b>Paramagnetic</b> (Al, Na, O₂, Ca): χ small, <b>positive</b>; weakly attracted.</p><p><b>Ferromagnetic</b> (Fe, Co, Ni, Gd): χ very large; strongly attracted; made of <b>domains</b> that align.</p><p>Relative permeability μ<sub>r</sub> = 1 + χ.</p>'),
    CARD('Effect of temperature', '<p><b>Paramagnets</b> obey <b>Curie’s law</b>: χ = C/T. Heat scrambles the aligned atomic magnets.</p><p><b>Ferromagnets</b> turn paramagnetic above the <b>Curie temperature</b> T<sub>c</sub> (iron ≈ 1043 K).</p><p><b>Diamagnetism</b> hardly depends on temperature.</p>',
      'A marching band (ferromagnet) breaks into a random crowd when it gets too hot and everyone starts dancing.'),
    P('Match each material with its type', [['Bismuth', 'Diamagnetic'], ['Aluminium', 'Paramagnetic'], ['Nickel', 'Ferromagnetic'], ['Superconductor', 'Perfect diamagnet']]),
    M('Susceptibility of a paramagnet as temperature rises:', ['Increases', 'Decreases', 'Same', 'Becomes negative'], 1),
    M('A diamagnetic rod hung between magnet poles will:', ['Align along the field', 'Align across the field', 'Not move', 'Spin'], 1, 'It moves away from the strong field region, setting itself perpendicular to the field.'),
    TF('Above the Curie temperature, iron is still ferromagnetic.', false),
    SUM(['Dia: χ < 0 (weak repulsion); para: χ > 0 small; ferro: χ huge', 'Curie’s law χ ∝ 1/T for paramagnets', 'Ferro → para above Curie temperature']),
  ], [['Sign of χ for a diamagnet?', 'Negative (small)'], ['State Curie’s law.', 'χ = C/T for paramagnets'], ['What happens to a ferromagnet above its Curie temperature?', 'It becomes paramagnetic']]),
]),

CH('Electromagnetic Induction', '🌀', '#FD79A8', [
  'Electromagnetic induction', 'Faraday’s laws, induced emf and current', 'Lenz’s law', 'Self induction', 'Mutual induction'], [
  L('Faraday’s experiments', [
    HOOK('🎸', 'An electric guitar has no microphone. How does a vibrating steel string make a sound signal?', 'The vibrating string changes the <b>magnetic flux</b> through a small coil (pickup). A changing flux induces a voltage: <b>electromagnetic induction</b>.'),
    CARD('Magnetic flux', '<div class="formula">Φ = B·A = BA cosθ</div><p>Unit weber (Wb = T m²). Flux changes if B, A, or the angle θ changes.</p>'),
    POE('A magnet is held perfectly still inside a coil. The galvanometer shows…', ['A steady large current', 'Zero', 'A current that keeps rising', 'A reversed current'], 1, 'induction',
      'Only a <b>changing</b> flux induces an emf. A stationary magnet, however strong, gives nothing. Move it faster and the needle swings more.', 'Set the speed to 0, then increase it. Watch the needle.'),
    CARD('Faraday’s law', '<div class="formula">ε = −N dΦ/dt</div><p>The induced emf equals the rate of change of flux linkage. Faster change → bigger emf. More turns → bigger emf.</p>'),
    N('Flux through a 50-turn coil changes from 0.2 Wb to 0.05 Wb in 0.5 s. Average emf (V)?', 15, 'V', 'ε = NΔΦ/Δt = 50 × 0.15 / 0.5 = 15 V'),
    M('Which does NOT change magnetic flux through a coil?', ['Rotating the coil', 'Moving a magnet', 'Changing current in a nearby coil', 'Holding a magnet still inside it'], 3),
    SUM(['Φ = BA cosθ (weber)', 'Induced emf only when flux changes', 'ε = −N dΦ/dt']),
  ], [['State Faraday’s law.', 'Induced emf = −N dΦ/dt'], ['Unit of magnetic flux?', 'Weber (T m²)'], ['Three ways to change flux?', 'Change B, change area, or change angle θ']]),

  L('Lenz’s law & motional emf', [
    CARD('Lenz’s law', '<p>The induced current flows in a direction that <b>opposes the change</b> in flux that produced it. That’s the minus sign in Faraday’s law.</p><p>Push a N pole in → the coil’s near face becomes N (repels). Pull it out → near face becomes S (attracts back).</p><p>It follows from <b>conservation of energy</b>: you must do work to make the current.</p>',
      'Like a stubborn friend who always resists whatever you try to change.'),
    CARD('Motional emf', '<p>A rod of length l moving with speed v ⟂ to B:</p><div class="formula">ε = Blv</div><p>The free charges in the rod feel qvB and pile up at the ends.</p>'),
    G(GEN.motional),
    M('Lenz’s law is a consequence of conservation of:', ['Charge', 'Momentum', 'Energy', 'Flux'], 2),
    M('A magnet’s S pole moves away from a coil. The near face of the coil becomes:', ['S', 'N', 'Neutral', 'Alternating'], 1, 'To attract the departing S pole back, the coil face becomes N.'),
    EXPL('A magnet falls through a copper tube much more slowly than through a plastic tube. Why?', 'The falling magnet changes the flux through the copper, inducing eddy currents. By Lenz’s law these currents create a field that opposes the magnet’s motion, slowing it. Plastic is an insulator, so no current and no braking.'),
    SUM(['Induced current opposes the change (Lenz)', 'Lenz’s law = energy conservation', 'Motional emf ε = Blv']),
  ], [['State Lenz’s law.', 'Induced current opposes the change in flux causing it'], ['Motional emf formula?', 'ε = Blv'], ['Lenz’s law follows from?', 'Conservation of energy']]),

  L('Self & mutual induction', [
    CARD('Self-induction', '<p>A changing current in a coil changes its own flux, inducing an emf that opposes the change:</p><div class="formula">ε = −L dI/dt</div><p>L = self-inductance (henry). Long solenoid: <code>L = μ₀n²Al</code>. Energy stored: <code>U = ½LI²</code>.</p>',
      'Inductance is “electrical inertia”: like mass resists change in velocity, L resists change in current.'),
    CARD('Mutual induction', '<p>A changing current in coil 1 induces emf in nearby coil 2:</p><div class="formula">ε₂ = −M dI₁/dt</div><p>Two coaxial solenoids: M = μ₀n₁n₂πr₁²l. M depends on the geometry and on how closely the coils are coupled. Transformers and wireless chargers use it.</p>'),
    N('Current in a 0.5 H coil drops from 4 A to 0 in 0.1 s. Average induced emf (V)?', 20, 'V', 'ε = L ΔI/Δt = 0.5 × 4 / 0.1 = 20 V'),
    G(GEN.inductorEnergy),
    M('SI unit of inductance:', ['Weber', 'Henry', 'Tesla', 'Farad'], 1),
    TF('Inserting a soft iron core into a coil increases its self-inductance.', true, 'L = μ_r μ₀n²Al; iron has large μ_r.'),
    SUM(['Self: ε = −L dI/dt; L = μ₀n²Al', 'Energy U = ½LI²', 'Mutual: ε₂ = −M dI₁/dt']),
  ], [['Self-inductance of a solenoid?', 'L = μ₀n²Al'], ['Energy stored in an inductor?', 'U = ½LI²'], ['Define mutual inductance.', 'ε₂ = −M dI₁/dt; flux in coil 2 per unit current in coil 1']]),
]),

CH('Alternating Current', '〰️', '#FDCB6E', [
  'Alternating currents; peak and RMS value of alternating current/voltage', 'Reactance and impedance', 'LCR series circuit (phasors only)', 'Resonance',
  'Power in AC circuits; power factor; wattless current', 'AC generator', 'Transformer'], [
  L('AC, peak & rms values', [
    HOOK('🔌', 'Your home supply is “220 V”. But the voltage actually swings up to about 311 V and down to −311 V. Why do we call it 220 V?', '220 V is the <b>rms</b> (root-mean-square) value: the steady DC voltage that would give the same heating. Peak = √2 × rms.'),
    CARD('Alternating current', '<div class="formula">v = V₀ sin ωt,  i = I₀ sin ωt</div><p>India: f = 50 Hz, ω = 2πf. The average over a full cycle is zero, so we use rms:</p><div class="formula">I<sub>rms</sub> = I₀/√2 ≈ 0.707 I₀</div>'),
    CARD('AC through a resistor', '<p>V and I are <b>in phase</b>. Power P = V<sub>rms</sub>I<sub>rms</sub> = I<sub>rms</sub>²R.</p><p>A <b>phasor</b> is a rotating arrow whose projection gives the instantaneous value; for R, the V and I phasors point the same way.</p>'),
    G(GEN.rms),
    N('Peak current is 10 A. RMS current (A)?', 7.07, 'A'),
    M('The average value of AC over one full cycle is:', ['I₀', 'I₀/√2', 'Zero', '2I₀/π'], 2),
    SUM(['v = V₀ sin ωt; f = 50 Hz in India', 'rms = peak/√2', 'Resistor: V and I in phase']),
  ], [['Relation between rms and peak?', 'I_rms = I₀/√2'], ['Peak voltage of 220 V rms mains?', '≈ 311 V'], ['Phase between V and I in a resistor?', 'In phase']]),

  L('Reactance: L and C', [
    CARD('Inductor', '<div class="formula">X<sub>L</sub> = ωL</div><p>Current <b>lags</b> voltage by 90°. X<sub>L</sub> grows with frequency (blocks high-frequency AC; passes DC).</p>'),
    CARD('Capacitor', '<div class="formula">X<sub>C</sub> = 1/(ωC)</div><p>Current <b>leads</b> voltage by 90°. X<sub>C</sub> falls with frequency (blocks DC; passes high-frequency AC).</p><p>Memory trick: <b>CIVIL</b>: in C, I leads V; V leads I in L.</p>'),
    G(GEN.xl),
    M('A capacitor in an AC circuit: current…', ['Lags V by 90°', 'Leads V by 90°', 'In phase', 'Lags by 180°'], 1),
    M('Which blocks DC but passes AC?', ['Inductor', 'Capacitor', 'Resistor', 'Wire'], 1),
    N('X_C of a 100 μF capacitor at 50 Hz (Ω)?', 31.8, 'Ω', 'X_C = 1/(2π × 50 × 10⁻⁴) = 31.8 Ω'),
    SUM(['X_L = ωL, current lags 90°', 'X_C = 1/ωC, current leads 90°', 'CIVIL']),
  ], [['Inductive reactance?', 'X_L = ωL'], ['Capacitive reactance?', 'X_C = 1/(ωC)'], ['Mnemonic for phase?', 'CIVIL: C: I leads V; L: V leads I']]),

  L('LCR circuits & resonance', [
    CARD('Impedance', '<p>In a series LCR circuit, add voltages as phasors:</p><div class="formula">Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²),  tan φ = (X<sub>L</sub> − X<sub>C</sub>)/R</div><p>I<sub>rms</sub> = V<sub>rms</sub>/Z.</p>'),
    POE('In a series LCR circuit, as you slowly increase the frequency from very low to very high, the current will…', ['Keep rising', 'Keep falling', 'Rise to a peak then fall', 'Stay constant'], 2, 'lcr',
      'At low f, X_C is huge; at high f, X_L is huge. In between, at <b>ω₀ = 1/√(LC)</b>, X_L = X_C, Z = R (minimum), and current peaks. That’s <b>resonance</b>, the principle of radio tuning.', 'Sweep the frequency slider and find the peak. Then increase R: what happens to the peak?'),
    CARD('Resonance & sharpness', '<p>At resonance: X<sub>L</sub> = X<sub>C</sub>, Z = R, φ = 0, I maximum.</p><div class="formula">ω₀ = 1/√(LC)</div><p>Quality factor Q = ω₀L/R. Smaller R → sharper peak. Radios use it to select one station.</p>'),
    G(GEN.resonance),
    N('R = 6 Ω, X_L = 12 Ω, X_C = 4 Ω. Impedance (Ω)?', 10, 'Ω', 'Z = √(36 + 64) = 10 Ω'),
    M('At resonance, impedance equals:', ['X_L', 'X_C', 'R', 'Zero'], 2),
    SUM(['Z = √(R² + (X_L − X_C)²)', 'Resonance at ω₀ = 1/√LC: Z = R, max current', 'Q = ω₀L/R: sharpness of tuning']),
  ], [['Impedance of series LCR?', 'Z = √(R² + (X_L − X_C)²)'], ['Resonant angular frequency?', 'ω₀ = 1/√(LC)'], ['Impedance at resonance?', 'Z = R (minimum)']]),

  L('Power & power factor', [
    CARD('Average power', '<div class="formula">P = V<sub>rms</sub> I<sub>rms</sub> cos φ</div><p><b>Power factor</b> cos φ = R/Z. Pure R: cos φ = 1. Pure L or C: φ = 90°, P = 0.</p>'),
    CARD('Wattless current', '<p>In a purely inductive or capacitive circuit, current flows but <b>no average power</b> is used. Such current is called <b>wattless current</b> (the component I sin φ).</p><p>Industries add capacitors to raise their power factor and cut losses in transmission lines.</p>'),
    N('V_rms = 220 V, I_rms = 5 A, power factor 0.8. Average power (W)?', 880, 'W', 'P = 220 × 5 × 0.8 = 880 W'),
    M('Power factor of a purely capacitive circuit:', ['1', '0', '0.5', '−1'], 1),
    TF('A choke coil (pure inductor) used to control current wastes a lot of power as heat.', false, 'Ideal inductor: cos φ = 0, so it controls current with almost no power loss. That’s why chokes are used in tube lights.'),
    SUM(['P = V_rms I_rms cos φ', 'cos φ = R/Z', 'Pure L/C: wattless current, zero average power']),
  ], [['Average power in AC?', 'P = V_rms I_rms cos φ'], ['Power factor?', 'cos φ = R/Z'], ['What is wattless current?', 'Current with zero average power (φ = 90°)']]),

  L('AC generator & transformer', [
    CARD('AC generator', '<p>A coil rotates in a magnetic field; the flux through it changes continuously.</p><div class="formula">ε = NBAω sin ωt</div><p>Peak emf ε₀ = NBAω. Slip rings and brushes take the current out.</p>'),
    LAB('acgen', 'Double the rotation speed. What happens to the peak emf and the frequency?'),
    CARD('Transformer', '<p>Two coils on a soft-iron core, working by <b>mutual induction</b> (so AC only).</p><div class="formula">V<sub>s</sub>/V<sub>p</sub> = N<sub>s</sub>/N<sub>p</sub> = I<sub>p</sub>/I<sub>s</sub></div><p>Step-up: N<sub>s</sub> > N<sub>p</sub>. Losses: flux leakage, copper (I²R) loss, eddy currents (laminated core), hysteresis (soft iron).</p><p>Power is transmitted at high voltage so current, and thus I²R loss, is small.</p>'),
    LAB('transformer', 'Make a step-down transformer from 220 V to about 11 V.'),
    G(GEN.transformer),
    M('Transformer cores are laminated to reduce:', ['Copper loss', 'Eddy current loss', 'Hysteresis', 'Flux leakage'], 1),
    M('Why is electric power transmitted at very high voltage?', ['It travels faster', 'Lower current means less I²R loss', 'It is safer', 'Wires are cheaper'], 1),
    SUM(['Generator: ε = NBAω sin ωt', 'Transformer: Vs/Vp = Ns/Np = Ip/Is', 'High-voltage transmission cuts I²R loss']),
  ], [['Emf of an AC generator?', 'ε = NBAω sin ωt'], ['Transformer equation?', 'Vs/Vp = Ns/Np = Ip/Is'], ['Name four transformer losses.', 'Flux leakage, copper loss, eddy currents, hysteresis']]),
]),

CH('Electromagnetic Waves', '📡', '#00CEC9', [
  'Basic idea of displacement current', 'Electromagnetic waves and their characteristics (qualitative ideas only)', 'Transverse nature of electromagnetic waves',
  'Electromagnetic spectrum (radio waves, microwaves, infrared, visible, ultraviolet, X-rays, gamma rays)', 'Elementary facts about the uses of EM waves'], [
  L('Displacement current & EM waves', [
    HOOK('⚡', 'Current flows into a capacitor, but no charge crosses the gap. Is there a magnetic field in the gap?', 'Yes! Maxwell realised that a <b>changing electric field</b> acts like a current (the <b>displacement current</b>) and also produces a magnetic field.'),
    CARD('Displacement current', '<div class="formula">I<sub>d</sub> = ε₀ dΦ<sub>E</sub>/dt</div><p>Ampère–Maxwell law: ∮B·dl = μ₀(I<sub>c</sub> + I<sub>d</sub>). Now a changing E makes B, and (Faraday) a changing B makes E. They sustain each other → a travelling <b>electromagnetic wave</b>.</p>'),
    CARD('Characteristics', '<p>• Produced by <b>accelerated charges</b>.<br>• E and B oscillate ⟂ to each other and to the direction of travel: <b>transverse</b>.<br>• E₀/B₀ = c.<br>• Need no medium.<br>• Speed in vacuum <code>c = 1/√(μ₀ε₀) = 3×10⁸ m/s</code>.<br>• Carry energy and momentum (radiation pressure).</p>',
      'Like two dancers pushing each other forward in turns: changing E creates B, changing B creates E.'),
    G(GEN.emB0),
    M('EM waves are produced by:', ['Charges at rest', 'Charges moving at constant velocity', 'Accelerated charges', 'Neutrons'], 2),
    M('In an EM wave, E and B are:', ['Parallel', 'Perpendicular to each other and to the direction of travel', 'Along the direction of travel', 'Random'], 1),
    TF('The displacement current was needed to make Ampère’s law consistent for a charging capacitor.', true),
    SUM(['I_d = ε₀ dΦ_E/dt', 'EM waves: transverse, E ⟂ B ⟂ v, E₀/B₀ = c', 'c = 1/√(μ₀ε₀); no medium needed']),
  ], [['Displacement current formula?', 'I_d = ε₀ dΦ_E/dt'], ['Speed of EM waves in vacuum?', 'c = 1/√(μ₀ε₀) = 3 × 10⁸ m/s'], ['Source of EM waves?', 'Accelerated charges']]),

  L('The electromagnetic spectrum', [
    LAB('emspec', 'Slide from γ-rays to radio waves. Note how frequency and use change.'),
    CARD('The spectrum (increasing frequency)', '<p><b>Radio</b> (&gt; 0.1 m): broadcasting · <b>Microwaves</b> (0.1 m–1 mm): radar, ovens, phones · <b>Infrared</b> (1 mm–700 nm): heat, remotes, night vision, physiotherapy · <b>Visible</b> (700–400 nm): sight · <b>Ultraviolet</b> (400–1 nm): sterilising, LASIK; ozone absorbs most · <b>X-rays</b> (1–10⁻³ nm): medical imaging · <b>γ-rays</b> (&lt; 10⁻³ nm): nuclear origin, cancer therapy.</p>'),
    O('Arrange in order of INCREASING frequency', ['Radio waves', 'Microwaves', 'Infrared', 'Visible light', 'Ultraviolet', 'X-rays']),
    P('Match each wave with a use', [['Microwaves', 'Radar & ovens'], ['Infrared', 'TV remote'], ['X-rays', 'Bone fractures'], ['UV', 'Killing germs in water purifiers']]),
    M('Which is absorbed by the ozone layer?', ['Infrared', 'Visible', 'Ultraviolet', 'Radio'], 2),
    N('A microwave oven uses 2.45 GHz. Wavelength in cm?', 12.2, 'cm', 'λ = 3×10⁸ / 2.45×10⁹ = 0.122 m'),
    SUM(['Radio < micro < IR < visible < UV < X < γ (frequency)', 'All travel at c in vacuum', 'Know one use of each band']),
  ], [['Order EM waves by frequency.', 'Radio, microwave, IR, visible, UV, X-ray, γ-ray'], ['Use of microwaves?', 'Radar, microwave ovens, mobile communication'], ['Which EM waves are produced by nuclei?', 'γ-rays']]),
]),

CH('Ray Optics & Optical Instruments', '🔍', '#74B9FF', [
  'Reflection of light, spherical mirrors, mirror formula', 'Refraction of light at a plane surface', 'Total internal reflection and optical fibres',
  'Refraction at spherical surfaces; lenses; thin lens formula; lens maker’s formula', 'Magnification; power of a lens; combination of thin lenses in contact', 'Refraction of light through a prism',
  'Optical instruments: microscope and astronomical telescope (reflecting and refracting) and their magnifying powers'], [
  L('Spherical mirrors', [
    HOOK('🥄', 'Look into a shiny spoon: your face is upside down in the inside and upright on the back. Why?', 'The inside is a <b>concave</b> mirror (forms real, inverted images of distant objects). The back is <b>convex</b> (always virtual, upright, smaller).'),
    CARD('Mirror basics', '<p>Focal length f = R/2. Sign convention: measure from the pole; distances along incident light are +, against are − (object distances are usually −).</p><div class="formula">1/v + 1/u = 1/f,   m = −v/u</div><p>Concave: f negative. Convex: f positive.</p>'),
    WORK('Object 30 cm in front of a concave mirror, f = 10 cm. Find the image.', [
      'u = −30 cm, f = −10 cm',
      ['1/v = ?', ['1/f − 1/u = −1/10 + 1/30', '1/f + 1/u', '1/u − 1/f', 'f − u'], 0],
      '1/v = −3/30 + 1/30 = −2/30 → v = −15 cm',
      'm = −v/u = −(−15)/(−30) = −0.5 → <b>real, inverted, half size, 15 cm in front</b>']),
    G(GEN.mirror),
    M('Rear-view mirrors in vehicles are convex because they:', ['Magnify', 'Give a wider field of view', 'Form real images', 'Are cheaper'], 1),
    N('Radius of curvature 40 cm. Focal length magnitude (cm)?', 20, 'cm'),
    SUM(['f = R/2', '1/v + 1/u = 1/f; m = −v/u', 'Convex mirror: always virtual, erect, diminished']),
  ], [['Mirror formula?', '1/v + 1/u = 1/f'], ['Relation between f and R?', 'f = R/2'], ['Magnification for a mirror?', 'm = −v/u']]),

  L('Refraction & total internal reflection', [
    HOOK('💎', 'Why does a diamond sparkle so much more than glass cut in the same shape?', 'Diamond has a very high refractive index (2.42), so its <b>critical angle</b> is small (~24°). Light bounces around inside by <b>total internal reflection</b> before escaping.'),
    CARD('Refraction', '<p>Refractive index n = c/v. Snell’s law: <code>n₁ sin i = n₂ sin r</code>. Entering a denser medium, light bends <b>toward</b> the normal.</p><p>Apparent depth: <code>real depth / n</code>. That’s why a pool looks shallower than it is.</p>'),
    POE('Light inside glass hits the glass-air surface. As you increase the angle, eventually…', ['Light bends more into air forever', 'All light reflects back inside', 'Light stops', 'Light changes colour'], 1, 'refraction',
      'Beyond the <b>critical angle</b> C (sin C = 1/n), no refracted ray exists: <b>total internal reflection</b>. Needs light going denser → rarer.', 'Slowly increase the angle until the ray no longer escapes.'),
    CARD('Optical fibres & more', '<p><b>Optical fibres</b>: a glass core with a lower-n cladding; light zig-zags by TIR over kilometres with little loss. Used in internet cables and endoscopes.</p><p>Also: mirages, sparkling diamonds, totally reflecting prisms in binoculars.</p>'),
    N('Critical angle (°) of glass with n = 2?', 30, '°', 'sin C = 1/2 → C = 30°'),
    N('A tank looks 6 cm deep from above. Water n = 4/3. Real depth (cm)?', 8, 'cm'),
    M('Conditions for TIR:', ['Rarer → denser, i > C', 'Denser → rarer, i > C', 'Denser → rarer, i < C', 'Any medium, any angle'], 1),
    SUM(['n = c/v; n₁ sin i = n₂ sin r', 'Apparent depth = real/n', 'TIR: denser → rarer and i > C, sin C = 1/n']),
  ], [['Snell’s law?', 'n₁ sin i = n₂ sin r'], ['Critical angle formula?', 'sin C = 1/n'], ['Principle of optical fibres?', 'Total internal reflection']]),

  L('Lenses', [
    CARD('Refraction at a spherical surface', '<div class="formula">n₂/v − n₁/u = (n₂ − n₁)/R</div><p>Apply it to both faces of a thin lens to get the <b>lens maker’s formula</b>:</p><div class="formula">1/f = (n − 1)(1/R₁ − 1/R₂)</div>'),
    CARD('Thin lens formula', '<div class="formula">1/v − 1/u = 1/f,   m = v/u</div><p>Convex (converging): f +. Concave (diverging): f −.</p><p><b>Power</b> P = 1/f (f in metres), unit dioptre (D). Lenses in contact: <code>P = P₁ + P₂</code>, 1/f = 1/f₁ + 1/f₂.</p>'),
    POE('An object is moved INSIDE the focal length of a convex lens. The image will be…', ['Real and inverted', 'Virtual, upright and magnified', 'At infinity', 'No image forms'], 1, 'lens',
      'With u < f, the rays diverge after the lens; extended backwards they meet on the object’s side: a <b>virtual, erect, magnified</b> image. That’s a magnifying glass!', 'Move the object from 30 cm to 5 cm (inside F).'),
    G(GEN.lens),
    G(GEN.lensPower),
    M('A convex lens (n = 1.5) is placed in water (n = 1.33). Its focal length:', ['Decreases', 'Increases', 'Same', 'Becomes negative'], 1, '(n_lens/n_medium − 1) gets smaller, so f increases.'),
    N('Lenses of f = +20 cm and −40 cm are in contact. Net power (D)?', 2.5, 'D', 'P = 5 − 2.5 = 2.5 D'),
    SUM(['1/v − 1/u = 1/f; m = v/u', 'Lens maker: 1/f = (n − 1)(1/R₁ − 1/R₂)', 'P = 1/f (dioptre); in contact P = P₁ + P₂']),
  ], [['Thin lens formula?', '1/v − 1/u = 1/f'], ['Lens maker’s formula?', '1/f = (n − 1)(1/R₁ − 1/R₂)'], ['Power of lenses in contact?', 'P = P₁ + P₂']]),

  L('Prism', [
    CARD('Refraction through a prism', '<p>For a prism of angle A: r₁ + r₂ = A and deviation δ = i + e − A.</p><p>At <b>minimum deviation</b> δ<sub>m</sub>, the ray passes symmetrically (i = e, r₁ = r₂ = A/2):</p><div class="formula">n = sin[(A + δ<sub>m</sub>)/2] / sin(A/2)</div><p>Thin prism: δ ≈ (n − 1)A.</p>'),
    LAB('prism', 'Change the angle of incidence. Which colour deviates most?'),
    M('Which colour deviates most in a glass prism?', ['Red', 'Yellow', 'Green', 'Violet'], 3, 'n is largest for violet (shortest wavelength).'),
    N('Thin prism: A = 5°, n = 1.5. Deviation (°)?', 2.5, '°', 'δ = (n − 1)A = 0.5 × 5'),
    TF('At minimum deviation, the ray inside the prism is parallel to its base (for an isosceles prism).', true),
    SUM(['r₁ + r₂ = A; δ = i + e − A', 'n = sin((A + δm)/2)/sin(A/2)', 'Dispersion: violet deviates most']),
  ], [['Prism formula at minimum deviation?', 'n = sin[(A + δm)/2] / sin(A/2)'], ['Deviation by a thin prism?', 'δ = (n − 1)A'], ['Which colour has the highest n in glass?', 'Violet']]),

  L('Microscopes & telescopes', [
    CARD('Compound microscope', '<p>Two short-focus convex lenses. The objective makes a real, magnified image; the eyepiece acts as a magnifier.</p><div class="formula">m ≈ (L/f<sub>o</sub>)(D/f<sub>e</sub>)</div><p>(image at near point D = 25 cm; L = tube length). Simple microscope: m = 1 + D/f.</p>'),
    CARD('Astronomical telescope', '<p><b>Refracting</b>: long-focus objective, short-focus eyepiece. Normal adjustment (final image at infinity):</p><div class="formula">m = f<sub>o</sub>/f<sub>e</sub>,  L = f<sub>o</sub> + f<sub>e</sub></div><p><b>Reflecting</b> (Cassegrain): a concave mirror objective: no chromatic aberration, easier to support, larger aperture → more light & better resolution.</p>'),
    LAB('telescope', 'Make a telescope with magnifying power 50.'),
    N('Telescope f_o = 150 cm, f_e = 5 cm. Magnifying power (normal adjustment)?', 30, ''),
    M('Large research telescopes are reflecting because mirrors:', ['Are lighter and have no chromatic aberration', 'Magnify more', 'Are cheaper to paint', 'Produce virtual images'], 0),
    M('For high magnification, a telescope needs:', ['Short f_o, long f_e', 'Long f_o, short f_e', 'Equal focal lengths', 'Any'], 1),
    SUM(['Microscope m ≈ (L/fo)(D/fe)', 'Telescope m = fo/fe, length fo + fe', 'Reflecting telescopes: no chromatic aberration, bigger apertures']),
  ], [['Magnifying power of a telescope (normal adjustment)?', 'm = f_o/f_e'], ['Magnification of a simple microscope (image at D)?', 'm = 1 + D/f'], ['Two advantages of reflecting telescopes?', 'No chromatic aberration; large mirrors are easier to support (more light, better resolution)']]),
]),

CH('Wave Optics', '🌈', '#E84393', [
  'Wave front and Huygens’ principle', 'Reflection and refraction of plane waves at a plane surface using wave fronts', 'Proof of laws of reflection and refraction using Huygens’ principle',
  'Interference; Young’s double slit experiment and expression for fringe width', 'Coherent sources and sustained interference of light', 'Diffraction due to a single slit; width of central maximum (qualitative)'], [
  L('Wavefronts & Huygens’ principle', [
    CARD('Wavefronts', '<p>A <b>wavefront</b> joins points vibrating in the same phase. Rays are perpendicular to wavefronts.</p><p>Point source → spherical wavefronts. Far away → plane wavefronts.</p>'),
    CARD('Huygens’ principle', '<p>Every point on a wavefront acts as a source of <b>secondary wavelets</b>. The new wavefront is the common tangent (envelope) to these wavelets after time t.</p>',
      'Like ripples from many pebbles dropped along a line: together they form a new straight ripple.'),
    LAB('huygens', 'Increase the refractive index of the lower medium. Watch the wavefronts squeeze together and turn.'),
    CARD('Proving reflection & refraction', '<p><b>Refraction</b>: while one end of the wavefront travels BC = v₁t in medium 1, the other travels AE = v₂t in medium 2. Geometry gives</p><div class="formula">sin i / sin r = v₁/v₂ = n₂/n₁</div><p>That’s Snell’s law. Frequency stays the same; wavelength shrinks: λ₂ = λ₁v₂/v₁.</p><p><b>Reflection</b>: same speed both ways, so the triangles are congruent → i = r.</p>'),
    M('According to Huygens, the new wavefront is:', ['The first wavelet', 'The envelope of secondary wavelets', 'A ray', 'A straight line always'], 1),
    TF('When light enters glass, its frequency changes.', false, 'Frequency is set by the source; speed and wavelength change.'),
    M('Wavefront from a distant star reaching Earth is:', ['Spherical', 'Cylindrical', 'Plane', 'Irregular'], 2),
    SUM(['Wavefront: surface of equal phase; rays ⟂ wavefronts', 'Huygens: secondary wavelets, envelope = new wavefront', 'Gives sin i/sin r = v₁/v₂ and i = r']),
  ], [['State Huygens’ principle.', 'Each point on a wavefront is a source of secondary wavelets; their envelope is the new wavefront'], ['What changes when light enters a denser medium?', 'Speed and wavelength decrease; frequency stays the same'], ['Shape of wavefront from a point source?', 'Spherical']]),

  L('Interference & Young’s experiment', [
    HOOK('🫧', 'Why do soap bubbles and oil films on roads show rainbow colours?', 'Light reflected from the top and bottom surfaces of the thin film <b>interferes</b>: some colours add up, others cancel.'),
    CARD('Coherent sources & interference', '<p>Two waves overlapping add up (superposition). For a <b>steady (sustained)</b> pattern the sources must be <b>coherent</b>: same frequency and a constant phase difference. Two separate bulbs are not coherent.</p><p><b>Constructive</b> (bright): path difference = nλ. <b>Destructive</b> (dark): (n + ½)λ.</p>'),
    POE('In Young’s double slit, you move the two slits CLOSER together. The fringes will become…', ['Narrower', 'Wider', 'Unchanged', 'Disappear'], 1, 'ydse',
      'Fringe width β = λD/d. Smaller d → wider fringes. Longer λ (red) → wider fringes too.', 'Reduce the slit separation d and watch the pattern.'),
    CARD('Fringe width', '<div class="formula">β = λD / d</div><p>Bright fringes at y = nλD/d. All fringes have equal width. Young made coherent sources by splitting light from one slit into two.</p>'),
    G(GEN.fringe),
    M('Interference requires sources that are:', ['Very bright', 'Coherent', 'Of different colours', 'Far apart'], 1),
    M('In YDSE, replacing green light with red light makes fringes:', ['Narrower', 'Wider', 'Same', 'Vanish'], 1),
    SUM(['Coherent sources: constant phase difference', 'Bright: nλ; dark: (n + ½)λ', 'β = λD/d']),
  ], [['Fringe width in YDSE?', 'β = λD/d'], ['Condition for constructive interference?', 'Path difference = nλ'], ['What are coherent sources?', 'Sources with the same frequency and a constant phase difference']]),

  L('Diffraction', [
    CARD('Single-slit diffraction', '<p>Light bends around edges and spreads after passing a narrow slit of width a. On a screen you see a broad, bright <b>central maximum</b> with weaker side fringes.</p><div class="formula">First minimum: a sin θ = λ</div><p>Width of central maximum = <b>2λD/a</b>: narrower slit → wider spread.</p>',
      'You can hear someone around a corner (sound diffracts a lot), but not see them: light’s wavelength is tiny compared with the doorway.'),
    CARD('Interference vs diffraction', '<p>Interference: two (or more) separate coherent sources, fringes of equal width and intensity.</p><p>Diffraction: wavelets from different parts of the <b>same</b> wavefront; central maximum twice as wide, side maxima fade quickly.</p>'),
    M('Making the slit narrower makes the central maximum:', ['Narrower', 'Wider', 'Same', 'Disappear'], 1),
    N('Slit width 0.2 mm, λ = 600 nm, screen at 1 m. Width of central maximum (mm)?', 6, 'mm', '2λD/a = 2 × 600×10⁻⁹ × 1 / 0.2×10⁻³ = 6 mm'),
    TF('Diffraction is noticeable only when the obstacle size is comparable to the wavelength.', true),
    SUM(['First minimum: a sin θ = λ', 'Central max width = 2λD/a', 'Diffraction: wavelets of the same wavefront']),
  ], [['Condition for the first minimum (single slit)?', 'a sin θ = λ'], ['Width of the central maximum?', '2λD/a'], ['One difference between interference and diffraction?', 'Interference fringes are equal in width; diffraction has a wide central maximum and fading side bands']]),
]),

CH('Dual Nature of Radiation & Matter', '🌗', '#55EFC4', [
  'Dual nature of radiation', 'Photoelectric effect; Hertz’s and Lenard’s observations', 'Einstein’s photoelectric equation: particle nature of light',
  'Experimental study of photoelectric effect', 'Matter waves: wave nature of particles; de Broglie relation'], [
  L('The photoelectric effect', [
    HOOK('☀️', 'Shine very bright red light on zinc: nothing happens. Shine dim ultraviolet: electrons pop out instantly! How?', 'Light comes in packets called <b>photons</b>. What matters is the energy of <b>each</b> photon (set by frequency), not how many there are.'),
    CARD('Hertz & Lenard', '<p><b>Hertz</b> (1887) noticed sparks jumped more easily when UV light fell on the electrodes. <b>Lenard</b> showed that UV makes a metal emit electrons (photoelectrons).</p>'),
    POE('You make the light MUCH brighter but keep its frequency below threshold. Electrons will…', ['Be emitted with more energy', 'Be emitted in larger numbers', 'Not be emitted at all', 'Be emitted after a delay'], 2, 'photo',
      'Below the <b>threshold frequency</b>, no photon has enough energy to free an electron. Brightness only adds more such photons. Classical wave theory could not explain this!', 'Choose copper, set λ = 400 nm, and turn intensity to max. Then lower λ.'),
    CARD('Experimental findings', '<p>1. Photocurrent ∝ <b>intensity</b>.<br>2. Max KE (stopping potential V₀) depends on <b>frequency</b>, not intensity.<br>3. There is a <b>threshold frequency</b> ν₀ for each metal.<br>4. Emission is <b>instantaneous</b> (no time lag).</p><p>Stopping potential: the reverse voltage that stops even the fastest electrons: eV₀ = K<sub>max</sub>. Saturation current rises with intensity.</p>'),
    M('Stopping potential increases if we increase:', ['Intensity', 'Frequency', 'Exposure time', 'Area of plate'], 1),
    M('Photocurrent (above threshold) increases with:', ['Frequency', 'Intensity', 'Work function', 'Wavelength'], 1),
    TF('There is a measurable time delay between light falling and electron emission.', false),
    SUM(['Current ∝ intensity', 'K_max (and V₀) depends on frequency', 'Threshold frequency; instantaneous emission', 'Wave theory fails; photons explain it']),
  ], [['Effect of intensity on photocurrent?', 'Photocurrent increases with intensity'], ['What decides the max KE of photoelectrons?', 'Frequency of light (and the metal’s work function)'], ['What is stopping potential?', 'Reverse potential that just stops the most energetic photoelectrons: eV₀ = K_max']]),

  L('Einstein’s equation & photons', [
    CARD('Photons', '<p>Light is made of photons with energy <code>E = hν = hc/λ</code> and momentum <code>p = h/λ</code>. h = 6.63×10⁻³⁴ J s. Handy: <b>E(eV) = 1240/λ(nm)</b>.</p><p>Light shows <b>dual nature</b>: wave (interference) and particle (photoelectric effect).</p>'),
    CARD('Einstein’s photoelectric equation', '<div class="formula">K<sub>max</sub> = hν − φ₀ = eV₀</div><p>φ₀ = hν₀ = <b>work function</b> (minimum energy to free an electron). One photon gives all its energy to one electron.</p><p>Graph of V₀ vs ν is a straight line with slope h/e.</p>'),
    WORK('Light of 300 nm falls on sodium (φ₀ = 2.75 eV). Find K_max and V₀.', [
      ['Photon energy:', ['1240/300 = 4.13 eV', '300/1240 eV', '1240 × 300 eV', '2.75 eV'], 0],
      'K_max = 4.13 − 2.75 = 1.38 eV',
      ['Stopping potential:', ['1.38 V', '4.13 V', '2.75 V', '0 V'], 0]]),
    G(GEN.photo),
    N('Threshold wavelength (nm) of a metal with φ₀ = 2.48 eV?', 500, 'nm', 'λ₀ = 1240/2.48 = 500 nm'),
    M('Slope of the V₀ vs ν graph equals:', ['h', 'h/e', 'e/h', 'φ₀'], 1),
    SUM(['E = hν; E(eV) = 1240/λ(nm)', 'K_max = hν − φ₀ = eV₀', 'Light has dual (wave + particle) nature']),
  ], [['Einstein’s photoelectric equation?', 'K_max = hν − φ₀'], ['Photon energy in eV from λ in nm?', 'E = 1240/λ'], ['Define work function.', 'Minimum energy needed to free an electron from the metal surface']]),

  L('Matter waves', [
    HOOK('🏏', 'If electrons behave like waves, does a cricket ball also have a wavelength?', 'Yes, λ = h/mv, but it is about 10⁻³⁴ m, far too tiny to ever notice. For an electron it’s about the size of an atom, so its wave nature shows up.'),
    CARD('de Broglie relation', '<div class="formula">λ = h / p = h / mv</div><p>In terms of kinetic energy: λ = h/√(2mK). Electron accelerated through V volts: <b>λ = 1.227/√V nm</b>.</p><p>Electron microscopes use the tiny wavelength of electrons to see much finer detail than light allows.</p>'),
    LAB('debroglie', 'Compare the wavelength of an electron, a proton and a cricket ball at the same speed.'),
    G(GEN.deBroglie),
    M('An electron and proton have the same kinetic energy. Longer wavelength:', ['Proton', 'Electron', 'Equal', 'Neither'], 1),
    M('Same momentum. Wavelengths are:', ['Electron’s longer', 'Proton’s longer', 'Equal', 'Zero'], 2),
    SUM(['λ = h/p = h/mv = h/√(2mK)', 'Electron through V: λ = 1.227/√V nm', 'Matter waves matter only for tiny particles']),
  ], [['de Broglie relation?', 'λ = h/p = h/mv'], ['Wavelength of electron accelerated through V volts?', 'λ = 1.227/√V nm'], ['λ in terms of kinetic energy?', 'λ = h/√(2mK)']]),
]),

CH('Atoms', '⚛️', '#FAB1A0', [
  'Alpha-particle scattering experiment', 'Rutherford’s model of atom', 'Bohr model of hydrogen atom', 'Expression for radius of nth possible orbit, velocity and energy of electron in nth orbit',
  'Hydrogen line spectra (qualitative treatment)'], [
  L('Rutherford’s nuclear atom', [
    HOOK('🎯', 'Rutherford fired α-particles at thin gold foil. A few bounced straight back. He said it was like firing a cannon shell at tissue paper and having it bounce back! What did it mean?', 'All the positive charge and almost all the mass must be packed into a tiny, dense <b>nucleus</b>.'),
    CARD('Geiger–Marsden experiment', '<p>Most α-particles passed straight through → the atom is mostly <b>empty space</b>. About 1 in 8000 deflected by more than 90° → a tiny, heavy, positive <b>nucleus</b> (~10⁻¹⁵ m, vs atom ~10⁻¹⁰ m).</p><p><b>Impact parameter</b>: perpendicular distance of the α’s initial path from the nucleus. Small → large deflection. Closest approach (head-on): r₀ = k(2e)(Ze)/K.</p>'),
    CARD('Rutherford’s model & its flaw', '<p>Electrons orbit the nucleus like planets. But an orbiting electron is accelerating, so by classical physics it should <b>radiate energy and spiral into the nucleus</b>, and emit a continuous spectrum. Atoms are stable and give line spectra, so the model is incomplete.</p>'),
    M('Most α-particles passing undeflected shows:', ['Atom is solid', 'Atom is mostly empty space', 'Electrons are heavy', 'Nucleus is negative'], 1),
    M('For a head-on collision, the impact parameter is:', ['Maximum', 'Zero', 'Equal to atomic radius', 'Infinite'], 1),
    TF('Rutherford’s model explains the line spectrum of hydrogen.', false),
    SUM(['Most α pass: empty space; few bounce: tiny dense nucleus', 'Nucleus ~10⁻¹⁵ m, atom ~10⁻¹⁰ m', 'Flaw: orbiting electron should radiate and collapse']),
  ], [['Conclusion from α scattering?', 'Mass and positive charge are concentrated in a tiny nucleus; atom is mostly empty'], ['What is impact parameter?', 'Perpendicular distance of the α-particle’s initial path from the nucleus'], ['Main drawback of Rutherford’s model?', 'Cannot explain atomic stability or line spectra']]),

  L('Bohr’s model', [
    CARD('Bohr’s postulates', '<p>1. Electrons move in certain <b>stationary orbits</b> without radiating.<br>2. Allowed orbits have angular momentum <code>mvr = nh/2π</code>.<br>3. Light is emitted/absorbed only on jumping between orbits: <code>hν = E<sub>i</sub> − E<sub>f</sub></code>.</p>',
      'Like a staircase: the electron can stand on steps, not between them.'),
    CARD('Results for hydrogen', '<div class="formula">r<sub>n</sub> = 0.529 n² Å,  v<sub>n</sub> ∝ 1/n,  E<sub>n</sub> = −13.6/n² eV</div><p>v₁ ≈ 2.2×10⁶ m/s (= c/137). Negative energy means the electron is bound. Ionisation energy from n = 1: 13.6 eV.</p><p>KE = −E, PE = 2E.</p>'),
    G(GEN.hydrogen),
    N('Radius of the n = 3 orbit (Å)?', 4.76, 'Å', '0.529 × 9 = 4.76 Å'),
    M('As n increases, the electron’s speed:', ['Increases', 'Decreases', 'Same', 'Becomes c'], 1),
    N('Energy (eV) needed to remove an electron from hydrogen’s n = 2 level?', 3.4, 'eV'),
    SUM(['mvr = nh/2π (quantised angular momentum)', 'rₙ = 0.529n² Å; Eₙ = −13.6/n² eV', 'hν = Eᵢ − E_f']),
  ], [['Bohr’s quantisation condition?', 'mvr = nh/2π'], ['Energy of nth level of hydrogen?', 'Eₙ = −13.6/n² eV'], ['Radius of nth Bohr orbit?', 'rₙ = 0.529 n² Å']]),

  L('Hydrogen spectrum', [
    POE('An electron in hydrogen falls from n = 3 to n = 2. The light emitted is…', ['Ultraviolet', 'Visible red', 'Infrared', 'X-ray'], 1, 'bohr',
      'E = 13.6(1/4 − 1/9) = 1.89 eV → λ ≈ 656 nm, red. Jumps to n = 2 form the visible <b>Balmer series</b>.', 'Set nᵢ = 3, n_f = 2. Then try other jumps.'),
    CARD('Spectral series', '<div class="formula">1/λ = R(1/n<sub>f</sub>² − 1/n<sub>i</sub>²), R = 1.097×10⁷ m⁻¹</div><p><b>Lyman</b> (→1) UV · <b>Balmer</b> (→2) visible · <b>Paschen</b> (→3) IR · <b>Brackett</b> (→4) and <b>Pfund</b> (→5) IR.</p><p>Hot gas → <b>emission</b> lines; cool gas in front of white light → dark <b>absorption</b> lines at the same wavelengths.</p>'),
    P('Match the series with its region', [['Lyman', 'Ultraviolet'], ['Balmer', 'Visible'], ['Paschen', 'Infrared']]),
    M('Shortest wavelength in the Lyman series is for the jump:', ['2 → 1', '∞ → 1', '3 → 1', '∞ → 2'], 1),
    SUM(['1/λ = R(1/n_f² − 1/n_i²)', 'Lyman UV, Balmer visible, Paschen IR', 'Each element has its own line “fingerprint”']),
  ], [['Rydberg formula?', '1/λ = R(1/n_f² − 1/n_i²)'], ['Which series is visible?', 'Balmer (transitions to n = 2)'], ['Lyman series ends on which level?', 'n = 1 (ultraviolet)']]),
]),

CH('Nuclei', '☢️', '#636E72', [
  'Composition and size of nucleus', 'Nuclear force', 'Mass-energy relation, mass defect', 'Binding energy per nucleon and its variation with mass number', 'Nuclear fission', 'Nuclear fusion'], [
  L('Inside the nucleus', [
    CARD('Composition & size', '<p>Nucleus = Z protons + N neutrons; mass number A = Z + N. Notation: ᴬ<sub>Z</sub>X.</p><p><b>Isotopes</b>: same Z (¹²C, ¹⁴C). <b>Isobars</b>: same A (³H, ³He). <b>Isotones</b>: same N.</p><div class="formula">R = R₀A^(1/3),  R₀ ≈ 1.2 fm</div><p>Volume ∝ A, mass ∝ A → nuclear <b>density is the same</b> for all nuclei (~2.3×10¹⁷ kg/m³).</p>'),
    CARD('Nuclear force', '<p>What holds protons together against huge electric repulsion? The <b>strong nuclear force</b>:</p><p>• Strongest force in nature<br>• Very <b>short range</b> (a few fm); attractive, but repulsive below ~0.8 fm<br>• <b>Charge-independent</b> (p-p, n-n, n-p alike)</p>'),
    G(GEN.nucRadius),
    M('Nuclear density as A increases:', ['Increases', 'Decreases', 'Constant', 'Random'], 2),
    P('Match', [['Isotopes', 'Same Z'], ['Isobars', 'Same A'], ['Isotones', 'Same N']]),
    TF('The nuclear force acts over distances of several metres.', false),
    SUM(['A = Z + N', 'R = R₀A^(1/3); density constant', 'Nuclear force: strongest, short range, charge-independent']),
  ], [['Nuclear radius formula?', 'R = R₀A^(1/3), R₀ ≈ 1.2 fm'], ['Three features of nuclear force?', 'Strongest, short range, charge-independent'], ['Define isotopes.', 'Nuclei with the same Z but different A']]),

  L('Mass defect & binding energy', [
    HOOK('⚖️', 'A helium nucleus weighs LESS than 2 protons + 2 neutrons. Where did the missing mass go?', 'It was released as energy when the nucleus formed (E = mc²). That energy is the <b>binding energy</b>.'),
    CARD('Mass defect & binding energy', '<div class="formula">Δm = [Zm<sub>p</sub> + (A − Z)m<sub>n</sub>] − M</div><div class="formula">BE = Δm c²,  1 u ↔ 931.5 MeV</div><p>BE is the energy needed to pull the nucleus completely apart.</p>'),
    POE('Which nucleus is the MOST stable (highest binding energy per nucleon)?', ['Hydrogen-2', 'Helium-4', 'Iron-56', 'Uranium-235'], 2, 'bindingcurve',
      'BE/A peaks at ≈ 8.75 MeV near A = 56 (iron). Middle-mass nuclei are most tightly bound, so energy is released by splitting heavy nuclei <b>or</b> joining light ones.', 'Slide A from 2 to 240 and find the peak.'),
    G(GEN.bindingE),
    M('Binding energy per nucleon is roughly constant (~8 MeV) for 30 < A < 170 because the nuclear force is:', ['Long range', 'Short range (saturates)', 'Electric', 'Repulsive'], 1),
    TF('1 u of mass is equivalent to 931.5 MeV of energy.', true),
    SUM(['Δm = mass of parts − mass of nucleus', 'BE = Δm × 931.5 MeV/u', 'BE/A peaks ≈ 8.75 MeV at A ≈ 56']),
  ], [['Define mass defect.', 'Difference between the mass of separated nucleons and the nucleus'], ['Energy equivalent of 1 u?', '931.5 MeV'], ['Where does BE/A peak?', 'Near A = 56 (iron), about 8.75 MeV']]),

  L('Fission & fusion', [
    CARD('Nuclear fission', '<p>A heavy nucleus splits into two medium nuclei + neutrons + energy (~200 MeV per fission):</p><div class="formula">²³⁵U + n → ¹⁴¹Ba + ⁹²Kr + 3n + energy</div><p>The released neutrons can cause more fissions: a <b>chain reaction</b>. Controlled in reactors (moderators slow neutrons, control rods absorb extras); uncontrolled in atom bombs.</p>'),
    CARD('Nuclear fusion', '<p>Light nuclei join to form a heavier one, releasing energy. Needs extreme temperatures (~10⁷ K) to overcome repulsion: <b>thermonuclear</b> fusion.</p><p>The Sun fuses hydrogen into helium. Fusion gives more energy per kg of fuel than fission.</p>'),
    M('Energy in the Sun comes from:', ['Fission', 'Fusion', 'Burning gas', 'Radioactivity'], 1),
    M('Energy released per fission of U-235 is about:', ['2 MeV', '20 MeV', '200 MeV', '2000 MeV'], 2),
    EXPL('Why does fusion need such high temperatures?', 'The nuclei are positively charged and repel strongly. They must move extremely fast (very high temperature) to get close enough, within the short range of the nuclear force, to fuse.'),
    SUM(['Fission: heavy → medium, ~200 MeV, chain reaction', 'Fusion: light → heavier, needs ~10⁷ K', 'Both move toward the BE/A peak']),
  ], [['Energy per U-235 fission?', 'About 200 MeV'], ['Source of the Sun’s energy?', 'Nuclear fusion of hydrogen into helium'], ['What sustains a chain reaction?', 'Neutrons released in each fission cause further fissions']]),
]),

CH('Semiconductor Electronics', '🔌', '#0097A7', [
  'Energy bands in conductors, semiconductors and insulators (qualitative)', 'Intrinsic and extrinsic semiconductors: p and n type', 'p-n junction',
  'Semiconductor diode: I-V characteristics in forward and reverse bias', 'Application of junction diode: diode as a rectifier'], [
  L('Energy bands', [
    HOOK('📱', 'Your phone has billions of switches made of silicon. Why silicon and not copper or glass?', 'Silicon is a <b>semiconductor</b>: its ability to conduct can be precisely controlled by adding tiny impurities.'),
    CARD('Bands', '<p>In a solid, atomic energy levels spread into <b>bands</b>. The <b>valence band</b> holds bound electrons; the <b>conduction band</b> has free electrons. Between them is the <b>band gap</b> E<sub>g</sub>.</p><p><b>Conductors</b>: bands overlap. <b>Semiconductors</b>: small gap (Si 1.1 eV, Ge 0.7 eV). <b>Insulators</b>: large gap (&gt; 3 eV, diamond 5.4 eV).</p>'),
    LAB('bands', 'Compare metal, pure silicon and insulator. Then try n-type and p-type.'),
    M('Band gap of an insulator is typically:', ['Zero', '~1 eV', '> 3 eV', 'Negative'], 2),
    M('In a conductor, the valence and conduction bands:', ['Are far apart', 'Overlap', 'Don’t exist', 'Are 1 eV apart'], 1),
    TF('At absolute zero, a pure semiconductor behaves like an insulator.', true),
    SUM(['Valence band, conduction band, band gap', 'Metal: overlap; semiconductor: ~1 eV; insulator: > 3 eV']),
  ], [['Band gap of silicon?', 'About 1.1 eV'], ['What distinguishes conductors, semiconductors and insulators?', 'Size of the band gap (overlap, small, large)'], ['A pure semiconductor at 0 K behaves as?', 'An insulator']]),

  L('Intrinsic & extrinsic semiconductors', [
    CARD('Intrinsic', '<p>Pure Si or Ge. Heat frees a few electrons, leaving <b>holes</b> (missing electrons that act like + charges). n<sub>e</sub> = n<sub>h</sub> = n<sub>i</sub>.</p>'),
    CARD('Doping', '<p><b>n-type</b>: add a pentavalent impurity (P, As, Sb). Its 5th electron is easily freed → <b>donor</b>. Majority carriers: electrons.</p><p><b>p-type</b>: add a trivalent impurity (B, Al, Ga, In). It leaves a hole → <b>acceptor</b>. Majority carriers: holes.</p><p>Always n<sub>e</sub>n<sub>h</sub> = n<sub>i</sub>². Doped crystals are still <b>electrically neutral</b>.</p>',
      'Doping is like adding a few extra players (electrons) or empty seats (holes) to make the game move.'),
    P('Match', [['Arsenic', 'Donor impurity'], ['Boron', 'Acceptor impurity'], ['n-type majority carrier', 'Electrons'], ['p-type majority carrier', 'Holes']]),
    M('Majority carriers in n-type silicon:', ['Holes', 'Electrons', 'Protons', 'Ions'], 1),
    TF('A p-type semiconductor carries a net positive charge.', false),
    N('n_i = 1.5×10¹⁶ m⁻³ and n_e = 4.5×10²² m⁻³ in doped Si. n_h in units of 10⁹ m⁻³?', 5, '×10⁹ m⁻³', 'n_h = n_i²/n_e = 2.25×10³² / 4.5×10²² = 5×10⁹'),
    SUM(['Intrinsic: n_e = n_h', 'n-type: pentavalent donors, electrons majority', 'p-type: trivalent acceptors, holes majority', 'n_e n_h = n_i²']),
  ], [['Dopant for n-type silicon?', 'Pentavalent: P, As, Sb'], ['Dopant for p-type?', 'Trivalent: B, Al, Ga, In'], ['Mass-action law?', 'n_e n_h = n_i²']]),

  L('p-n junction & diode', [
    CARD('Forming the junction', '<p>Join p- and n-type: electrons <b>diffuse</b> into p and holes into n. This leaves fixed ions near the junction → a <b>depletion layer</b> with no free carriers and a <b>barrier potential</b> (Si ≈ 0.7 V, Ge ≈ 0.3 V). Drift of carriers balances diffusion.</p>'),
    POE('You connect the p-side to the NEGATIVE battery terminal (reverse bias). The current will be…', ['Large', 'Tiny (μA)', 'Exactly zero always', 'Same as forward'], 1, 'diode',
      'Reverse bias widens the depletion layer and raises the barrier. Only a tiny current of <b>minority carriers</b> flows. Forward bias (p to +) lowers the barrier, and above ~0.7 V current rises sharply.', 'Slide the voltage from +1 V down to −5 V.'),
    CARD('I-V characteristics', '<p><b>Forward</b>: almost no current until the threshold (knee) voltage, then rapid exponential rise.</p><p><b>Reverse</b>: small, nearly constant current (μA) until breakdown.</p><p>The diode is a one-way valve for current.</p>'),
    M('In forward bias, the depletion layer:', ['Widens', 'Narrows', 'Same', 'Becomes infinite'], 1),
    M('Reverse current in a diode is due to:', ['Majority carriers', 'Minority carriers', 'Protons', 'Ions'], 1),
    SUM(['Depletion layer + barrier potential form at the junction', 'Forward bias: barrier lowered, large current above knee', 'Reverse bias: tiny minority-carrier current']),
  ], [['What is a depletion layer?', 'Region near the junction with no free charge carriers, only fixed ions'], ['Knee voltage of silicon?', 'About 0.7 V'], ['Reverse current is due to?', 'Minority carriers']]),

  L('Rectifiers', [
    CARD('Diode as a rectifier', '<p><b>Half-wave</b>: one diode passes only positive halves. Output frequency = input (50 Hz).</p><p><b>Full-wave</b> (centre-tap transformer, two diodes): each diode conducts in alternate halves; output frequency = 2 × input (100 Hz).</p><p>A <b>capacitor filter</b> smooths the pulsating DC.</p>'),
    LAB('rectifier', 'Switch between half-wave and full-wave. Count the output pulses.'),
    N('A half-wave rectifier gets 60 Hz AC. Output frequency (Hz)?', 60, 'Hz'),
    M('In a full-wave rectifier, the diodes conduct:', ['Together', 'Alternately', 'Never', 'Only in reverse'], 1),
    O('Order the parts of a basic DC power supply', ['Step-down transformer', 'Rectifier diodes', 'Filter capacitor', 'Load']),
    SUM(['Half-wave: output f = input f', 'Full-wave: output ripple f = 2 × input', 'Capacitor filter smooths the output']),
  ], [['Output ripple frequency of full-wave rectifier for 50 Hz?', '100 Hz'], ['Purpose of a filter capacitor?', 'Smooths pulsating DC'], ['How many diodes in a centre-tap full-wave rectifier?', 'Two']]),
]),
]});
