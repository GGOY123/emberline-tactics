// Keeper's field manual: controls, glossary, questions new keepers actually
// ask, and the accessibility notes. Opened with F. Where the codex explains
// the world and the atlas explains the ground, the manual explains the
// player's own hands — every key, every term the forecast uses, and every
// misunderstanding the first crossing reliably produces.

export const CONTROL_GROUPS = [
  {
    name: 'Moving and choosing',
    rows: [
      ['WASD / Arrow keys', 'Move the cursor tile by tile across the causeway.'],
      ['Mouse', 'Hover to inspect a tile or unit; the forecast follows the hover.'],
      ['Click / Enter', 'Select a keeper, confirm a move, or strike the targeted foe.'],
      ['Right-click / Esc', 'Cancel the current choice, or undo a move not yet committed.'],
      ['Tab', 'Cycle to the next keeper who still has an activation.'],
      ['Space', 'Wait: end this keeper\'s activation where they stand.'],
    ],
  },
  {
    name: 'Abilities',
    rows: [
      ['1', 'First ability of the active keeper, as listed in the sidebar.'],
      ['2', 'Second ability; for Sella this is the lantern flare.'],
      ['3', 'Third ability where the keeper has one.'],
      ['4', 'Fourth ability where the keeper has one.'],
      ['R', 'Relight the ember shrine while standing on it.'],
      ['H', 'Help overlay: the short version of this manual.'],
    ],
  },
  {
    name: 'Reading the causeway',
    rows: [
      ['C', 'Lantern Codex: keepers, foes, terrain, combinations, doctrine.'],
      ['G', 'Atlas: survey and gazetteer of the current map.'],
      ['B', 'Reading the Ash Host: threat cards and intent readings.'],
      ['T', 'Guided crossing on or off: ten checkable lessons.'],
      ['V', 'Chronicle of the last finished crossing.'],
      ['O', 'Settings: difficulty, brightness, motion, guide, briefings, text.'],
      ['F', 'This field manual.'],
      ['M', 'Mute or unmute the synthesized audio.'],
    ],
  },
];

export const GLOSSARY = [
  ['Activation', 'One unit\'s turn within a round: move, then act, in that order.'],
  ['Aura', 'Sella\'s lantern light. Foes inside it take heavier hits and lose evasion.'],
  ['Counter', 'A defender\'s reply strike, shown in the forecast before you commit.'],
  ['Cover', 'Reeds subtract hit chance from ranged attacks against a unit inside them.'],
  ['Crit', 'A critical hit: extra damage, chance named in the forecast.'],
  ['Dash', 'Kit\'s refunded movement after a kill, for chaining to a second foe.'],
  ['Evasion', 'A wraith\'s chance to slip a strike entirely, removed by lantern light.'],
  ['Flank', 'Keepers on two sides of a foe: better hit chance and heavier damage.'],
  ['Flare', 'Sella spending her action to widen the light and steady her next shot.'],
  ['Forecast', 'The panel naming damage, hit, crit, counter and every modifier.'],
  ['Guard', 'Bram\'s stance: his armour shelters adjacent keepers.'],
  ['High ground', 'A lantern post: hit bonus for anyone, extra range for archers.'],
  ['Initiative', 'The order units act within a round, shown in the top bar.'],
  ['Intent', 'The enemy plan telegraphed before a hostile activation moves.'],
  ['Line of sight', 'Whether a shot exists at all; pillars delete it completely.'],
  ['Mend', 'Noor\'s healing: buys a keeper another activation, nothing fancier.'],
  ['Miss reason', 'The log line naming why a strike failed, so the plan can delete it.'],
  ['Relight', 'Winning by reigniting the ember shrine instead of routing the host.'],
  ['Rout', 'Winning by defeating every ash foe on the map.'],
  ['Shallows', 'Shallow water: move cost two, and attackers inside it shoot worse.'],
  ['Shrine warmth', 'Healing for a keeper who begins an activation beside the shrine.'],
  ['Splash', 'Brute slam damage that also reaches neighbours of the target tile.'],
  ['Tide Push', 'Noor displacing a foe, ideally into water that taxes its next turn.'],
  ['Wait', 'Ending an activation in place; sometimes the strongest move available.'],
];

