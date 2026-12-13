// The lantern codex: every hero, foe, terrain rule and combination the causeway
// teaches, written as field notes the player can open mid-battle with C. The
// entries are data first and drawing second, so the same notes can be searched,
// filtered by family, or quoted by the tutorial without touching the renderer.
// Nothing here changes a rule; it explains the rules the other modules enforce.

export const CODEX_FAMILIES = [
  { id: 'heroes', label: 'Lantern-keepers', blurb: 'Four keepers, four jobs, one shared pool of light.' },
  { id: 'foes', label: 'The ash host', blurb: 'What each ash thing wants, and how it dies.' },
  { id: 'terrain', label: 'Ground and water', blurb: 'The causeway itself is the fifth keeper.' },
  { id: 'combos', label: 'Combinations', blurb: 'Plays that only exist when two keepers agree.' },
  { id: 'doctrine', label: 'Doctrine', blurb: 'Habits that win maps before the first roll.' },
];

export const CODEX_ENTRIES = [
  {
    id: 'bram',
    family: 'heroes',
    title: 'Bram, Warden of the Near Post',
    role: 'Shield, anchor, the tile the line bends around',
    body: [
      'Bram is not there to kill anything quickly. He is there so the ash host',
      'has to spend its best turns hitting the one keeper who enjoys it.',
      'Guard turns his armour into a shared resource: stand him beside Sella',
      'or Noor and their mistakes get cheaper.',
      'His shield bash shoves a foe one tile, which matters most at a bridge',
      'mouth, a shrine step, or the edge of deep water.',
    ],
    tip: 'End Bram adjacent to the keeper you cannot afford to lose.',
    watch: 'A brute slam splashes past him; do not cluster all four behind the shield.',
  },
  {
    id: 'sella',
    family: 'heroes',
    title: 'Sella, Lantern Archer',
    role: 'Light source first, damage dealer second',
    body: [
      'Every foe standing in Sella\'s lantern aura takes heavier hits and',
      'loses the evasion that makes wraiths so slippery in the dark.',
      'That makes her position a team decision: the aura has to cover the',
      'tiles where Kit and Bram will actually strike this round.',
      'Lantern Flare spends her action to widen the light and steady the',
      'next shot, which is often worth more than one arrow into cover.',
    ],
    tip: 'Move Sella before Kit activates whenever the order allows it.',
    watch: 'Smoke archers outrange her on flat ground; take the lantern post.',
  },
  {
    id: 'noor',
    family: 'heroes',
    title: 'Noor, Tidecaller',
    role: 'Displacement, healing, drowning arithmetic',
    body: [
      'Tide Push does modest damage and enormous geography. A wraith pushed',
      'into shallow water pays double movement to leave and shoots back',
      'through a hit penalty, if it shoots back at all.',
      'Mend is deliberately unglamorous: it keeps a keeper on the board for',
      'one more activation, and activations are the real currency here.',
      'Noor wants fights near water the way Sella wants fights near light.',
    ],
    tip: 'Push first, then let the forecast tell you whether the kill is real.',
    watch: 'Pushing a brute toward your own line is a gift to the brute.',
  },
  {
    id: 'kit',
    family: 'heroes',
    title: 'Kit, Skirmisher of the Reeds',
    role: 'Finisher, flanker, the last two hit points',
    body: [
      'Kit converts other people\'s work into corpses. Flanking raises both',
      'hit chance and damage, and a kill refunds movement, so a wounded',
      'pair of foes can fall in a single activation.',
      'The reeds are Kit\'s armour. Ending a turn in cover after the dash',
      'is the difference between a hero and a cautionary tale.',
      'Never open with Kit into full-health armour; open with light and tide.',
    ],
    tip: 'Count the dash after the kill before you commit to the first strike.',
    watch: 'Wraith evasion outside lantern light eats Kit\'s whole turn.',
  },
  {
    id: 'wraith',
    family: 'foes',
    title: 'Ash Wraith',
    role: 'Evasive skirmisher that punishes darkness',
    body: [
      'A wraith in the dark is a coin you keep flipping. In lantern light',
      'it is simply a fragile melee unit with delusions.',
      'The Hollow Bell makes wraiths faster and harder to pin, so the bell',
      'and its wraiths should be read as one combined threat.',
      'Reeds plus evasion stack into misery; refuse that shot and reposition.',
    ],
    tip: 'Drag the fight into the aura or do not take the fight yet.',
    watch: 'Two wraiths flanking Noor will end her in one round.',
  },
  {
    id: 'brute',
    family: 'foes',
    title: 'Cinder Brute',
    role: 'Armoured slam with splash, bridge tax collector',
    body: [
      'The brute wants a crowd. Its slam splashes onto neighbours, so the',
      'correct formation against it is a loose arc, never a huddle.',
      'Armour blunts small hits; flanking, lantern damage and water are',
      'how the team pays the tax without going broke.',
      'Shoving it off the bridge centre costs it a whole activation of',
      'wading, which is sometimes better than damaging it.',
    ],
    tip: 'Forecast the counter before you step adjacent; it is not shy.',
    watch: 'Guard does not stop splash from reaching the keeper behind Bram.',
  },
  {
    id: 'smoke-archer',
    family: 'foes',
    title: 'Smoke Archer',
    role: 'Long shots from cover, allergic to high ground',
    body: [
      'Smoke archers sit in reeds and trade arrows at a rate the keepers',
      'lose unless Sella takes a lantern post or Kit closes the distance.',
      'Pillars break their line of sight completely; a keeper behind stone',
      'is a keeper the archer must walk toward, into the light.',
      'They fold quickly once reached, so the question is only the approach.',
    ],
    tip: 'Break line of sight and make the archer spend movement, not arrows.',
    watch: 'Standing in water under archer fire stacks two penalties at once.',
  },
  {
    id: 'hollow-bell',
    family: 'foes',
    title: 'Hollow Bell',
    role: 'Buff engine; the real objective in a skirt of ash',
    body: [
      'While the bell rings, wraiths move further and strike surer, and',
      'every round of delay compounds. Killing it early is worth taking',
      'a worse position for one round.',
      'It keeps to the back and lets the host screen it, so Tide Push and',
      'Kit\'s dash are the usual keys to the lock.',
      'If the bell cannot die this round, at least stand where its wraiths',
      'must cross lantern light to reach you.',
    ],
    tip: 'Price the bell in future turns, not in its own hit points.',
    watch: 'Chasing the bell through the whole host is how maps are lost.',
  },
];

