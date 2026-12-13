// Terrain rules, one place. A map is a grid of single-character tiles; this module turns
// those characters into named terrain with movement costs, cover, high ground, shrine and
// line-of-sight behaviour. Nothing here draws: render-board reads the same grid.

export const TILE = {
  stone: { char: '.', name: 'Stone causeway', cost: 1 },
  water: { char: 'w', name: 'Shallow water', cost: 2 },
  reeds: { char: 'r', name: 'Reeds', cost: 1 },
  high: { char: 'l', name: 'Lantern post', cost: 1 },
  bridge: { char: 'b', name: 'Bridge', cost: 1 },
  pillar: { char: 'p', name: 'Broken pillar', cost: Infinity },
  shrine: { char: 's', name: 'Ember shrine', cost: 1 },
};

const BY_CHAR = new Map(Object.entries(TILE).map(([id, tile]) => [tile.char, id]));

/** Convert a map's row strings into a grid of terrain ids. Called once per game. */
export function buildGrid(map) {
  return map.rows.map((row) => [...row].map((ch) => BY_CHAR.get(ch) ?? 'stone'));
}

export function inBounds(state, x, y) {
  return x >= 0 && y >= 0 && x < state.map.cols && y < state.map.rows;
}

/** Terrain id at a tile ('stone', 'water', …), or null off the board. */
export function terrainAt(state, x, y) {
  if (x < 0 || y < 0 || x >= state.grid[0].length || y >= state.grid.length) return null;
  return state.grid[y][x];
}

export function terrainDef(state, x, y) {
  const id = terrainAt(state, x, y);
  return id === null ? null : TILE[id];
}

export function terrainName(state, x, y) {
  const def = terrainDef(state, x, y);
  return def === null ? 'the void' : def.name;
}

export function isBlocked(state, x, y) {
  const id = terrainAt(state, x, y);
  return id === null || id === 'pillar';
}

export function moveCost(state, x, y) {
  const def = terrainDef(state, x, y);
  return def === null ? Infinity : def.cost;
}

export function isWater(state, x, y) {
  return terrainAt(state, x, y) === 'water';
}

export function isReeds(state, x, y) {
  return terrainAt(state, x, y) === 'reeds';
}

export function isHighGround(state, x, y) {
  return terrainAt(state, x, y) === 'high';
}

export function isShrine(state, x, y) {
  return terrainAt(state, x, y) === 'shrine';
}

export function blocksLineOfSight(state, x, y) {
  return terrainAt(state, x, y) === 'pillar';
}

/** A stable tile key for maps and Sets. */
export function tileKey(x, y) {
  return `${x},${y}`;
}

/** Anything a player can stand on. */
export function isWalkable(state, x, y) {
  return !isBlocked(state, x, y);
}
