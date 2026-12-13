// Emberline: Lantern Causeway — boot and the one live loop. The rules live in state.js
// (turns, activation, win/lose), combat.js (forecasts and resolution), pathfinding.js
// (movement and sight) and ai.js (enemy intent); this file only wires them to input,
// effects, audio and the three renderers. Turn-based, so the loop advances effects and
// animation timers, not the rules. Keyboard and mouse both drive the same cursor and
// selection, and a hostile activation shows its intent before it moves.
//
// ?seed=N fixes every roll. ?shot=cover|forecast|ability|victory (with &seed=N) stages a
// deterministic mid-battle state instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot. window.__emberline exposes the live state, a
// forecast helper and the headless balance sim for QC.

import { MAPS, UI } from './config.js';
import { createGame, activeUnit, moveActive, undoMove, movedPath, moveAllowance, waitActive, guardActive, flareActive, relightShrine, afterHeroAction, endActivation } from './state.js';
import { computeForecast, resolveAttack, resolveHeal, computeHeal } from './combat.js';
import { planEnemy, simulate } from './ai.js';
import { reachable, attackTiles, pathTo } from './pathfinding.js';
import { unitAt, unitById, livingEnemies, livingHeroes } from './units.js';
import { createBoardRenderer, logicalToTile } from './render-board.js';
import { createUnitRenderer } from './render-units.js';
import { createHudRenderer, buttonAt } from './render-hud.js';
import { createEffects } from './effects.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';
import { drawCodex, moveCodexSelection } from './codex.js';
import { createTutorial, toggleTutorial, advanceTutorial, drawTutorial } from './tutorial.js';
import { loadHonours, saveHonours, recordMapResult, drawHonourToasts } from './achievements.js';
import { briefingFor, drawBriefing } from './campaign.js';
import { loadSettings, saveSettings, drawSettings, applySettingsRow, settingsRows } from './settings.js';
import { drawChronicle } from './chronicle.js';
import { drawAtlas } from './atlas.js';
import { drawAdversary } from './adversary.js';
import { drawManual } from './manual.js';
import { drawLore, moveTaleSelection } from './lore.js';
import { drawDrills, moveDrillSelection } from './drills.js';
import { drawColophon } from './colophon.js';
import { terrainAt } from './terrain.js';
import { summary } from './state.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const board = createBoardRenderer(canvas);
const units = createUnitRenderer();
const hud = createHudRenderer();
const audio = createAudio();
const input = createInput(canvas, board.toLogical);

let state = createGame(seed, 0);
let effects = createEffects(seed);
let ui = blankUi(null);
let time = 0;
let lastFrame = performance.now();
let enemyPlan = null;
let enemyTimer = 0;
let lastTurnKey = '';
let overHandled = false;
let lastPointer = { x: Number.NaN, y: Number.NaN };
let overlay = null;
let codexIndex = 0;
let loreIndex = 0;
let drillIndex = 0;
let settingsRow = 0;
const tutorial = createTutorial();
const honours = loadHonours(window.localStorage);
const settings = loadSettings(window.localStorage);
tutorial.enabled = settings.showGuide;
let briefingOpen = settings.showBriefings;
let honourToasts = [];
let honoursRecordedFor = '';
let flankForecastSeen = false;

function blankUi(name) {
  return {
    active: null,
    reach: null,
    showMove: false,
    attackTiles: null,
    showAttack: false,
    path: null,
    pushPreview: null,
    cursor: { x: 5, y: 4 },
    hoverTile: null,
    hoverId: null,
    targetLine: null,
    forecast: null,
    forecastTargetId: null,
    intent: null,
    selectedAbility: null,
    banner: null,
    help: false,
    muted: audio.isMuted(),
    shotName: name,
    seed,
  };
}

function expose() {
  window.__emberline = {
    get state() {
      return state;
    },
    forecast(attackerId = null, defenderId = null, action = 'attack') {
      const attacker = attackerId === null ? activeUnit(state) : unitById(state, attackerId);
      const defender = defenderId === null ? livingEnemies(state)[0] ?? null : unitById(state, defenderId);
      if (attacker === null || defender === null) return null;
      return computeForecast(state, attacker, defender, action);
    },
    sim(games = 50, mapIndex = state.mapIndex) {
      return simulate(seed, games, mapIndex);
    },
  };
}

function announce(message) {
  status.textContent = message;
}

/* ---------- live turn flow ---------- */

