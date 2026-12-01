// main.ts — TIDEFALL entrypoint for make.fun.
// Node 22+ stdlib only. Copies game/ and screenshots/ into
// $MAKEFUN_OUTPUT_DIR (default /output) and writes /output/dossier.json
// summarising the entry.
import { cp, mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)));
const OUT = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

async function listFiles(dir, base = dir) {
  const out = [];
  for (const name of await readdir(dir)) {
    const p = join(dir, name);
    const s = await stat(p);
    if (s.isDirectory()) out.push(...await listFiles(p, base));
    else out.push(p.slice(base.length + 1));
  }
  return out;
}

async function main() {
  await mkdir(OUT, { recursive: true });
  await cp(join(ROOT, 'game'), join(OUT, 'game'), { recursive: true });
  await cp(join(ROOT, 'screenshots'), join(OUT, 'screenshots'), { recursive: true });
  for (const f of ['README.md', 'LICENSE']) {
    try { await cp(join(ROOT, f), join(OUT, f)); } catch { /* optional */ }
  }

  const shots = (await listFiles(join(OUT, 'screenshots')))
    .filter((f) => /\.(jpg|jpeg|png)$/i.test(f))
    .sort();
  const shotSizes = {};
  for (const f of shots) {
    shotSizes[f] = (await stat(join(OUT, 'screenshots', f))).size;
  }
  const gameFiles = await listFiles(join(OUT, 'game'));

  const dossier = {
    name: 'TIDEFALL',
    slug: 'best-survival-game-20261130-2200',
    repo: 'exp761/tidefall',
    description: 'TIDEFALL is a top-down 2D island survival game. Shipwrecked on a procedurally generated island, you chop wood, mine stone, pick berries and fish the shoreline, craft an axe, torch, campfire and walls, and hold out through five nights of wolves and storms until the rescue boat arrives at dawn of day 6. Pure Canvas 2D, zero libraries, zero network, fully deterministic from a seed.',
    controls: {
      move: 'WASD / Arrow keys (or click to walk)',
      gather: 'E / Space (hold) — chop, mine, pick, fish, fight',
      inventory: '1-8 select slot, Q eat selected food',
      craft: 'C / Tab opens the crafting menu, F cooks fish at a campfire',
      pause: 'P',
    },
    features: [
      'Procedurally generated island (seeded RNG, ?seed=N)',
      'Day/night cycle (~3 min per day) with campfire/torch light radius',
      'Health + hunger survival loop, regen near a lit campfire',
      '8-slot inventory: wood, stone, fiber, berries, fish, cooked fish, torch, axe',
      'Crafting: stone axe, torch, campfire, wooden wall, cooked fish',
      'Wolves hunt at night, fear campfire light and torches',
      'Random storm events with rain, low visibility, faster hunger drain',
      'Win by surviving to dawn of day 6; score from days, resources, wolves repelled',
      'Deterministic screenshot poses via ?shot=day|night|craft|storm',
    ],
    tech: 'Single self-contained game/index.html, pure Canvas 2D, no libraries, no network.',
    screenshots: shots.map((f) => 'screenshots/' + f),
    screenshotSizesBytes: shotSizes,
    gameFiles,
    entry: 'game/index.html',
  };

  await writeFile(join(OUT, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n', 'utf-8');
  console.log('TIDEFALL dossier written to ' + join(OUT, 'dossier.json'));
  console.log('screenshots: ' + shots.join(', '));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
