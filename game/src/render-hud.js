// HUD: title and objective, initiative chips, the big combat forecast, action buttons, the
// last six log lines, terrain tooltip, enemy-turn banner, help and the victory/defeat panel.
// It also exports the action-button rectangles so input.js and main.js hit-test exactly what
// is drawn instead of keeping a second copy of the layout.

import { FIELD, FONT, PALETTE, SIDEBAR, TOPBAR, UI } from './config.js';
import { activeUnit, accuracy, objectiveText, summary } from './state.js';
import { isShrine, terrainName, terrainAt } from './terrain.js';
import { unitById } from './units.js';

const TAU = Math.PI * 2;

function font(size, weight = '') {
  return `${weight ? `${weight} ` : ''}${size}px ${FONT}`;
}

function text(ctx, value, x, y, size, colour, align = 'left', weight = '', baseline = 'alphabetic') {
  ctx.font = font(size, weight);
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(value, x, y);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = 'rgba(12, 24, 29, 0.92)', edge = PALETTE.panelEdge) {
  roundRect(ctx, x, y, w, h, 7);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function divider(ctx, x, y, w) {
  ctx.strokeStyle = 'rgba(154, 171, 167, 0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + 0.5);
  ctx.lineTo(x + w, y + 0.5);
  ctx.stroke();
}

function wrap(ctx, value, maxWidth, size) {
  ctx.font = font(size);
  const words = value.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(next).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line !== '') lines.push(line);
  return lines;
}

const TONE = {
  good: PALETTE.good,
  bad: PALETTE.bad,
  warn: PALETTE.warn,
  warm: PALETTE.heroGold,
  muted: PALETTE.muted,
  neutral: PALETTE.muted,
  damage: PALETTE.text,
  crit: PALETTE.warn,
  miss: PALETTE.muted,
  heal: PALETTE.good,
  kill: PALETTE.enemyGlow,
};

/** The initiative bar: fastest first, active gold, acted dimmed, dead crossed out. */
function drawTurnOrder(ctx, state) {
  const ids = state.turnOrder.length > 0 ? state.turnOrder : state.units.filter((unit) => unit.alive).map((unit) => unit.id);
  const gap = 6;
  const width = Math.min(96, (TOPBAR.width - gap * Math.max(0, ids.length - 1)) / Math.max(1, ids.length));
  let x = TOPBAR.x;
  for (let index = 0; index < ids.length; index += 1) {
    const unit = unitById(state, ids[index]);
    if (unit === null) {
      x += width + gap;
      continue;
    }
    const active = state.activeId === unit.id;
    const acted = unit.hasActed || index < state.turnIndex;
    const dead = !unit.alive;
    const h = active ? 48 : 42;
    const y = TOPBAR.y + (TOPBAR.height - h) / 2;
    ctx.save();
    ctx.globalAlpha = dead ? 0.28 : acted && !active ? 0.48 : 1;
    roundRect(ctx, x, y, width, h, 6);
    ctx.fillStyle = active ? 'rgba(50, 44, 30, 0.95)' : 'rgba(13, 27, 32, 0.92)';
    ctx.fill();
    ctx.strokeStyle = active ? PALETTE.heroGold : unit.side === 'hero' ? 'rgba(246, 201, 107, 0.35)' : 'rgba(232, 97, 82, 0.4)';
    ctx.lineWidth = active ? 2 : 1;
    ctx.stroke();

    const portraitX = x + 17;
    const portraitY = y + h / 2;
    ctx.fillStyle = unit.side === 'hero' ? '#253c3e' : '#3d1f1f';
    ctx.beginPath();
    ctx.arc(portraitX, portraitY, 12, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = unit.side === 'hero' ? PALETTE.heroGold : PALETTE.enemyCoral;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    text(ctx, unit.short.slice(0, 1), portraitX, portraitY + 4, 12, unit.side === 'hero' ? PALETTE.heroGold : PALETTE.enemyGlow, 'center', '700');

    text(ctx, unit.short, x + 33, y + 16, 11.5, active ? PALETTE.text : PALETTE.muted, 'left', '600');
    const ratio = Math.max(0, unit.hp / unit.maxHp);
    const barW = width - 40;
    ctx.fillStyle = 'rgba(4, 10, 12, 0.75)';
    ctx.fillRect(x + 33, y + 22, barW, 4);
    ctx.fillStyle = ratio > 0.6 ? '#6dcc8d' : ratio > 0.3 ? '#e5b456' : '#e86152';
    ctx.fillRect(x + 33, y + 22, barW * ratio, 4);
    if (active) {
      ctx.fillStyle = PALETTE.heroGold;
      ctx.beginPath();
      ctx.arc(x + width / 2, y - 4, 2.5, 0, TAU);
      ctx.fill();
    }
    if (dead) {
      ctx.strokeStyle = PALETTE.muted;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 33, y + 12);
      ctx.lineTo(x + 33 + barW, y + 28);
      ctx.stroke();
    }
    ctx.restore();
    x += width + gap;
  }
}

