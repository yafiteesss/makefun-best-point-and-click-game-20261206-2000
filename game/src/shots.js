// Deterministic staged states for screenshots: each shot sets the world
// to one moment of the story, paints it at a fixed tick, and reports
// ready, so a screenshot is a real render of the game's own code.
import { say } from './dialogue.js';
import { giveItem } from './world.js';

export function stageShot(world, shot) {
  world.started = true;
  world.tick = 48;
  switch (shot) {
    case 'start':
      world.scene = 'study';
      world.keeperX = 480;
      world.keeperTargetX = 480;
      say(world.dialogue, 'welcome');
      break;
    case 'study':
      world.scene = 'study';
      world.flags.keyFound = true;
      world.flags.chestOpen = true;
      giveItem(world, 'key');
      giveItem(world, 'chart');
      world.keeperX = 760;
      world.keeperTargetX = 760;
      say(world.dialogue, 'chestOpen');
      break;
    case 'garden':
      world.scene = 'garden';
      world.flags.keyFound = true;
      world.flags.chestOpen = true;
      world.flags.lanternLit = true;
      world.flags.petalFound = true;
      giveItem(world, 'key');
      giveItem(world, 'chart');
      giveItem(world, 'moonpetal');
      world.keeperX = 490;
      world.keeperTargetX = 490;
      say(world.dialogue, 'lanternLit');
      break;
    case 'win':
      world.scene = 'study';
      world.flags.keyFound = true;
      world.flags.chestOpen = true;
      world.flags.lanternLit = true;
      world.flags.petalFound = true;
      world.flags.won = true;
      giveItem(world, 'key');
      giveItem(world, 'chart');
      giveItem(world, 'moonpetal');
      world.keeperX = 480;
      world.keeperTargetX = 480;
      say(world.dialogue, 'marenWin');
      break;
    default:
      return false;
  }
  return true;
}
