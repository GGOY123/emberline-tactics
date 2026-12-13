// Grid movement and sight. Dijkstra over the 12x8 board with terrain costs, occupied tiles
// blocked, and a small line-of-sight test for ranged attacks. Nothing here knows about
// turns or damage; state.js and combat.js ask these questions and act on the answers.

import { moveCost, isBlocked, blocksLineOfSight, tileKey } from './terrain.js';
import { effectiveRange, unitAt } from './units.js';

const DIRECTIONS = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
];

/**
 * Every tile `unit` can reach with `allowance` movement points, including its own tile.
 * Returns a Map of "x,y" -> { x, y, cost, prev }; prev is the previous tile key or null.
 * Occupied tiles are not entered, so allies and enemies both narrow a path.
 */
export function reachable(state, unit, allowance = unit.move) {
  const start = tileKey(unit.x, unit.y);
  const best = new Map([[start, { x: unit.x, y: unit.y, cost: 0, prev: null }]]);
  const frontier = [{ key: start, x: unit.x, y: unit.y, cost: 0 }];
  const budget = Math.max(0, allowance);

  while (frontier.length > 0) {
    // Small board: taking the cheapest frontier node is cheap and keeps the order stable.
    let cheapest = 0;
    for (let index = 1; index < frontier.length; index += 1) {
      if (frontier[index].cost < frontier[cheapest].cost) cheapest = index;
    }
    const node = frontier.splice(cheapest, 1)[0];
    if (node.cost !== best.get(node.key)?.cost) continue;
    for (const step of DIRECTIONS) {
      const x = node.x + step.x;
      const y = node.y + step.y;
      if (isBlocked(state, x, y)) continue;
      if (unitAt(state, x, y) !== null) continue;
      const cost = node.cost + moveCost(state, x, y);
      if (cost > budget) continue;
      const key = tileKey(x, y);
      const known = best.get(key);
      if (known === undefined || cost < known.cost) {
        best.set(key, { x, y, cost, prev: node.key });
        frontier.push({ key, x, y, cost });
      }
    }
  }
  return best;
}

/** The tiles along a reachable path to (x, y), start included, as {x, y} objects. */
export function pathTo(reach, x, y) {
  const path = [];
  let key = tileKey(x, y);
  while (key !== null) {
    const node = reach.get(key);
    if (node === undefined) return [];
    path.push({ x: node.x, y: node.y });
    key = node.prev;
  }
  path.reverse();
  return path;
}

/** The final movement cost to a tile, or Infinity if it cannot be reached this turn. */
export function costTo(reach, x, y) {
  return reach.get(tileKey(x, y))?.cost ?? Infinity;
}

/**
 * Line of sight between two tiles. Pillars block it; units do not (arrows arc over heads),
 * which keeps range decisions readable and the board open.
 */
export function lineOfSight(state, from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const steps = Math.max(Math.abs(dx), Math.abs(dy)) * 6;
  if (steps === 0) return true;
  for (let step = 1; step < steps; step += 1) {
    const t = step / steps;
    const x = Math.round(from.x + dx * t);
    const y = Math.round(from.y + dy * t);
    if (x === from.x && y === from.y) continue;
    if (x === to.x && y === to.y) break;
    if (blocksLineOfSight(state, x, y)) return false;
  }
  return true;
}

/** Whether `attacker` can hit `target` from where it stands, including sight for ranged shots. */
export function canReachTarget(state, attacker, target) {
  const range = effectiveRange(state, attacker);
  const d = Math.abs(attacker.x - target.x) + Math.abs(attacker.y - target.y);
  if (d < range.min || d > range.max) return false;
  if (range.max > 1) return lineOfSight(state, attacker, target);
  return true;
}

/**
 * All board tiles within a unit's attack band when standing anywhere in `moveTiles`.
 * Used for the red attack overlay, which only outlines tiles (never fills the board).
 */
export function attackTiles(state, unit, moveTiles) {
  const range = effectiveRange(state, unit);
  const tiles = new Map();
  const origins = moveTiles instanceof Map ? [...moveTiles.values()] : [{ x: unit.x, y: unit.y }];
  for (const origin of origins) {
    for (let y = 0; y < state.map.rows; y += 1) {
      for (let x = 0; x < state.map.cols; x += 1) {
        if (isBlocked(state, x, y)) continue;
        const d = Math.abs(x - origin.x) + Math.abs(y - origin.y);
        if (d < range.min || d > range.max) continue;
        if (range.max > 1 && !lineOfSight(state, origin, { x, y })) continue;
        tiles.set(tileKey(x, y), { x, y });
      }
    }
  }
  return tiles;
}
