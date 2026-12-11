// Adds new gear to Swapsmith's item list from Windower's item data.
//
// web/new_gear.json is the queue: each game update's new items, found by comparing that update's item names with the
// one before it. An item waits there as "pending" until Windower's res/items.lua and res/item_descriptions.lua have
// it (Windower updates them a few days after a patch). Then this script adds it to web/items.json and web/descs.json,
// reading its stats from the description, and marks it "added". Lines it couldn't turn into stats are kept under
// "review" so they can be checked by hand.
//
// Run with: node scripts/update-gear.mjs <Windower4 folder> [--dry-run]
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const WEB = join(ROOT, 'web');
const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const windower = args.find(a => !a.startsWith('--'));
if (!windower) {
  console.error('Usage: node scripts/update-gear.mjs <Windower4 folder> [--dry-run]');
  process.exit(1);
}

// ---------- Windower res files: one item per line, [id] = {key=value,...}, ----------
function luaString(s) {
  return s.slice(1, -1).replace(/\\(n|t|r|"|'|\\|\d{1,3})/g, (m, c) =>
    c === 'n' ? '\n' : c === 't' ? '\t' : c === 'r' ? '\r' : /\d/.test(c) ? String.fromCharCode(+c) : c
  );
}
async function loadRes(file) {
  const out = new Map();
  const text = await readFile(join(windower, 'res', file), 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*\[(\d+)\] = \{(.*)\},\s*$/.exec(line);
    if (!m) continue;
    const o = {};
    for (const f of m[2].matchAll(/(\w+)=("(?:[^"\\]|\\.)*"|[^,]+)/g))
      o[f[1]] = f[2].startsWith('"') ? luaString(f[2]) : isNaN(+f[2]) ? f[2] : +f[2];
    out.set(+m[1], o);
  }
  return out;
}

// ---------- description -> stats ----------
const LABELS = JSON.parse(await readFile(join(ROOT, 'scripts', 'stat-labels.json'), 'utf8'));
const SKIP = new RegExp(LABELS.skipLine, 'i');
const PET = /^(Pet|Avatar|Automaton|Wyvern|Luopan|Avatars|Pets)\s*:\s*/i;
const HEADER = /^[^:+\-]{2,40}:\s+(?=\D)/; // "Grimoire: ...", "Dynamis (D): ...": conditional from here on
const TOKEN = /((?:"[^"]+"|[A-Za-z][A-Za-z.'/ \-]*?))\s*(?::\s*([+-]?)|(\+|-))\s*(\d+)(%?)/g;
function parseStats(desc, skill) {
  const st = {},
    review = [];
  let pet = false;
  for (let line of desc.split('\n')) {
    line = line.trim();
    if (!line) continue;
    const p = PET.exec(line);
    if (p) {
      pet = true;
      line = line.slice(p[0].length);
    } else if (SKIP.test(line) || HEADER.test(line)) {
      review.push(line); // conditional (Set:, Latent effect:, Dynamis...): the rest isn't always on
      continue;
    }
    let rest = line;
    for (const m of line.matchAll(TOKEN)) {
      const label = (pet ? 'P:' : '') + m[1].trim().replace(/^"|"$/g, '').trim().toLowerCase() + (m[5] ? '%' : '');
      const v = (m[2] || m[3]) === '-' ? -m[4] : +m[4];
      const k = LABELS.labels[label];
      if (k) {
        st[k] = (st[k] || 0) + v;
        rest = rest.replace(m[0], '');
      }
    }
    rest = rest.replace(/[\s,]+/g, ' ').trim();
    if (rest) review.push((pet ? 'Pet: ' : '') + rest);
  }
  if (skill === 1 && st.delay != null && /DMG:\+/.test(desc)) st.delay += 480; // hand-to-hand: delay is +N on 480
  return { st, review };
}

// ---------- items.json row, written the way the file already is ----------
const py = v =>
  Array.isArray(v)
    ? '[' + v.map(py).join(', ') + ']'
    : v && typeof v === 'object'
      ? '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ': ' + py(x)).join(', ') + '}'
      : JSON.stringify(v);
function itemRow(it, st) {
  const f = it.flags || 0;
  const enl = it.enl && it.enl.toLowerCase() !== it.en.toLowerCase() ? it.enl : '';
  const exFlags = (f & 0x4000 ? 1 : 0) | (f & 0x40 ? 2 : 0); // Ex, can't be sold on the auction house
  // name, slots, jobs, level, item level, stats, skill, long name, effects, x, latents, hooks, rare, hq, shield,
  // races, effect values, ex flags, unnamed, sub
  return [
    it.en, it.slots, it.jobs, it.level, it.item_level || 0, st, it.skill || 0, enl, [], 0, [], [],
    f & 0x8000 ? 1 : 0, 0, 0, it.races || 0, {}, exFlags, [], 0
  ];
}
// both files are one entry per line, sorted by name ignoring case, with Windows line endings
function insertSorted(lines, entry, key) {
  const k = key.toLowerCase();
  let i = 1;
  while (i < lines.length - 1 && lines[i].name.toLowerCase() < k) i++;
  lines.splice(i, 0, { name: key, text: entry });
}
async function loadLines(file, nameOf) {
  const text = await readFile(join(WEB, file), 'utf8');
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const raw = text.replace(/\r?\n$/, '').split(/\r?\n/);
  const lines = raw.map((t, i) => ({ name: i && i < raw.length - 1 ? nameOf(t) : null, text: t.replace(/,$/, '') }));
  return { lines, eol };
}
function saveLines({ lines, eol }) {
  return lines.map((l, i) => (i && i < lines.length - 2 ? l.text + ',' : l.text)).join(eol) + eol;
}

// ---------- run ----------
const queuePath = join(WEB, 'new_gear.json');
const queue = JSON.parse(await readFile(queuePath, 'utf8'));
const [items, descs] = await Promise.all([loadRes('items.lua'), loadRes('item_descriptions.lua')]);
const itemsFile = await loadLines('items.json', t => JSON.parse(t.replace(/,$/, ''))[0]);
const descsFile = await loadLines('descs.json', t => Object.keys(JSON.parse('{' + t.replace(/,$/, '') + '}'))[0]);
const have = new Set(itemsFile.lines.map(l => l.name));
let added = 0,
  waiting = 0;
for (const rel of queue.releases)
  for (const q of rel.items) {
    if (q.status === 'added') continue;
    const it = items.get(q.id),
      d = descs.get(q.id);
    if (!it || !it.en || it.en === '.') {
      waiting++;
      continue;
    }
    // an item with nothing to describe (a plain instrument, say) has no description line: Swapsmith keeps ""
    const desc = d ? d.en : '';
    const { st, review } = parseStats(desc, it.skill);
    if (!have.has(it.en)) {
      insertSorted(itemsFile.lines, '  ' + py(itemRow(it, st)), it.en);
      insertSorted(descsFile.lines, '  ' + JSON.stringify(it.en) + ': ' + JSON.stringify(desc), it.en);
      have.add(it.en);
    }
    Object.assign(q, { name: it.en, slots: it.slots, jobs: it.jobs, level: it.level, ilvl: it.item_level || 0 });
    q.status = 'added';
    if (review.length) q.review = review;
    else delete q.review;
    added++;
    console.log(`added ${it.en}` + (review.length ? `  (check: ${review.join(' | ')})` : ''));
  }
console.log(`${added} added, ${waiting} still waiting for Windower's item data`);
if (!dry && added) {
  queue.updated = new Date().toISOString().slice(0, 10);
  await writeFile(join(WEB, 'items.json'), saveLines(itemsFile));
  await writeFile(join(WEB, 'descs.json'), saveLines(descsFile));
  // a new APPV makes browsers fetch the new item list instead of a cached one
  const appJs = await readFile(join(WEB, 'app.js'), 'utf8');
  const v = +/const APPV = '(\d+)'/.exec(appJs)[1] + 1;
  await writeFile(join(WEB, 'app.js'), appJs.replace(/const APPV = '\d+'/, `const APPV = '${v}'`));
  const html = await readFile(join(WEB, 'index.html'), 'utf8');
  await writeFile(join(WEB, 'index.html'), html.replace(/app\.js\?v=\d+/, `app.js?v=${v}`));
  console.log(`APPV is now ${v}`);
}
if (!dry) await writeFile(queuePath, JSON.stringify(queue, null, 2).replace(/\n/g, itemsFile.eol) + itemsFile.eol);