function startMap(mapIndex) {
  effects = createEffects((seed + mapIndex * 17) | 0);
  state = createGame(seed, mapIndex);
  enemyPlan = null;
  enemyTimer = 0;
  lastTurnKey = '';
  overHandled = false;
  ui.selectedAbility = null;
  ui.help = false;
  expose();
  announce(`${state.map.name}. ${state.map.subtitle}.`);
}

function finishOverlay() {
  if (!state.over) return;
  if (!overHandled) {
    overHandled = true;
    enemyPlan = null;
    ui.intent = null;
    audio.play(state.winner === 'heroes' ? 'victory' : 'defeat');
    announce(state.winner === 'heroes' ? `Map cleared in ${state.stats.rounds} rounds.` : 'Defeat. The lanterns gutter out.');
  }
}

function syncTurn() {
  finishOverlay();
  const key = `${state.round}:${state.activeId}:${state.over}`;
  if (key === lastTurnKey) return;
  lastTurnKey = key;
  ui.selectedAbility = null;
  if (state.over) {
    ui.banner = null;
    return;
  }
  const unit = activeUnit(state);
  if (unit === null) return;
  if (unit.side === 'enemy') {
    ui.banner = { title: 'ASH HOST', text: `${unit.name} — ${unit.cls.title}`, enemy: true, timer: UI.enemyBannerTime };
  } else {
    ui.banner = { title: `ROUND ${state.round}`, text: `${unit.name} — ${unit.cls.title}`, enemy: false, timer: UI.bannerTime };
    audio.play('turn');
  }
}

function enemyStep(dt) {
  const unit = activeUnit(state);
  if (unit === null || unit.side !== 'enemy' || state.over) {
    enemyPlan = null;
    return;
  }
  if (enemyPlan === null || enemyPlan.unitId !== unit.id) {
    enemyPlan = planEnemy(state, unit);
    enemyTimer = UI.enemyBannerTime;
    return;
  }
  enemyTimer -= dt;
  if (enemyTimer > 0) return;

  const plan = enemyPlan;
  enemyPlan = null;
  if (plan.moveTo !== null && (plan.moveTo.x !== unit.x || plan.moveTo.y !== unit.y)) {
    unit.x = plan.moveTo.x;
    unit.y = plan.moveTo.y;
    unit.moved = true;
    effects.onMove(unit);
    audio.play('move');
  }
  if (plan.action === 'attack' && plan.targetId !== null) {
    const target = unitById(state, plan.targetId);
    if (target !== null && target.alive) {
      const result = resolveAttack(state, unit, target, 'attack', state.random);
      effects.onAttack(state, result);
      effects.onResolved(state, result);
      audio.play(result.hit ? (result.crit ? 'crit' : 'hit') : 'miss');
      if (result.killed) effects.onDeath(target);
    }
  }
  endActivation(state, unit);
  syncTurn();
}

/* ---------- player actions ---------- */

function describeMiss() {
  announce('Out of range or blocked — move closer first.');
  audio.play('miss');
}

function performAttack(target, action) {
  const attacker = activeUnit(state);
  if (attacker === null || target === null || !target.alive) return;
  const forecast = computeForecast(state, attacker, target, action);
  if (!forecast.canHit) {
    describeMiss();
    return;
  }
  const result = resolveAttack(state, attacker, target, action, state.random);
  effects.onAttack(state, result);
  effects.onResolved(state, result);
  if (result.kind === 'push') audio.play('push');
  else audio.play(result.hit ? (result.crit ? 'crit' : 'bow') : 'miss');
  if (result.killed) effects.onDeath(target);
  ui.selectedAbility = null;
  afterHeroAction(state);
  syncTurn();
}

function performHeal(ally) {
  const healer = activeUnit(state);
  if (healer === null || ally === null || !ally.alive) return;
  const forecast = computeHeal(state, healer, ally);
  if (!forecast.inRange || forecast.amount <= 0) return;
  const result = resolveHeal(state, healer, ally);
  effects.onHeal(result);
  audio.play('heal');
  ui.selectedAbility = null;
  afterHeroAction(state);
  syncTurn();
}

function useAbility(id) {
  const unit = activeUnit(state);
  if (unit === null || unit.side !== 'hero') return;
  if (state.phase !== 'hero' && state.phase !== 'action') return;
  if (id === 'wait') {
    ui.selectedAbility = null;
    audio.play('ui');
    waitActive(state);
    syncTurn();
    return;
  }
  if (id === 'guard') {
    if (guardActive(state)) audio.play('guard');
    syncTurn();
    return;
  }
  if (id === 'flare') {
    flareActive(state);
    ui.selectedAbility = null;
    audio.play('ui');
    return;
  }
  if (id === 'relight') {
    if (relightShrine(state)) audio.play('victory');
    syncTurn();
    return;
  }
  if (id === 'push' || id === 'heal') {
    ui.selectedAbility = ui.selectedAbility === id ? null : id;
    audio.play('select');
  }
}

