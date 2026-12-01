// PETRICHOR: 28-day forecast-driven garden (6 crops, 24 beds, 3-day rain forecast + soil moisture carryover + daily 2x Wanted).
// Boot, fixed timestep, garden interactions, and summary transitions.
import { bindGardenInput, bedBounds } from './input.js';
import { resolveGardenDay, tendBed } from './garden.js';
import { sellHarvest } from './market.js';
import { mulberry32 } from './random.js';
import { createGardenAudio } from './audio.js';
import { readSceneQuery, stageGarden } from './shots.js';
import { renderGarden } from './render.js';

export function bootGarden(canvas, search) {
  const context = canvas.getContext('2d');
  const { seed, shot } = readSceneQuery(search);
  let { garden, view } = stageGarden(seed, shot);
  const audio = createGardenAudio(seed);
  const random = mulberry32(seed ^ 0x7513ca);
  const effects = {
    pops: new Float32Array(24),
    flashes: new Float32Array(24),
    particles: Array.from({ length: 64 }, () => ({ life: 0, x: 0, y: 0, vx: 0, vy: 0, kind: '' })),
    tag: null,
  };
  let previous = null;
  let accumulator = 0;
  let elapsed = 0;

  bindGardenInput(canvas, {
    unlock: audio.unlock,
    overlay: () => view.overlay?.kind,
    hover(index, cursor) {
      view.hover = index;
      view.cursor = cursor;
    },
    select(tool, id) {
      releaseScene();
      view.tool = tool;
      if (id !== undefined) view.seedId = id;
      draw();
    },
    tend(index) {
      releaseScene();
      const result = tendBed(garden, index, view.tool, view.seedId);
      garden.event = result.message;
      audio.play(result.kind);
      if (result.kind !== 'error') effects.pops[index] = 0.18;
      const bed = bedBounds(index);
      if (result.kind === 'water') {
        burst(bed.x + bed.w / 2, bed.y + 32, 'water', 14);
        effects.tag = { index, text: `+${result.gain} MOISTURE`, kind: 'water', life: 1.0 };
      }
      if (result.kind === 'harvest') {
        const bonus = result.cropId === garden.wanted ? ' (2× WANTED)' : '';
        effects.tag = { index, text: `+${result.value}c${bonus}`, kind: 'harvest', life: 1.25 };
      }
      draw();
    },
    sell() {
      releaseScene();
      const value = sellHarvest(garden);
      garden.event = value ? `Sold the basket for ${value} coins.` : 'The basket is empty.';
      audio.play(value ? 'sell' : 'error');
      if (value) burst(1160, 730, 'coin', 18);
      draw();
    },
    advance() {
      if (view.overlay?.kind === 'end') {
        ({ garden, view } = stageGarden(seed, null));
        effects.tag = null;
      } else if (view.overlay) {
        view.overlay = null;
      } else {
        releaseScene();
        const summary = resolveGardenDay(garden);
        summary.matured.forEach(index => { effects.flashes[index] = 0.05; });
        view.overlay = { kind: garden.finished ? 'end' : 'day', summary };
      }
      draw();
    },
  });

  function releaseScene() {
    view.shot = null;
    view.tag = null;
  }

  function burst(x, y, kind, count) {
    for (const particle of effects.particles) {
      if (particle.life > 0) continue;
      particle.x = x + (random() - 0.5) * 38;
      particle.y = y;
      particle.vx = (random() - 0.5) * 190;
      particle.vy = kind === 'coin' ? -90 - random() * 220 : -30 - random() * 100;
      particle.life = 0.28 + random() * 0.35;
      particle.kind = kind;
      if (--count === 0) break;
    }
  }

  function tick(step) {
    elapsed += step;
    for (let i = 0; i < effects.pops.length; i++) {
      effects.pops[i] = Math.max(0, effects.pops[i] - step);
      effects.flashes[i] = Math.max(0, effects.flashes[i] - step);
    }
    if (effects.tag) {
      effects.tag.life -= step;
      if (effects.tag.life <= 0) effects.tag = null;
    }
    for (const particle of effects.particles) {
      if (particle.life <= 0) continue;
      particle.life -= step;
      particle.x += particle.vx * step;
      particle.y += particle.vy * step;
      particle.vy += 440 * step;
    }
  }

  function draw() {
    renderGarden(context, garden, view, effects, view.shot ? 1.15 : elapsed);
  }

  function frame(now) {
    accumulator += previous === null ? 0 : Math.min(0.1, (now - previous) / 1000);
    previous = now;
    while (accumulator >= 1 / 60) {
      tick(1 / 60);
      accumulator -= 1 / 60;
    }
    draw();
    requestAnimationFrame(frame);
  }

  draw();
  requestAnimationFrame(frame);
}

bootGarden(document.querySelector('canvas'), location.search);