function drawTitle(ctx, state, ui) {
  text(ctx, 'EMBERLINE', 24, 34, 23, PALETTE.heroGold, 'left', '800');
  text(ctx, `${state.map.name} · Map ${state.map.numeral}`, 24, 52, 11.5, PALETTE.muted, 'left', '600');
  panel(ctx, 64, 80, 720, 34, 'rgba(16, 29, 33, 0.9)', 'rgba(246, 201, 107, 0.25)');
  ctx.fillStyle = PALETTE.heroGold;
  ctx.fillRect(64, 80, 3, 34);
  text(ctx, objectiveText(state), 80, 102, 15, PALETTE.text, 'left', '600');
  text(ctx, `${summary(state).enemiesLeft} ash remain`, 768, 102, 12, PALETTE.muted, 'right', '600');
  if (ui.muted) text(ctx, 'MUTED', 1224, 34, 10, PALETTE.muted, 'right', '700');
}

function drawForecast(ctx, state, ui) {
  const x = SIDEBAR.x + 16;
  const width = SIDEBAR.width - 32;
  text(ctx, 'COMBAT FORECAST', x, SIDEBAR.y + 24, 12, PALETTE.heroGold, 'left', '700');
  const forecast = ui.forecast;
  if (forecast === null) {
    const unit = activeUnit(state);
    if (unit === null) {
      text(ctx, 'No active unit.', x, SIDEBAR.y + 52, 14, PALETTE.muted);
      return;
    }
    text(ctx, unit.name, x, SIDEBAR.y + 52, 20, PALETTE.text, 'left', '700');
    text(ctx, `${unit.cls.title}`, x, SIDEBAR.y + 72, 12, PALETTE.muted);
    text(ctx, `HP ${unit.hp}/${unit.maxHp}   Move ${unit.move}   Range ${unit.minRange}-${unit.maxRange}`, x, SIDEBAR.y + 96, 13, PALETTE.text);
    text(ctx, `Damage ${unit.dmgMin}-${unit.dmgMax} · Hit ${unit.hit}% · Crit ${unit.crit}%`, x, SIDEBAR.y + 116, 12.5, PALETTE.muted);
    let lineY = SIDEBAR.y + 138;
    if (unit.passive) {
      for (const line of wrap(ctx, unit.passive, width, 12.5).slice(0, 2)) {
        text(ctx, line, x, lineY, 12.5, PALETTE.heroTeal);
        lineY += 15;
      }
    } else {
      text(ctx, 'Hover an enemy for a forecast.', x, lineY, 12, PALETTE.muted);
    }
    return;
  }

  text(ctx, `${forecast.attackerName} → ${forecast.defenderName}`, x, SIDEBAR.y + 50, 14, PALETTE.text, 'left', '600');
  const labelY = SIDEBAR.y + 68;
  const numberY = SIDEBAR.y + 96;
  text(ctx, 'DAMAGE', x, labelY, 10, PALETTE.muted, 'left', '700');
  text(ctx, `${forecast.damageMin}–${forecast.damageMax}`, x, numberY, 30, forecast.kill ? PALETTE.enemyGlow : PALETTE.text, 'left', '800');
  text(ctx, 'HIT', x + 154, labelY, 10, PALETTE.muted, 'left', '700');
  text(ctx, `${forecast.hit}%`, x + 154, numberY, 28, forecast.hit >= 75 ? PALETTE.good : forecast.hit >= 45 ? PALETTE.warn : PALETTE.bad, 'left', '800');
  text(ctx, 'CRIT', x + 248, labelY, 10, PALETTE.muted, 'left', '700');
  text(ctx, `${forecast.crit}%`, x + 248, numberY, 28, PALETTE.warn, 'left', '800');
  if (forecast.counter !== null) {
    text(ctx, `Counter ${forecast.counter.min}–${forecast.counter.max} · ${forecast.counter.hit}%`, x + 332, numberY - 2, 12, PALETTE.bad, 'left', '600');
  } else {
    text(ctx, 'No counter', x + 332, numberY - 2, 12, PALETTE.muted, 'left', '600');
  }
  if (!forecast.canHit) {
    text(ctx, 'OUT OF RANGE OR BLOCKED', x, SIDEBAR.y + 118, 12, PALETTE.bad, 'left', '700');
  } else if (forecast.kill) {
    text(ctx, 'KILL — max damage drops the target', x, SIDEBAR.y + 118, 12, PALETTE.enemyGlow, 'left', '700');
  } else {
    text(ctx, `Target HP ${forecast.targetHp}`, x, SIDEBAR.y + 118, 12, PALETTE.muted, 'left', '600');
  }

  let noteY = SIDEBAR.y + 134;
  const notes = forecast.notes;
  const shown = notes.slice(0, 3);
  for (const note of shown) {
    ctx.fillStyle = TONE[note.tone] ?? PALETTE.muted;
    ctx.beginPath();
    ctx.arc(x + 4, noteY - 4, 2.3, 0, TAU);
    ctx.fill();
    text(ctx, note.label, x + 12, noteY, 12, TONE[note.tone] ?? PALETTE.muted, 'left', '500');
    noteY += 14;
  }
}

