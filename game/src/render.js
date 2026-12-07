// Everything the player sees, painted on one canvas: the scene, the
// keeper, the hotspots, the inventory strip and the dialogue bar.
// No text is drawn from an image — every label is canvas text, so the
// screenshots show the game exactly as a player sees it.
import { VIEW_W, VIEW_H, SCENE_H, STRIP_Y, STRIP_H, DIALOGUE_Y, DIALOGUE_H, SCENES, ITEMS } from './config.js';
import { currentLine } from './dialogue.js';
import { itemName, itemBlurb, winText } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawStars(ctx, world) {
  for (const s of world.stars) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(world.tick / 40 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff8d6';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2);
  g.addColorStop(0, 'rgba(255, 244, 200, 0.55)');
  g.addColorStop(1, 'rgba(255, 244, 200, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7ecd0';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190, 175, 130, 0.7)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2);
  ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.13, 0, Math.PI * 2);
  ctx.fill();
}

// Elder Maren: a small hooded keeper with a lantern, drawn facing the
// way she walks. Her cloak sways a little with each step.
function drawKeeper(ctx, world) {
  const x = world.keeperX;
  const walk = Math.abs(world.keeperTargetX - world.keeperX) > 1
    ? Math.sin(world.tick / 5) * 3 : 0;
  const baseY = 428;
  ctx.save();
  ctx.translate(x, baseY);
  // Lantern glow.
  const glow = ctx.createRadialGradient(18 * world.keeperFacing, -58, 4, 18 * world.keeperFacing, -58, 46);
  glow.addColorStop(0, 'rgba(255, 196, 90, 0.5)');
  glow.addColorStop(1, 'rgba(255, 196, 90, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(18 * world.keeperFacing, -58, 46, 0, Math.PI * 2);
  ctx.fill();
  // Cloak.
  ctx.fillStyle = '#5b3a6e';
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.quadraticCurveTo(-26, -62, -12, -84);
  ctx.lineTo(12, -84);
  ctx.quadraticCurveTo(26, -62, 20, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6d4683';
  ctx.beginPath();
  ctx.moveTo(-12, -84);
  ctx.lineTo(12, -84);
  ctx.lineTo(8, -40);
  ctx.lineTo(-8, -40);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#5b3a6e';
  ctx.beginPath();
  ctx.arc(0, -92, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(3 * world.keeperFacing, -90, 10, 0, Math.PI * 2);
  ctx.fill();
  // White beard.
  ctx.fillStyle = '#e9e6da';
  ctx.beginPath();
  ctx.moveTo(-6, -84);
  ctx.quadraticCurveTo(0, -68, 8, -84);
  ctx.quadraticCurveTo(2, -78, -6, -84);
  ctx.fill();
  // The lantern she carries.
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14 * world.keeperFacing, -72);
  ctx.lineTo(22 * world.keeperFacing, -58);
  ctx.stroke();
  ctx.fillStyle = '#ffca5a';
  rr(ctx, 16 * world.keeperFacing - 5, -64, 12, 14, 3);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(16 * world.keeperFacing - 6, -67, 14, 3);
  // Feet.
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.ellipse(-8 + walk, -2, 7, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(9 - walk, -2, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFire(ctx, world, x, y, w) {
  const flick = Math.sin(world.tick / 6) * 2 + Math.sin(world.tick / 3.7) * 1.5;
  const flames = [
    ['#e25822', 0.9], ['#f08c1e', 0.7], ['#ffd23f', 0.45],
  ];
  for (const [color, s] of flames) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - w * 0.5 * s, y - 26 * s, x + flick, y - (44 + flick) * s);
    ctx.quadraticCurveTo(x + w * 0.5 * s, y - 26 * s, x + w, y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawStudy(ctx, world) {
  // Wall and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#3d2b1e');
  wall.addColorStop(0.75, '#54382a');
  wall.addColorStop(1, '#2e2015');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(0, 372, VIEW_W, 80);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let y = 392; y < SCENE_H; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  // Rug.
  ctx.fillStyle = '#7a2e2e';
  rr(ctx, 300, 400, 380, 44, 10);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  rr(ctx, 312, 408, 356, 28, 8);
  ctx.stroke();
  // Moon window.
  ctx.fillStyle = '#1c2733';
  rr(ctx, 88, 58, 168, 132, 8);
  ctx.fill();
  ctx.save();
  rr(ctx, 88, 58, 168, 132, 8);
  ctx.clip();
  drawStars(ctx, world);
  drawMoon(ctx, 200, 118, 26);
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(172, 58);
  ctx.lineTo(172, 190);
  ctx.moveTo(88, 124);
  ctx.lineTo(256, 124);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 8;
  rr(ctx, 88, 58, 168, 132, 8);
  ctx.stroke();
  // Bookshelf.
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(300, 66, 172, 268);
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(294, 60, 184, 10);
  ctx.fillRect(294, 330, 184, 10);
  world.books.forEach((b, i) => {
    const shelf = b.shelf;
    const bx = 306 + (i % 14) * 12;
    const by = 96 + shelf * 82 - b.h;
    ctx.fillStyle = `hsl(${b.hue}, 45%, 42%)`;
    ctx.fillRect(bx, by, b.w, b.h);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(bx, by, b.w, 3);
  });
  for (let s = 0; s < 3; s++) {
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(300, 96 + s * 82, 172, 8);
  }
  if (!world.flags.keyFound) {
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(330, 150, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fireplace.
  ctx.fillStyle = '#5c5c60';
  ctx.fillRect(516, 196, 148, 168);
  ctx.fillStyle = '#2b2b2e';
  rr(ctx, 536, 252, 108, 112, 8);
  ctx.fill();
  drawFire(ctx, world, 566, 356, 48);
  ctx.fillStyle = '#7a6a58';
  ctx.fillRect(508, 188, 164, 14);
  ctx.fillStyle = '#c98f4e';
  ctx.beginPath();
  ctx.arc(600, 182, 7, 0, Math.PI * 2);
  ctx.fill();
  // Locked chest.
  ctx.fillStyle = '#5a3a1c';
  rr(ctx, 692, 330, 168, 100, 10);
  ctx.fill();
  ctx.fillStyle = '#7a5228';
  ctx.fillRect(692, 330, 168, 26);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(776, 330);
  ctx.lineTo(776, 430);
  ctx.stroke();
  if (world.flags.chestOpen) {
    ctx.fillStyle = 'rgba(255, 210, 63, 0.75)';
    ctx.beginPath();
    ctx.moveTo(700, 332);
    ctx.lineTo(852, 332);
    ctx.lineTo(820, 300);
    ctx.lineTo(732, 300);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', 776, 322);
  } else {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(776, 372, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c1e12';
    ctx.beginPath();
    ctx.arc(776, 372, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Garden door.
  ctx.fillStyle = '#3a2a18';
  rr(ctx, 872, 118, 76, 266, 34);
  ctx.fill();
  ctx.fillStyle = '#1e2f4a';
  rr(ctx, 880, 128, 60, 248, 28);
  ctx.fill();
  drawMoon(ctx, 910, 168, 14);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(884, 256, 4, 0, Math.PI * 2);
  ctx.fill();
  drawKeeper(ctx, world);
}

function drawGarden(ctx, world) {
  const sky = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  sky.addColorStop(0, '#0b1026');
  sky.addColorStop(0.6, '#1d2b4d');
  sky.addColorStop(1, '#2e4632');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  drawStars(ctx, world);
  drawMoon(ctx, 830, 90, 34);
  // Hedge and ground.
  ctx.fillStyle = '#1e3a24';
  ctx.fillRect(0, 300, VIEW_W, 152);
  ctx.fillStyle = '#2c4a2e';
  for (let x = 0; x < VIEW_W; x += 46) {
    ctx.beginPath();
    ctx.arc(x + 23, 306, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#4a3a28';
  ctx.beginPath();
  ctx.moveTo(380, 452);
  ctx.lineTo(580, 452);
  ctx.lineTo(640, 340);
  ctx.lineTo(320, 340);
  ctx.closePath();
  ctx.fill();
  // Fountain.
  ctx.fillStyle = '#6a6a70';
  ctx.beginPath();
  ctx.ellipse(225, 400, 112, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d6a8a';
  ctx.beginPath();
  ctx.ellipse(225, 394, 96, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(225, 390, 60, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a7a80';
  ctx.fillRect(215, 300, 20, 92);
  ctx.fillStyle = '#8a8a90';
  ctx.beginPath();
  ctx.ellipse(225, 300, 34, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9fd4ff';
  ctx.beginPath();
  ctx.arc(225, 282, 5 + Math.sin(world.tick / 8) * 1.5, 0, Math.PI * 2);
  ctx.fill();
  if (!world.flags.petalFound && world.flags.lanternLit) {
    ctx.fillStyle = '#8fb8ff';
    ctx.beginPath();
    ctx.ellipse(258, 392, 10, 6, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stone lantern.
  ctx.fillStyle = '#5c5c60';
  ctx.fillRect(478, 330, 26, 72);
  ctx.fillStyle = '#6e6e74';
  ctx.fillRect(462, 316, 58, 16);
  ctx.fillStyle = '#3d3d42';
  rr(ctx, 468, 258, 46, 58, 6);
  ctx.fill();
  if (world.flags.lanternLit) {
    const g = ctx.createRadialGradient(491, 288, 4, 491, 288, 90);
    g.addColorStop(0, 'rgba(255, 196, 90, 0.55)');
    g.addColorStop(1, 'rgba(255, 196, 90, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(491, 288, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    rr(ctx, 476, 268, 30, 38, 5);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(491, 287, 8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#20242e';
    rr(ctx, 476, 268, 30, 38, 5);
    ctx.fill();
  }
  ctx.fillStyle = '#6e6e74';
  ctx.beginPath();
  ctx.moveTo(456, 258);
  ctx.lineTo(526, 258);
  ctx.lineTo(512, 232);
  ctx.lineTo(470, 232);
  ctx.closePath();
  ctx.fill();
  // Moonrose bush.
  ctx.fillStyle = '#24401f';
  ctx.beginPath();
  ctx.arc(712, 386, 62, 0, Math.PI * 2);
  ctx.arc(662, 400, 40, 0, Math.PI * 2);
  ctx.arc(766, 400, 42, 0, Math.PI * 2);
  ctx.fill();
  const rose = world.flags.lanternLit ? '#c9a7ff' : '#7a4a6e';
  ctx.fillStyle = rose;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(712 + Math.cos(a) * 34, 372 + Math.sin(a) * 20, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fireflies rise once the stone lantern burns.
  if (world.flags.lanternLit) {
    for (const f of world.fireflies) {
      const fx = f.x + Math.sin(world.tick / 24 + f.ph) * f.dx;
      const fy = f.y + Math.cos(world.tick / 31 + f.ph) * f.dy;
      const a = 0.4 + 0.6 * Math.abs(Math.sin(world.tick / 12 + f.ph));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffe27a';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Door back inside: warm light spills from the study.
  ctx.fillStyle = '#3a2a18';
  rr(ctx, 852, 118, 76, 266, 34);
  ctx.fill();
  ctx.fillStyle = '#54382a';
  rr(ctx, 860, 128, 60, 248, 28);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let y = 160; y < 360; y += 34) {
    ctx.beginPath();
    ctx.moveTo(862, y);
    ctx.lineTo(918, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(890, 168, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 210, 63, 0.35)';
  ctx.beginPath();
  ctx.arc(890, 168, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(866, 256, 4, 0, Math.PI * 2);
  ctx.fill();
  drawKeeper(ctx, world);
}

function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2;
  switch (id) {
    case 'lantern':
      ctx.strokeStyle = '#2c1e12';
      ctx.strokeRect(-8, -12, 16, 20);
      ctx.fillStyle = '#ffca5a';
      ctx.fillRect(-6, -10, 12, 16);
      ctx.fillStyle = '#3a2a18';
      ctx.fillRect(-9, -14, 18, 3);
      break;
    case 'map':
      ctx.fillStyle = '#efe3c2';
      ctx.fillRect(-11, -13, 22, 26);
      ctx.strokeStyle = '#8a6a3a';
      ctx.beginPath();
      ctx.moveTo(-7, -5);
      ctx.lineTo(7, -7);
      ctx.moveTo(-7, 2);
      ctx.lineTo(4, 5);
      ctx.moveTo(-7, 9);
      ctx.lineTo(7, 7);
      ctx.stroke();
      break;
    case 'key':
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-6, -4, 6, 0, Math.PI * 2);
      ctx.moveTo(0, -4);
      ctx.lineTo(12, -4);
      ctx.moveTo(8, -4);
      ctx.lineTo(8, 2);
      ctx.moveTo(12, -4);
      ctx.lineTo(12, 2);
      ctx.stroke();
      break;
    case 'chart':
      ctx.fillStyle = '#dfe9f7';
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 15, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2c4a7a';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(-6 + (i % 3) * 6, -8 + Math.floor(i / 3) * 10, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'moonpetal':
      ctx.fillStyle = '#8fb8ff';
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(12, -4, 0, 12);
      ctx.quadraticCurveTo(-12, -4, 0, -14);
      ctx.fill();
      ctx.fillStyle = '#c9d9ff';
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(5, -4, 0, 12);
      ctx.quadraticCurveTo(-5, -4, 0, -14);
      ctx.fill();
      break;
    default:
      break;
  }
  ctx.restore();
}

function drawStrip(ctx, world) {
  ctx.fillStyle = '#2e2015';
  ctx.fillRect(0, STRIP_Y, VIEW_W, STRIP_H);
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(0, STRIP_Y, VIEW_W, 3);
  ctx.fillStyle = '#d9c9a8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, STRIP_Y + 20);
  const slotW = 86, gap = 10, startX = 24;
  world.inventory.forEach((id, i) => {
    const sx = startX + i * (slotW + gap) + 130;
    const sy = STRIP_Y + 8;
    const selected = world.selected === id;
    ctx.fillStyle = selected ? '#6b4a2a' : '#4a3520';
    rr(ctx, sx, sy, slotW, 48, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd23f' : '#8a6a3a';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, sx, sy, slotW, 48, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, sx + slotW / 2, sy + 15);
    ctx.fillStyle = '#efe3c2';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(itemName(id), sx + slotW / 2, sy + 40);
  });
  ctx.fillStyle = '#b09a72';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  const sel = world.selected;
  ctx.fillText(
    sel ? itemBlurb(sel) : 'Click an object, then a hotspot, to use it.',
    VIEW_W - 24, STRIP_Y + 20,
  );
  ctx.fillStyle = '#b09a72';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(SCENES[world.scene].title + '  ·  ' + (world.flags.won ? 'The lights are back!' : 'Find the sky-lights'), VIEW_W - 24, STRIP_Y + 44);
}

function drawDialogue(ctx, world) {
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(0, DIALOGUE_Y, VIEW_W, DIALOGUE_H);
  ctx.fillStyle = '#efe3c2';
  rr(ctx, 16, DIALOGUE_Y + 10, VIEW_W - 32, DIALOGUE_H - 20, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  rr(ctx, 16, DIALOGUE_Y + 10, VIEW_W - 32, DIALOGUE_H - 20, 10);
  ctx.stroke();
  const line = currentLine(world.dialogue);
  ctx.textAlign = 'left';
  if (line) {
    const [speaker, text] = line;
    ctx.fillStyle = '#5b3a6e';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(speaker, 36, DIALOGUE_Y + 36);
    ctx.fillStyle = '#2c1e12';
    ctx.font = '16px Georgia, serif';
    const lines = wrapText(ctx, text, VIEW_W - 72);
    lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, 36, DIALOGUE_Y + 60 + i * 22));
    ctx.fillStyle = '#8a6a3a';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▼', VIEW_W - 36, DIALOGUE_Y + DIALOGUE_H - 18);
  } else {
    ctx.fillStyle = '#6a5a42';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Click a glowing hotspot to look closer. Click Maren when you are ready.', 36, DIALOGUE_Y + 52);
  }
}

function drawHotspotHints(ctx, world) {
  const list = SCENES[world.scene].hotspots;
  for (const h of list) {
    const hover = world.hoverId === h.id;
    const pulse = 0.5 + 0.3 * Math.sin(world.tick / 14);
    ctx.save();
    if (hover) {
      ctx.strokeStyle = `rgba(255, 210, 63, 0.95)`;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 5]);
      rr(ctx, h.x, h.y, h.w, h.h, 12);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(20, 14, 8, 0.85)';
      ctx.font = 'bold 14px Georgia, serif';
      const tw = ctx.measureText(h.label).width;
      const lx = Math.max(8, Math.min(VIEW_W - tw - 28, h.x + h.w / 2 - tw / 2 - 8));
      rr(ctx, lx, h.y - 30, tw + 16, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.textAlign = 'left';
      ctx.fillText(h.label, lx + 8, h.y - 13);
    } else {
      ctx.globalAlpha = pulse * 0.55;
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 2;
      rr(ctx, h.x, h.y, h.w, h.h, 12);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(10, 8, 16, 0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawStars(ctx, world);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('The Lantern Keeper', VIEW_W / 2, 220);
  ctx.fillStyle = '#efe3c2';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('A point-and-click tale of one long night', VIEW_W / 2, 260);
  ctx.fillStyle = '#b09a72';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click the glowing hotspots. Find the key, wake the lantern,', VIEW_W / 2, 320);
  ctx.fillText('and bring the sky-lights back before dawn.', VIEW_W / 2, 344);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', VIEW_W / 2, 420);
}

function drawWin(ctx, world) {
  ctx.fillStyle = 'rgba(10, 16, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  const w = winText();
  ctx.fillStyle = '#efe3c2';
  rr(ctx, 180, 110, 600, 220, 14);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  rr(ctx, 180, 110, 600, 220, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5b3a6e';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(w.title, VIEW_W / 2, 158);
  ctx.fillStyle = '#2c1e12';
  ctx.font = '16px Georgia, serif';
  const lines = wrapText(ctx, w.body, 540);
  lines.forEach((l, i) => ctx.fillText(l, VIEW_W / 2, 192 + i * 22));
  ctx.fillStyle = '#6a5a42';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText(w.sub, VIEW_W / 2, 192 + lines.length * 22 + 12);
  ctx.fillStyle = '#5b3a6e';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('— Click anywhere to play again —', VIEW_W / 2, 300);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    paint(world) {
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);
      if (world.scene === 'study') drawStudy(ctx, world);
      else drawGarden(ctx, world);
      drawHotspotHints(ctx, world);
      drawStrip(ctx, world);
      drawDialogue(ctx, world);
      if (!world.started) drawTitle(ctx, world);
      else if (world.flags.won) drawWin(ctx, world);
    },
  };
}
