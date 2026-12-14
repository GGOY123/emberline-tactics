// Unit sprites and the information that sits on them: bold canvas silhouettes with white
// hero outlines, HP bars, class icons, active bounce and gold ring, guard/slow marks, and
// the enemy intent arrow that appears before an ash unit moves. ~56px figures, no images.

import { BOARD, PALETTE } from './config.js';
import { activeUnit } from './state.js';
import { tileCenter } from './render-board.js';

const TAU = Math.PI * 2;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function outline(ctx, colour, width = 2) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawWarden(ctx, time) {
  // Broad pauldrons, a tall gold-rimmed shield and a maul: the widest hero silhouette.
  const breathe = Math.sin(time * 2.2) * 0.6;
  ctx.fillStyle = '#43545c';
  ctx.beginPath();
  ctx.arc(-13, -9 + breathe, 7, 0, TAU);
  ctx.arc(13, -9 + breathe, 7, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#35434a';
  roundRect(ctx, -15, -12 + breathe, 30, 30, 9);
  ctx.fill();
  outline(ctx, PALETTE.heroWhite, 2.4);
  ctx.fillStyle = PALETTE.heroGold;
  roundRect(ctx, -9, -7 + breathe, 18, 19, 5);
  ctx.fill();
  // Helmet with a dark visor slit.
  ctx.fillStyle = '#e8bd63';
  ctx.beginPath();
  ctx.arc(0, -21 + breathe, 9.5, 0, TAU);
  ctx.fill();
  outline(ctx, PALETTE.heroWhite, 1.8);
  ctx.fillStyle = '#203238';
  ctx.fillRect(-6.5, -23 + breathe, 13, 4.5);
  // Maul, held out to the right.
  ctx.strokeStyle = '#a97b41';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(18, -10 + breathe);
  ctx.lineTo(20, 14);
  ctx.stroke();
  ctx.fillStyle = '#9aa4a6';
  roundRect(ctx, 12, -18 + breathe, 15, 12, 3);
  ctx.fill();
  outline(ctx, PALETTE.heroWhite, 1.8);
  // The shield is the read: broad, gold-rimmed, teal boss.
  ctx.fillStyle = '#35616a';
  roundRect(ctx, -28, -13, 16, 29, 6);
  ctx.fill();
  outline(ctx, PALETTE.heroGold, 2.6);
  ctx.strokeStyle = 'rgba(246, 201, 107, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-20, -8);
  ctx.lineTo(-20, 11);
  ctx.stroke();
  ctx.fillStyle = PALETTE.heroTeal;
  ctx.beginPath();
  ctx.arc(-20, 1, 3.8, 0, TAU);
  ctx.fill();
}

function drawArcher(ctx, time) {
  // A thin frame, a tall bow and a hanging lantern: Sella's aura source is on the sprite.
  const sway = Math.sin(time * 1.8) * 0.6;
  const glow = ctx.createRadialGradient(-13, -1, 1, -13, -1, 21);
  glow.addColorStop(0, 'rgba(255, 220, 140, 0.7)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(-13, -1, 21, 0, TAU);
  ctx.fill();
  // Slim body and a teal mantle, the archer's accent.
  ctx.fillStyle = '#3c4b46';
  roundRect(ctx, -8, -11 + sway, 16, 30, 7);
  ctx.fill();
  outline(ctx, PALETTE.heroWhite, 2);
  ctx.fillStyle = PALETTE.heroTeal;
  ctx.beginPath();
  ctx.moveTo(-10, 16 + sway);
  ctx.lineTo(0, 21 + sway);
  ctx.lineTo(10, 16 + sway);
  ctx.lineTo(7, 3 + sway);
  ctx.lineTo(-7, 3 + sway);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.heroGold;
  ctx.beginPath();
  ctx.arc(0, -19 + sway, 8.5, 0, TAU);
  ctx.fill();
  outline(ctx, PALETTE.heroWhite, 1.5);
  // The bow: a larger arc than any other sprite carries.
  ctx.strokeStyle = '#d8b874';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(12, -1, 15, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(238, 243, 238, 0.85)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(12, -16);
  ctx.lineTo(12, 14);
  ctx.stroke();
  // Lantern on the bow hand.
  ctx.fillStyle = PALETTE.lanternGlow;
  ctx.beginPath();
  ctx.arc(-13, -1, 5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#7b5a2e';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-13, -6);
  ctx.lineTo(-13, -12);
  ctx.lineTo(-6, -12);
  ctx.stroke();
}

function drawTidecaller(ctx, time) {
  // Tall robe, a cyan wave band and an orbed staff: the support caster's read.
  ctx.fillStyle = '#2e4550';
  ctx.beginPath();
  ctx.moveTo(-12, 17);
  ctx.lineTo(-7, -8);
  ctx.lineTo(7, -8);
  ctx.lineTo(13, 17);
  ctx.closePath();
  ctx.fill();
  outline(ctx, PALETTE.heroWhite, 2);
  ctx.fillStyle = '#3e7180';
  ctx.beginPath();
  ctx.moveTo(-11, 9);
  ctx.quadraticCurveTo(0, 13, 11, 9);
  ctx.lineTo(13, 17);
  ctx.lineTo(-12, 17);
  ctx.closePath();
  ctx.fill();
  // Rising wave crease across the robe.
  ctx.strokeStyle = PALETTE.heroTeal;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, 4);
  ctx.quadraticCurveTo(-2, 8, 3, 4);
  ctx.quadraticCurveTo(7, 1, 10, 5);
  ctx.stroke();
  ctx.fillStyle = PALETTE.heroTeal;
  ctx.beginPath();
  ctx.arc(0, -18, 8, 0, TAU);
  ctx.fill();
  outline(ctx, PALETTE.heroWhite, 1.5);
  // Staff with a water orb and two rings.
  ctx.strokeStyle = '#b98546';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(18, -21);
  ctx.lineTo(18, 17);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.heroTeal;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.arc(18, -23, 7, 0, Math.PI * 1.6);
  ctx.stroke();
  ctx.fillStyle = '#8fe6e0';
  ctx.beginPath();
  ctx.arc(18, -23, 4 + Math.sin(time * 3) * 0.7, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(143, 230, 224, 0.6)';
  ctx.lineWidth = 1;
  for (let ring = 0; ring < 2; ring += 1) {
    ctx.beginPath();
    ctx.arc(18, -23, 6 + ring * 4, 0, TAU);
    ctx.stroke();
  }
}

function drawSkirmisher(ctx, time) {
  // Lean hooded frame with twin knives held wide: the skirmisher's whole silhouette.
  const step = Math.sin(time * 4) * 1.2;
  ctx.save();
  ctx.rotate(-0.12);
  ctx.fillStyle = '#24383d';
  ctx.beginPath();
  ctx.moveTo(-14, 13 + step);
  ctx.lineTo(-8, -10);
  ctx.lineTo(0, -23);
  ctx.lineTo(8, -10);
  ctx.lineTo(14, 13 - step);
  ctx.lineTo(6, 10);
  ctx.lineTo(0, 14);
  ctx.lineTo(-6, 10);
  ctx.closePath();
  ctx.fill();
  outline(ctx, PALETTE.heroWhite, 2);
  // Hood and mask.
  ctx.fillStyle = '#203035';
  ctx.beginPath();
  ctx.moveTo(-9, -10);
  ctx.lineTo(0, -23);
  ctx.lineTo(9, -10);
  ctx.lineTo(5, -5);
  ctx.lineTo(-5, -5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.heroTeal;
  ctx.fillRect(-5, -11, 10, 2.4);
  ctx.fillStyle = '#0d171a';
  ctx.fillRect(-4.5, -12.2, 9, 1);
  ctx.fillStyle = PALETTE.heroGold;
  ctx.beginPath();
  ctx.arc(-9, 5, 3, 0, TAU);
  ctx.fill();
  // Twin knives, angled out and up.
  ctx.strokeStyle = '#e6efec';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-16, -2);
  ctx.lineTo(-25, -15);
  ctx.moveTo(16, -2);
  ctx.lineTo(25, -15);
  ctx.stroke();
  ctx.strokeStyle = '#8a642f';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-14, 2);
  ctx.lineTo(-16, -2);
  ctx.moveTo(14, 2);
  ctx.lineTo(16, -2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(246, 201, 107, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-13, 12);
  ctx.lineTo(-19, 18);
  ctx.moveTo(13, 12);
  ctx.lineTo(19, 18);
  ctx.stroke();
  ctx.restore();
}

function drawWraith(ctx, time) {
  // A hooded scrap of ash that never quite touches the ground.
  const float = Math.sin(time * 2 + 1.3) * 2;
  ctx.save();
  ctx.translate(0, float);
  ctx.fillStyle = 'rgba(232, 97, 82, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 20, 7, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#6d2a2a';
  ctx.beginPath();
  ctx.moveTo(-14, 14);
  ctx.lineTo(-10, -12);
  ctx.quadraticCurveTo(0, -27, 10, -12);
  ctx.lineTo(14, 14);
  ctx.lineTo(7, 9);
  ctx.lineTo(3, 17);
  ctx.lineTo(-2, 9);
  ctx.lineTo(-8, 18);
  ctx.closePath();
  ctx.fill();
  outline(ctx, PALETTE.enemyCoral, 1.8);
  ctx.fillStyle = '#241416';
  ctx.beginPath();
  ctx.moveTo(-9, -9);
  ctx.quadraticCurveTo(0, -22, 9, -9);
  ctx.lineTo(6, -3);
  ctx.lineTo(-6, -3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.enemyGlow;
  ctx.beginPath();
  ctx.arc(-4, -7, 1.8, 0, TAU);
  ctx.arc(4, -7, 1.8, 0, TAU);
  ctx.fill();
  // Ember motes.
  for (let mote = 0; mote < 3; mote += 1) {
    const alpha = 0.4 + 0.3 * Math.sin(time * 3 + mote);
    ctx.fillStyle = `rgba(255, 138, 106, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(-12 + mote * 8, -20 - mote * 5 + Math.sin(time * 2 + mote) * 2, 1.4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBrute(ctx, time) {
  // Wide, horned, cracked with cinders.
  const stomp = Math.sin(time * 2.1) * 1;
  ctx.save();
  ctx.translate(0, stomp);
  ctx.fillStyle = '#4a2626';
  roundRect(ctx, -22, -10, 44, 31, 10);
  ctx.fill();
  outline(ctx, PALETTE.enemyCoral, 2.2);
  ctx.fillStyle = '#823c34';
  ctx.beginPath();
  ctx.arc(0, -18, 12, 0, TAU);
  ctx.fill();
  outline(ctx, PALETTE.enemyCoral, 1.8);
  // Horns and fists.
  ctx.fillStyle = '#d9b08c';
  ctx.beginPath();
  ctx.moveTo(-11, -24);
  ctx.lineTo(-21, -35);
  ctx.lineTo(-8, -30);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(11, -24);
  ctx.lineTo(21, -35);
  ctx.lineTo(8, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5c2b27';
  ctx.beginPath();
  ctx.arc(-25, 9, 8, 0, TAU);
  ctx.arc(25, 9, 8, 0, TAU);
  ctx.fill();
  outline(ctx, PALETTE.enemyCoral, 1.5);
  // Cinder cracks.
  ctx.strokeStyle = PALETTE.enemyGlow;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-9, 3);
  ctx.lineTo(-4, 8);
  ctx.lineTo(-6, 15);
  ctx.moveTo(8, 0);
  ctx.lineTo(4, 7);
  ctx.lineTo(10, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.enemyGlow;
  ctx.beginPath();
  ctx.arc(-4, -17, 2, 0, TAU);
  ctx.arc(4, -17, 2, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawSmokeBow(ctx, time) {
  ctx.fillStyle = '#58302c';
  ctx.beginPath();
  ctx.moveTo(-9, 17);
  ctx.lineTo(-7, -10);
  ctx.quadraticCurveTo(0, -21, 8, -10);
  ctx.lineTo(11, 17);
  ctx.closePath();
  ctx.fill();
  outline(ctx, PALETTE.enemyCoral, 1.7);
  ctx.fillStyle = '#2c1a1a';
  ctx.beginPath();
  ctx.arc(0, -13, 7, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PALETTE.enemyGlow;
  ctx.beginPath();
  ctx.arc(-2, -13, 1.5, 0, TAU);
  ctx.arc(3, -13, 1.5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#a86a53';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(16, -2, 15, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232, 97, 82, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.quadraticCurveTo(-18, -6, -14, -14);
  ctx.quadraticCurveTo(-22, -19, -18, -26);
  ctx.stroke();
  for (let puff = 0; puff < 3; puff += 1) {
    const alpha = 0.22 + 0.18 * Math.sin(time * 2 + puff);
    ctx.fillStyle = `rgba(190, 110, 90, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(-17 - puff * 4, -20 - puff * 7 + Math.sin(time + puff) * 2, 4 + puff, 0, TAU);
    ctx.fill();
  }
}

function drawBell(ctx, time) {
  const sway = Math.sin(time * 1.7) * 0.08;
  ctx.save();
  ctx.rotate(sway);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 27);
  glow.addColorStop(0, 'rgba(255, 138, 106, 0.26)');
  glow.addColorStop(1, 'rgba(255, 90, 80, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 27, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#7a4434';
  ctx.beginPath();
  ctx.moveTo(-13, 14);
  ctx.quadraticCurveTo(-19, 6, -11, -13);
  ctx.quadraticCurveTo(0, -24, 11, -13);
  ctx.quadraticCurveTo(19, 6, 13, 14);
  ctx.closePath();
  ctx.fill();
  outline(ctx, PALETTE.enemyCoral, 2);
  ctx.fillStyle = '#3d241e';
  ctx.beginPath();
  ctx.arc(0, 12, 3.5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 138, 106, 0.6)';
  ctx.lineWidth = 1.4;
  for (let ring = 0; ring < 3; ring += 1) {
    const radius = 19 + ring * 6 + Math.sin(time * 3 + ring) * 2;
    ctx.beginPath();
    ctx.arc(0, -2, radius, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
  }
  ctx.restore();
}

const SPRITES = {
  warden: drawWarden,
  archer: drawArcher,
  tidecaller: drawTidecaller,
  skirmisher: drawSkirmisher,
  wraith: drawWraith,
  brute: drawBrute,
  smokebow: drawSmokeBow,
  bell: drawBell,
};

function classGlyph(ctx, unit) {
  const glyphs = {
    bram: 'shield',
    sella: 'bow',
    noor: 'wave',
    kit: 'knife',
    wraith: 'wisp',
    brute: 'fist',
    archer: 'bow',
    bell: 'bell',
  };
  return glyphs[unit.kind] ?? 'dot';
}

function drawClassIcon(ctx, unit, x, y) {
  const enemy = unit.side === 'enemy';
  ctx.fillStyle = enemy ? '#3b1e1e' : '#1b3034';
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = enemy ? 'rgba(232, 97, 82, 0.85)' : 'rgba(246, 201, 107, 0.85)';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.strokeStyle = enemy ? PALETTE.enemyGlow : PALETTE.heroGold;
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = 1.6;
  const glyph = classGlyph(ctx, unit);
  if (glyph === 'shield') {
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x + 3.5, y - 2.5);
    ctx.lineTo(x + 2.5, y + 3);
    ctx.lineTo(x, y + 4.5);
    ctx.lineTo(x - 2.5, y + 3);
    ctx.lineTo(x - 3.5, y - 2.5);
    ctx.closePath();
    ctx.stroke();
  } else if (glyph === 'bow') {
    ctx.beginPath();
    ctx.arc(x + 1, y, 4, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 1, y - 4);
    ctx.lineTo(x + 1, y + 4);
    ctx.stroke();
  } else if (glyph === 'wave') {
    ctx.beginPath();
    ctx.arc(x - 2, y, 3, Math.PI, TAU);
    ctx.arc(x + 2, y, 3, Math.PI, TAU);
    ctx.stroke();
  } else if (glyph === 'knife') {
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 3);
    ctx.lineTo(x + 4, y - 4);
    ctx.moveTo(x - 4, y - 4);
    ctx.lineTo(x + 4, y + 3);
    ctx.stroke();
  } else if (glyph === 'wisp') {
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 1, 0, TAU);
    ctx.fill();
  } else if (glyph === 'fist') {
    roundRect(ctx, x - 4, y - 3, 8, 7, 2);
    ctx.stroke();
  } else if (glyph === 'bell') {
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 3);
    ctx.quadraticCurveTo(x - 5, y - 4, x, y - 5);
    ctx.quadraticCurveTo(x + 5, y - 4, x + 4, y + 3);
    ctx.closePath();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, TAU);
    ctx.fill();
  }
}

function drawHpBar(ctx, unit, x, y) {
  const width = 46;
  const ratio = Math.max(0, unit.hp / unit.maxHp);
  ctx.fillStyle = 'rgba(5, 12, 14, 0.78)';
  roundRect(ctx, x - width / 2 - 1, y - 1, width + 2, 7, 3);
  ctx.fill();
  ctx.fillStyle = ratio > 0.6 ? '#6dcc8d' : ratio > 0.3 ? '#e5b456' : '#e86152';
  roundRect(ctx, x - width / 2, y, Math.max(2, width * ratio), 5, 2.5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(238, 243, 238, 0.38)';
  ctx.lineWidth = 0.8;
  roundRect(ctx, x - width / 2 - 1, y - 1, width + 2, 7, 3);
  ctx.stroke();
  if (unit.hp < unit.maxHp) {
    ctx.fillStyle = 'rgba(238, 243, 238, 0.9)';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`${unit.hp}`, x, y - 3);
  }
}

function drawStatusMarks(ctx, unit, x, y, time) {
  let offset = 0;
  if (unit.guard) {
    ctx.fillStyle = '#6f9fd8';
    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x - 5, y - 3);
    ctx.lineTo(x - 1, y);
    ctx.lineTo(x - 1, y + 5);
    ctx.lineTo(x - 5, y + 7);
    ctx.lineTo(x - 9, y + 5);
    ctx.closePath();
    ctx.fill();
    offset += 9;
  }
  if (unit.slowed) {
    ctx.fillStyle = '#7fd7e8';
    ctx.beginPath();
    ctx.arc(x - 9 + offset, y + 2, 3.2, 0, TAU);
    ctx.fill();
    offset += 8;
  }
  if (unit.aimBuff > 0) {
    ctx.fillStyle = PALETTE.lanternGlow;
    const pulse = 0.7 + 0.3 * Math.sin(time * 5);
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(x - 9 + offset, y + 2, 3.2, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawActiveRing(ctx, unit, centre, time) {
  const pulse = 0.85 + 0.15 * Math.sin(time * 5);
  ctx.strokeStyle = `rgba(246, 201, 107, ${pulse.toFixed(3)})`;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(centre.x, centre.y + 21, 24, 9, 0, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(246, 201, 107, 0.24)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(centre.x, centre.y + 21, 27, 11, 0, 0, TAU);
  ctx.stroke();
}

function drawIntent(ctx, state, ui, time) {
  if (ui.intent === null) return;
  const unit = state.units.find((other) => other.id === ui.intent.unitId && other.alive);
  if (unit === undefined) return;
  const from = tileCenter(unit.x, unit.y);
  const moveTo = ui.intent.moveTo ?? { x: unit.x, y: unit.y };
  const target = ui.intent.targetId === null ? null : state.units.find((other) => other.id === ui.intent.targetId && other.alive);
  const pulse = 0.55 + 0.45 * Math.sin(time * 4);
  const goal = target === null ? tileCenter(moveTo.x, moveTo.y) : tileCenter(target.x, target.y);
  ctx.strokeStyle = `rgba(255, 128, 100, ${pulse.toFixed(3)})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.moveTo(from.x, from.y - 6);
  ctx.lineTo(goal.x, goal.y - 6);
  ctx.stroke();
  ctx.setLineDash([]);
  const angle = Math.atan2(goal.y - from.y, goal.x - from.x);
  ctx.fillStyle = ctx.strokeStyle;
  ctx.beginPath();
  ctx.moveTo(goal.x, goal.y - 6);
  ctx.lineTo(goal.x - Math.cos(angle - 0.45) * 12, goal.y - Math.sin(angle - 0.45) * 12 - 6);
  ctx.lineTo(goal.x - Math.cos(angle + 0.45) * 12, goal.y - Math.sin(angle + 0.45) * 12 - 6);
  ctx.closePath();
  ctx.fill();
  // Intent medallion above the enemy: sword for an attack, boot for a move.
  const iconX = from.x;
  const iconY = from.y - 46;
  ctx.fillStyle = 'rgba(24, 12, 12, 0.9)';
  ctx.beginPath();
  ctx.arc(iconX, iconY, 10, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PALETTE.enemyCoral;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.enemyGlow;
  ctx.fillStyle = PALETTE.enemyGlow;
  ctx.lineWidth = 1.8;
  if (ui.intent.action === 'attack') {
    ctx.beginPath();
    ctx.moveTo(iconX - 4, iconY + 4);
    ctx.lineTo(iconX + 4, iconY - 4);
    ctx.moveTo(iconX - 4, iconY - 4);
    ctx.lineTo(iconX + 4, iconY + 4);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(iconX - 4, iconY + 4);
    ctx.lineTo(iconX - 4, iconY - 3);
    ctx.lineTo(iconX + 2, iconY - 3);
    ctx.lineTo(iconX + 2, iconY - 6);
    ctx.lineTo(iconX + 5, iconY - 1);
    ctx.lineTo(iconX + 2, iconY + 2);
    ctx.lineTo(iconX + 2, iconY + 4);
    ctx.lineTo(iconX - 1, iconY + 4);
    ctx.stroke();
  }
  if (target !== null) {
    const ring = 0.6 + 0.4 * Math.sin(time * 4);
    ctx.strokeStyle = `rgba(255, 128, 100, ${ring.toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(goal.x, goal.y + 18, 18, 0, TAU);
    ctx.stroke();
  }
}

export function createUnitRenderer() {
  function draw(ctx, state, ui, time) {
    drawIntent(ctx, state, ui, time);
    const active = activeUnit(state);
    for (const unit of state.units) {
      if (!unit.alive) continue;
      const centre = tileCenter(unit.x, unit.y);
      const isActive = active !== null && active.id === unit.id && (state.phase === 'hero' || state.phase === 'action' || state.phase === 'dash' || state.phase === 'enemy');
      const bounce = isActive ? Math.sin(time * 6) * 2 - 2 : 0;
      const hovered = ui.hoverId === unit.id;

      if (isActive) drawActiveRing(ctx, unit, centre, time);
      if (hovered) {
        ctx.strokeStyle = 'rgba(238, 243, 238, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(centre.x, centre.y - 2, 29, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (ui.forecastTargetId === unit.id) {
        const pulse = 0.6 + 0.4 * Math.sin(time * 5);
        ctx.strokeStyle = `rgba(255, 128, 100, ${pulse.toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(centre.x, centre.y - 1, 31, 0, TAU);
        ctx.stroke();
      }

      // Shadow keeps every silhouette grounded on the causeway.
      ctx.fillStyle = 'rgba(4, 10, 12, 0.34)';
      ctx.beginPath();
      ctx.ellipse(centre.x, centre.y + 20, 21, 6.5, 0, 0, TAU);
      ctx.fill();

      ctx.save();
      ctx.translate(centre.x, centre.y + bounce);
      ctx.scale(1.08, 1.08);
      const sprite = SPRITES[unit.sprite] ?? drawWraith;
      sprite(ctx, time);
      ctx.restore();

      drawHpBar(ctx, unit, centre.x, centre.y - 36 + bounce);
      drawClassIcon(ctx, unit, centre.x, centre.y - 50 + bounce);
      drawStatusMarks(ctx, unit, centre.x + 9, centre.y - 48 + bounce, time);
    }
  }
  return { draw };
}

/** Small helper for the HUD: a unit's tile centre, so portrait chips can glow. */
export function unitCentre(unit) {
  return tileCenter(unit.x, unit.y);
}

export { BOARD };