/** Action buttons, also the hit boxes input.js uses. */
export function actionButtons(state, ui) {
  const unit = activeUnit(state);
  if (unit === null || unit.side !== 'hero') return [];
  const allowed = state.phase === 'hero' || state.phase === 'action';
  const list = [];
  for (let index = 0; index < unit.abilities.length; index += 1) {
    const ability = unit.abilities[index];
    list.push({
      id: ability.id,
      key: String(index + 1),
      label: `${index + 1}  ${ability.name}`,
      hint: ability.desc,
      enabled: allowed,
    });
  }
  if (isShrine(state, unit.x, unit.y) && !unit.moved) {
    list.push({ id: 'relight', key: 'R', label: 'R  Relight', hint: 'Touch the ember shrine and win the map.', enabled: allowed });
  }
  list.push({ id: 'wait', key: 'Space', label: 'Space  Wait', hint: 'Hold this position and end the activation.', enabled: allowed || state.phase === 'dash' });
  const gap = 8;
  const width = (SIDEBAR.width - 32 - gap) / 2;
  const height = 30;
  return list.map((button, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    return {
      ...button,
      x: SIDEBAR.x + 16 + column * (width + gap),
      y: SIDEBAR.y + 192 + row * (height + 7),
      w: width,
      h: height,
    };
  });
}

function drawActions(ctx, state, ui) {
  const unit = activeUnit(state);
  const x = SIDEBAR.x + 16;
  text(ctx, 'ACTIONS', x, SIDEBAR.y + 184, 11, PALETTE.heroGold, 'left', '700');
  if (unit === null || unit.side !== 'hero') {
    text(ctx, state.phase === 'enemy' ? 'The ash host is moving.' : 'Waiting for the next activation.', x, SIDEBAR.y + 200, 13, PALETTE.muted);
    return;
  }
  const buttons = actionButtons(state, ui);
  for (const button of buttons) {
    const selected = ui.selectedAbility === button.id;
    roundRect(ctx, button.x, button.y, button.w, button.h, 5);
    ctx.fillStyle = selected ? 'rgba(246, 201, 107, 0.2)' : button.enabled ? 'rgba(28, 48, 52, 0.95)' : 'rgba(22, 34, 37, 0.6)';
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.heroGold : button.enabled ? 'rgba(154, 171, 167, 0.35)' : 'rgba(154, 171, 167, 0.15)';
    ctx.lineWidth = selected ? 1.6 : 1;
    ctx.stroke();
    text(ctx, button.label, button.x + 9, button.y + 19, 12.5, button.enabled ? PALETTE.text : PALETTE.muted, 'left', '600');
  }
  if (buttons.length === 0) text(ctx, 'Click a red-outlined foe to attack.', x, SIDEBAR.y + 200, 12, PALETTE.muted);
}

