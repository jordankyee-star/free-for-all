// Builds ai.js (the AI rankings) from the lists in ai-src/*.txt.
// Each list starts with "## rank <category id>" or "## draft <category id>", then one card per line, best first.
// "rank" follows the category's Blind Rank prompt. "draft" is only for categories whose Bid Draft goal
// asks for something different (an animal army, not a pet); the others reuse their rank list.
// Run: node tools/build-ai.js            (fails if any category or card is missing)
//      node tools/build-ai.js --partial  (only checks the lists written so far)
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const sb = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'content.js'), 'utf8'), sb);
const C = sb.window.FFA_CONTENT;
const partial = process.argv.includes('--partial');
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');

const lists = { rank: {}, draft: {} };
const srcDir = path.join(root, 'ai-src');
for (const f of fs.readdirSync(srcDir).filter(f => f.endsWith('.txt')).sort()) {
  let cur = null;
  for (const raw of fs.readFileSync(path.join(srcDir, f), 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const h = line.match(/^##\s*(rank|draft)\s+(\S+)/);
    if (h) {
      if (lists[h[1]][h[2]]) console.log(`x ${h[1]} ${h[2]}: written twice (${f})`);
      cur = lists[h[1]][h[2]] = [];
      continue;
    }
    if (cur) cur.push(line);
  }
}

let problems = 0;
const bad = m => { problems++; console.log('x ' + m); };
const out = { rank: {}, draft: {} };
for (const kind of ['rank', 'draft']) {
  for (const id of Object.keys(lists[kind])) {
    const c = C.cats.find(x => x.id === id);
    if (!c) { bad(`${kind} ${id}: unknown category`); continue; }
    if (!c.m.includes(kind === 'rank' ? 'r' : 'd')) bad(`${kind} ${id}: category is not in that game`);
    const items = c.items.split('|').map(s => s.trim());
    const byNorm = new Map(items.map(w => [norm(w), w]));
    const seen = new Set(), fixed = [];
    for (const w of lists[kind][id]) {
      const real = items.includes(w) ? w : byNorm.get(norm(w));
      if (!real) { bad(`${kind} ${id}: unknown card "${w}"`); continue; }
      if (seen.has(real)) { bad(`${kind} ${id}: "${real}" listed twice`); continue; }
      seen.add(real); fixed.push(real);
    }
    const missing = items.filter(w => !seen.has(w));
    if (missing.length) bad(`${kind} ${id}: missing ${missing.length}: ${missing.join(' | ')}`);
    out[kind][id] = fixed;
  }
}
if (!partial) for (const c of C.cats) if (c.m.includes('r') && !out.rank[c.id]) bad(`rank ${c.id}: no AI ranking yet`);

const body = kind => Object.keys(out[kind]).map(id => `    ${id}: ${JSON.stringify(out[kind][id].join('|'))}`).join(',\n');
fs.writeFileSync(path.join(root, 'ai.js'), `// AI rankings for Blind Rank and the Bid Draft AI judge, written ahead of time by Claude so they work offline.
// Every list holds all of a category's cards, best first. Built from ai-src/ by tools/build-ai.js: edit those, not this.
window.FFA_AI = {
  rank: {
${body('rank')}
  },
  draft: {
${body('draft')}
  }
};
`);
const n = k => Object.values(out[k]).reduce((s, l) => s + l.length, 0);
console.log(`${Object.keys(out.rank).length} rank lists (${n('rank')} cards), ${Object.keys(out.draft).length} draft lists (${n('draft')} cards)`);
console.log(problems ? `${problems} problem(s)` : 'ai.js written, all lists complete');
process.exit(problems ? 1 : 0);
