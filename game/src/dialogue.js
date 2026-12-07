// Every line the game can say. Dialogue is a small queue: a hotspot
// sets one or two lines, the bar shows the first, and a click on the bar
// (or the next hotspot) advances it.
export const LINES = {
  welcome: [
    ['Maren', 'The sky-lights are gone, traveller. No green ribbons tonight — only dark.'],
    ['Maren', 'Help an old keeper: find what the night hid, and bring the lights back.'],
  ],
  window: [
    ['You', 'The moon is full and round. The lights should be dancing by now — but the sky is empty.'],
  ],
  bookshelfFirst: [
    ['You', 'A brass key, wedged between the star charts! It is shaped like a tiny star.'],
    ['Maren', 'Ah — the chest key! I hid it there when my memory was still young.'],
  ],
  bookshelfAgain: [
    ['You', 'Dusty star charts, tide tables, and one very bored spider.'],
  ],
  fireplace: [
    ['You', 'The fire crackles. Maren’s kettle hums a low, sleepy tune.'],
  ],
  chestLocked: [
    ['You', 'Locked. The keyhole is shaped like a tiny star.'],
    ['Maren', 'The chest key is somewhere in this room. I hid it well… too well.'],
  ],
  chestOpen: [
    ['You', 'Inside, wrapped in blue cloth: the Star Chart of the northern sky!'],
    ['Maren', 'There it is! But a chart alone won’t wake the lights — they need a moonpetal.'],
  ],
  chestAgain: [
    ['You', 'Empty now, except for dust and the smell of old cedar.'],
  ],
  doorDark: [
    ['You', 'The garden sleeps under the moon. Take your lantern — the dark out there is thick.'],
  ],
  gardenFirst: [
    ['You', 'Cold air, wet stone, and the smell of night roses. Somewhere out here, a moonpetal.'],
  ],
  fountainDark: [
    ['You', 'Something glimmers under the water — too dark to see. The stone lantern might help.'],
  ],
  fountainPetal: [
    ['You', 'A moonpetal, floating on the water like a small blue star. Got it!'],
  ],
  fountainAgain: [
    ['You', 'The fountain murmurs its old song, low and round.'],
  ],
  lanternLit: [
    ['You', 'The stone lantern wakes! Fireflies rise like sparks from the grass.'],
    ['Maren', 'From inside: “The fireflies remember the way — follow their light!”'],
  ],
  lanternAgain: [
    ['You', 'The stone lantern burns steady and gold. Moths circle it like slow snow.'],
  ],
  rosesClosed: [
    ['You', 'Moonroses, closed tight. They open only for lantern-light.'],
  ],
  rosesOpen: [
    ['You', 'A moonrose opens in the lantern-light, and a petal drifts down onto the path.'],
  ],
  marenHint: [
    ['Maren', 'Two things wake the sky-lights: the Star Chart, and one moonpetal from the garden.'],
  ],
  marenChart: [
    ['Maren', 'The chart is safe! Now — a moonpetal, from the garden fountain. Mind the dark.'],
  ],
  marenWin: [
    ['Maren', 'The chart… the moonpetal… Oh! Look up, traveller — look UP!'],
  ],
  needLantern: [
    ['You', 'A cold stone lantern. It needs a flame — your brass lantern should do.'],
  ],
  useWrong: [
    ['You', 'That doesn’t fit here.'],
  ],
  win: [
    ['Maren', 'The lights return! Ribbons of green and gold ripple across the sky.'],
  ],
};

// A tiny dialogue queue: { lines: [[speaker, text], ...], index }.
export function createDialogue() {
  return { lines: [], index: 0 };
}

export function say(dialogue, key) {
  const lines = LINES[key];
  if (!lines) return;
  dialogue.lines = lines.slice();
  dialogue.index = 0;
}

export function currentLine(dialogue) {
  if (!dialogue.lines.length) return null;
  return dialogue.lines[Math.min(dialogue.index, dialogue.lines.length - 1)];
}

export function advanceDialogue(dialogue) {
  if (!dialogue.lines.length) return false;
  if (dialogue.index < dialogue.lines.length - 1) {
    dialogue.index += 1;
    return true;
  }
  dialogue.lines = [];
  dialogue.index = 0;
  return false;
}

export function dialogueDone(dialogue) {
  return dialogue.lines.length === 0;
}
