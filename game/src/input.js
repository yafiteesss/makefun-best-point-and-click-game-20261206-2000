// Pointer input: hover highlights a hotspot, a click acts on it.
// Coordinates are translated from the displayed canvas back to the
// 960x640 scene the world reasons about.
import { VIEW_W, VIEW_H, DIALOGUE_Y, DIALOGUE_H } from './config.js';
import { hotspotAt, inventoryAt, clickHotspot, clickInventory, clickDialogue, startGame, restart } from './world.js';

export function createInput(canvas, world) {
  function toScene(ev) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = VIEW_W / rect.width;
    const scaleY = VIEW_H / rect.height;
    return {
      x: (ev.clientX - rect.left) * scaleX,
      y: (ev.clientY - rect.top) * scaleY,
    };
  }

  function onMove(ev) {
    const p = toScene(ev);
    const h = hotspotAt(world, p.x, p.y);
    world.hoverId = h ? h.id : null;
    canvas.style.cursor = h || inventoryAt(world, p.x, p.y) ? 'pointer' : 'default';
  }

  function onClick(ev) {
    const p = toScene(ev);
    if (!world.started) {
      startGame(world);
      return;
    }
    if (world.flags.won) {
      restart(world);
      return;
    }
    if (p.y >= DIALOGUE_Y && p.y <= DIALOGUE_Y + DIALOGUE_H) {
      clickDialogue(world);
      return;
    }
    const item = inventoryAt(world, p.x, p.y);
    if (item) {
      clickInventory(world, item);
      return;
    }
    const h = hotspotAt(world, p.x, p.y);
    if (h) clickHotspot(world, h.id);
  }

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('click', onClick);
  return {
    detach() {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('click', onClick);
    },
  };
}
