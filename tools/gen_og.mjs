// Share images (1200x630) for every page: node tools/gen_og.mjs
// Uses the home page portrait and the site's own fonts; needs Chrome (set CHROME to its path if it is elsewhere).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const data = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(root, 'assets', file)).toString('base64')}`;

// | marks the line break, so the two lines come out even and no word is left alone
const PAGES = {
  'home': ['Play Therapy & Psychotherapy', 'Play is the language|of childhood.'],
  'play-therapy': ['Services', 'Play Therapy'],
  'children': ['Ages 6–8', 'Children'],
  'preteens-teens': ['Ages 9–17', 'Preteens & Teens'],
  'young-adults-adults': ['Ages 18+', 'Young Adults|& Adults'],
  'my-approach': ['My Approach', 'Therapy designed|around the individual.'],
  'parent-consultation': ['Services', 'Parent Consultation|& Guidance'],
  'about-me': ['Meet your therapist', 'Hi, I\'m Camilla.'],
  'crisis-resources': ['Mental Health Resources', 'Support is available.']
};
const esc = (t) => t.replaceAll('&', '&amp;');
const css = `
  @font-face { font-family: Fraunces; font-weight: 300 600; src: url(${data('fonts/fraunces.woff2', 'font/woff2')}); }
  @font-face { font-family: "General Sans"; font-weight: 200 700; src: url(${data('fonts/GeneralSans-Variable.woff2', 'font/woff2')}); }
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; overflow: hidden; display: grid; grid-template-columns: 1fr 470px; background: #F0E6D8; color: #0F4650; font-family: "General Sans"; }
  main { padding: 60px 0 54px 64px; display: flex; flex-direction: column; align-items: flex-start; }
  .logo { background: #F08C6E; padding: .5em .6em .58em; font: 450 46px/.98 Fraunces; font-variation-settings: "opsz" 72; letter-spacing: -.01em; }
  .eye { margin-top: auto; display: flex; align-items: center; gap: 14px; font-size: 21px; letter-spacing: .08em; text-transform: uppercase; }
  .eye::before { content: ""; width: 30px; height: 2px; background: currentColor; }
  h1 { margin: 20px 0 26px; font: 350 74px/1.02 Fraunces; font-variation-settings: "opsz" 144; letter-spacing: -.025em; white-space: nowrap; }
  .by { font-size: 21px; color: #2F5C64; }
  img { width: 470px; height: 630px; object-fit: cover; }`;
const html = `<!doctype html><meta charset="utf-8"><style>${css}</style><main><p class="logo">Camilla<br>Rangel<br>Moreira</p><p class="eye"></p><h1></h1><p class="by">Camilla Rangel Moreira · Registered Psychotherapist</p></main><img src="${data('img/camilla-portrait-1120.webp', 'image/webp')}">`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
fs.writeFileSync(path.join(tmp, 'og.html'), html);
const port = 9800 + Math.floor(Math.random() * 100);
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${tmp}/profile`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let tab;
for (let i = 0; i < 60 && !tab; i++) {
  await wait(250);
  try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {}
}
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; });
let id = 0;
const pending = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) pending[m.id](m.result); };
const send = (method, params = {}) => new Promise((r) => { pending[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
const run = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value;

await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `file:///${tmp.replaceAll('\\', '/')}/og.html` });
await wait(1500);
for (const [name, [eye, title]] of Object.entries(PAGES)) {
  const width = await run(`(async () => {
    document.querySelector('.eye').innerHTML = ${JSON.stringify(esc(eye))};
    const h = document.querySelector('h1');
    h.innerHTML = ${JSON.stringify(esc(title).replace('|', '<br>'))};
    await document.fonts.ready; await document.images[0].decode();
    return h.offsetWidth;
  })()`);
  if (width > 620) throw new Error(`${name}: title is ${width}px wide`);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
  fs.writeFileSync(path.join(root, 'assets/og', `${name}.jpg`), Buffer.from(shot.data, 'base64'));
  console.log(name, width);
}
await send('Browser.close');
proc.kill();
await wait(500);
fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });
process.exit(0);