export const QUESTIONS = [
  {
    question: 'Why did my shot miss at ninety percent?',
    answer: [
      'Because ninety percent is a promise about ten shots, not this one.',
      'The log names the reason — reed cover, wraith evasion, water — and',
      'each named reason is a modifier you can remove next activation.',
      'Move the light, push the target, take the post, or choose another foe.',
    ],
  },
  {
    question: 'Should I rout the host or relight the shrine?',
    answer: [
      'Threaten both and commit late. The host cannot defend the bridge',
      'and the shrine steps with the same bodies, so whichever defence it',
      'shows you is the one to attack around.',
      'A keeper in relight range is a standing question; keep asking it.',
    ],
  },
  {
    question: 'Why does Kit keep dying?',
    answer: [
      'Kit is a finisher being used as an opener. Open with light and tide,',
      'let Bram and Sella soften the target, then send Kit in for the kill',
      'and the dash out — ending in reeds, in light, or behind stone.',
      'Count the landing tile before the first strike, every time.',
    ],
  },
  {
    question: 'What is the Hollow Bell actually doing?',
    answer: [
      'While it rings, wraiths move further and strike surer. It is priced',
      'in future activations, not hit points, which is why wounding it',
      'early is worth a worse position for one round.',
      'Push its screen sideways, dash the lane, strike inside the aura.',
    ],
  },
  {
    question: 'Is waiting ever correct?',
    answer: [
      'Constantly. Waiting can pull a keeper\'s next activation into a',
      'better slot relative to the bell, hold a bridge tile without',
      'offering a flank, or let the host walk into lantern light.',
      'Activations are the currency; waiting is saving, not wasting.',
    ],
  },
  {
    question: 'Why end turns in reeds instead of advancing?',
    answer: [
      'Because the enemy activation is coming whether you advance or not,',
      'and reed cover subtracts a quarter of an archer\'s hit chance.',
      'Advance on your terms next round, from cover, in light.',
    ],
  },
  {
    question: 'Does the seed matter?',
    answer: [
      'The seed fixes every roll, so a crossing can be replayed, shared,',
      'or used for balance sims. Add ?seed=N to the address to fix it.',
      'Screenshots use ?shot=cover|forecast|ability|victory with a seed.',
    ],
  },
  {
    question: 'Where are my honours stored?',
    answer: [
      'In your browser\'s local storage, on this device only. Nothing is',
      'sent anywhere; clearing site data clears the ledger.',
      'The same is true of settings. The game runs fully offline.',
    ],
  },
];

export const ACCESS_NOTES = [
  'Every rule is also written down: forecast modifiers, miss reasons,',
  'terrain tooltips and the combat log all use plain language.',
  'Colour is never the only signal — move tiles carry cost numbers,',
  'attack tiles are dashed outlines, and unit chips carry names.',
  'Reduced motion calms shake and pulses; overlay brightness and large',
  'text live in Settings (O), and the guide can be silenced with T.',
  'Keyboard alone can play the whole game, including every overlay.',
  'Audio is synthesized and mutable with M; nothing important is sound-only.',
];

export function glossaryLookup(term) {
  const needle = String(term ?? '').trim().toLowerCase();
  return GLOSSARY.find(([name]) => name.toLowerCase() === needle) ?? null;
}

export function manualStats() {
  return {
    controlRows: CONTROL_GROUPS.reduce((total, group) => total + group.rows.length, 0),
    glossaryTerms: GLOSSARY.length,
    questions: QUESTIONS.length,
  };
}

// Overlay: controls left, glossary centre, questions right. F or Esc closes.
export function drawManual(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 14, 0.82)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 48;
  const y = 40;
  const w = 1184;
  const h = 640;
  ctx.fillStyle = '#101a20';
  ctx.strokeStyle = 'rgba(255, 206, 126, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd98c';
  ctx.font = '700 27px Georgia, serif';
  ctx.fillText('Keeper\'s Field Manual', x + 28, y + 46);
  const colW = (w - 56 - 48) / 3;
  let cursorY = y + 86;
  for (const group of CONTROL_GROUPS) {
    ctx.fillStyle = '#ffce7e';
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText(group.name, x + 28, cursorY);
    cursorY += 22;
    for (const [key, meaning] of group.rows) {
      ctx.fillStyle = '#ffe9bd';
      ctx.font = '700 12px Georgia, serif';
      ctx.fillText(key, x + 28, cursorY);
      ctx.fillStyle = 'rgba(238, 243, 238, 0.85)';
      ctx.font = '12px Georgia, serif';
      cursorY = wrapManual(ctx, meaning, x + 28, cursorY + 15, colW, 15) + 6;
    }
    cursorY += 10;
  }
  let glossY = y + 86;
  const glossX = x + 28 + colW + 24;
  ctx.fillStyle = '#ffce7e';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('Glossary', glossX, glossY);
  glossY += 22;
  for (const [term, meaning] of GLOSSARY) {
    ctx.fillStyle = '#ffe9bd';
    ctx.font = '700 12px Georgia, serif';
    ctx.fillText(term, glossX, glossY);
    ctx.fillStyle = 'rgba(238, 243, 238, 0.82)';
    ctx.font = '11px Georgia, serif';
    glossY = wrapManual(ctx, meaning, glossX, glossY + 14, colW, 14) + 4;
    if (glossY > y + h - 30) break;
  }
  let qY = y + 86;
  const qX = x + 28 + (colW + 24) * 2;
  ctx.fillStyle = '#ffce7e';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('New keepers ask', qX, qY);
  qY += 22;
  for (const item of QUESTIONS) {
    ctx.fillStyle = '#ffe9bd';
    ctx.font = '700 12px Georgia, serif';
    qY = wrapManual(ctx, item.question, qX, qY, colW, 15) + 3;
    ctx.fillStyle = 'rgba(238, 243, 238, 0.85)';
    ctx.font = '11px Georgia, serif';
    qY = wrapManual(ctx, item.answer.join(' '), qX, qY, colW, 14) + 10;
    if (qY > y + h - 70) break;
  }
  ctx.fillStyle = 'rgba(238, 243, 238, 0.6)';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('F or Esc closes the manual', x + w - 210, y + h - 18);
  ctx.restore();
}

function wrapManual(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let current = '';
  let cursorY = y;
  for (const word of words) {
    const trial = current === '' ? word : `${current} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && current !== '') {
      ctx.fillText(current, x, cursorY);
      cursorY += lineHeight;
      current = word;
    } else {
      current = trial;
    }
  }
  if (current !== '') ctx.fillText(current, x, cursorY);
  return cursorY + lineHeight;
}
