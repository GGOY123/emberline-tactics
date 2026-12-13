// Enemy intent and the headless hero autopilot. Enemy AI scores targets (killable first,
// then low HP, then nearest), finds a tile it can attack from, and exposes that plan so the
// live game can draw an intent arrow before moving. The hero autopilot is the same greedy
// scoring used by the balance sim, so sim results reflect real rules rather than a model.

import { RULES } from './config.js';
import { createGame, addLog, activeUnit, endActivation, afterHeroAction, relightShrine, guardActive } from './state.js';
import { computeForecast, resolveAttack, resolveHeal, pushDestination } from './combat.js';
import { reachable } from './pathfinding.js';
import { distance, livingEnemies, livingHeroes, effectiveRange, isHero } from './units.js';
import { isHighGround, isReeds, isWater, isShrine } from './terrain.js';

/** Run `fn` with the unit hypothetically standing on `tile`; restores position afterwards. */
function fromTile(state, unit, tile, fn) {
  const oldX = unit.x;
  const oldY = unit.y;
  unit.x = tile.x;
  unit.y = tile.y;
  try {
    return fn();
  } finally {
    unit.x = oldX;
    unit.y = oldY;
  }
}

function canSeeFrom(state, unit, tile, target) {
  return fromTile(state, unit, tile, () => {
    const range = effectiveRange(state, unit);
    const d = distance(tile, target);
    if (d < range.min || d > range.max) return false;
    if (range.max <= 1) return true;
    const sight = computeForecast(state, unit, target, 'attack');
    return sight.canHit;
  });
}

/** Small positional taste: reeds and high ground are good, standing in water is not. */
function tileBias(state, unit, tile) {
  let bias = 0;
  if (isReeds(state, tile.x, tile.y)) bias += 1.5;
  if (isHighGround(state, tile.x, tile.y) && unit.minRange >= 2) bias += 3;
  if (isWater(state, tile.x, tile.y)) bias -= 1.5;
  if (isShrine(state, tile.x, tile.y)) bias += 2;
  return bias;
}

function adjacentToEnemy(state, tile, unit) {
  return state.units.some((other) => other.alive && other.side !== unit.side && distance(tile, other) === 1);
}

/** Every tile this unit could stand on for its activation (its own tile included). */
function standingTiles(state, unit) {
  const reach = reachable(state, unit, Math.max(1, unit.move));
  return [...reach.values()];
}

function targetPriority(unit) {
  if (unit.kind === 'bell') return 9;
  if (unit.kind === 'noor') return 6;
  if (unit.kind === 'sella') return 5;
  if (unit.kind === 'brute') return 7;
  return 2;
}

function attackScore(forecast) {
  const average = (forecast.damageMin + forecast.damageMax) / 2;
  let score = average * (forecast.hit / 100);
  if (forecast.kill) score += 24;
  score += (forecast.crit / 100) * average * 0.4;
  return score;
}

/**
 * Enemy plan: { unitId, moveTo, targetId, action: 'attack'|'move'|'wait', forecast }.
 * The plan is pure data, so main.js can draw the arrow and then animate the same decision.
 */
export function planEnemy(state, unit) {
  const tiles = standingTiles(state, unit);
  const heroes = livingHeroes(state);
  if (heroes.length === 0) return { unitId: unit.id, moveTo: { x: unit.x, y: unit.y }, targetId: null, action: 'wait', forecast: null };

  let best = null;
  for (const target of heroes) {
    const targetBase = targetPriority(target) + (1 - target.hp / target.maxHp) * 8;
    for (const tile of tiles) {
      const forecast = fromTile(state, unit, tile, () => computeForecast(state, unit, target, 'attack'));
      if (!forecast.canHit) continue;
      const score = attackScore(forecast) + targetBase + tileBias(state, unit, tile) - distance(tile, target) * 0.2;
      if (best === null || score > best.score) {
        best = { score, moveTo: tile, targetId: target.id, action: 'attack', forecast };
      }
    }
  }

  if (best !== null) {
    return { unitId: unit.id, moveTo: best.moveTo, targetId: best.targetId, action: 'attack', forecast: best.forecast };
  }

  // No shot this turn: close on the softest, nearest hero while using cover on the way.
  const target = heroes
    .slice()
    .sort((a, b) => targetPriority(b) + (1 - b.hp / b.maxHp) * 8 - distance(unit, b) * 0.8 - (targetPriority(a) + (1 - a.hp / a.maxHp) * 8 - distance(unit, a) * 0.8))[0];
  let move = { x: unit.x, y: unit.y };
  let bestMove = -Infinity;
  for (const tile of tiles) {
    const score = -distance(tile, target) * 2 + tileBias(state, unit, tile);
    if (score > bestMove) {
      bestMove = score;
      move = tile;
    }
  }
  return { unitId: unit.id, moveTo: move, targetId: target.id, action: 'move', forecast: null };
}

