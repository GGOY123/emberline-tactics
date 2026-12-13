// Keeper's honours: quiet records of crossings done well, stored locally in
// the browser and never sent anywhere. Each honour names the exact evidence
// it wants from a finished map's statistics, so unlocking one is a receipt,
// not a vibe. The module is storage-tolerant: private browsing, disabled
// storage or a corrupted record all degrade to an in-memory ledger.

const STORAGE_KEY = 'emberline.honours.v1';

export const HONOURS = [
  {
    id: 'first-crossing',
    title: 'First Crossing',
    detail: 'Win any map, by rout or by relight.',
    test: (stats) => stats.winner === 'heroes',
  },
  {
    id: 'no-one-left',
    title: 'No One Left in the Dark',
    detail: 'Win a map with all four keepers standing.',
    test: (stats) => stats.winner === 'heroes' && stats.heroesLost === 0,
  },
  {
    id: 'relighter',
    title: 'Relighter',
    detail: 'Win by relighting the ember shrine.',
    test: (stats) => stats.winner === 'heroes' && stats.shrineWin === true,
  },
  {
    id: 'swift-causeway',
    title: 'Swift Causeway',
    detail: 'Win a map in five rounds or fewer.',
    test: (stats) => stats.winner === 'heroes' && stats.rounds <= 5,
  },
  {
    id: 'patient-lantern',
    title: 'Patient Lantern',
    detail: 'Win a map in twelve rounds or more without losing a keeper.',
    test: (stats) => stats.winner === 'heroes' && stats.rounds >= 12 && stats.heroesLost === 0,
  },
  {
    id: 'bell-silencer',
    title: 'Bell Silencer',
    detail: 'Win a map where the Hollow Bell fell.',
    test: (stats) => stats.winner === 'heroes' && stats.bellKilled === true,
  },
  {
    id: 'sure-arrows',
    title: 'Sure Arrows',
    detail: 'Finish a won map with at least eighty percent accuracy.',
    test: (stats) => stats.winner === 'heroes' && stats.accuracy >= 80,
  },
  {
    id: 'heavy-light',
    title: 'Heavy Light',
    detail: 'Deal at least one hundred and twenty damage in a won map.',
    test: (stats) => stats.winner === 'heroes' && stats.damageDealt >= 120,
  },
  {
    id: 'tide-keeper',
    title: 'Tide Keeper',
    detail: 'Win a map after pushing three foes into water.',
    test: (stats) => stats.winner === 'heroes' && stats.pushesIntoWater >= 3,
  },
  {
    id: 'flank-doctrine',
    title: 'Flank Doctrine',
    detail: 'Win a map landing five flanking strikes.',
    test: (stats) => stats.winner === 'heroes' && stats.flankHits >= 5,
  },
  {
    id: 'shield-wall',
    title: 'Shield Wall',
    detail: 'Win a map where Bram guarded on four different rounds.',
    test: (stats) => stats.winner === 'heroes' && stats.guardRounds >= 4,
  },
  {
    id: 'mend-and-hold',
    title: 'Mend and Hold',
    detail: 'Win a map after healing forty hit points.',
    test: (stats) => stats.winner === 'heroes' && stats.healingDone >= 40,
  },
  {
    id: 'second-map',
    title: 'Beyond the First Bridge',
    detail: 'Win the second map of the causeway.',
    test: (stats) => stats.winner === 'heroes' && stats.mapIndex >= 1,
  },
  {
    id: 'third-map',
    title: 'The Far Shore',
    detail: 'Win the third map of the causeway.',
    test: (stats) => stats.winner === 'heroes' && stats.mapIndex >= 2,
  },
  {
    id: 'ash-accountant',
    title: 'Ash Accountant',
    detail: 'Rout at least ten ash foes in a single won map.',
    test: (stats) => stats.winner === 'heroes' && stats.kills >= 10,
  },
  {
    id: 'untouched-anchor',
    title: 'Untouched Anchor',
    detail: 'Win with Bram never dropping below half health.',
    test: (stats) => stats.winner === 'heroes' && stats.bramLowestFraction >= 0.5,
  },
];

function emptyLedger() {
  return { unlocked: {}, mapsWon: 0, mapsPlayed: 0, bestRounds: null };
}

export function loadHonours(storage) {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return emptyLedger();
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object') return emptyLedger();
    return {
      unlocked: parsed.unlocked ?? {},
      mapsWon: Number(parsed.mapsWon) || 0,
      mapsPlayed: Number(parsed.mapsPlayed) || 0,
      bestRounds: parsed.bestRounds ?? null,
    };
  } catch {
    return emptyLedger();
  }
}

export function saveHonours(storage, ledger) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(ledger));
    return true;
  } catch {
    return false;
  }
}

// Evaluate a finished map. Returns the honours newly unlocked by this map so
// the victory overlay and the status line can name them exactly once.
export function recordMapResult(ledger, stats, nowIso) {
  ledger.mapsPlayed += 1;
  const newly = [];
  if (stats.winner === 'heroes') {
    ledger.mapsWon += 1;
    if (ledger.bestRounds === null || stats.rounds < ledger.bestRounds) {
      ledger.bestRounds = stats.rounds;
    }
  }
  for (const honour of HONOURS) {
    if (ledger.unlocked[honour.id]) continue;
    let earned = false;
    try {
      earned = honour.test(stats) === true;
    } catch {
      earned = false;
    }
    if (earned) {
      ledger.unlocked[honour.id] = nowIso;
      newly.push(honour);
    }
  }
  return newly;
}

export function honourProgress(ledger) {
  const unlocked = HONOURS.filter((honour) => ledger.unlocked[honour.id]).length;
  return { unlocked, total: HONOURS.length, fraction: unlocked / HONOURS.length };
}

export function honourById(id) {
  return HONOURS.find((honour) => honour.id === id) ?? null;
}

export function describeLedger(ledger) {
  const progress = honourProgress(ledger);
  const best = ledger.bestRounds === null ? 'no crossing yet' : `fastest crossing ${ledger.bestRounds} rounds`;
  return `${progress.unlocked}/${progress.total} honours, ${ledger.mapsWon} maps won, ${best}.`;
}

// Small toast stack for newly unlocked honours, drawn above the tutorial
// banner. Fades by age so it never argues with the victory overlay.
export function drawHonourToasts(ctx, toasts, nowMs) {
  ctx.save();
  let y = 560;
  for (const toast of toasts) {
    const age = nowMs - toast.at;
    if (age < 0 || age > 6000) continue;
    const alpha = age > 5000 ? Math.max(0, 1 - (age - 5000) / 1000) : 1;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(16, 26, 32, 0.94)';
    ctx.strokeStyle = 'rgba(255, 206, 126, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(24, y, 430, 58, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd98c';
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText(`Honour — ${toast.title}`, 42, y + 24);
    ctx.fillStyle = 'rgba(238, 243, 238, 0.88)';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(toast.detail, 42, y + 44);
    y -= 68;
  }
  ctx.restore();
}