function drawLog(ctx, state) {
  const x = SIDEBAR.x + 16;
  const width = SIDEBAR.width - 32;
  text(ctx, 'COMBAT LOG', x, SIDEBAR.y + 286, 11, PALETTE.heroGold, 'left', '700');
  text(ctx, `Round ${Math.max(1, state.round)}`, x + width, SIDEBAR.y + 286, 11, PALETTE.muted, 'right', '600');
  const lines = state.log.slice(-UI.logLines);
  let y = SIDEBAR.y + 307;
  for (const line of lines) {
    ctx.fillStyle = TONE[line.tone] ?? PALETTE.log;
    ctx.beginPath();
    ctx.arc(x + 3, y - 4, 2, 0, TAU);
    ctx.fill();
    let textLine = line.text;
    if (textLine.length > 58) textLine = `${textLine.slice(0, 56)}…`;
    text(ctx, textLine, x + 11, y, 12, TONE[line.tone] ?? PALETTE.log, 'left', '400');
    y += 18;
  }
}

function drawTerrainHint(ctx, state, ui) {
  if (ui.hoverTile === null) return;
  const tile = terrainAt(state, ui.hoverTile.x, ui.hoverTile.y);
  if (tile === null) return;
  const labels = {
    water: 'Shallow water · move cost 2 · attacker -20% hit',
    reeds: 'Reeds · -25% hit against a unit standing here',
    high: 'Lantern post · +15% hit · archer +1 range',
    shrine: 'Ember shrine · heal 4 at activation · relight to win',
    pillar: 'Broken pillar · blocks movement and line of sight',
    bridge: 'Bridge · the causeway chokepoint',
    stone: 'Stone causeway · move cost 1',
  };
  const label = labels[tile] ?? terrainName(state, ui.hoverTile.x, ui.hoverTile.y);
  ctx.font = font(12, '600');
  const width = ctx.measureText(label).width + 26;
  panel(ctx, 64, 640, width, 26, 'rgba(10, 21, 25, 0.94)', 'rgba(246, 201, 107, 0.3)');
  text(ctx, label, 77, 657, 12, PALETTE.text, 'left', '600');
}

function drawControls(ctx, ui) {
  text(ctx, 'WASD/Arrows cursor · Enter confirm · 1-4 ability · Space wait', 808, 644, 11, PALETTE.muted, 'left', '500');
  text(ctx, 'Esc undo · Tab hero · H help · M mute', 808, 660, 11, PALETTE.muted, 'left', '500');
  text(ctx, 'Click select/move/attack · right-click cancel', 808, 676, 11, PALETTE.muted, 'left', '500');
  text(ctx, 'Lantern-lit foes take +30% damage.', 64, 690, 11, 'rgba(246, 201, 107, 0.7)', 'left', '500');
  text(ctx, `Seed ${ui.seed}`, 1256, 690, 10, 'rgba(154, 171, 167, 0.5)', 'right', '500');
}

function drawBanner(ctx, ui, time) {
  if (ui.banner === null || ui.banner.timer <= 0) return;
  const alpha = Math.min(1, ui.banner.timer / 0.25) * Math.min(1, (1.4 - ui.banner.timer) / 0.3 + 0.2);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  const x = 64;
  const y = 194;
  const w = 720;
  roundRect(ctx, x, y, w, 58, 8);
  ctx.fillStyle = 'rgba(36, 12, 12, 0.88)';
  ctx.fill();
  ctx.strokeStyle = ui.banner.enemy ? PALETTE.enemyCoral : PALETTE.heroGold;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, ui.banner.title, x + 20, y + 25, 13, ui.banner.enemy ? PALETTE.enemyGlow : PALETTE.heroGold, 'left', '800');
  text(ctx, ui.banner.text, x + 20, y + 44, 15, PALETTE.text, 'left', '600');
  ctx.restore();
}

