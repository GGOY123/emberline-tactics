// Unit classes and spawning: the four lantern-keepers and the four ash-host kinds, their
// stats and abilities, plus the small queries every other module needs (who is where, what
// is alive, how far a unit reaches). Stats are the game's balance surface; drawing lives in
// render-units.js and every rule reads these fields.

import { RULES } from './config.js';
import { isHighGround } from './terrain.js';

/** The four heroes. Ranges are Manhattan distances; armour subtracts from every hit. */
export const HERO_CLASSES = {
  bram: {
    name: 'Warden Bram',
    short: 'Bram',
    title: 'Shield & maul',
    sprite: 'warden',
    maxHp: 34,
    armor: 2,
    move: 3,
    minRange: 1,
    maxRange: 1,
    dmgMin: 7,
    dmgMax: 10,
    hit: 84,
    crit: 5,
    speed: 9,
    abilities: [
      {
        id: 'guard',
        name: 'Guard',
        desc: 'Adjacent allies take half damage until your next turn.',
        target: 'self',
      },
    ],
  },
  sella: {
    name: 'Sella',
    short: 'Sella',
    title: 'Lantern archer',
    sprite: 'archer',
    maxHp: 22,
    armor: 0,
    move: 4,
    minRange: 2,
    maxRange: 3,
    dmgMin: 6,
    dmgMax: 9,
    hit: 82,
    crit: 12,
    speed: 12,
    abilities: [
      {
        id: 'flare',
        name: 'Lantern Flare',
        desc: 'Sella gains +20 hit on her next attack this turn.',
        target: 'self',
      },
    ],
    passive: 'Lantern Light: enemies within 2 tiles take +30% damage and wraiths lose evasion.',
  },
  noor: {
    name: 'Tidecaller Noor',
    short: 'Noor',
    title: 'Staff & tide',
    sprite: 'tidecaller',
    maxHp: 25,
    armor: 1,
    move: 4,
    minRange: 1,
    maxRange: 2,
    dmgMin: 5,
    dmgMax: 8,
    hit: 82,
    crit: 5,
    speed: 10,
    abilities: [
      {
        id: 'push',
        name: 'Tide Push',
        desc: 'Shove an enemy 2 tiles; water behind them adds damage and slows.',
        target: 'enemy',
      },
      {
        id: 'heal',
        name: 'Mend',
        desc: `Heal an ally within 2 tiles for ${RULES.healAmount}.`,
        target: 'ally',
      },
    ],
  },
  kit: {
    name: 'Kit',
    short: 'Kit',
    title: 'Twin-knife skirmisher',
    sprite: 'skirmisher',
    maxHp: 20,
    armor: 0,
    move: 6,
    minRange: 1,
    maxRange: 1,
    dmgMin: 6,
    dmgMax: 9,
    hit: 88,
    crit: 20,
    speed: 14,
    abilities: [],
    passive: 'Dash: after a kill, Kit may move again. Flanking allies add +25% damage and +15 crit.',
  },
};

/** The ash host. Wraiths are evasive in the dark; the bell makes every wraith stronger. */
export const ENEMY_CLASSES = {
  wraith: {
    name: 'Ash Wraith',
    short: 'Wraith',
    title: 'Fast, evasive in dark',
    sprite: 'wraith',
    maxHp: 11,
    armor: 0,
    move: 5,
    minRange: 1,
    maxRange: 1,
    dmgMin: 4,
    dmgMax: 6,
    hit: 76,
    crit: 8,
    speed: 13,
    evade: RULES.wraithEvade,
    abilities: [],
    passive: 'Evasive in darkness; lantern light strips it.',
  },
  brute: {
    name: 'Cinder Brute',
    short: 'Brute',
    title: 'Slow, armoured, slams',
    sprite: 'brute',
    maxHp: 27,
    armor: 3,
    move: 2,
    minRange: 1,
    maxRange: 1,
    dmgMin: 9,
    dmgMax: 12,
    hit: 70,
    crit: 4,
    speed: 6,
    abilities: [],
    passive: 'Slam hits every hero beside its target for 60% damage.',
  },
  archer: {
    name: 'Smoke Archer',
    short: 'Smoke',
    title: 'Ranged ash shot',
    sprite: 'smokebow',
    maxHp: 11,
    armor: 0,
    move: 3,
    minRange: 1,
    maxRange: 3,
    dmgMin: 4,
    dmgMax: 6,
    hit: 72,
    crit: 8,
    speed: 8,
    abilities: [],
  },
  bell: {
    name: 'Hollow Bell',
    short: 'Bell',
    title: 'Buffs every wraith',
    sprite: 'bell',
    maxHp: 17,
    armor: 1,
    move: 2,
    minRange: 1,
    maxRange: 1,
    dmgMin: 3,
    dmgMax: 5,
    hit: 66,
    crit: 3,
    speed: 7,
    abilities: [],
    passive: 'While it rings, wraiths gain +2 damage and +8 hit.',
  },
};