function clickPoint(point) {
  const tile = logicalToTile(point);
  if (tile === null) return;
  ui.cursor = { x: tile.x, y: tile.y };
  if (state.over) return;
  if (ui.help) {
    ui.help = false;
    return;
  }

  const active = activeUnit(state);
  if (active !== null && active.side === 'hero' && (state.phase === 'hero' || state.phase === 'action')) {
    const button = buttonAt(state, ui, point);
    if (button !== null) {
      useAbility(button.id);
      return;
    }
  }

  const clicked = unitAt(state, tile.x, tile.y);
  if (active !== null && active.side === 'hero') {
    if (state.phase === 'action' && ui.selectedAbility === 'heal' && clicked !== null && clicked.side === 'hero' && clicked.id !== active.id) {
      performHeal(clicked);
      return;
    }
    if (clicked !== null && clicked.side === 'enemy') {
      const action = ui.selectedAbility === 'push' ? 'push' : 'attack';
      if (ui.selectedAbility === 'heal') return;
      performAttack(clicked, action);
      return;
    }
    if ((state.phase === 'hero' || state.phase === 'dash') && clicked === null) {
      const reach = reachable(state, active, moveAllowance(state, active));
      if (reach.has(`${tile.x},${tile.y}`)) {
        if (moveActive(state, tile.x, tile.y)) {
          effects.onMove(active);
          audio.play('move');
          syncTurn();
        }
      }
    }
  }
}

function cancelAction() {
  if (ui.help) {
    ui.help = false;
    return;
  }
  if (ui.selectedAbility !== null) {
    ui.selectedAbility = null;
    audio.play('ui');
    return;
  }
  if (undoMove(state)) {
    audio.play('ui');
    syncTurn();
  }
}

function cycleHero() {
  const order = livingHeroes(state);
  if (order.length === 0) return;
  const here = unitAt(state, ui.cursor.x, ui.cursor.y);
  let index = here === null ? -1 : order.findIndex((unit) => unit.id === here.id);
  index = (index + 1) % order.length;
  ui.cursor = { x: order[index].x, y: order[index].y };
  audio.play('select');
}

