// Usage: node validate.js <file.js> <CONST_NAME>   — checks a content file written with helpers.js
const fs = require('fs'), vm = require('vm');
const [file, name] = process.argv.slice(2);
const ctx = { console }; vm.createContext(ctx);
let src = fs.readFileSync(__dirname + '/phy-bank.js', 'utf8') + '\n' + fs.readFileSync(__dirname + '/helpers.js', 'utf8') + '\n' + fs.readFileSync(__dirname + '/labs-ids.txt', 'utf8').split('\n').filter(Boolean).map(id => '').join('');
vm.runInContext(src.replace(/^const /gm, 'var '), ctx);
vm.runInContext(fs.readFileSync(file, 'utf8').replace(/^const /gm, 'var '), ctx);
const labs = fs.readFileSync(__dirname + '/labs-ids.txt', 'utf8').split('\n').filter(Boolean);
const chs = ctx[name]; const errs = []; let L = 0, Q = 0;
if (!Array.isArray(chs)) { console.log('ERROR: ' + name + ' is not an array'); process.exit(1); }
chs.forEach((ch, c) => {
  if (!ch.title || !ch.icon || !ch.color || !Array.isArray(ch.syllabus) || !ch.syllabus.length || !ch.lessons.length) errs.push(`ch${c} missing fields`);
  ch.lessons.forEach((ls, l) => { L++; const id = `ch${c + 1} "${ch.title}" L${l + 1} "${ls.title}"`;
    if (!ls.steps.some(s => s.s === 'sum')) errs.push(id + ': no SUM step');
    if (!ls.flash.length) errs.push(id + ': no flashcards');
    ls.flash.forEach((f, k) => { if (!Array.isArray(f) || f.length !== 2) errs.push(id + ` flash ${k} malformed`); });
    ls.steps.forEach((s, i) => { const sid = id + ` step ${i + 1}`;
      if (!s) return errs.push(sid + ': undefined step (trailing comma or typo?)');
      if (s.t) { Q++;
        if (s.t === 'mcq' && !(Number.isInteger(s.a) && s.a >= 0 && s.a < s.o.length && new Set(s.o).size === s.o.length)) errs.push(sid + ': bad MCQ');
        if (s.t === 'tf' && typeof s.a !== 'boolean') errs.push(sid + ': bad TF');
        if (s.t === 'num' && !isFinite(s.a)) errs.push(sid + ': bad numeric');
        if (s.t === 'match' && (!s.pairs || s.pairs.length < 3 || new Set(s.pairs.map(p => p[1])).size !== s.pairs.length)) errs.push(sid + ': match needs ≥3 pairs with distinct right sides');
        if (s.t === 'order' && (!s.items || s.items.length < 3)) errs.push(sid + ': order needs ≥3 items');
        if (s.t === 'gen' && typeof s.fn !== 'function') errs.push(sid + ': bad generator');
      } else if (s.s === 'poe' || s.s === 'lab') { if (!labs.includes(s.lab)) errs.push(sid + ': unknown lab ' + s.lab);
        if (s.s === 'poe' && !(s.a >= 0 && s.a < s.o.length)) errs.push(sid + ': bad POE answer'); }
      else if (s.s === 'work') { s.steps.forEach((w, k) => { if (Array.isArray(w) && !(w[2] >= 0 && w[2] < w[1].length)) errs.push(sid + ` work step ${k} bad answer`); }); }
      else if (!['hook', 'card', 'explain', 'sum'].includes(s.s)) errs.push(sid + ': unknown step type');
    });
  });
});
console.log(`${name}: ${chs.length} chapters, ${L} lessons, ${Q} questions`);
console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'OK — no errors');
