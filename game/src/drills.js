// Keeper drills: twelve named exercises the causeway teaches by repetition,
// each with a setup, a success condition, and the failure it exists to cure.
// Opened with J. Drills are read-and-practise cards, not separate maps —
// the player rehearses them inside real crossings, and the guided crossing
// lessons point here when a habit needs more than one round to learn.

export const DRILLS = [
  {
    id: 'light-before-knives',
    name: 'Light Before Knives',
    setup: 'Any round where Sella and Kit both still have activations.',
    task: 'Move Sella first so her aura covers Kit\'s target and Kit\'s landing tile.',
    success: 'Kit strikes inside lantern light and ends the dash inside it too.',
    cures: 'Kit opening into wraith evasion and dying for the privilege.',
  },
  {
    id: 'push-sideways',
    name: 'Push Sideways',
    setup: 'Noor in range of a foe standing beside shallow water.',
    task: 'Tide Push the foe sideways into the shallows, never backward onto stone.',
    success: 'The foe pays water movement to leave and shoots worse while inside.',
    cures: 'Displacement used as damage instead of geography.',
  },
  {
    id: 'bridge-tax',
    name: 'Collecting the Bridge Tax',
    setup: 'Bram able to reach the bridge centre before the brute does.',
    task: 'Guard on the centre tile and let the host pay to arrive.',
    success: 'Two enemy activations spent crossing into lantern light.',
    cures: 'Chasing kills across the bridge into a waiting slam.',
  },
  {
    id: 'loose-arc',
    name: 'The Loose Arc',
    setup: 'A brute within one activation of your line.',
    task: 'Arrange keepers so no two stand adjacent to the same splash tile.',
    success: 'The slam lands on exactly one keeper, ideally Bram.',
    cures: 'Huddling behind the shield and eating splash together.',
  },
  {
    id: 'pillar-mend',
    name: 'Mend Behind Stone',
    setup: 'Noor, a wounded keeper, and a pillar within reach.',
    task: 'Heal from a tile no archer can see, even if it costs movement.',
    success: 'The mend lands and Noor offers no target in return.',
    cures: 'Healing in the open and trading one keeper for another.',
  },
  {
    id: 'bell-lane',
    name: 'Opening the Bell Lane',
    setup: 'A screening wraith between Kit and the Hollow Bell.',
    task: 'Push the screen sideways, then dash Kit through the opened lane.',
    success: 'The bell is wounded or dead before its next ring matters.',
    cures: 'Dashing into a closed lane and stopping in front of the screen.',
  },
  {
    id: 'two-threats',
    name: 'Two Threats, One Host',
    setup: 'A keeper able to reach shrine range while the rout is still live.',
    task: 'Threaten the relight without committing, and watch what moves.',
    success: 'A defender leaves the bridge or the bell screen to answer.',
    cures: 'Committing to one victory while the host defends it in depth.',
  },
  {
    id: 'reed-ending',
    name: 'End in the Reeds',
    setup: 'Any keeper finishing an activation within archer range.',
    task: 'Choose the ending tile for cover first and convenience second.',
    success: 'The archer\'s forecast against that keeper names reed cover.',
    cures: 'Ending turns on open stone because the move was shorter.',
  },
  {
    id: 'forecast-contract',
    name: 'Read the Contract',
    setup: 'Any shot with a hit chance below eighty percent.',
    task: 'Name every modifier aloud, then remove one before shooting.',
    success: 'The shot is taken at improved odds, or not taken at all.',
    cures: 'Rerolling luck instead of changing the terms.',
  },
  {
    id: 'wait-well',
    name: 'Waiting Well',
    setup: 'A keeper whose activation comes just before a dangerous foe.',
    task: 'Wait in cover so the next round\'s order favours the keepers.',
    success: 'The foe must come into light, or waste its activation waiting too.',
    cures: 'Spending activations because they exist, not because they help.',
  },
  {
    id: 'post-contest',
    name: 'Contest the Post',
    setup: 'A lantern post either archer could reach this round.',
    task: 'Take it with Sella, or deny it with Bram if Sella has a better angle.',
    success: 'Your archer outranges theirs, or theirs has no post at all.',
    cures: 'Offering high ground to smoke archers out of politeness.',
  },
  {
    id: 'anchor-rotation',
    name: 'Rotate the Anchor',
    setup: 'Bram below half health with the line still needing a centre.',
    task: 'Fall back to shrine steps or reeds while Kit becomes the threat.',
    success: 'The host must solve a new problem instead of finishing Bram.',
    cures: 'Leaving a wounded anchor in place until it becomes a funeral.',
  },
];