/**
 * Hero autopilot plan: attack, Tide Push, Mend, Guard, relight the shrine, or advance. It
 * considers every reachable standing tile, so it naturally uses high ground and cover.
 */
export function planHero(state, unit) {
  const tiles = standingTiles(state, unit);
  const foes = livingEnemies(state);
  const allies = livingHeroes(state);
  let best = null;

  const consider = (candidate) => {
    if (best === null || candidate.score > best.score) best = candidate;
  };

  if (isShrine(state, unit.x, unit.y)) {
    consider({ score: 1000, moveTo: { x: unit.x, y: unit.y }, action: 'relight', targetId: null, forecast: null });
  }

  for (const tile of tiles) {
    // Noor mends a hurt ally when the heal is worth more than a chip attack.
    if (unit.kind === 'noor') {
      for (const ally of allies) {
        if (ally === unit || ally.hp >= ally.maxHp) continue;
        const d = distance(tile, ally);
        if (d > 2) continue;
        const heal = Math.min(RULES.healAmount, ally.maxHp - ally.hp);
        const urgency = ally.hp / ally.maxHp < 0.4 ? 16 : 0;
        const score = heal * 2.2 + urgency + tileBias(state, unit, tile);
        consider({ score, moveTo: tile, action: 'heal', targetId: ally.id, forecast: null });
      }
    }

    for (const foe of foes) {
      const forecast = fromTile(state, unit, tile, () => computeForecast(state, unit, foe, 'attack'));
      if (forecast.canHit) {
        let score = attackScore(forecast) + targetPriority(foe) + tileBias(state, unit, tile);
        if (unit.minRange >= 2) {
          score += distance(tile, foe) >= 2 ? 2 : -3;
          if (adjacentToEnemy(state, tile, unit) && !forecast.kill) score -= 4;
        }
        consider({ score, moveTo: tile, action: 'attack', targetId: foe.id, forecast });
      }

      if (unit.kind === 'noor' && distance(tile, foe) <= effectiveRange(state, unit).max) {
        const push = fromTile(state, unit, tile, () => computeForecast(state, unit, foe, 'push'));
        if (push.canHit && push.push && (push.push.water || push.push.moved > 0)) {
          let score = attackScore(push) + targetPriority(foe) * 0.5 + tileBias(state, unit, tile);
          if (push.push.water) score += 9;
          if (forecast.canHit) score -= 3; // A clean hit is usually the safer default.
          consider({ score, moveTo: tile, action: 'push', targetId: foe.id, forecast: push });
        }
      }
    }
  }

  // Guard is the Warden's fallback when no blow is available and someone is hurt nearby.
  if (unit.kind === 'bram') {
    const nearbyHurt = allies.some((ally) => ally !== unit && distance(unit, ally) === 1 && ally.hp < ally.maxHp * 0.7);
    if (nearbyHurt && (best === null || best.score < 12)) {
      consider({ score: 12, moveTo: { x: unit.x, y: unit.y }, action: 'guard', targetId: null, forecast: null });
    }
  }

  if (best !== null && best.score > 0) {
    return { unitId: unit.id, moveTo: best.moveTo, targetId: best.targetId, action: best.action, forecast: best.forecast };
  }

  // Nothing to hit: close on the bell first (it buffs every wraith), then the nearest foe.
  let approach = null;
  if (foes.length > 0) {
    approach = foes.slice().sort((a, b) => targetPriority(b) - targetPriority(a) || distance(unit, a) - distance(unit, b))[0];
  }
  let move = { x: unit.x, y: unit.y };
  let bestMove = -Infinity;
  for (const tile of tiles) {
    let score = tileBias(state, unit, tile);
    if (approach !== null) score -= distance(tile, approach) * 2;
    if (score > bestMove) {
      bestMove = score;
      move = tile;
    }
  }
  return { unitId: unit.id, moveTo: move, targetId: approach?.id ?? null, action: 'move', forecast: null };
}

