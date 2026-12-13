// Combat maths and resolution: forecasts (damage range, hit, crit, counter, terrain and
// aura modifiers), the roll itself, flank bonuses, guard reduction, brute slams, Noor's
// push and Kit's dash trigger. Every modifier that changes a number is returned with a
// literal label so the HUD can show exactly why ("Reeds cover -25%", "Lantern-lit +30% dmg").

import { RULES } from './config.js';
import { addLog } from './state.js';
import { distance, adjacent, aliveUnits, unitAt, effectiveRange, healthRatio } from './units.js';
import { canReachTarget, lineOfSight } from './pathfinding.js';
import { isReeds, isWater, isHighGround, isShrine, tileKey } from './terrain.js';
import { chance } from './random.js';

function isWraith(unit) {
  return unit.kind === 'wraith';
}

/** The living Sella whose lantern covers a tile, or null. The light is a 2-tile diamond. */
export function lanternSource(state, x, y) {
  return state.units.find((unit) => unit.alive && unit.kind === 'sella' && Math.abs(unit.x - x) + Math.abs(unit.y - y) <= RULES.lanternRadius) ?? null;
}

/** True when a Hollow Bell is still ringing: wraiths get its bonus. */
export function bellAlive(state) {
  return state.units.some((unit) => unit.alive && unit.kind === 'bell');
}

/** The Bram whose Guard covers `defender`, if any. Covers Bram himself and adjacent allies. */
export function guardSource(state, defender) {
  return (
    state.units.find(
      (unit) => unit.alive && unit.kind === 'bram' && unit.guard && (unit === defender || (unit.side === defender.side && adjacent(unit, defender))),
    ) ?? null
  );
}

/** A hero attacker flanks when another living hero stands beside the target. */
export function hasFlank(state, attacker, defender) {
  if (attacker.side !== 'hero') return false;
  return state.units.some(
    (unit) => unit.alive && unit.side === 'hero' && unit !== attacker && adjacent(unit, defender),
  );
}

/**
 * All terrain, aura and stance modifiers for one attack. Returns the adjusted hit chance,
 * damage multiplier, flat bonus, crit bonus and the literal notes the forecast prints.
 */
export function attackProfile(state, attacker, defender, action) {
  const notes = [];
  let hit = attacker.hit;
  let damageMultiplier = 1;
  let flatDamage = 0;
  let critBonus = 0;
  const lit = lanternSource(state, defender.x, defender.y) !== null;
  const guard = guardSource(state, defender);

  if (isWater(state, attacker.x, attacker.y)) {
    hit += RULES.waterHit;
    notes.push({ label: 'Shallow water -20% hit', tone: 'bad' });
  }
  if (isReeds(state, defender.x, defender.y)) {
    hit += RULES.reedsHit;
    notes.push({ label: 'Reeds cover -25% hit', tone: 'bad' });
  }
  if (isHighGround(state, attacker.x, attacker.y)) {
    hit += RULES.highGroundHit;
    notes.push({ label: 'High ground +15% hit', tone: 'good' });
  }
  if (attacker.aimBuff > 0) {
    hit += RULES.flareHit;
    notes.push({ label: 'Lantern flare +20 hit', tone: 'good' });
  }
  if (defender.side === 'enemy' && lit) {
    damageMultiplier += RULES.lanternDamage;
    notes.push({ label: 'Lantern-lit +30% dmg', tone: 'good' });
    if (isWraith(defender)) notes.push({ label: 'Light strips wraith evasion', tone: 'good' });
  }
  if (isWraith(defender) && defender.evade > 0 && !lit) {
    hit -= defender.evade;
    notes.push({ label: `Wraith evasion -${defender.evade}% hit`, tone: 'bad' });
  }
  if (hasFlank(state, attacker, defender)) {
    damageMultiplier += RULES.flankDamage;
    critBonus += RULES.flankCrit;
    notes.push({ label: 'Flank +25% dmg, +15 crit', tone: 'good' });
  }
  if (attacker.side === 'enemy' && isWraith(attacker) && bellAlive(state)) {
    flatDamage += RULES.bellDamage;
    hit += RULES.bellHit;
    notes.push({ label: 'Hollow Bell +2 dmg, +8 hit', tone: 'bad' });
  }
  if (guard !== null) {
    damageMultiplier *= RULES.guardMultiplier;
    notes.push({ label: 'Guard -50% dmg', tone: 'good' });
  }
  if (defender.armor > 0) notes.push({ label: `Armour ${defender.armor}`, tone: 'neutral' });
  if (attacker.kind === 'brute') notes.push({ label: 'Slam splashes nearby heroes', tone: 'bad' });
  if (attacker.minRange >= 2) {
    const range = effectiveRange(state, attacker);
    if (range.max > attacker.maxRange) notes.push({ label: 'High ground +1 range', tone: 'good' });
  }
  hit = Math.max(5, Math.min(100, Math.round(hit)));
  return { hit, damageMultiplier, flatDamage, critBonus, notes, lit, guard };
}

