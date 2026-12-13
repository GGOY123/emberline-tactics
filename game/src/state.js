// Turn order, activation and the win/lose rules. State is a plain object so the screenshot
// staging, the balance sim and the live game all drive exactly the same rules. This module
// owns the round counter, the initiative bar, beginning/ending an activation, movement
// bookkeeping, the shrine heal, the ember-shrine win and the final statistics.

import { MAPS, RULES } from './config.js';
import { createRandom, mixSeed } from './random.js';
import { buildGrid, isShrine, tileKey } from './terrain.js';
import { spawnUnits, unitById, aliveUnits, livingHeroes, livingEnemies, unitAt, distance } from './units.js';
import { reachable, pathTo, costTo } from './pathfinding.js';

export function addLog(state, text, tone = 'muted') {
  state.log.push({ text, tone, round: state.round });
  if (state.log.length > 60) state.log.shift();
}

/** The initiative order for this round: fastest first, heroes win ties, ids break the rest. */
function buildOrder(state) {
  return aliveUnits(state)
    .slice()
    .sort((a, b) => {
      if (b.initiative !== a.initiative) return b.initiative - a.initiative;
      if (a.side !== b.side) return a.side === 'hero' ? -1 : 1;
      return a.id.localeCompare(b.id);
    })
    .map((unit) => unit.id);
}

/** Create a fresh battle on a map. `seed` drives every roll from here on. */
export function createGame(seed, mapIndex = 0) {
  const safeIndex = Math.max(0, Math.min(MAPS.length - 1, mapIndex));
  const map = MAPS[safeIndex];
  const random = createRandom(mixSeed(seed, safeIndex, 0x51f15e));
  const state = {
    seed,
    mapIndex: safeIndex,
    map,
    cols: map.rows[0].length,
    rows: map.rows.length,
    grid: buildGrid(map),
    units: [],
    random,
    round: 0,
    turnOrder: [],
    turnIndex: -1,
    activeId: null,
    phase: 'transition',
    winner: null,
    over: false,
    shrineLit: false,
    dashMode: false,
    movePath: [],
    log: [],
    stats: {
      attacks: 0,
      hits: 0,
      damage: 0,
      kills: 0,
      heroesLost: 0,
      rounds: 0,
      shrineLitAt: 0,
    },
  };
  state.units = spawnUnits(state, random);
  addLog(state, `The lanterns are lit on ${map.name}.`, 'warm');
  beginRound(state);
  return state;
}

/** The unit whose activation is current, or null between turns. */
export function activeUnit(state) {
  return state.activeId === null ? null : unitById(state, state.activeId);
}

/** Objective banner text, always with the live round. */
export function objectiveText(state) {
  if (state.over) {
    return state.winner === 'heroes' ? `Map ${state.map.numeral} cleared` : `The lanterns gutter out`;
  }
  const shrine = state.map.shrine;
  const shrineTile = isShrine(state, shrine.x, shrine.y);
  const goal = shrineTile ? 'Relight the shrine or rout the ash host' : 'Rout the ash host';
  return `${goal} — Round ${Math.max(1, state.round)}`;
}

/** Start a round: reset activations, rebuild initiative, begin the first living unit. */
export function beginRound(state) {
  if (state.over) return;
  if (state.round >= RULES.maxRounds) {
    state.over = true;
    state.winner = 'enemies';
    state.phase = 'defeat';
    addLog(state, 'The last lantern gutters out before the ash host breaks.', 'bad');
    return;
  }
  state.round += 1;
  state.stats.rounds = state.round;
  for (const unit of state.units) {
    if (!unit.alive) continue;
    unit.hasActed = false;
    unit.moved = false;
    unit.aimBuff = 0;
    if (unit.kind === 'bram' && unit.guard && state.round >= unit.guardUntil) unit.guard = false;
  }
  state.turnOrder = buildOrder(state);
  state.turnIndex = -1;
  addLog(state, `Round ${state.round} — the ash host presses in.`, 'warm');
  advanceTurn(state);
}