export const CODEX_GROUND = [
  {
    id: 'shallows',
    family: 'terrain',
    title: 'Shallow water',
    role: 'Move cost 2, attacker hit penalty',
    body: [
      'Water is a tax on whoever is standing in it when the arrows fly.',
      'A keeper ending a turn in the shallows has paid movement to become',
      'easier to hit, which is rarely the trade anyone meant to make.',
      'The same tile is a weapon when Noor puts a wraith there instead.',
      'Bridges exist so the team can cross without paying the tax; the',
      'ash host knows it, and camps the far end accordingly.',
    ],
    tip: 'Cross water in one activation or do not cross it this round.',
    watch: 'Kit\'s post-kill dash still pays full water cost per tile.',
  },
  {
    id: 'reeds',
    family: 'terrain',
    title: 'Reed beds',
    role: 'Cover against ranged attacks',
    body: [
      'Reeds subtract a quarter of an attacker\'s hit chance, which turns',
      'a sure arrow into a story about almost.',
      'They do nothing against a brute already adjacent, and nothing at',
      'all against Tide Push, which only asks where you would like to stand.',
      'A keeper who must wait should wait in reeds, in light, behind Bram,',
      'in roughly that order of preference.',
    ],
    tip: 'End activations in reeds whenever the kill is already secured.',
    watch: 'Cover helps the smoke archer exactly as much as it helps Sella.',
  },
  {
    id: 'lantern-post',
    family: 'terrain',
    title: 'Lantern post',
    role: 'High ground: hit bonus and archer range',
    body: [
      'The posts are the causeway\'s old streetlights, and standing on one',
      'is standing in the memory of a safer road.',
      'Sella gains range as well as accuracy, which lets her cover the',
      'bridge and the shrine steps from a single tile.',
      'Everyone else still gains the hit bonus, so a post is never wasted',
      'on Bram if Sella has a better angle elsewhere.',
    ],
    tip: 'Contest posts early; the host will take them if offered.',
    watch: 'A post with no cover is a stage, and archers applaud with arrows.',
  },
  {
    id: 'pillars',
    family: 'terrain',
    title: 'Broken pillars',
    role: 'Full line-of-sight blockers',
    body: [
      'Stone does not negotiate. A pillar between a keeper and an archer',
      'deletes the shot entirely, forecast and all.',
      'Use pillars to stage Kit\'s approach and to give Noor a safe tile',
      'from which to Mend without offering a target in return.',
      'The host uses them too, so a wraith behind a pillar is a wraith',
      'that has chosen where the next fight happens.',
    ],
    tip: 'Check the target line, not the distance, before planning a shot.',
    watch: 'Tide Push needs its own clear line; stone blocks tide as well.',
  },
  {
    id: 'shrine',
    family: 'terrain',
    title: 'Ember shrine',
    role: 'Healing ground and the relight victory',
    body: [
      'The shrine mends keepers who end their turn beside it, a slow drip',
      'that rewards holding ground instead of chasing kills.',
      'Relighting it ends the map at once, which makes it the answer when',
      'the host is too thick to rout but too slow to contest the steps.',
      'Both sides understand this, so the shrine is where brutes go to',
      'stand and where bells go to be defended.',
    ],
    tip: 'Threaten the relight even when you intend to rout; it splits the host.',
    watch: 'A relight attempt that fails leaves the keeper exposed on the steps.',
  },
  {
    id: 'bridge',
    family: 'terrain',
    title: 'The bridge',
    role: 'Dry crossing, natural chokepoint',
    body: [
      'Every map is an argument about who owns the bridge in round three.',
      'Bram on the centre tile with Guard up is the strongest sentence the',
      'keepers can say, and the brute slam is the host\'s reply.',
      'Pushing a foe off the bridge into the shallows costs it the crossing',
      'twice: once wading out, once wading back.',
    ],
    tip: 'Hold the near end, shoot the far end, cross on your own schedule.',
    watch: 'Splash on a narrow bridge hits keepers who thought they were behind.',
  },
];

