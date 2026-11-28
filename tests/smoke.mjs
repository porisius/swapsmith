// Smoke test: loads Swapsmith in a real browser (Chromium, through Playwright), then for each file format and a
// spread of jobs turns every Job setup feature on, writes the job file, and checks that the Lua parses (fengari,
// a Lua written in JavaScript). Also checks that every data file in web/ is valid JSON.
// Run with: npm test (after npm install and npx playwright install chromium)
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import fengari from 'fengari';

const { lua, lauxlib, to_luastring } = fengari;
const WEB = fileURLToPath(new URL('../web/', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' };
let failed = 0;
const fail = msg => {
  failed++;
  console.error('FAIL ' + msg);
};

// every data file must be valid JSON
for (const f of (await readdir(WEB)).filter(f => f.endsWith('.json'))) {
  try {
    JSON.parse(await readFile(join(WEB, f), 'utf8'));
  } catch (e) {
    fail(`${f} is not valid JSON: ${e.message}`);
  }
}

// a small web server for web/
const server = createServer(async (req, res) => {
  const path =
    normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[/\\]+/, '') || 'index.html';
  if (path.startsWith('..')) return res.writeHead(403).end();
  try {
    const body = await readFile(join(WEB, path));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/index.html`;

function luaParses(text) {
  const L = lauxlib.luaL_newstate();
  const r = lauxlib.luaL_loadstring(L, to_luastring(text));
  return r === lua.LUA_OK ? null : lua.lua_tojsstring(L, -1);
}

const JOBS = [
  ['WAR', 'NIN'],
  ['WHM', 'SCH'],
  ['RDM', 'WHM'],
  ['THF', 'NIN'],
  ['BST', 'WHM'],
  ['COR', 'NIN'],
  ['SMN', 'WHM'],
  ['RNG', 'WAR'],
  ['BLU', 'NIN'],
  ['PUP', 'WAR']
];
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url);
  await page.waitForFunction(() => typeof exportFile === 'function' && DB && DB.items && DB.items.length > 1000, null, {
    timeout: 60000
  });
  await page.evaluate(() => {
    const w = document.getElementById('welcomeDlg');
    if (w) w.remove();
  });
  for (const fmt of ['mote', 'gs', 'lac'])
    for (const [job, sub] of JOBS) {
      const r = await page.evaluate(
        ([fmt, job, sub]) => {
          S.format = fmt;
          S.job = job;
          S.sub = sub;
          S.level = 99;
          newFile({ fresh: true });
          const st = S.setup;
          st.macro.on = true;
          st.lock.on = true;
          st.th.on = true;
          ensureSet(['TreasureHunter']);
          for (const k of ['roll', 'uls', 'wsets', 'conv', 'jug', 'tiers', 'siph']) if (st[k]) st[k].on = true;
          renderAll();
          return exportFile().text;
        },
        [fmt, job, sub]
      );
      const err = luaParses(r);
      if (err) fail(`${fmt} ${job}/${sub}: the Lua doesn't parse: ${err}`);
      else console.log(`ok   ${fmt} ${job}/${sub} (${r.split('\n').length} lines)`);
    }
  // every view opens without an error
  for (const v of ['sets', 'rules', 'setup', 'macros', 'deck'])
    await page.evaluate(v => {
      S.view = v;
      renderAll();
    }, v);
  for (const e of errors) fail('page error: ' + e);
} finally {
  await browser.close();
  server.close();
}
if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log('all passed');