function movePlannedUnit(state, unit, plan) {
  if (plan.moveTo === null || (plan.moveTo.x === unit.x && plan.moveTo.y === unit.y)) return;
  unit.origin = { x: unit.x, y: unit.y };
  unit.x = plan.moveTo.x;
  unit.y = plan.moveTo.y;
  unit.moved = true;
}

/** Execute an enemy plan immediately (sim path; main.js animates the same plan). */
export function runEnemyPlan(state, plan, random) {
  const unit = activeUnit(state);
  if (unit === null) return null;
  movePlannedUnit(state, unit, plan);
  let result = null;
  if (plan.action === 'attack' && plan.targetId !== null) {
    const target = state.units.find((other) => other.id === plan.targetId && other.alive);
    if (target !== undefined) {
      result = resolveAttack(state, unit, target, 'attack', random);
    }
  }
  endActivation(state, unit);
  return result;
}

/** Execute a hero plan immediately (sim path). */
export function runHeroPlan(state, plan, random) {
  const unit = activeUnit(state);
  if (unit === null) return null;
  movePlannedUnit(state, unit, plan);

  if (plan.action === 'relight') {
    relightShrine(state);
    return null;
  }
  if (plan.action === 'guard') {
    guardActive(state);
    return null;
  }
  if (plan.action === 'heal' && plan.targetId !== null) {
    const ally = state.units.find((other) => other.id === plan.targetId && other.alive);
    if (ally !== undefined) {
      const result = resolveHeal(state, unit, ally);
      afterHeroAction(state);
      return result;
    }
  }
  if ((plan.action === 'attack' || plan.action === 'push') && plan.targetId !== null) {
    const target = state.units.find((other) => other.id === plan.targetId && other.alive);
    if (target !== undefined) {
      const result = resolveAttack(state, unit, target, plan.action, random);
      afterHeroAction(state);
      if (state.phase === 'dash' && unit.alive) {
        const dashReach = reachable(state, unit, RULES.dashTiles);
        let dashTile = { x: unit.x, y: unit.y };
        let bestDash = -Infinity;
        for (const tile of dashReach.values()) {
          const nearestFoe = livingEnemies(state).reduce((min, foe) => Math.min(min, distance(tile, foe)), 99);
          const score = nearestFoe * 2 + tileBias(state, unit, tile);
          if (score > bestDash) {
            bestDash = score;
            dashTile = tile;
          }
        }
        unit.x = dashTile.x;
        unit.y = dashTile.y;
        addLog(state, `${unit.short} dashes clear of the ash.`, 'good');
        endActivation(state, unit);
      }
      return result;
    }
  }
  endActivation(state, unit);
  return null;
}

/** Play one battle start-to-finish with both sides on autopilot. */
export function autoBattle(seed, mapIndex = 0) {
  return autoBattleInner(seed, mapIndex);
}

function autoBattleInner(seed, mapIndex) {
  const state = createGame(seed, mapIndex);
  let guard = 0;
  while (!state.over && guard < 500) {
    guard += 1;
    const unit = activeUnit(state);
    if (unit === null) break;
    if (isHero(unit)) {
      const plan = planHero(state, unit);
      runHeroPlan(state, plan, state.random);
    } else {
      const plan = planEnemy(state, unit);
      runEnemyPlan(state, plan, state.random);
    }
  }
  return state;
}

/**
 * Run `games` deterministic battles on one map and return the hero win rate. The seed
 * advances by a fixed odd step per trial, so sim(n) is a prefix of sim(n+1).
 */
export function simulate(seed, games = 50, mapIndex = 0) {
  const won = { games, mapIndex, heroWins: 0, enemyWins: 0, draws: 0, rounds: 0, shrineWins: 0 };
  for (let index = 0; index < games; index += 1) {
    const gameSeed = (seed + index * 104729) | 0;
    const state = autoBattle(gameSeed, mapIndex);
    if (state.winner === 'heroes') won.heroWins += 1;
    else if (state.winner === 'enemies') won.enemyWins += 1;
    else won.draws += 1;
    if (state.shrineLit) won.shrineWins += 1;
    won.rounds += state.stats.rounds;
  }
  won.rate = games === 0 ? 0 : won.heroWins / games;
  won.averageRounds = games === 0 ? 0 : won.rounds / games;
  return won;
}