export function drillById(id) {
  return DRILLS.find((drill) => drill.id === id) ?? null;
}

export function moveDrillSelection(index, delta) {
  const next = index + delta;
  if (next < 0) return DRILLS.length - 1;
  if (next >= DRILLS.length) return 0;
  return next;
}

// Overlay: drill list left, selected drill right, set like a training card
// pinned inside the tollhouse door. Arrows browse, J or Esc closes.
export function drawDrills(ctx, selectedIndex) {
  const clamped = Math.max(0, Math.min(DRILLS.length - 1, selectedIndex));
  const drill = DRILLS[clamped];
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 14, 0.82)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 120;
  const y = 70;
  const w = 1040;
  const h = 580;
  ctx.fillStyle = '#101a20';
  ctx.strokeStyle = 'rgba(168, 230, 176, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c9f2cd';
  ctx.font = '700 27px Georgia, serif';
  ctx.fillText('Keeper Drills', x + 30, y + 48);
  let listY = y + 100;
  DRILLS.forEach((entry, index) => {
    const selected = index === clamped;
    if (selected) {
      ctx.fillStyle = 'rgba(168, 230, 176, 0.14)';
      ctx.beginPath();
      ctx.roundRect(x + 20, listY - 17, 290, 24, 6);
      ctx.fill();
    }
    ctx.fillStyle = selected ? '#eaffec' : 'rgba(238, 243, 238, 0.8)';
    ctx.font = selected ? '700 14px Georgia, serif' : '14px Georgia, serif';
    ctx.fillText(entry.name, x + 30, listY);
    listY += 27;
  });
  const bodyX = x + 354;
  const bodyW = w - 384;
  let bodyY = y + 106;
  ctx.fillStyle = '#eaffec';
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText(drill.name, bodyX, bodyY);
  bodyY += 42;
  bodyY = drillSection(ctx, 'Setup', drill.setup, bodyX, bodyY, bodyW);
  bodyY = drillSection(ctx, 'Task', drill.task, bodyX, bodyY, bodyW);
  bodyY = drillSection(ctx, 'Success looks like', drill.success, bodyX, bodyY, bodyW);
  bodyY = drillSection(ctx, 'Failure it cures', drill.cures, bodyX, bodyY, bodyW);
  ctx.fillStyle = 'rgba(238, 243, 238, 0.55)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`${clamped + 1} / ${DRILLS.length} — arrows browse, J or Esc closes`, x + 30, y + h - 22);
  ctx.restore();
}

function drillSection(ctx, label, text, x, y, maxWidth) {
  ctx.fillStyle = '#a8e6b0';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText(label.toUpperCase(), x, y);
  ctx.fillStyle = 'rgba(238, 243, 238, 0.92)';
  ctx.font = '16px Georgia, serif';
  const words = text.split(' ');
  let current = '';
  let cursorY = y + 24;
  for (const word of words) {
    const trial = current === '' ? word : `${current} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && current !== '') {
      ctx.fillText(current, x, cursorY);
      cursorY += 22;
      current = word;
    } else {
      current = trial;
    }
  }
  if (current !== '') ctx.fillText(current, x, cursorY);
  return cursorY + 40;
}