/** Move to the next living, unacted unit; wrap to a new round when the order is spent. */
export function advanceTurn(state) {
  if (state.over) return;
  if (livingHeroes(state).length === 0 || livingEnemies(state).length === 0 || state.shrineLit) {
    checkEnd(state);
    return;
  }
  for (;;) {
    state.turnIndex += 1;
    if (state.turnIndex >= state.turnOrder.length) {
      beginRound(state);
      return;
    }
    const unit = unitById(state, state.turnOrder[state.turnIndex]);
    if (unit === null || !unit.alive || unit.hasActed) continue;
    beginActivation(state, unit);
    return;
  }
}

/** Begin one unit's activation: reset movement flags, shrine warmth, stance expiry. */
export function beginActivation(state, unit) {
  state.activeId = unit.id;
  state.phase = unit.side === 'hero' ? 'hero' : 'enemy';
  state.dashMode = false;
  unit.moved = false;
  unit.moveSpent = 0;
  unit.origin = { x: unit.x, y: unit.y };
  unit.abilityUsed = false;
  unit.slowed = false;
  if (unit.kind === 'bram' && unit.guard && state.round >= unit.guardUntil) unit.guard = false;
  if (isShrine(state, unit.x, unit.y) && unit.hp < unit.maxHp) {
    const before = unit.hp;
    unit.hp = Math.min(unit.maxHp, unit.hp + RULES.shrineHeal);
    addLog(state, `${unit.short} draws ${unit.hp - before} warmth from the ember shrine.`, 'good');
  }
  addLog(state, `${unit.short} activates${unit.side === 'enemy' ? ' — ash intent shown' : ''}.`, unit.side === 'hero' ? 'warm' : 'muted');
}

/** Movement allowance for this activation, including shallow-water slow. */
export function moveAllowance(state, unit = activeUnit(state)) {
  if (unit === null) return 0;
  if (state.dashMode) return RULES.dashTiles;
  return Math.max(1, unit.move - (unit.slowed ? 1 : 0));
}

export function reachableForActive(state) {
  const unit = activeUnit(state);
  if (unit === null) return new Map();
  return reachable(state, unit, moveAllowance(state, unit));
}

/**
 * Move the active hero to a reachable tile. Returns true when the move happened. In dash
 * mode the extra move ends the activation; in the normal move phase it opens the action menu.
 */
export function moveActive(state, x, y) {
  const unit = activeUnit(state);
  if (unit === null || unit.side !== 'hero') return false;
  if (state.phase !== 'hero' && state.phase !== 'dash') return false;
  const reach = reachable(state, unit, moveAllowance(state, unit));
  const cost = costTo(reach, x, y);
  if (!Number.isFinite(cost)) return false;
  const from = { x: unit.x, y: unit.y };
  unit.origin = { x: unit.x, y: unit.y };
  state.movePath = pathTo(reach, x, y);
  unit.x = x;
  unit.y = y;
  unit.moved = true;
  unit.moveSpent = cost;
  addLog(state, `${unit.short} moves ${cost} tile${cost === 1 ? '' : 's'} across ${state.map.name}.`, 'muted');
  state.phase = state.dashMode ? 'dash' : 'action';
  if (state.dashMode) {
    addLog(state, `${unit.short} slips away after the kill.`, 'good');
    endActivation(state, unit);
  }
  return true;
}

/** Undo the move before an action; returns the unit to its activation origin. */
export function undoMove(state) {
  const unit = activeUnit(state);
  if (unit === null || unit.side !== 'hero' || state.phase !== 'action') return false;
  if (!unit.moved || unit.abilityUsed) return false;
  unit.x = unit.origin.x;
  unit.y = unit.origin.y;
  unit.moved = false;
  unit.moveSpent = 0;
  state.phase = 'hero';
  state.movePath = [];
  addLog(state, `${unit.short} reconsiders the move.`, 'muted');
  return true;
}

/** Path from the unit's activation origin to its current tile, for the dotted path line. */
export function movedPath(state) {
  const unit = activeUnit(state);
  if (unit === null || !unit.moved) return [];
  return state.movePath;
}

/** End the active activation and hand the turn to the next living unit. */
export function endActivation(state, unit = activeUnit(state)) {
  if (unit === null) {
    advanceTurn(state);
    return;
  }
  unit.hasActed = true;
  unit.aimBuff = 0;
  unit.dashPending = false;
  state.dashMode = false;
  state.phase = 'transition';
  if (!checkEnd(state)) advanceTurn(state);
}