function handleKey(action) {
  const active = activeUnit(state);
  if (briefingOpen && (action === 'confirm' || action === 'cancel' || action === 'wait')) {
    briefingOpen = false;
    return;
  }
  if (overlay === 'codex') {
    if (action === 'down' || action === 'right') codexIndex = moveCodexSelection(codexIndex, 1);
    else if (action === 'up' || action === 'left') codexIndex = moveCodexSelection(codexIndex, -1);
    else if (action === 'cancel' || action === 'confirm') overlay = null;
    else if (action !== 'codex') return;
    if (action !== 'codex') return;
  }
  if (overlay === 'settings') {
    const rows = settingsRows(settings);
    if (action === 'down') settingsRow = (settingsRow + 1) % rows.length;
    else if (action === 'up') settingsRow = (settingsRow + rows.length - 1) % rows.length;
    else if (action === 'left' || action === 'right') {
      applySettingsRow(settings, rows[settingsRow].id, action === 'right' ? 1 : -1);
      tutorial.enabled = settings.showGuide;
      saveSettings(window.localStorage, settings);
    } else if (action === 'cancel' || action === 'confirm') overlay = null;
    else if (action !== 'settings') return;
    if (action !== 'settings') return;
  }
  if (overlay === 'drills') {
    if (action === 'down' || action === 'right') drillIndex = moveDrillSelection(drillIndex, 1);
    else if (action === 'up' || action === 'left') drillIndex = moveDrillSelection(drillIndex, -1);
    else if (action === 'cancel' || action === 'confirm') overlay = null;
    else if (action !== 'drills') return;
    if (action !== 'drills') return;
  }
  if (overlay === 'lore') {
    if (action === 'down' || action === 'right') loreIndex = moveTaleSelection(loreIndex, 1);
    else if (action === 'up' || action === 'left') loreIndex = moveTaleSelection(loreIndex, -1);
    else if (action === 'cancel' || action === 'confirm') overlay = null;
    else if (action !== 'lore') return;
    if (action !== 'lore') return;
  }
  if (['chronicle', 'atlas', 'adversary', 'manual', 'colophon'].includes(overlay) && action !== overlay) {
    if (action === 'cancel' || action === 'confirm') overlay = null;
    return;
  }
  switch (action) {
    case 'up':
    case 'down':
    case 'left':
    case 'right': {
      const step = action === 'up' ? { x: 0, y: -1 } : action === 'down' ? { x: 0, y: 1 } : action === 'left' ? { x: -1, y: 0 } : { x: 1, y: 0 };
      ui.cursor = {
        x: Math.max(0, Math.min(state.map.cols - 1, ui.cursor.x + step.x)),
        y: Math.max(0, Math.min(state.map.rows - 1, ui.cursor.y + step.y)),
      };
      return;
    }
    case 'cancel':
      cancelAction();
      return;
    case 'tab':
      cycleHero();
      return;
    case 'wait':
      if (active !== null && active.side === 'hero') useAbility('wait');
      return;
    case 'help':
      ui.help = !ui.help;
      audio.play('ui');
      return;
    case 'codex':
      overlay = overlay === 'codex' ? null : 'codex';
      audio.play('ui');
      return;
    case 'guide': {
      const on = toggleTutorial(tutorial);
      settings.showGuide = on;
      saveSettings(window.localStorage, settings);
      announce(on ? 'Guided crossing on.' : 'Guided crossing off.');
      return;
    }
    case 'settings':
      overlay = overlay === 'settings' ? null : 'settings';
      audio.play('ui');
      return;
    case 'chronicle':
      overlay = overlay === 'chronicle' ? null : 'chronicle';
      audio.play('ui');
      return;
    case 'atlas':
      overlay = overlay === 'atlas' ? null : 'atlas';
      audio.play('ui');
      return;
    case 'adversary':
      overlay = overlay === 'adversary' ? null : 'adversary';
      audio.play('ui');
      return;
    case 'manual':
      overlay = overlay === 'manual' ? null : 'manual';
      audio.play('ui');
      return;
    case 'lore':
      overlay = overlay === 'lore' ? null : 'lore';
      audio.play('ui');
      return;
    case 'drills':
      overlay = overlay === 'drills' ? null : 'drills';
      audio.play('ui');
      return;
    case 'colophon':
      overlay = overlay === 'colophon' ? null : 'colophon';
      audio.play('ui');
      return;
    case 'mute':
      audio.toggleMute();
      announce(audio.isMuted() ? 'Muted.' : 'Sound on.');
      return;
    case 'relight':
      useAbility('relight');
      return;
    case 'ability1':
    case 'ability2':
    case 'ability3':
    case 'ability4': {
      if (active === null || active.side !== 'hero') return;
      const index = Number(action.slice(-1)) - 1;
      const ability = active.abilities[index];
      if (ability !== undefined) useAbility(ability.id);
      return;
    }
    default:
  }
}

function confirmCursor() {
  if (state.over) {
    const next = state.winner === 'heroes' ? (state.mapIndex + 1) % MAPS.length : state.mapIndex;
    startMap(next);
    return;
  }
  const tile = ui.cursor;
  // Use the tile directly: the keyboard cursor is always on the board.
  if (ui.help) {
    ui.help = false;
    return;
  }
  const active = activeUnit(state);
  if (active === null || active.side !== 'hero') return;
  const clicked = unitAt(state, tile.x, tile.y);
  if (state.phase === 'action' && ui.selectedAbility === 'heal' && clicked !== null && clicked.side === 'hero' && clicked.id !== active.id) {
    performHeal(clicked);
    return;
  }
  if (clicked !== null && clicked.side === 'enemy' && (state.phase === 'action' || state.phase === 'hero')) {
    performAttack(clicked, ui.selectedAbility === 'push' ? 'push' : 'attack');
    return;
  }
  if (state.phase === 'hero' || state.phase === 'dash') {
    const reach = reachable(state, active, moveAllowance(state, active));
    if (reach.has(`${tile.x},${tile.y}`) && clicked === null) {
      if (moveActive(state, tile.x, tile.y)) {
        effects.onMove(active);
        audio.play('move');
        syncTurn();
      }
    }
  }
}

function handleInput() {
  for (const event of input.takeEvents()) {
    if (event.type === 'key') {
      if (event.action === 'confirm' && overlay === null && !briefingOpen) confirmCursor();
      else handleKey(event.action);
    } else if (event.type === 'click') {
      clickPoint(event);
    } else if (event.type === 'cancel') {
      cancelAction();
    }
  }
}

