// Player settings that survive a reload: difficulty flavour, overlay
// brightness, motion comfort and guide visibility. Settings never change
// a rule mid-map; difficulty is read when a map starts, and the rest are
// presentation choices the renderers consult. Storage failures degrade to
// defaults, exactly like the honours ledger.

const SETTINGS_KEY = 'emberline.settings.v1';

export const DIFFICULTIES = [
  {
    id: 'keeper',
    label: 'Keeper',
    blurb: 'The causeway as the sims balanced it: heroes win a little more than half.',
    enemyHitBonus: 0,
    enemyDamageBonus: 0,
  },
  {
    id: 'warden',
    label: 'Warden',
    blurb: 'The host shoots surer and hits harder; positioning must be exact.',
    enemyHitBonus: 5,
    enemyDamageBonus: 1,
  },
  {
    id: 'lantern-bearer',
    label: 'Lantern-bearer',
    blurb: 'A gentler crossing for learning the codex by playing it.',
    enemyHitBonus: -5,
    enemyDamageBonus: 0,
  },
];

export const DEFAULT_SETTINGS = {
  difficulty: 'keeper',
  overlayBrightness: 1,
  reducedMotion: false,
  showGuide: true,
  showBriefings: true,
  largeText: false,
};

export function difficultyById(id) {
  return DIFFICULTIES.find((difficulty) => difficulty.id === id) ?? DIFFICULTIES[0];
}

export function sanitizeSettings(raw) {
  const clean = { ...DEFAULT_SETTINGS };
  if (raw === null || typeof raw !== 'object') return clean;
  if (DIFFICULTIES.some((difficulty) => difficulty.id === raw.difficulty)) {
    clean.difficulty = raw.difficulty;
  }
  const brightness = Number(raw.overlayBrightness);
  if (Number.isFinite(brightness)) {
    clean.overlayBrightness = Math.max(0.6, Math.min(1.4, brightness));
  }
  clean.reducedMotion = raw.reducedMotion === true;
  clean.showGuide = raw.showGuide !== false;
  clean.showBriefings = raw.showBriefings !== false;
  clean.largeText = raw.largeText === true;
  return clean;
}

export function loadSettings(storage) {
  try {
    const raw = storage?.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(storage, settings) {
  try {
    storage?.setItem(SETTINGS_KEY, JSON.stringify(sanitizeSettings(settings)));
    return true;
  } catch {
    return false;
  }
}

export function cycleDifficulty(settings) {
  const index = DIFFICULTIES.findIndex((difficulty) => difficulty.id === settings.difficulty);
  const next = DIFFICULTIES[(index + 1) % DIFFICULTIES.length];
  settings.difficulty = next.id;
  return next;
}

export function adjustBrightness(settings, delta) {
  const next = settings.overlayBrightness + delta;
  settings.overlayBrightness = Math.max(0.6, Math.min(1.4, Math.round(next * 20) / 20));
  return settings.overlayBrightness;
}

export function describeSettings(settings) {
  const difficulty = difficultyById(settings.difficulty);
  const motion = settings.reducedMotion ? 'reduced motion' : 'full motion';
  const guide = settings.showGuide ? 'guide on' : 'guide off';
  const briefings = settings.showBriefings ? 'briefings on' : 'briefings off';
  return `${difficulty.label} difficulty, overlay ${Math.round(settings.overlayBrightness * 100)}%, ${motion}, ${guide}, ${briefings}.`;
}

// Settings overlay: one row per choice, arrows adjust the highlighted row.
// The main loop owns which row is highlighted; this only draws the truth.
export function settingsRows(settings) {
  const difficulty = difficultyById(settings.difficulty);
  return [
    { id: 'difficulty', label: 'Difficulty', value: difficulty.label, hint: difficulty.blurb },
    {
      id: 'brightness',
      label: 'Overlay brightness',
      value: `${Math.round(settings.overlayBrightness * 100)}%`,
      hint: 'Movement and attack overlays, brighter or quieter.',
    },
    {
      id: 'motion',
      label: 'Reduced motion',
      value: settings.reducedMotion ? 'On' : 'Off',
      hint: 'Calms shake, pulses and drifting embers.',
    },
    {
      id: 'guide',
      label: 'Guided crossing',
      value: settings.showGuide ? 'On' : 'Off',
      hint: 'The lesson banner under the objective bar (T also toggles).',
    },
    {
      id: 'briefings',
      label: 'Map briefings',
      value: settings.showBriefings ? 'On' : 'Off',
      hint: 'The card shown when a crossing begins.',
    },
    {
      id: 'text',
      label: 'Large text',
      value: settings.largeText ? 'On' : 'Off',
      hint: 'Bigger codex and briefing type.',
    },
  ];
}

export function applySettingsRow(settings, rowId, direction) {
  switch (rowId) {
    case 'difficulty': {
      const index = DIFFICULTIES.findIndex((difficulty) => difficulty.id === settings.difficulty);
      const next = (index + direction + DIFFICULTIES.length) % DIFFICULTIES.length;
      settings.difficulty = DIFFICULTIES[next].id;
      return settings.difficulty;
    }
    case 'brightness':
      return adjustBrightness(settings, direction * 0.1);
    case 'motion':
      settings.reducedMotion = !settings.reducedMotion;
      return settings.reducedMotion;
    case 'guide':
      settings.showGuide = !settings.showGuide;
      return settings.showGuide;
    case 'briefings':
      settings.showBriefings = !settings.showBriefings;
      return settings.showBriefings;
    case 'text':
      settings.largeText = !settings.largeText;
      return settings.largeText;
    default:
      return null;
  }
}

export function drawSettings(ctx, settings, selectedRow) {
  const rows = settingsRows(settings);
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 14, 0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 340;
  const y = 110;
  const w = 600;
  const h = 500;
  ctx.fillStyle = '#101a20';
  ctx.strokeStyle = 'rgba(255, 206, 126, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd98c';
  ctx.font = '700 28px Georgia, serif';
  ctx.fillText('Keeper\'s Settings', x + 32, y + 50);
  ctx.fillStyle = 'rgba(238, 243, 238, 0.7)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Up/down choose, left/right adjust, O or Esc closes', x + 32, y + 76);
  let rowY = y + 124;
  rows.forEach((row, index) => {
    const selected = index === selectedRow;
    if (selected) {
      ctx.fillStyle = 'rgba(255, 206, 126, 0.15)';
      ctx.beginPath();
      ctx.roundRect(x + 20, rowY - 24, w - 40, 56, 10);
      ctx.fill();
    }
    ctx.fillStyle = selected ? '#ffe9bd' : 'rgba(238, 243, 238, 0.9)';
    ctx.font = '700 17px Georgia, serif';
    ctx.fillText(row.label, x + 36, rowY);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffce7e';
    ctx.fillText(row.value, x + w - 36, rowY);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(238, 243, 238, 0.62)';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(row.hint, x + 36, rowY + 20);
    rowY += 64;
  });
  ctx.restore();
}