/** Called after a hero attack, ability or wait: Kit may dash, everyone else ends. */
export function afterHeroAction(state) {
  const unit = activeUnit(state);
  if (unit === null) return;
  if (unit.dashPending && unit.side === 'hero' && unit.kind === 'kit') {
    unit.dashPending = false;
    state.dashMode = true;
    unit.moved = false;
    unit.moveSpent = 0;
    unit.origin = { x: unit.x, y: unit.y };
    state.phase = 'dash';
    addLog(state, `${unit.short} has a kill; Dash grants another 2 tiles.`, 'good');
    return;
  }
  endActivation(state, unit);
}

/** Wait: spend the activation with no action. */
export function waitActive(state) {
  const unit = activeUnit(state);
  if (unit === null || unit.side !== 'hero') return;
  addLog(state, `${unit.short} holds position.`, 'muted');
  endActivation(state, unit);
}

/** Bram's Guard stance lasts until his next activation. */
export function guardActive(state) {
  const unit = activeUnit(state);
  if (unit === null || unit.kind !== 'bram') return false;
  unit.guard = true;
  unit.guardUntil = state.round + 1;
  unit.abilityUsed = true;
  addLog(state, 'Bram raises the shield: adjacent allies take half damage.', 'good');
  afterHeroAction(state);
  return true;
}

/** Sella's flare: +20 hit on her next attack. */
export function flareActive(state) {
  const unit = activeUnit(state);
  if (unit === null || unit.kind !== 'sella') return false;
  unit.aimBuff = 1;
  unit.abilityUsed = true;
  addLog(state, 'Sella trims the lantern; her next shot is true.', 'good');
  state.phase = 'action';
  return true;
}

/** Relight the ember shrine while standing on it: wins the map. */
export function relightShrine(state) {
  const unit = activeUnit(state);
  if (unit === null || unit.side !== 'hero' || !isShrine(state, unit.x, unit.y)) return false;
  state.shrineLit = true;
  state.stats.shrineLitAt = state.round;
  unit.abilityUsed = true;
  addLog(state, `${unit.short} touches the ember shrine — the causeway blazes back to life.`, 'warm');
  checkEnd(state);
  return true;
}

/** Victory, defeat, or still fighting. Safe to call at any point. */
export function checkEnd(state) {
  if (state.over) return true;
  const heroesLeft = livingHeroes(state).length;
  const enemiesLeft = livingEnemies(state).length;
  if (heroesLeft === 0) {
    state.over = true;
    state.winner = 'enemies';
    state.phase = 'defeat';
    state.stats.rounds = Math.max(1, state.round);
    addLog(state, 'All four lanterns are out. The ash host takes the causeway.', 'bad');
    return true;
  }
  if (enemiesLeft === 0 || state.shrineLit) {
    state.over = true;
    state.winner = 'heroes';
    state.phase = 'victory';
    state.stats.rounds = Math.max(1, state.round);
    addLog(state, state.shrineLit ? 'The ember shrine burns again. Map cleared.' : 'The ash host is routed. Map cleared.', 'warm');
    return true;
  }
  return false;
}

/** Accuracy as a whole percent, for the victory stats. */
export function accuracy(state) {
  if (state.stats.attacks === 0) return 0;
  return Math.round((state.stats.hits / state.stats.attacks) * 100);
}

/** A compact summary used by the victory overlay and the sim. */
export function summary(state) {
  const heroesLeft = livingHeroes(state).length;
  const enemiesLeft = livingEnemies(state).length;
  return {
    mapIndex: state.mapIndex,
    mapName: state.map.name,
    winner: state.winner,
    over: state.over,
    rounds: state.stats.rounds,
    heroesLeft,
    enemiesLeft,
    heroesLost: state.stats.heroesLost,
    kills: state.stats.kills,
    damage: state.stats.damage,
    accuracy: accuracy(state),
    shrineLit: state.shrineLit,
  };
}

/** True when the tile is free for a hypothetical placement (used by staging and AI). */
export function tileFree(state, x, y) {
  return unitAt(state, x, y) === null;
}

/** Distance helper re-exported for callers that only import state. */
export { distance, tileKey };