function drawResult(ctx, state, ui) {
  if (!state.over) return;
  ctx.fillStyle = 'rgba(4, 9, 11, 0.66)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const width = 580;
  const height = 386;
  const x = (FIELD.width - width) / 2;
  const y = (FIELD.height - height) / 2 - 8;
  panel(ctx, x, y, width, height, 'rgba(9, 22, 26, 0.97)', state.winner === 'heroes' ? 'rgba(246, 201, 107, 0.7)' : 'rgba(232, 97, 82, 0.7)');
  const stats = summary(state);
  const victory = state.winner === 'heroes';
  text(ctx, victory ? 'CAUSEWAY CLEARED' : 'THE LANTERNS GUTTER', FIELD.width / 2, y + 54, 30, victory ? PALETTE.heroGold : PALETTE.enemyCoral, 'center', '800');
  text(ctx, `${state.map.name} · Map ${state.map.numeral}`, FIELD.width / 2, y + 78, 13, PALETTE.muted, 'center', '600');
  text(
    ctx,
    victory ? (state.shrineLit ? 'The ember shrine burns again.' : 'The ash host breaks and scatters.') : 'The causeway falls silent under the ash.',
    FIELD.width / 2,
    y + 106,
    15,
    PALETTE.text,
    'center',
  );
  const rows = [
    ['Rounds', String(stats.rounds)],
    ['Enemies routed', String(stats.kills)],
    ['Heroes lost', String(stats.heroesLost)],
    ['Accuracy', `${stats.accuracy}%`],
    ['Damage dealt', String(stats.damage)],
    ['Shrine', state.shrineLit ? 'Relit' : 'Dark'],
  ];
  rows.forEach(([label, value], index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const rx = x + 56 + column * 250;
    const ry = y + 146 + row * 38;
    text(ctx, label, rx, ry, 12, PALETTE.muted, 'left', '600');
    text(ctx, value, rx + 190, ry, 18, PALETTE.text, 'right', '700');
  });
  const finalMap = state.mapIndex >= 2;
  const prompt = victory ? (finalMap ? 'Enter — campaign complete' : 'Enter — next causeway') : 'Enter — retry this map';
  roundRect(ctx, x + 56, y + height - 62, width - 112, 36, 6);
  ctx.fillStyle = victory ? 'rgba(246, 201, 107, 0.16)' : 'rgba(232, 97, 82, 0.16)';
  ctx.fill();
  ctx.strokeStyle = victory ? 'rgba(246, 201, 107, 0.6)' : 'rgba(232, 97, 82, 0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, prompt, FIELD.width / 2, y + height - 38, 14, victory ? PALETTE.heroGold : PALETTE.enemyCoral, 'center', '700');
  if (ui.shotName === 'victory') {
    text(ctx, `Map ${state.map.numeral} clear — the lantern road holds.`, FIELD.width / 2, y + height - 82, 11, PALETTE.muted, 'center');
  }
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(4, 9, 11, 0.74)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const width = 800;
  const height = 540;
  const x = (FIELD.width - width) / 2;
  const y = (FIELD.height - height) / 2;
  panel(ctx, x, y, width, height, 'rgba(9, 22, 26, 0.98)', 'rgba(246, 201, 107, 0.55)');
  text(ctx, 'HOW TO PLAY', x + 30, y + 42, 24, PALETTE.heroGold, 'left', '800');
  text(ctx, 'Lantern-keepers hold the causeway. Rout the ash host or relight the ember shrine.', x + 30, y + 68, 13, PALETTE.muted);
  const left = x + 30;
  let line = y + 100;
  const controls = [
    ['Move / cursor', 'WASD or Arrow keys; Enter confirms'],
    ['Select / attack', 'Click a blue tile to move, a red-outlined foe to attack'],
    ['Abilities', '1-4, or click an action button'],
    ['Wait / end', 'Space'],
    ['Undo move', 'Esc or right-click (before acting)'],
    ['Cycle hero', 'Tab'],
    ['Help / mute', 'H / M'],
  ];
  text(ctx, 'CONTROLS', left, line, 11, PALETTE.heroGold, 'left', '700');
  line += 22;
  for (const [key, value] of controls) {
    text(ctx, key, left, line, 12.5, PALETTE.text, 'left', '600');
    text(ctx, value, left + 150, line, 12.5, PALETTE.muted, 'left', '400');
    line += 19;
  }
  const right = x + 420;
  let rightLine = y + 100;
  text(ctx, 'TERRAIN', right, rightLine, 11, PALETTE.heroGold, 'left', '700');
  rightLine += 22;
  const terrain = [
    ['Water', 'cost 2; attacker -20% hit'],
    ['Reeds', '-25% hit against a unit here'],
    ['Lantern post', '+15% hit; archer +1 range'],
    ['Ember shrine', 'heal 4; relight to clear'],
    ['Pillar', 'blocks movement and sight'],
  ];
  for (const [key, value] of terrain) {
    text(ctx, key, right, rightLine, 12.5, PALETTE.text, 'left', '600');
    text(ctx, value, right + 112, rightLine, 12, PALETTE.muted);
    rightLine += 19;
  }
  rightLine += 12;
  text(ctx, 'HEROES', right, rightLine, 11, PALETTE.heroGold, 'left', '700');
  rightLine += 20;
  text(ctx, 'Bram guards adjacent allies. Sella lights foes (+30% dmg, no wraith evasion).', right, rightLine, 11.5, PALETTE.muted);
  rightLine += 16;
  text(ctx, 'Noor shoves into water and mends. Kit strikes flanks and dashes after a kill.', right, rightLine, 11.5, PALETTE.muted);

  const middle = x + 30;
  text(ctx, 'TURN ORDER', middle, y + 300, 11, PALETTE.heroGold, 'left', '700');
  text(ctx, 'The bar across the top is the round’s initiative order. The gold chip is active;', middle, y + 322, 12, PALETTE.muted);
  text(ctx, 'acted chips dim. A red intent arrow shows what the next wraith will try.', middle, y + 340, 12, PALETTE.muted);
  text(ctx, 'Forecasts list every modifier literally: cover, water, high ground, lantern light,', middle, y + 358, 12, PALETTE.muted);
  text(ctx, 'flanking, Guard and the Hollow Bell’s chant.', middle, y + 376, 12, PALETTE.muted);
  text(ctx, 'H or Esc closes this panel.', x + width / 2, y + height - 26, 13, PALETTE.heroGold, 'center', '700');
}