function makeUnit(def, side, x, y, id, random, scale) {
  const hp = def.maxHp + scale.hp;
  return {
    id,
    side,
    kind: side === 'hero' ? id.split('-')[0] : id.split('-')[0],
    cls: def,
    name: def.name,
    short: def.short,
    sprite: def.sprite,
    x,
    y,
    maxHp: hp,
    hp,
    armor: def.armor + scale.armor,
    move: def.move,
    minRange: def.minRange,
    maxRange: def.maxRange,
    dmgMin: def.dmgMin + scale.damage,
    dmgMax: def.dmgMax + scale.damage,
    hit: def.hit + scale.hit,
    crit: def.crit,
    evade: def.evade ?? 0,
    speed: def.speed,
    initiative: def.speed + random() * 2.5,
    abilities: def.abilities,
    passive: def.passive ?? '',
    alive: true,
    hasActed: false,
    moved: false,
    origin: { x, y },
    moveSpent: 0,
    abilityUsed: false,
    aimBuff: 0,
    guard: false,
    guardUntil: -1,
    slowed: false,
    dashPending: false,
    kills: 0,
  };
}

/**
 * Create every unit for the current map. Enemy kind is the unit's class id, so `kind` is
 * used everywhere for portraits and special cases ("wraith", "brute", …). Map 2 and 3 add
 * a little health and armour so the campaign has teeth without changing the classes.
 */
export function spawnUnits(state, random) {
  const units = [];
  const map = state.map;
  const mapIndex = state.mapIndex;
  const heroScale = { hp: 0, armor: 0, damage: 0, hit: 0 };
  const enemyScale = { hp: 4 + mapIndex, armor: 0, damage: 1, hit: 6 };

  map.heroes.forEach((spot, index) => {
    const def = HERO_CLASSES[spot.kind];
    const unit = makeUnit(def, 'hero', spot.x, spot.y, `${spot.kind}-${index + 1}`, random, heroScale);
    unit.kind = spot.kind;
    units.push(unit);
  });
  map.enemies.forEach((spot, index) => {
    const def = ENEMY_CLASSES[spot.kind];
    const unit = makeUnit(def, 'enemy', spot.x, spot.y, `${spot.kind}-${index + 1}`, random, enemyScale);
    unit.kind = spot.kind;
    units.push(unit);
  });
  return units;
}

export function unitById(state, id) {
  return state.units.find((unit) => unit.id === id) ?? null;
}

export function unitAt(state, x, y) {
  return state.units.find((unit) => unit.alive && unit.x === x && unit.y === y) ?? null;
}

export function aliveUnits(state, side) {
  return state.units.filter((unit) => unit.alive && (side === undefined || unit.side === side));
}

export function heroes(state) {
  return state.units.filter((unit) => unit.side === 'hero');
}

export function enemies(state) {
  return state.units.filter((unit) => unit.side === 'enemy');
}

export function livingHeroes(state) {
  return state.units.filter((unit) => unit.side === 'hero' && unit.alive);
}

export function livingEnemies(state) {
  return state.units.filter((unit) => unit.side === 'enemy' && unit.alive);
}

/** Manhattan distance, the grid's only distance measure. */
export function distance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function adjacent(a, b) {
  return distance(a, b) === 1;
}

/**
 * A unit's reach with terrain taken into account: an archer (or smoke archer) standing on a
 * lantern post sees one tile farther. Attack forecasts show this expanded band.
 */
export function effectiveRange(state, unit) {
  const bonus = isHighGround(state, unit.x, unit.y) && unit.minRange >= 2 ? 1 : 0;
  return { min: unit.minRange, max: unit.maxRange + bonus };
}

export function inRange(state, attacker, target) {
  const range = effectiveRange(state, attacker);
  const d = distance(attacker, target);
  return d >= range.min && d <= range.max;
}

export function healthRatio(unit) {
  return unit.maxHp <= 0 ? 0 : Math.max(0, unit.hp) / unit.maxHp;
}

export function isHero(unit) {
  return unit.side === 'hero';
}

export function isEnemy(unit) {
  return unit.side === 'enemy';
}
