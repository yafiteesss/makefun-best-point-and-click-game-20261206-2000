// The game state and every rule that changes it. This file knows nothing
// about the canvas or the DOM, so the same logic runs in a browser and in
// a plain node smoke test.
import { SCENES, ITEMS, WIN_TEXT, WIN_SUB } from './config.js';
import { createDialogue, say, advanceDialogue, dialogueDone } from './dialogue.js';

export const EVENT_NONE = 'none';
export const EVENT_PICKUP = 'pickup';
export const EVENT_UNLOCK = 'unlock';
export const EVENT_LIGHT = 'light';
export const EVENT_WIN = 'win';
export const EVENT_SCENE = 'scene';

export function createWorld(random) {
  return {
    random,
    started: false,
    scene: 'study',
    keeperX: 480,
    keeperTargetX: 480,
    keeperFacing: -1,
    tick: 0,
    inventory: ['lantern', 'map'],
    selected: null,
    flags: {
      keyFound: false,
      chestOpen: false,
      lanternLit: false,
      petalFound: false,
      visitedGarden: false,
      won: false,
    },
    dialogue: createDialogue(),
    hoverId: null,
    // Decorative scatter, fixed at creation from the seeded stream.
    stars: Array.from({ length: 70 }, () => ({
      x: random.range(0, 960), y: random.range(0, 200), r: random.range(0.6, 1.8),
      tw: random.range(0, Math.PI * 2),
    })),
    fireflies: Array.from({ length: 26 }, () => ({
      x: random.range(40, 920), y: random.range(120, 420),
      dx: random.range(-14, 14), dy: random.range(-10, 10),
      ph: random.range(0, Math.PI * 2),
    })),
    books: Array.from({ length: 42 }, (_, i) => ({
      shelf: i % 3, w: random.range(7, 13), h: random.range(34, 52),
      hue: random.pick([28, 200, 150, 350, 45, 260]),
    })),
  };
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function giveItem(world, id) {
  if (!hasItem(world, id)) world.inventory.push(id);
}

export function hotspotAt(world, x, y) {
  const list = SCENES[world.scene].hotspots;
  for (const h of list) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function inventoryAt(world, x, y) {
  // Inventory slots are laid out by the renderer; this mirrors it:
  // the INVENTORY label takes the first 130 px, then 86 px slots.
  const slotW = 86, gap = 10, startX = 24 + 130;
  if (y < 468 || y > 516) return null;
  for (let i = 0; i < world.inventory.length; i++) {
    const sx = startX + i * (slotW + gap);
    if (x >= sx && x <= sx + slotW) return world.inventory[i];
  }
  return null;
}

function walkTo(world, x) {
  world.keeperTargetX = Math.max(80, Math.min(900, x));
}

// One fixed step of the keeper's walk. Called 60 times a second.
export function stepWorld(world) {
  world.tick += 1;
  const dx = world.keeperTargetX - world.keeperX;
  if (Math.abs(dx) > 1) {
    world.keeperX += Math.sign(dx) * Math.min(2.6, Math.abs(dx));
    world.keeperFacing = Math.sign(dx);
  }
}

// The heart of the game: what a click on a hotspot does.
export function clickHotspot(world, id) {
  const f = world.flags;
  const d = world.dialogue;
  let event = EVENT_NONE;
  switch (id) {
    case 'window':
      say(d, 'window');
      break;
    case 'bookshelf':
      walkTo(world, 386);
      if (!f.keyFound) {
        f.keyFound = true;
        giveItem(world, 'key');
        say(d, 'bookshelfFirst');
        event = EVENT_PICKUP;
      } else {
        say(d, 'bookshelfAgain');
      }
      break;
    case 'fireplace':
      walkTo(world, 590);
      say(d, 'fireplace');
      break;
    case 'chest': {
      walkTo(world, 776);
      if (!f.keyFound) {
        say(d, 'chestLocked');
      } else if (!f.chestOpen) {
        f.chestOpen = true;
        giveItem(world, 'chart');
        say(d, 'chestOpen');
        event = EVENT_UNLOCK;
      } else {
        say(d, 'chestAgain');
      }
      break;
    }
    case 'door':
      if (world.scene === 'study') {
        walkTo(world, 900);
        say(d, 'doorDark');
        world.scene = 'garden';
        if (!f.visitedGarden) {
          f.visitedGarden = true;
          say(d, 'gardenFirst');
        }
        event = EVENT_SCENE;
      }
      break;
    case 'door-back':
      walkTo(world, 890);
      world.scene = 'study';
      world.keeperX = 880;
      world.keeperTargetX = 880;
      event = EVENT_SCENE;
      break;
    case 'maren': {
      walkTo(world, 490);
      if (f.won) {
        say(d, 'win');
      } else if (hasItem(world, 'chart') && hasItem(world, 'moonpetal')) {
        f.won = true;
        say(d, 'marenWin');
        event = EVENT_WIN;
      } else if (hasItem(world, 'chart')) {
        say(d, 'marenChart');
      } else {
        say(d, 'marenHint');
      }
      break;
    }
    case 'fountain':
      walkTo(world, 225);
      if (f.lanternLit && !f.petalFound) {
        f.petalFound = true;
        giveItem(world, 'moonpetal');
        say(d, 'fountainPetal');
        event = EVENT_PICKUP;
      } else if (!f.lanternLit) {
        say(d, 'fountainDark');
      } else {
        say(d, 'fountainAgain');
      }
      break;
    case 'stone-lantern':
      walkTo(world, 490);
      if (f.lanternLit) {
        say(d, 'lanternAgain');
      } else if (world.selected === 'lantern' || hasItem(world, 'lantern')) {
        f.lanternLit = true;
        say(d, 'lanternLit');
        event = EVENT_LIGHT;
      } else {
        say(d, 'needLantern');
      }
      break;
    case 'roses':
      walkTo(world, 712);
      say(d, f.lanternLit ? 'rosesOpen' : 'rosesClosed');
      break;
    default:
      break;
  }
  world.selected = null;
  return event;
}

// Clicking an inventory item selects it (a second click deselects).
// Clicking a hotspot with an item selected tries the item on it first.
export function clickInventory(world, itemId) {
  world.selected = world.selected === itemId ? null : itemId;
  return world.selected;
}

export function clickDialogue(world) {
  return advanceDialogue(world.dialogue);
}

export function startGame(world) {
  world.started = true;
  if (dialogueDone(world.dialogue)) say(world.dialogue, 'welcome');
}

export function restart(world) {
  const fresh = createWorld(world.random);
  Object.keys(world).forEach((k) => delete world[k]);
  Object.assign(world, fresh);
  world.started = true;
  say(world.dialogue, 'welcome');
}

export function winText() {
  return { title: 'The lights return!', body: WIN_TEXT, sub: WIN_SUB };
}

export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}

export function itemBlurb(id) {
  return ITEMS[id] ? ITEMS[id].blurb : '';
}