/* ---------- per-frame UI ---------- */

function currentTile() {
  const active = activeUnit(state);
  return active !== null && active.side === 'hero' ? active : null;
}

function buildUi() {
  ui.muted = audio.isMuted();
  ui.seed = seed;
  ui.shotName = null;
  const active = activeUnit(state);
  ui.active = active;
  ui.intent = state.phase === 'enemy' && enemyPlan !== null ? enemyPlan : null;

  const pointer = input.pointer();
  const pointerTile = pointer.inside ? logicalToTile(pointer) : null;
  if (pointer.inside && (pointer.x !== lastPointer.x || pointer.y !== lastPointer.y)) {
    lastPointer = { x: pointer.x, y: pointer.y };
    if (pointerTile !== null) ui.cursor = { x: pointerTile.x, y: pointerTile.y };
  }
  ui.hoverTile = pointerTile;
  const hovered = pointerTile === null ? null : unitAt(state, pointerTile.x, pointerTile.y);
  ui.hoverId = hovered === null ? null : hovered.id;

  ui.reach = null;
  ui.showMove = false;
  ui.attackTiles = null;
  ui.showAttack = false;
  ui.path = null;
  ui.pushPreview = null;
  ui.forecast = null;
  ui.forecastTargetId = null;
  ui.targetLine = null;

  const hero = currentTile();
  if (hero === null || state.over) return;

  if (state.phase === 'hero' || state.phase === 'dash') {
    ui.reach = reachable(state, hero, moveAllowance(state, hero));
    ui.showMove = true;
    ui.attackTiles = attackTiles(state, hero, ui.reach);
    ui.showAttack = true;
  } else if (state.phase === 'action') {
    ui.attackTiles = attackTiles(state, hero, null);
    ui.showAttack = true;
  }

  if (ui.hoverTile !== null && ui.reach !== null && ui.showMove) {
    const key = `${ui.hoverTile.x},${ui.hoverTile.y}`;
    if (ui.reach.has(key) && !(hero.x === ui.hoverTile.x && hero.y === ui.hoverTile.y)) {
      ui.path = pathTo(ui.reach, ui.hoverTile.x, ui.hoverTile.y);
    }
  }
  if (state.phase === 'action') {
    const path = movedPath(state);
    if (path.length > 1) ui.path = path;
  }

  const target = hovered !== null && hovered.side === 'enemy' && hovered.alive ? hovered : null;
  if (target !== null) {
    ui.forecastTargetId = target.id;
    const action = ui.selectedAbility === 'push' ? 'push' : 'attack';
    ui.forecast = computeForecast(state, hero, target, action);
    ui.targetLine = { from: { x: hero.x, y: hero.y }, to: { x: target.x, y: target.y }, enemy: true };
    if (action === 'push' && ui.forecast.push !== null && ui.forecast.push.path.length > 1) {
      ui.pushPreview = ui.forecast.push;
    }
  } else if (hovered !== null && hovered.side === 'hero' && hovered.id !== hero.id && ui.selectedAbility === 'heal') {
    ui.targetLine = { from: { x: hero.x, y: hero.y }, to: { x: hovered.x, y: hovered.y }, enemy: false };
  }
}

/* ---------- render ---------- */

function paint() {
  board.drawFrame(state, ui, time);
  const ctx = board.ctx;
  const shake = effects.shakeOffset();
  ctx.save();
  ctx.translate(shake.x, shake.y);
  units.draw(ctx, state, ui, time);
  effects.draw(ctx);
  hud.draw(ctx, state, ui, time);
  ctx.restore();
  if (shot === null) {
    drawTutorial(board.ctx, tutorial);
    drawHonourToasts(board.ctx, honourToasts, performance.now());
    if (briefingOpen) drawBriefing(board.ctx, briefingFor(state.mapIndex));
    else if (overlay === 'codex') drawCodex(board.ctx, codexIndex);
    else if (overlay === 'settings') drawSettings(board.ctx, settings, settingsRow);
    else if (overlay === 'chronicle') drawChronicle(board.ctx, chronicleStats(), state.map.name);
    else if (overlay === 'atlas') drawAtlas(board.ctx, state.mapIndex);
    else if (overlay === 'adversary') drawAdversary(board.ctx, livingEnemies(state));
    else if (overlay === 'manual') drawManual(board.ctx);
    else if (overlay === 'lore') drawLore(board.ctx, loreIndex);
    else if (overlay === 'drills') drawDrills(board.ctx, drillIndex);
    else if (overlay === 'colophon') drawColophon(board.ctx);
  }
}