function armourAfter(raw, armor) {
  return Math.max(1, Math.round(raw) - armor);
}

function damageBand(profile, attacker, defender, action) {
  if (action === 'push') {
    return { min: RULES.pushDamage, max: RULES.pushDamage };
  }
  const minRaw = attacker.dmgMin * profile.damageMultiplier + profile.flatDamage;
  const maxRaw = attacker.dmgMax * profile.damageMultiplier + profile.flatDamage;
  return { min: armourAfter(minRaw, defender.armor), max: armourAfter(maxRaw, defender.armor) };
}

/** Where a Tide Push would put its target, and whether the destination is water. */
export function pushDestination(state, attacker, defender) {
  const dx = defender.x - attacker.x;
  const dy = defender.y - attacker.y;
  let stepX = 0;
  let stepY = 0;
  if (Math.abs(dx) >= Math.abs(dy)) stepX = Math.sign(dx);
  else stepY = Math.sign(dy);
  let x = defender.x;
  let y = defender.y;
  const path = [{ x, y }];
  let blocked = false;
  for (let step = 0; step < RULES.pushTiles; step += 1) {
    const nx = x + stepX;
    const ny = y + stepY;
    if (nx < 0 || ny < 0 || nx >= state.map.cols || ny >= state.map.rows) {
      blocked = true;
      break;
    }
    if (isBlockedForPush(state, nx, ny)) {
      blocked = true;
      break;
    }
    const occupant = unitAt(state, nx, ny);
    if (occupant !== null && occupant !== defender) {
      blocked = true;
      break;
    }
    x = nx;
    y = ny;
    path.push({ x, y });
  }
  return { x, y, path, blocked, water: isWater(state, x, y), moved: path.length - 1 };
}

function isBlockedForPush(state, x, y) {
  const tile = state.grid[y]?.[x];
  return tile === undefined || tile === 'pillar';
}

function counterData(state, attacker, defender, action) {
  if (action !== 'attack') return null;
  if (!defender.alive) return null;
  if (!canReachTarget(state, defender, attacker)) return null;
  const profile = attackProfile(state, defender, attacker, 'counter');
  const band = damageBand(profile, defender, attacker, 'counter');
  return {
    can: true,
    min: band.min,
    max: band.max,
    hit: profile.hit,
    crit: Math.max(0, Math.min(100, defender.crit)),
  };
}

/**
 * The full forecast the UI prints. `action` is 'attack' (basic), 'push' or 'counter'.
 * Damage is post-armour; the crit column is the multiplier applied to a normal hit.
 */
export function computeForecast(state, attacker, defender, action = 'attack') {
  const profile = attackProfile(state, attacker, defender, action);
  const band = damageBand(profile, attacker, defender, action);
  const inRange = canReachTarget(state, attacker, defender);
  const range = effectiveRange(state, attacker);
  const push = action === 'push' ? pushDestination(state, attacker, defender) : null;
  const waterExtra = push !== null && push.water ? RULES.pushWaterDamage : 0;
  const counter = counterData(state, attacker, defender, action);
  const damageMin = band.min + waterExtra;
  const damageMax = band.max + waterExtra;
  return {
    attackerId: attacker.id,
    defenderId: defender.id,
    attackerName: attacker.name,
    defenderName: defender.name,
    action,
    inRange,
    canHit: inRange && (range.max <= 1 || lineOfSight(state, attacker, defender)),
    range,
    distance: distance(attacker, defender),
    hit: profile.hit,
    crit: Math.max(0, Math.min(100, attacker.crit + profile.critBonus)),
    damageMin,
    damageMax,
    critMultiplier: RULES.critMultiplier,
    kill: damageMax >= defender.hp,
    targetHp: defender.hp,
    counter,
    push,
    notes: profile.notes,
    lit: profile.lit,
    guard: profile.guard !== null,
  };
}

