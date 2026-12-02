/* Lesson-building helpers (loaded after phy-bank.js, which defines M, TF, N, P, G and GEN).
 * A lesson is a list of steps. Question objects (M, TF, N, P, G, O) are retrieval checks. */
const O = (q, items, ex) => ({ t: 'order', q, items, ex });                       // put items in the right order
const HOOK = (e, q, a) => ({ s: 'hook', e, q, a });                               // curiosity question to open a lesson
const CARD = (title, html, analogy) => ({ s: 'card', title, html, analogy });     // explanation + everyday analogy
const POE = (q, o, a, lab, explain, task) => ({ s: 'poe', q, o, a, lab, explain, task }); // predict → observe → explain
const LAB = (lab, task) => ({ s: 'lab', lab, task });                             // guided exploration
const WORK = (problem, steps) => ({ s: 'work', problem, steps });                 // worked example; [prompt, options, answer] = learner picks the step
const EXPL = (prompt, model) => ({ s: 'explain', prompt, model });                // self-explanation, compare with model answer
const SUM = (points) => ({ s: 'sum', points });                                   // key takeaways
const L = (title, steps, flash) => ({ title, steps, flash: flash || [] });
const CH = (title, icon, color, syllabus, lessons) => ({ title, icon, color, syllabus, lessons });
const SUBJECTS = [];