function chronicleStats() {
  const base = summary(state);
  const bell = state.units.find((unit) => unit.kind === 'bell');
  const bram = state.units.find((unit) => unit.kind === 'bram');
  return {
    ...base,
    shrineWin: base.shrineLit === true,
    bellKilled: bell !== undefined && bell.hp <= 0,
    damageDealt: base.damage,
    damageTaken: 0,
    healingDone: 0,
    pushesIntoWater: 0,
    flankHits: flankForecastSeen ? 1 : 0,
    guardRounds: bram?.guard ? 1 : 0,
    shotsTaken: state.stats.attacks,
    bramLowestFraction: bram ? bram.hp / bram.maxHp : 0,
  };
}

function gatherFacts() {
  const heroes = livingHeroes(state);
  const foes = livingEnemies(state);
  const sella = heroes.find((unit) => unit.kind === 'sella');
  const bram = heroes.find((unit) => unit.kind === 'bram');
  const bell = foes.find((unit) => unit.kind === 'bell');
  const shrine = state.map.shrine;
  if (ui.forecast?.modifiers?.some((mod) => String(mod.label ?? mod).toLowerCase().includes('flank'))) {
    flankForecastSeen = true;
  }
  return {
    round: state.round,
    activeSide: activeUnit(state)?.side ?? null,
    heroesInLight: sella
      ? heroes.filter((unit) => Math.abs(unit.x - sella.x) + Math.abs(unit.y - sella.y) <= 3).length
      : 0,
    forecastOpen: ui.forecast !== null && ui.forecast !== undefined,
    heroesOnHelpfulGround: heroes.filter((unit) =>
      ['reeds', 'high', 'shrine'].includes(terrainAt(state, unit.x, unit.y))).length,
    foesInWater: foes.filter((unit) => terrainAt(state, unit.x, unit.y) === 'water').length,
    flankForecastSeen,
    bramGuarding: bram?.guard === true,
    bellWounded: bell !== undefined && bell.hp < bell.maxHp,
    bellGone: bell === undefined,
    heroNearShrine: shrine
      ? heroes.some((unit) => Math.abs(unit.x - shrine.x) + Math.abs(unit.y - shrine.y) <= 2)
      : false,
    mapOver: state.over,
    winner: state.winner,
  };
}

function recordHonoursOnce() {
  if (!state.over) return;
  const key = `${state.mapIndex}-${state.stats.rounds}-${state.winner}-${seed}`;
  if (honoursRecordedFor === key) return;
  honoursRecordedFor = key;
  const newly = recordMapResult(honours, chronicleStats(), new Date().toISOString());
  saveHonours(window.localStorage, honours);
  honourToasts = newly.map((honour) => ({ ...honour, at: performance.now() }));
  if (newly.length > 0) announce(`Honour unlocked: ${newly.map((honour) => honour.title).join(', ')}.`);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  time += dt;
  effects.update(dt);
  if (ui.banner !== null) {
    ui.banner.timer -= dt;
    if (ui.banner.timer <= 0) ui.banner = null;
  }
  if (!state.over) {
    if (state.phase === 'enemy') enemyStep(dt);
    handleInput();
    buildUi();
    syncTurn();
  } else {
    handleInput();
    buildUi();
    syncTurn();
  }
  advanceTutorial(tutorial, gatherFacts());
  recordHonoursOnce();
  paint();
}

/* ---------- screenshots ---------- */

function runShot(name) {
  const staged = stageShot(name, seed);
  state = staged.state;
  ui = staged.ui;
  time = staged.time ?? 2;
  expose();
  let painted = 0;
  function paintShot() {
    board.drawFrame(state, ui, time);
    const ctx = board.ctx;
    units.draw(ctx, state, ui, time);
    effects.draw(ctx);
    hud.draw(ctx, state, ui, time);
    painted += 1;
    window.__shotReady = true;
    document.documentElement.dataset.shotReady = 'true';
    if (painted < 2) requestAnimationFrame(paintShot);
  }
  requestAnimationFrame(paintShot);
}

if (shot !== null) {
  runShot(shot);
} else {
  expose();
  announce(`Emberline: ${state.map.name}. Select a hero and hold the causeway.`);
  syncTurn();
  requestAnimationFrame(frame);
}
