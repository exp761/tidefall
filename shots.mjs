// shots.mjs — headless screenshot capture for TIDEFALL.
// Starts serve.ts, loads each pose from shots.json in Chromium, waits for
// window.__shotReady, logs game state + console/page errors, saves JPEGs.
import { spawn } from 'node:child_process';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire('/home/hatch/workspace/makefun/package.json');
const { chromium } = require('playwright-core');

const DIR = dirname(fileURLToPath(import.meta.url));
const SHOTS = JSON.parse(await readFile(join(DIR, 'shots.json'), 'utf-8'));
const OUT = join(DIR, 'screenshots');
await mkdir(OUT, { recursive: true });

const server = spawn('node', ['serve.ts'], { cwd: DIR, stdio: ['ignore', 'pipe', 'pipe'] });
server.stdout.on('data', (d) => process.stdout.write('[serve] ' + d));
server.stderr.on('data', (d) => process.stderr.write('[serve:err] ' + d));

async function waitForServer(url, tries = 40) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('server did not come up at ' + url);
}

let failures = 0;
try {
  await waitForServer('http://localhost:8080/');
  const browser = await chromium.launch({
    executablePath: '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push('console: ' + msg.text());
  });
  page.on('pageerror', (err) => errors.push('pageerror: ' + err.message));
  page.on('requestfailed', (req) => errors.push('requestfailed: ' + req.url()));

  for (const shot of SHOTS) {
    errors.length = 0;
    await page.goto('http://localhost:8080/' + shot.query, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
    await page.waitForTimeout(400); // let the frame settle
    const state = await page.evaluate(() => window.__tidefall.state());
    console.log(shot.name, JSON.stringify(state));
    await page.screenshot({ path: join(OUT, shot.name), type: 'jpeg', quality: 82 });
    if (errors.length) {
      failures += 1;
      console.log(shot.name, 'ERRORS:', errors.join(' | '));
    } else {
      console.log(shot.name, 'saved, no errors');
    }
  }
  await browser.close();
} finally {
  server.kill('SIGTERM');
}
if (failures) {
  console.error(failures + ' shot(s) had errors');
  process.exitCode = 1;
} else {
  console.log('all shots captured cleanly');
}