/** A Mend forecast: how much Noor would restore, capped at the ally's maximum. */
export function computeHeal(state, healer, ally) {
  const amount = Math.min(RULES.healAmount, ally.maxHp - ally.hp);
  return {
    healerId: healer.id,
    allyId: ally.id,
    amount,
    inRange: distance(healer, ally) <= 2,
    notes: [{ label: `Mend +${amount} HP`, tone: 'good' }],
  };
}

/** Drop a unit, count the kill and let Kit earn her dash. */
export function killUnit(state, unit, killer) {
  if (!unit.alive) return;
  unit.alive = false;
  unit.hp = 0;
  if (killer !== null && killer !== undefined) {
    killer.kills += 1;
    if (killer.kind === 'kit') killer.dashPending = true;
  }
  state.stats.kills += unit.side === 'enemy' ? 1 : 0;
  if (unit.side === 'hero') state.stats.heroesLost += 1;
  addLog(state, `${unit.name} falls in a burst of embers.`, unit.side === 'hero' ? 'bad' : 'good');
}

function applyDamage(state, attacker, defender, amount) {
  defender.hp = Math.max(0, defender.hp - amount);
  state.stats.damage += amount;
  if (defender.hp === 0) {
    killUnit(state, defender, attacker);
    return true;
  }
  return false;
}

function missReason(state, attacker, defender) {
  if (isReeds(state, defender.x, defender.y)) return 'reed cover';
  if (isWraith(defender) && defender.evade > 0 && lanternSource(state, defender.x, defender.y) === null) return 'wraith evasion';
  if (isWater(state, attacker.x, attacker.y)) return 'shallow water';
  return 'the dusk';
}

function floater(unit, text, tone) {
  return { x: unit.x, y: unit.y, text, tone };
}

/**
 * Resolve one attack. Returns a result object for effects (hit flash, projectile, damage
 * numbers, miss reason, death burst) and writes the plain-language combat log.
 */