export const CODEX_COMBOS = [
  {
    id: 'light-and-knives',
    family: 'combos',
    title: 'Light and knives',
    role: 'Sella positions, Kit collects',
    body: [
      'Sella moves first and puts the aura over two wounded foes. Kit then',
      'flanks the nearer one inside the light, kills without evasion in',
      'the way, and dashes to the second while the aura still covers it.',
      'The play fails when the aura covers the first kill but not the dash',
      'landing, so plan the landing tile before the first strike.',
    ],
    tip: 'The aura is a road; Kit is the traffic. Build the road first.',
    watch: 'A bell-buffed wraith may survive the first hit and counter hard.',
  },
  {
    id: 'tide-and-tax',
    family: 'combos',
    title: 'Tide and tax',
    role: 'Noor displaces, the forecast collects',
    body: [
      'Tide Push a wraith into shallows, then shoot it while it pays the',
      'water penalty and cannot leave without spending its whole move.',
      'The same push against a brute is about tempo, not damage: one',
      'activation of wading is one activation not spent slamming.',
      'Push direction is the whole skill. Sideways into water beats',
      'backward onto dry stone almost every time.',
    ],
    tip: 'Push toward water, reeds are for your own feet, not theirs.',
    watch: 'A pushed foe may land flanking Noor; check the landing neighbours.',
  },
  {
    id: 'shield-and-flare',
    family: 'combos',
    title: 'Shield and flare',
    role: 'Bram holds, Sella widens the light',
    body: [
      'When the host commits to the bridge, Bram Guards on the centre and',
      'Sella flares instead of shooting, widening the aura over the whole',
      'chokepoint for the round the host must cross it.',
      'Kit and Noor then strike foes who have paid movement, water and',
      'light penalties just to arrive.',
      'It feels passive for one activation and wins the next three.',
    ],
    tip: 'Flare on the round they must come to you, not the round you chase.',
    watch: 'Smoke archers ignore the chokepoint; someone must answer them.',
  },
  {
    id: 'mend-the-anchor',
    family: 'combos',
    title: 'Mend the anchor',
    role: 'Noor keeps Bram a problem',
    body: [
      'A healed Bram is not about the hit points; it is about the host',
      'having to solve the same armoured tile for another full round.',
      'Mend from behind a pillar or out of archer range, and let the',
      'shrine drip do the slow work between emergencies.',
      'If Bram falls anyway, the line should already have a second anchor:',
      'usually the shrine steps, sometimes Kit in reeds with a dash ready.',
    ],
    tip: 'Heal the keeper whose position matters, not the lowest health bar.',
    watch: 'Mending a keeper who is about to be flanked twice is a delay, not a save.',
  },
  {
    id: 'bell-hunt',
    family: 'combos',
    title: 'The bell hunt',
    role: 'Push the screen, dash the bell',
    body: [
      'Noor pushes the screening wraith sideways into water, opening a',
      'lane. Kit dashes through the lane, strikes the bell inside Sella\'s',
      'aura if the geometry allows, and ends in reeds or behind stone.',
      'Even a non-lethal bell hunt changes the host\'s maths, because a',
      'wounded bell must be defended instead of merely accompanied.',
    ],
    tip: 'Open the lane before Kit activates; lanes close on enemy turns.',
    watch: 'Count every counter on the path, not only the bell\'s own reply.',
  },
];

