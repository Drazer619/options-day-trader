# SciQuest 12 — how to write lesson content

SciQuest 12 is an offline Android learning app for CBSE Class 12 science. It teaches the **whole current
(2024-25 rationalised) CBSE syllabus** in very simple English, using learning-science techniques.
Content is written in plain JavaScript using helper functions from `web/helpers.js` and `web/phy-bank.js`.
`web/physics.js` is the finished reference: **read it first and match its style, depth and length.**

## File format

Each content file defines one array of chapters:

```js
/* SciQuest 12 — Chemistry part A */
const CHEM_A = [
CH('Solutions', '🧪', '#E17055', [ 'syllabus topic 1', 'syllabus topic 2', ... ], [
  L('Lesson title', [ ...steps ], [ ['flashcard front?', 'back'], ... ]),
  ...
]),
...
];
```

`CH(title, emoji, colour, syllabusTopics[], lessons[])`. The syllabus list must name **every CBSE syllabus point**
of that chapter, and the lessons together must teach **all** of them, in syllabus order.

## Step types (use a good mix in every lesson)

| Helper | What it is |
|---|---|
| `HOOK(emoji, question, answerHtml?)` | Opening curiosity puzzle from everyday life (Indian context welcome). The answer is revealed on tap. |
| `CARD(title, html, analogy?)` | Short explanation. Use `<p>`, `<b>`, `<br>`, `<code>`, `<div class="formula">…</div>`, `<sub>`/`<sup>`. Keep it short (≤ 90 words). The optional analogy is one everyday comparison. |
| `POE(question, options[], correctIndex, labId, explanationHtml, taskText)` | Predict → Observe (in a virtual lab) → Explain. Only for an existing lab id (list below). |
| `LAB(labId, taskText)` | Guided exploration of an existing lab. |
| `WORK(problem, steps[])` | Worked example. A step is either a string (shown) or `[prompt, options[], correctIndex, shownTextOptional]` where the learner picks the next step. |
| `EXPL(prompt, modelAnswer)` | Self-explanation: the learner explains in their own words, then compares with the model answer. |
| `M(q, options[], correctIndex, explanation?)` | Multiple-choice recall question (exactly one correct option, all options distinct). |
| `TF(q, true/false, explanation?)` | True or false. |
| `N(q, answer, unit, explanation, tolerance?)` | Typed numeric answer. Answer must be a plain number; tolerance is relative (default 0.02). Avoid negative answers. |
| `P(q, [[left, right], ...])` | Tap-to-match, 3–5 pairs, **all right-hand sides different** and all left-hand sides different. |
| `O(q, [items in correct order], explanation?)` | Put 3–6 items in order (processes, sequences, mechanisms, trends). |
| `SUM([points])` | Key takeaways: **exactly one per lesson, as the last step.** |

Rules for each lesson:
- 6–10 steps. Usually: HOOK (most lessons) → 1–3 CARDs → an interactive step (POE / LAB / WORK / EXPL / O) → 3–4 recall questions (mix M, TF, N, P, O) → SUM.
- 3 flashcards per lesson (`[front, back]`): key definitions, formulas, reactions, examples.
- Teach before you test: never ask about something not yet explained in that lesson or an earlier one.
- Simple English (Class 12 students, many studying in English as a second language). Short sentences.
- Scientifically accurate and consistent with NCERT. Double-check every number, formula, reaction, name and example.
- Only the **current CBSE syllabus**. Do not teach topics CBSE removed in 2023-24 rationalisation.
- Chemistry: write formulas with Unicode subscripts/superscripts (H₂O, SO₄²⁻, Cr₂O₇²⁻) or `<sub>`/`<sup>`. Reaction arrows: → ⇌.
- Use `'` or `’` carefully inside JS strings: prefer the typographic apostrophe ’ inside single-quoted strings.

## Existing virtual lab ids (use only these in POE/LAB)

Chemistry: `raoult` (Raoult’s law vapour-pressure plot: sliders xA, p°A, p°B), `colligative` (ΔTb and ΔTf for molality and i = 1/2/3),
`nernst` (Daniell cell; sliders log[Zn²⁺], log[Cu²⁺]; shows Ecell and ΔG), `conductivity` (Λm vs √c for KCl and CH₃COOH),
`kinetics` (zero vs first order [A]–t plot with half-life; sliders k, [A]₀), `arrhenius` (Maxwell–Boltzmann curve; sliders T, Ea, catalyst toggle),
`cfse` (octahedral splitting Δo slider → absorbed wavelength and complementary colour).

Biology: `punnett` (crosses Aa×Aa, AA×aa, test cross, dihybrid AaBb×AaBb, dihybrid test cross; complete vs incomplete dominance),
`bloodgroup` (ABO parents → children), `dna` (coding/template/mRNA/protein; tap a base to mutate: silent/missense/nonsense),
`replication` (Meselson–Stahl bands vs generations), `lacoperon` (lactose present / absent), `hardy` (p slider → p², 2pq, q²),
`selection` (stabilising / directional / disruptive), `menstrual` (day 1–28 slider with LH, FSH, estrogen, progesterone curves),
`immunity` (primary vs secondary antibody response), `pcr` (cycles → 2ⁿ copies; 94/55/72 °C steps), `ecori` (EcoRI cuts GAATTC, sticky ends),
`population` (exponential vs logistic; r and K sliders), `predator` (predator–prey cycles), `pyramid` (10% law energy pyramid),
`species` (species–area relationship, slope Z).

## Validate before finishing

```
cd sciquest-app/web && node validate.js <your-file.js> <CONST_NAME>
```
It must print `OK — no errors`.
