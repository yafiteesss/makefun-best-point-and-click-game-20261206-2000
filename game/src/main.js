// Boot and the one loop for The Lantern Keeper: input is read every
// frame, the world advances in fixed 1/60 s steps, and the renderer
// paints what is there. The game moves between two scenes — the study
// and the moonlit garden — and ends when the sky-lights return.
//
// ?seed=N fixes the decorative scatter. ?shot=start|study|garden|win
// (with &seed=N) stages that moment instead of running the loop, paints
// it twice and sets window.__shotReady for a screenshot.
import { VIEW_W, VIEW_H } from './config.js';
import { createRandom } from './random.js';
import { createWorld, stepWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
// Size the canvas first: resizing later would wipe what was painted.
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
createInput(canvas, world);

function announce() {
  const line = world.dialogue.lines[world.dialogue.index];
  status.textContent = line ? line[0] + ': ' + line[1] : '';
}

if (shot) {
  // A staged screenshot: paint the moment twice, then report ready.
  stageShot(world, shot);
  renderer.paint(world);
  renderer.paint(world);
  announce();
  window.__shotReady = true;
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= 1 / 60) {
      stepWorld(world);
      acc -= 1 / 60;
    }
    renderer.paint(world);
    announce();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