export const CODEX_DOCTRINE = [
  {
    id: 'read-the-order',
    family: 'doctrine',
    title: 'Read the initiative bar first',
    role: 'Turn order is a resource',
    body: [
      'The bar at the top is the round\'s true map. A plan that needs Sella',
      'before Kit is only a plan if the bar agrees, and a foe activating',
      'between them gets a vote on the outcome.',
      'Waiting is a real action: it can pull a keeper\'s next activation',
      'into a better slot relative to the bell or the brute.',
    ],
    tip: 'Say the next three activations aloud before moving anyone.',
    watch: 'A kill that exposes Kit to the very next enemy activation is a trade.',
  },
  {
    id: 'forecast-is-a-contract',
    family: 'doctrine',
    title: 'The forecast is a contract',
    role: 'Modifiers are the game, damage is the receipt',
    body: [
      'Every modifier in the forecast panel is a decision someone made:',
      'cover chosen, light placed, flank earned, water imposed.',
      'When a shot looks bad, do not reroll your luck; change a modifier.',
      'Move the light, push the target, take the post, or pick another foe.',
      'The miss log names the reason so the next plan can delete it.',
    ],
    tip: 'Never take a sub-even shot while a modifier is still movable.',
    watch: 'Crit fishing into armour is how rounds evaporate.',
  },
  {
    id: 'two-victories',
    family: 'doctrine',
    title: 'Two victories, one map',
    role: 'Rout or relight, threaten both',
    body: [
      'Routing the host and relighting the shrine are both live from round',
      'one, and the host cannot defend both with the same bodies.',
      'Threatening the shrine pulls brutes off the bridge; threatening the',
      'bridge pulls wraiths off the shrine steps.',
      'Commit late, when the host has shown which defence it believes in.',
    ],
    tip: 'Keep a keeper in relight range as a standing question.',
    watch: 'Splitting two and two with no support range is not a threat, it is two defeats.',
  },
  {
    id: 'spend-activations',
    family: 'doctrine',
    title: 'Activations are the currency',
    role: 'Hit points are just how activations end',
    body: [
      'Every effect in Emberline is secretly priced in activations: water',
      'costs them, pushes waste them, Mend buys them, the bell multiplies',
      'the value of the host\'s.',
      'A turn that deals no damage but deletes two enemy activations is a',
      'good turn, and the log will not applaud it, so learn to.',
    ],
    tip: 'Ask what the foe gets to do next, not only what you did now.',
    watch: 'Chasing a fleeing archer spends the whole team\'s currency on one foe.',
  },
];

export const ALL_CODEX = [...CODEX_ENTRIES, ...CODEX_GROUND, ...CODEX_COMBOS, ...CODEX_DOCTRINE];

export function codexByFamily(familyId) {
  return ALL_CODEX.filter((entry) => entry.family === familyId);
}

export function codexEntry(id) {
  return ALL_CODEX.find((entry) => entry.id === id) ?? null;
}

export function searchCodex(query) {
  const needle = String(query ?? '').trim().toLowerCase();
  if (needle === '') return ALL_CODEX.slice();
  return ALL_CODEX.filter((entry) => {
    const haystack = [entry.title, entry.role, entry.tip, entry.watch, ...entry.body]
      .join(' ')
      .toLowerCase();
    return haystack.includes(needle);
  });
}

export function codexStats() {
  const perFamily = {};
  for (const family of CODEX_FAMILIES) perFamily[family.id] = 0;
  for (const entry of ALL_CODEX) perFamily[entry.family] += 1;
  return { total: ALL_CODEX.length, perFamily };
}

// Overlay renderer: a dimmed causeway behind a parchment-dark panel. The
// panel lists families on the left and the selected entry on the right;
// arrow keys move the selection, C or Esc closes. Drawing only — the main
// loop owns the open/closed state and passes the selection index in.

