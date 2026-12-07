// Layout and content constants for The Lantern Keeper.
// The canvas is 960x640: the painted scene on top, the inventory strip
// in the middle, and the dialogue bar along the bottom.
export const VIEW_W = 960;
export const VIEW_H = 640;
export const SCENE_H = 452;
export const STRIP_Y = 460;
export const STRIP_H = 64;
export const DIALOGUE_Y = 532;
export const DIALOGUE_H = 100;

// The five things a traveller can carry. Two are in the strip from the
// first screen, so the game always shows a real inventory.
export const ITEMS = {
  lantern: { name: 'Brass Lantern', blurb: 'Warm light, still burning.' },
  map: { name: 'Old Map', blurb: 'The valley, inked by hand.' },
  key: { name: 'Brass Key', blurb: 'Shaped like a tiny star.' },
  chart: { name: 'Star Chart', blurb: 'The northern sky, charted.' },
  moonpetal: { name: 'Moonpetal', blurb: 'It glows faintly blue.' },
};

// Hotspots are rectangles in scene coordinates. `look` is what a plain
// click says; `use` runs when the right inventory item is selected.
export const SCENES = {
  study: {
    title: "The Keeper's Study",
    hotspots: [
      { id: 'window', label: 'Moon Window', x: 88, y: 58, w: 168, h: 132 },
      { id: 'bookshelf', label: 'Dusty Bookshelf', x: 300, y: 66, w: 172, h: 268 },
      { id: 'maren', label: 'Elder Maren', x: 440, y: 236, w: 100, h: 196 },
      { id: 'fireplace', label: 'Fireplace', x: 516, y: 196, w: 148, h: 168 },
      { id: 'chest', label: 'Locked Chest', x: 692, y: 330, w: 168, h: 100 },
      { id: 'door', label: 'Garden Door', x: 872, y: 118, w: 76, h: 266 },
    ],
  },
  garden: {
    title: 'Moonlit Garden',
    hotspots: [
      { id: 'fountain', label: 'Old Fountain', x: 118, y: 216, w: 214, h: 206 },
      { id: 'stone-lantern', label: 'Stone Lantern', x: 420, y: 176, w: 142, h: 226 },
      { id: 'roses', label: 'Moonrose Bush', x: 622, y: 296, w: 180, h: 134 },
      { id: 'door-back', label: 'Back Inside', x: 852, y: 118, w: 76, h: 266 },
    ],
  },
};

export const WIN_TEXT =
  'The lights return! Ribbons of green and gold ripple across the sky, ' +
  'and Maren laughs for the first time in years.';
export const WIN_SUB =
  'Thank you, traveller. The Lantern Keeper’s Study — completed in one night.';