export function createHudRenderer() {
  function draw(ctx, state, ui, time) {
    drawTitle(ctx, state, ui);
    drawTurnOrder(ctx, state);
    panel(ctx, SIDEBAR.x, SIDEBAR.y, SIDEBAR.width, SIDEBAR.height, 'rgba(11, 23, 28, 0.94)', 'rgba(154, 171, 167, 0.24)');
    drawForecast(ctx, state, ui);
    divider(ctx, SIDEBAR.x + 16, SIDEBAR.y + 162, SIDEBAR.width - 32);
    drawActions(ctx, state, ui);
    divider(ctx, SIDEBAR.x + 16, SIDEBAR.y + 272, SIDEBAR.width - 32);
    drawLog(ctx, state);
    drawTerrainHint(ctx, state, ui);
    drawControls(ctx, ui);
    drawBanner(ctx, ui, time);
    if (ui.help) drawHelp(ctx);
    drawResult(ctx, state, ui);
  }
  return { draw };
}

/** The action button under a logical point, or null. */
export function buttonAt(state, ui, point) {
  for (const button of actionButtons(state, ui)) {
    if (!button.enabled) continue;
    if (point.x >= button.x && point.y >= button.y && point.x <= button.x + button.w && point.y <= button.y + button.h) return button;
  }
  return null;
}