export function resolveAttack(state, attacker, defender, action, random) {
  const forecast = computeForecast(state, attacker, defender, action);
  const result = {
    kind: action === 'push' ? 'push' : 'attack',
    attackerId: attacker.id,
    defenderId: defender.id,
    attackerName: attacker.name,
    defenderName: defender.name,
    from: { x: attacker.x, y: attacker.y },
    to: { x: defender.x, y: defender.y },
    hit: false,
    crit: false,
    damage: 0,
    missReason: '',
    killed: false,
    shake: false,
    floats: [],
    counter: null,
    pushPath: forecast.push?.path ?? null,
  };

  if (!forecast.canHit) {
    addLog(state, `${attacker.short} has no line of sight to ${defender.short}.`, 'warn');
    result.missReason = 'no line of sight';
    result.floats.push(floater(defender, 'NO SHOT', 'warn'));
    return result;
  }

  if (action === 'push') {
    const destination = pushDestination(state, attacker, defender);
    const damage = RULES.pushDamage + (destination.water ? RULES.pushWaterDamage : 0);
    defender.x = destination.x;
    defender.y = destination.y;
    if (destination.water) defender.slowed = true;
    const killed = applyDamage(state, attacker, defender, damage);
    state.stats.attacks += 1;
    state.stats.hits += 1;
    addLog(
      state,
      `Noor shoves ${defender.short} ${destination.moved} tile${destination.moved === 1 ? '' : 's'}${destination.water ? ' into the shallows: +4 damage, slowed' : ''}.`,
      'good',
    );
    result.hit = true;
    result.damage = damage;
    result.killed = killed;
    result.floats.push(floater(defender, destination.water ? `-${damage} SLOW` : `-${damage}`, 'damage'));
    if (killed) result.floats.push(floater(defender, 'FELL', 'kill'));
    return result;
  }

  state.stats.attacks += 1;
  const hitRoll = random() * 100;
  if (hitRoll >= forecast.hit) {
    const reason = missReason(state, attacker, defender);
    result.missReason = reason;
    result.floats.push(floater(defender, `MISS — ${reason}`, 'miss'));
    addLog(state, `${attacker.short} misses ${defender.short} — ${reason}.`, 'warn');
    return result;
  }

  state.stats.hits += 1;
  result.hit = true;
  result.crit = chance(random, forecast.crit);
  const profile = attackProfile(state, attacker, defender, action);
  const band = damageBand(profile, attacker, defender, action);
  const roll = band.min + Math.floor(random() * (band.max - band.min + 1));
  const damage = result.crit ? Math.max(1, Math.round(roll * RULES.critMultiplier)) : roll;
  result.damage = damage;
  const killed = applyDamage(state, attacker, defender, damage);
  result.killed = killed;
  result.floats.push(floater(defender, result.crit ? `CRIT -${damage}` : `-${damage}`, result.crit ? 'crit' : 'damage'));
  if (killed) result.floats.push(floater(defender, 'FELL', 'kill'));
  addLog(
    state,
    `${attacker.short} hits ${defender.short} for ${damage}${result.crit ? ' (crit!)' : ''}${killed ? ' and scatters the ash' : ''}.`,
    attacker.side === 'hero' ? 'good' : 'bad',
  );

  // The brute's slam splashes the heroes standing beside its primary target.
  if (attacker.kind === 'brute' && !killed) {
    const splash = Math.max(1, Math.round(damage * 0.6));
    const beside = aliveUnits(state, 'hero').filter((unit) => unit !== defender && adjacent(unit, defender));
    for (const unit of beside) {
      const died = applyDamage(state, attacker, unit, splash);
      result.floats.push(floater(unit, `SLAM -${splash}`, 'damage'));
      if (died) result.floats.push(floater(unit, 'FELL', 'kill'));
    }
    if (beside.length > 0) {
      result.shake = true;
      addLog(state, `The brute's slam washes over ${beside.map((unit) => unit.short).join(', ')}.`, 'bad');
    } else {
      result.shake = true;
    }
  }

  // A living defender strikes back if the attacker is inside its own reach.
  if (defender.alive) {
    const counter = counterData(state, attacker, defender, 'attack');
    if (counter !== null) {
      const counterRoll = random() * 100;
      if (counterRoll < counter.hit) {
        const band = { min: counter.min, max: counter.max };
        const amount = band.min + Math.floor(random() * (band.max - band.min + 1));
        const died = applyDamage(state, defender, attacker, amount);
        result.counter = { damage: amount, killed: died };
        result.floats.push(floater(attacker, `counter -${amount}`, 'damage'));
        addLog(state, `${defender.short} counters for ${amount}.`, defender.side === 'hero' ? 'good' : 'bad');
      } else {
        result.counter = { damage: 0, killed: false };
        addLog(state, `${defender.short}'s counter misses.`, 'muted');
      }
    }
  }
  return result;
}

/** Noor's Mend: restore HP and log it. Returns the amount actually healed. */
export function resolveHeal(state, healer, ally) {
  const before = ally.hp;
  ally.hp = Math.min(ally.maxHp, ally.hp + RULES.healAmount);
  const healed = ally.hp - before;
  addLog(state, `${healer.short} mends ${ally.short} for ${healed}.`, 'good');
  return {
    kind: 'heal',
    healerId: healer.id,
    allyId: ally.id,
    from: { x: healer.x, y: healer.y },
    to: { x: ally.x, y: ally.y },
    healed,
    floats: [floater(ally, `+${healed}`, 'heal')],
  };
}

/** Shrine healing at the start of an activation: +4 HP, capped. */
export function shrineHeal(state, unit) {
  if (!isShrine(state, unit.x, unit.y) || unit.hp >= unit.maxHp) return 0;
  const before = unit.hp;
  unit.hp = Math.min(unit.maxHp, unit.hp + RULES.shrineHeal);
  const amount = unit.hp - before;
  if (amount > 0) addLog(state, `${unit.short} draws ${amount} warmth from the ember shrine.`, 'good');
  return amount;
}

/**
 * Everything the forecast panel needs, keyed for easy use by window.__emberline.forecast.
 * Calling it with no target uses the active unit and its hovered enemy if supplied.
 */
export function forecastSummary(state, attacker, defender, action = 'attack') {
  if (attacker === null || defender === null) return null;
  const forecast = computeForecast(state, attacker, defender, action);
  return {
    ...forecast,
    kill: forecast.kill,
    accuracy: state.stats.attacks === 0 ? 0 : Math.round((state.stats.hits / state.stats.attacks) * 100),
    defenderHp: defender.hp,
    defenderMaxHp: defender.maxHp,
    defenderRatio: healthRatio(defender),
  };
}
