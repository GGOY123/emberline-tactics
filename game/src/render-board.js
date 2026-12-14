// The board: dusk backdrop, 12x8 terrain, lantern glow, reeds, pillars, shrine, and every
// rule overlay (blue movement, red attack outline, path costs, cursor, push arrow). It owns
// the letterboxed 1280x720 transform; unit and HUD modules draw afterwards in the same space.

import { BOARD, FIELD, PALETTE, RULES, SIDEBAR } from './config.js';
import { terrainAt, isWater, isReeds, isHighGround, isShrine, tileKey } from './terrain.js';
import { activeUnit, movedPath } from './state.js';

const TAU = Math.PI * 2;

/** Stable decoration noise: no game RNG is consumed, so screenshots never shift tiles. */
function noise(x, y, salt = 0) {
  let n = Math.imul(x + 17, 374761393) ^ Math.imul(y + 31, 668265263) ^ Math.imul(salt + 7, 2246822519);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** Board pixel centre for a tile. */
export function tileCenter(x, y) {
  return { x: BOARD.x + x * BOARD.tile + BOARD.tile / 2, y: BOARD.y + y * BOARD.tile + BOARD.tile / 2 };
}

/** Logical (1280x720) coordinate from a pointer event, through the letterbox transform. */
export function pointerToLogical(canvas, view, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const pixelX = (clientX - rect.left) * (canvas.width / rect.width);
  const pixelY = (clientY - rect.top) * (canvas.height / rect.height);
  return { x: (pixelX - view.x) / view.scale, y: (pixelY - view.y) / view.scale };
}

/** Board tile under a logical point, or null outside the 12x8 grid. */
export function logicalToTile(point) {
  const x = Math.floor((point.x - BOARD.x) / BOARD.tile);
  const y = Math.floor((point.y - BOARD.y) / BOARD.tile);
  if (x < 0 || y < 0 || x >= BOARD.cols || y >= BOARD.rows) return null;
  return { x, y };
}

export function createBoardRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }

  function begin() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    ctx.fillStyle = PALETTE.void;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawMargin(time) {
    // Distant hills and a low moon live in the margins, never under the board.
    const moonX = 1190;
    const moonY = 96;
    const glow = ctx.createRadialGradient(moonX, moonY, 2, moonX, moonY, 58);
    glow.addColorStop(0, 'rgba(255, 232, 180, 0.28)');
    glow.addColorStop(1, 'rgba(255, 232, 180, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(moonX - 60, moonY - 60, 120, 120);
    ctx.fillStyle = '#d9d4b8';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 13, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#0b1a1e';
    ctx.beginPath();
    ctx.moveTo(0, 138);
    ctx.quadraticCurveTo(90, 104, 180, 136);
    ctx.quadraticCurveTo(250, 112, 340, 140);
    ctx.quadraticCurveTo(430, 116, 520, 138);
    ctx.lineTo(520, 150);
    ctx.lineTo(0, 150);
    ctx.closePath();
    ctx.fill();

    // Fireflies: slow, deterministic, all over the dusk.
    for (let index = 0; index < 26; index += 1) {
      const baseX = 30 + noise(index, 3, 9) * 1220;
      const baseY = 60 + noise(index, 8, 2) * 590;
      const driftX = Math.sin(time * 0.38 + index * 1.7) * 12;
      const driftY = Math.cos(time * 0.31 + index * 2.3) * 9;
      const alpha = 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(time * 1.1 + index));
      ctx.fillStyle = `rgba(255, 211, 122, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(baseX + driftX, baseY + driftY, 1.6 + noise(index, 1, 4) * 1.4, 0, TAU);
      ctx.fill();
    }
  }

  function drawStone(x, y, px, py, salt) {
    const tint = noise(x, y, salt);
    ctx.fillStyle = tint > 0.66 ? PALETTE.stoneLight : tint > 0.33 ? PALETTE.stone : PALETTE.stoneDark;
    ctx.fillRect(px, py, BOARD.tile, BOARD.tile);
    ctx.strokeStyle = 'rgba(8, 16, 18, 0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, BOARD.tile - 1, BOARD.tile - 1);
    if (tint > 0.55) {
      ctx.strokeStyle = 'rgba(15, 26, 28, 0.22)';
      ctx.beginPath();
      ctx.moveTo(px + 9 + noise(x, y, 5) * 30, py + 8);
      ctx.lineTo(px + 14 + noise(x, y, 6) * 26, py + 21);
      ctx.lineTo(px + 12 + noise(x, y, 7) * 24, py + 33);
      ctx.stroke();
    }
  }

  function drawWaterTile(x, y, px, py, time) {
    const depth = ctx.createLinearGradient(px, py, px, py + BOARD.tile);
    depth.addColorStop(0, PALETTE.waterDeep);
    depth.addColorStop(1, PALETTE.water);
    ctx.fillStyle = depth;
    ctx.fillRect(px, py, BOARD.tile, BOARD.tile);
    ctx.strokeStyle = 'rgba(74, 160, 168, 0.35)';
    ctx.lineWidth = 1.2;
    for (let line = 0; line < 2; line += 1) {
      const phase = (time * 12 + noise(x, y, line) * 60) % 58;
      const offset = 6 + line * 20;
      ctx.beginPath();
      ctx.moveTo(px + 8, py + offset + Math.sin((time + x) * 1.2 + line) * 2);
      ctx.quadraticCurveTo(px + 22, py + offset - 3 + phase * 0.03, px + 34, py + offset);
      ctx.quadraticCurveTo(px + 46, py + offset + 3, px + 54, py + offset);
      ctx.stroke();
    }
    if (noise(x, y, 11) > 0.55) {
      const lx = px + 14 + noise(x, y, 12) * 30;
      const ly = py + 16 + noise(x, y, 13) * 28;
      ctx.fillStyle = 'rgba(58, 118, 90, 0.75)';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 6, 4, noise(x, y, 14) * 3, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(236, 204, 130, 0.5)';
      ctx.beginPath();
      ctx.arc(lx + 1, ly - 1, 1.3, 0, TAU);
      ctx.fill();
    }
  }

  function drawReeds(x, y, px, py) {
    ctx.fillStyle = PALETTE.reeds;
    ctx.fillRect(px, py, BOARD.tile, BOARD.tile);
    ctx.strokeStyle = PALETTE.reedsBlade;
    ctx.lineWidth = 1.5;
    for (let blade = 0; blade < 7; blade += 1) {
      const bx = px + 7 + noise(x, y, blade) * 46;
      const by = py + 54;
      const height = 16 + noise(x, y, blade + 20) * 20;
      const lean = (noise(x, y, blade + 40) - 0.5) * 8;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + lean * 0.4, by - height * 0.6, bx + lean, by - height);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(8, 24, 22, 0.22)';
    ctx.fillRect(px, py + BOARD.tile - 8, BOARD.tile, 8);
  }

  function drawShrine(px, py, time) {
    const pulse = 0.55 + 0.45 * Math.sin(time * 2.2);
    ctx.fillStyle = PALETTE.shrine;
    ctx.fillRect(px + 3, py + 3, BOARD.tile - 6, BOARD.tile - 6);
    const glow = ctx.createRadialGradient(px + 30, py + 30, 2, px + 30, py + 30, 54);
    glow.addColorStop(0, `rgba(255, 217, 140, ${0.55 + pulse * 0.3})`);
    glow.addColorStop(1, 'rgba(255, 168, 72, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(px - 22, py - 22, BOARD.tile + 44, BOARD.tile + 44);
    ctx.strokeStyle = PALETTE.shrineGlow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px + 30, py + 32, 12 + pulse * 2, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px + 30, py + 16);
    ctx.lineTo(px + 38, py + 34);
    ctx.lineTo(px + 30, py + 46);
    ctx.lineTo(px + 22, py + 34);
    ctx.closePath();
    ctx.stroke();
  }

  function drawBridge(px, py, horizontal) {
    ctx.fillStyle = PALETTE.bridge;
    ctx.fillRect(px, py, BOARD.tile, BOARD.tile);
    ctx.strokeStyle = PALETTE.bridgeLight;
    ctx.lineWidth = 2;
    for (let line = 0; line < 4; line += 1) {
      ctx.beginPath();
      if (horizontal) {
        ctx.moveTo(px + 4, py + 9 + line * 14);
        ctx.lineTo(px + 56, py + 9 + line * 14);
      } else {
        ctx.moveTo(px + 9 + line * 14, py + 4);
        ctx.lineTo(px + 9 + line * 14, py + 56);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(20, 14, 8, 0.35)';
    ctx.strokeRect(px + 1, py + 1, BOARD.tile - 2, BOARD.tile - 2);
  }

  function drawLanternPost(px, py, time) {
    const pulse = 0.6 + 0.4 * Math.sin(time * 2.6 + px * 0.01);
    const glow = ctx.createRadialGradient(px + 30, py + 20, 3, px + 30, py + 20, 72);
    glow.addColorStop(0, `rgba(255, 210, 120, ${0.35 + pulse * 0.2})`);
    glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(px - 40, py - 50, BOARD.tile + 80, BOARD.tile + 100);
    ctx.fillStyle = '#241d18';
    ctx.fillRect(px + 27, py + 22, 6, 32);
    ctx.fillStyle = '#3a2b20';
    ctx.fillRect(px + 20, py + 48, 20, 5);
    ctx.fillStyle = PALETTE.lantern;
    ctx.beginPath();
    ctx.moveTo(px + 21, py + 12);
    ctx.lineTo(px + 39, py + 12);
    ctx.lineTo(px + 35, py + 24);
    ctx.lineTo(px + 25, py + 24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.lanternGlow;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function drawPillar(px, py) {
    ctx.fillStyle = '#20282d';
    ctx.fillRect(px + 4, py + 4, BOARD.tile - 8, BOARD.tile - 8);
    ctx.fillStyle = '#3b464d';
    ctx.fillRect(px + 18, py + 14, 24, 38);
    ctx.fillStyle = '#4b565c';
    ctx.beginPath();
    ctx.moveTo(px + 14, py + 14);
    ctx.lineTo(px + 32, py + 8);
    ctx.lineTo(px + 44, py + 16);
    ctx.lineTo(px + 38, py + 22);
    ctx.lineTo(px + 20, py + 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(10, 14, 16, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + 28, py + 24);
    ctx.lineTo(px + 24, py + 38);
    ctx.lineTo(px + 32, py + 46);
    ctx.stroke();
    ctx.fillStyle = 'rgba(8, 12, 14, 0.35)';
    ctx.fillRect(px + 6, py + BOARD.tile - 7, BOARD.tile - 12, 7);
  }

  function drawBoard(state, time) {
    for (let y = 0; y < BOARD.rows; y += 1) {
      for (let x = 0; x < BOARD.cols; x += 1) {
        const px = BOARD.x + x * BOARD.tile;
        const py = BOARD.y + y * BOARD.tile;
        const tile = terrainAt(state, x, y);
        if (tile === 'water') drawWaterTile(x, y, px, py, time);
        else if (tile === 'reeds') drawReeds(x, y, px, py);
        else if (tile === 'shrine') {
          drawStone(x, y, px, py, 41);
          drawShrine(px, py, time);
        } else if (tile === 'bridge') drawBridge(px, py, y % 2 === 0);
        else drawStone(x, y, px, py, 3);
        if (tile === 'high') drawLanternPost(px, py, time);
        if (tile === 'pillar') drawPillar(px, py);
      }
    }

    // A clear grid: every tile edge stays visible at thumbnail size without fighting the art.
    ctx.strokeStyle = 'rgba(186, 220, 214, 0.19)';
    ctx.lineWidth = 1.25;
    for (let x = 0; x <= BOARD.cols; x += 1) {
      const px = BOARD.x + x * BOARD.tile + 0.5;
      ctx.beginPath();
      ctx.moveTo(px, BOARD.y);
      ctx.lineTo(px, BOARD.y + BOARD.height);
      ctx.stroke();
    }
    for (let y = 0; y <= BOARD.rows; y += 1) {
      const py = BOARD.y + y * BOARD.tile + 0.5;
      ctx.beginPath();
      ctx.moveTo(BOARD.x, py);
      ctx.lineTo(BOARD.x + BOARD.width, py);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 206, 126, 0.26)';
    ctx.lineWidth = 2;
    ctx.strokeRect(BOARD.x - 1, BOARD.y - 1, BOARD.width + 2, BOARD.height + 2);
  }

  function drawLanternAura(state, time) {
    const sella = state.units.find((unit) => unit.alive && unit.kind === 'sella');
    if (sella === undefined) return;
    const centre = tileCenter(sella.x, sella.y);
    const radius = (RULES.lanternRadius + 0.45) * BOARD.tile;
    const pulse = 0.85 + 0.15 * Math.sin(time * 2.4);
    const glow = ctx.createRadialGradient(centre.x, centre.y, 8, centre.x, centre.y, radius * pulse);
    glow.addColorStop(0, 'rgba(255, 215, 130, 0.16)');
    glow.addColorStop(0.65, 'rgba(255, 190, 96, 0.08)');
    glow.addColorStop(1, 'rgba(255, 180, 70, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(centre.x, centre.y, radius * pulse, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 211, 122, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.arc(centre.x, centre.y, radius * pulse, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawMoveTiles(ui) {
    if (ui.reach === null || ui.showMove !== true) return;
    const active = ui.active;
    for (const tile of ui.reach.values()) {
      if (active !== null && tile.x === active.x && tile.y === active.y) continue;
      const px = BOARD.x + tile.x * BOARD.tile;
      const py = BOARD.y + tile.y * BOARD.tile;
      ctx.fillStyle = PALETTE.move;
      ctx.fillRect(px + 2, py + 2, BOARD.tile - 4, BOARD.tile - 4);
      ctx.strokeStyle = PALETTE.moveEdge;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 4]);
      ctx.strokeRect(px + 3.5, py + 3.5, BOARD.tile - 7, BOARD.tile - 7);
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(200, 240, 250, 0.72)';
      ctx.font = `11px ${'system-ui, sans-serif'}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(String(tile.cost), px + 5, py + BOARD.tile - 4);
    }
  }

  function drawAttackTiles(ui) {
    if (ui.attackTiles === null || ui.showAttack !== true) return;
    ctx.save();
    // A light wash plus a dark-underlined bright dash: the threat band reads on light stone,
    // dark water and reeds alike, and the wash is thin enough that terrain stays visible.
    ctx.setLineDash([10, 4]);
    for (const tile of ui.attackTiles.values()) {
      const px = BOARD.x + tile.x * BOARD.tile;
      const py = BOARD.y + tile.y * BOARD.tile;
      ctx.fillStyle = PALETTE.attack;
      ctx.fillRect(px + 3, py + 3, BOARD.tile - 6, BOARD.tile - 6);
      ctx.strokeStyle = 'rgba(24, 9, 7, 0.6)';
      ctx.lineWidth = 5.5;
      ctx.strokeRect(px + 4, py + 4, BOARD.tile - 8, BOARD.tile - 8);
      ctx.strokeStyle = PALETTE.attackEdge;
      ctx.lineWidth = 3;
      ctx.strokeRect(px + 4, py + 4, BOARD.tile - 8, BOARD.tile - 8);
    }
    ctx.restore();
  }

  function drawPath(ui) {
    const active = ui.active;
    if (active === null || ui.path === null || ui.path.length < 2) return;
    ctx.strokeStyle = 'rgba(132, 224, 255, 0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    for (let index = 0; index < ui.path.length; index += 1) {
      const point = tileCenter(ui.path[index].x, ui.path[index].y);
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    const end = tileCenter(ui.path[ui.path.length - 1].x, ui.path[ui.path.length - 1].y);
    ctx.fillStyle = 'rgba(132, 224, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(end.x, end.y, 5, 0, TAU);
    ctx.fill();
  }

  function drawPushPreview(ui) {
    if (!ui.pushPreview || ui.pushPreview.path.length < 2) return;
    const path = ui.pushPreview.path;
    const from = tileCenter(path[0].x, path[0].y);
    const to = tileCenter(path[path.length - 1].x, path[path.length - 1].y);
    ctx.strokeStyle = ui.pushPreview.water ? 'rgba(110, 220, 255, 0.95)' : 'rgba(255, 207, 122, 0.95)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.quadraticCurveTo((from.x + to.x) / 2, Math.min(from.y, to.y) - 26, to.x, to.y);
    ctx.stroke();
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    ctx.beginPath();
    ctx.moveTo(to.x, to.y);
    ctx.lineTo(to.x - Math.cos(angle - 0.5) * 13, to.y - Math.sin(angle - 0.5) * 13);
    ctx.lineTo(to.x - Math.cos(angle + 0.5) * 13, to.y - Math.sin(angle + 0.5) * 13);
    ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle;
    ctx.fill();
    if (ui.pushPreview.water) {
      ctx.strokeStyle = 'rgba(160, 240, 255, 0.9)';
      ctx.lineWidth = 2;
      for (let ring = 0; ring < 2; ring += 1) {
        ctx.beginPath();
        ctx.arc(to.x, to.y + 8, 8 + ring * 6, 0, TAU);
        ctx.stroke();
      }
    }
  }

  function drawCursor(ui, time) {
    const tile = ui.cursor;
    if (tile === null) return;
    const px = BOARD.x + tile.x * BOARD.tile;
    const py = BOARD.y + tile.y * BOARD.tile;
    const pulse = 0.7 + 0.3 * Math.sin(time * 4);
    ctx.strokeStyle = `rgba(246, 201, 107, ${pulse.toFixed(3)})`;
    ctx.lineWidth = 2;
    const corner = 11;
    const corners = [
      [px + 3, py + 3, 1, 1],
      [px + BOARD.tile - 3, py + 3, -1, 1],
      [px + 3, py + BOARD.tile - 3, 1, -1],
      [px + BOARD.tile - 3, py + BOARD.tile - 3, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * corner);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * corner, cy);
      ctx.stroke();
    }
  }

  function drawHover(ui) {
    if (ui.hoverTile === null) return;
    const px = BOARD.x + ui.hoverTile.x * BOARD.tile;
    const py = BOARD.y + ui.hoverTile.y * BOARD.tile;
    ctx.strokeStyle = 'rgba(238, 243, 238, 0.7)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([9, 4]);
    ctx.strokeRect(px + 2, py + 2, BOARD.tile - 4, BOARD.tile - 4);
    ctx.setLineDash([]);
  }

  function drawTargetLine(ui) {
    if (ui.targetLine === null) return;
    const from = tileCenter(ui.targetLine.from.x, ui.targetLine.from.y);
    const to = tileCenter(ui.targetLine.to.x, ui.targetLine.to.y);
    ctx.strokeStyle = ui.targetLine.enemy ? 'rgba(255, 128, 100, 0.8)' : 'rgba(126, 224, 168, 0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([2, 6]);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawFrame(state, ui, time) {
    begin();
    drawMargin(time);
    drawBoard(state, time);
    drawLanternAura(state, time);
    drawAttackTiles(ui);
    drawMoveTiles(ui);
    drawPath(ui);
    drawPushPreview(ui);
    drawTargetLine(ui);
    drawHover(ui);
    drawCursor(ui, time);
  }

  resize();
  window.addEventListener('resize', resize);
  return { ctx, view, resize, drawFrame, toLogical: (clientX, clientY) => pointerToLogical(canvas, view, clientX, clientY) };
}