const PANEL = { x: 90, y: 60, w: 1100, h: 600 };
const LIST_X = PANEL.x + 28;
const LIST_W = 300;
const BODY_X = PANEL.x + 364;
const BODY_W = PANEL.w - 392;

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current === '' ? word : `${current} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && current !== '') {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current !== '') lines.push(current);
  return lines;
}

function drawPanelShell(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 14, 0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#101a20';
  ctx.strokeStyle = 'rgba(255, 206, 126, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd98c';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText('The Lantern Codex', PANEL.x + 28, PANEL.y + 48);
  ctx.fillStyle = 'rgba(238, 243, 238, 0.72)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Field notes for the causeway — arrows browse, C or Esc closes', PANEL.x + 28, PANEL.y + 76);
  ctx.restore();
}

function drawEntryList(ctx, selectedIndex) {
  ctx.save();
  let y = PANEL.y + 116;
  let flatIndex = 0;
  for (const family of CODEX_FAMILIES) {
    ctx.fillStyle = '#ffce7e';
    ctx.font = '700 14px Georgia, serif';
    ctx.fillText(family.label.toUpperCase(), LIST_X, y);
    y += 22;
    for (const entry of codexByFamily(family.id)) {
      const selected = flatIndex === selectedIndex;
      if (selected) {
        ctx.fillStyle = 'rgba(255, 206, 126, 0.16)';
        ctx.beginPath();
        ctx.roundRect(LIST_X - 8, y - 16, LIST_W, 22, 6);
        ctx.fill();
      }
      ctx.fillStyle = selected ? '#ffe9bd' : 'rgba(238, 243, 238, 0.82)';
      ctx.font = selected ? '700 14px Georgia, serif' : '14px Georgia, serif';
      const label = entry.title.length > 38 ? `${entry.title.slice(0, 37)}…` : entry.title;
      ctx.fillText(label, LIST_X, y);
      y += 21;
      flatIndex += 1;
    }
    y += 12;
  }
  ctx.restore();
}

function drawEntryBody(ctx, entry) {
  ctx.save();
  let y = PANEL.y + 122;
  ctx.fillStyle = '#ffe9bd';
  ctx.font = '700 26px Georgia, serif';
  for (const line of wrapText(ctx, entry.title, BODY_W)) {
    ctx.fillText(line, BODY_X, y);
    y += 32;
  }
  ctx.fillStyle = '#ffce7e';
  ctx.font = 'italic 16px Georgia, serif';
  for (const line of wrapText(ctx, entry.role, BODY_W)) {
    ctx.fillText(line, BODY_X, y);
    y += 22;
  }
  y += 10;
  ctx.fillStyle = 'rgba(238, 243, 238, 0.92)';
  ctx.font = '16px Georgia, serif';
  const paragraph = entry.body.join(' ');
  for (const line of wrapText(ctx, paragraph, BODY_W)) {
    ctx.fillText(line, BODY_X, y);
    y += 23;
  }
  y += 14;
  ctx.fillStyle = '#a8e6b0';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('Keeper\'s tip', BODY_X, y);
  y += 21;
  ctx.fillStyle = 'rgba(238, 243, 238, 0.9)';
  ctx.font = '15px Georgia, serif';
  for (const line of wrapText(ctx, entry.tip, BODY_W)) {
    ctx.fillText(line, BODY_X, y);
    y += 21;
  }
  y += 10;
  ctx.fillStyle = '#ff9d7a';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('Watch for', BODY_X, y);
  y += 21;
  ctx.fillStyle = 'rgba(238, 243, 238, 0.9)';
  ctx.font = '15px Georgia, serif';
  for (const line of wrapText(ctx, entry.watch, BODY_W)) {
    ctx.fillText(line, BODY_X, y);
    y += 21;
  }
  ctx.restore();
}

export function drawCodex(ctx, selectedIndex) {
  const clamped = Math.max(0, Math.min(ALL_CODEX.length - 1, selectedIndex));
  drawPanelShell(ctx);
  drawEntryList(ctx, clamped);
  drawEntryBody(ctx, ALL_CODEX[clamped]);
  ctx.save();
  ctx.fillStyle = 'rgba(238, 243, 238, 0.55)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`${clamped + 1} / ${ALL_CODEX.length}`, PANEL.x + PANEL.w - 70, PANEL.y + PANEL.h - 20);
  ctx.restore();
}

export function moveCodexSelection(selectedIndex, delta) {
  const next = selectedIndex + delta;
  if (next < 0) return ALL_CODEX.length - 1;
  if (next >= ALL_CODEX.length) return 0;
  return next;
}
