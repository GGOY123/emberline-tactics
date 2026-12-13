// Reading the ash host: what each foe wants, what it fears, and how its
// intent should change the keepers' next activation. Opened with B. The
// profiles mirror the codex entries but from the other side of the board —
// threat first, flavour second — so a player mid-map can price a foe in
// future activations instead of hit points.

export const THREAT_PROFILES = [
  {
    kind: 'wraith',
    name: 'Ash Wraith',
    wants: 'Darkness, reeds, and a keeper who ended a turn alone.',
    fears: 'Lantern light, flanking strikes, being pushed into shallows.',
    price: 'Cheap in light, ruinous in the dark. Price the tile, not the wraith.',
    counterplay: [
      'Drag the fight into Sella\'s aura before spending Kit\'s activation.',
      'Refuse shots into reed cover plus evasion; reposition instead.',
      'Push it into water and shoot while it pays to leave.',
    ],
    ifIgnored: 'Flanks Noor or Sella with a partner and deletes a keeper in a round.',
  },
  {
    kind: 'brute',
    name: 'Cinder Brute',
    wants: 'A crowd on dry stone, ideally on a bridge it already owns.',
    fears: 'Displacement, loose formations, flanking armour-piercing focus.',
    price: 'One slam is a tax; three rounds of slams is a lost map.',
    counterplay: [
      'Spread into a loose arc so splash finds only one keeper.',
      'Shove or push it off the chokepoint centre into the shallows.',
      'Forecast the counter before stepping adjacent, every time.',
    ],
    ifIgnored: 'Owns the bridge or the shrine steps and charges rent in splash.',
  },
  {
    kind: 'archer',
    name: 'Smoke Archer',
    wants: 'Reed cover, long sight lines, keepers standing in water.',
    fears: 'Pillars, lantern posts, Kit arriving at knife range.',
    price: 'Wins every fair arrow trade; loses every unfair one.',
    counterplay: [
      'Break line of sight with stone and make it walk into the light.',
      'Take the lantern post so Sella outranges it.',
      'Close with Kit through cover rather than trading shots.',
    ],
    ifIgnored: 'Bleeds the back line a few hit points every single round.',
  },
  {
    kind: 'bell',
    name: 'Hollow Bell',
    wants: 'Distance, a screen of bodies, and rounds to compound.',
    fears: 'Open lanes, Kit\'s dash, being priced in future turns.',
    price: 'The most expensive foe on the board while it still rings.',
    counterplay: [
      'Push the screen sideways to open the lane before Kit activates.',
      'Wound it early even at a positional cost; defence replaces offence.',
      'If it cannot die yet, stand where wraiths must cross light to reach you.',
    ],
    ifIgnored: 'Every wraith becomes faster and surer until the maths collapses.',
  },
];

export const INTENT_READINGS = [
  {
    signal: 'A wraith ends its move in reeds beside your back line',
    meaning: 'Next activation it flanks the nearest soft keeper.',
    answer: 'Move the soft keeper, light the reeds, or kill the wraith now.',
  },
  {
    signal: 'The brute walks to the bridge centre and waits',
    meaning: 'It is selling splash to whoever crosses first.',
    answer: 'Shoot it from the near bank, push it, or threaten the shrine instead.',
  },
  {
    signal: 'Smoke archers reposition toward a lantern post',
    meaning: 'They intend to outrange Sella next round.',
    answer: 'Contest the post with Bram or break their sight line with stone.',
  },
  {
    signal: 'The bell\'s screen thickens on one side',
    meaning: 'The host expects the bell hunt from that lane.',
    answer: 'Threaten the other lane, or the shrine, and let the screen be wrong.',
  },
  {
    signal: 'Wraiths stop advancing and hold the far reeds',
    meaning: 'The host is defending the relight, not hunting keepers.',
    answer: 'Take the bridge for free and make the rout the live threat.',
  },
  {
    signal: 'The brute leaves the steps toward the bridge',
    meaning: 'Your shrine threat worked; the steps are briefly honest.',
    answer: 'Either relight now or punish the brute mid-rotation.',
  },
];

export function threatProfile(kind) {
  return THREAT_PROFILES.find((profile) => profile.kind === kind) ?? null;
}

export function mostExpensiveFoe(livingFoes) {
  const order = ['bell', 'brute', 'archer', 'wraith'];
  for (const kind of order) {
    const found = livingFoes.find((foe) => foe.kind === kind);
    if (found) return threatProfile(kind);
  }
  return null;
}

export function hostSummary(livingFoes) {
  const counts = {};
  for (const foe of livingFoes) counts[foe.kind] = (counts[foe.kind] ?? 0) + 1;
  const parts = THREAT_PROFILES
    .filter((profile) => counts[profile.kind])
    .map((profile) => `${counts[profile.kind]} ${profile.name.toLowerCase()}`);
  return parts.length === 0 ? 'The ash host is routed.' : `Still standing: ${parts.join(', ')}.`;
}

// Overlay: threat cards in a row, intent readings below. B or Esc closes.
export function drawAdversary(ctx, livingFoes) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 14, 0.8)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 60;
  const y = 44;
  const w = 1160;
  const h = 632;
  ctx.fillStyle = '#141016';
  ctx.strokeStyle = 'rgba(255, 140, 110, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffb59d';
  ctx.font = '700 27px Georgia, serif';
  ctx.fillText('Reading the Ash Host', x + 28, y + 46);
  ctx.fillStyle = 'rgba(238, 243, 238, 0.75)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText(hostSummary(livingFoes), x + 28, y + 70);
  const cardW = (w - 56 - 36) / 4;
  THREAT_PROFILES.forEach((profile, index) => {
    const cardX = x + 28 + index * (cardW + 12);
    const cardY = y + 92;
    const alive = livingFoes.some((foe) => foe.kind === profile.kind);
    ctx.globalAlpha = alive ? 1 : 0.45;
    ctx.fillStyle = 'rgba(255, 140, 110, 0.08)';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, 300, 12);
    ctx.fill();
    ctx.fillStyle = '#ffb59d';
    ctx.font = '700 17px Georgia, serif';
    ctx.fillText(profile.name, cardX + 14, cardY + 28);
    let cursorY = cardY + 56;
    cursorY = labelled(ctx, 'Wants', profile.wants, cardX + 14, cursorY, cardW - 28);
    cursorY = labelled(ctx, 'Fears', profile.fears, cardX + 14, cursorY, cardW - 28);
    cursorY = labelled(ctx, 'Price', profile.price, cardX + 14, cursorY, cardW - 28);
    cursorY = labelled(ctx, 'If ignored', profile.ifIgnored, cardX + 14, cursorY, cardW - 28);
    ctx.globalAlpha = 1;
  });
  let cursorY = y + 428;
  ctx.fillStyle = '#ffd98c';
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('Intent readings', x + 28, cursorY);
  cursorY += 26;
  ctx.font = '13px Georgia, serif';
  for (const reading of INTENT_READINGS) {
    ctx.fillStyle = 'rgba(238, 243, 238, 0.92)';
    ctx.fillText(`•  ${reading.signal}`, x + 28, cursorY);
    cursorY += 18;
    ctx.fillStyle = 'rgba(238, 243, 238, 0.68)';
    ctx.fillText(`    ${reading.meaning}  →  ${reading.answer}`, x + 28, cursorY);
    cursorY += 22;
  }
  ctx.fillStyle = 'rgba(238, 243, 238, 0.55)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('B or Esc closes', x + w - 140, y + h - 20);
  ctx.restore();
}

function labelled(ctx, label, text, x, y, maxWidth) {
  ctx.fillStyle = '#ffce7e';
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText(label.toUpperCase(), x, y);
  ctx.fillStyle = 'rgba(238, 243, 238, 0.9)';
  ctx.font = '13px Georgia, serif';
  const words = text.split(' ');
  let current = '';
  let cursorY = y + 17;
  for (const word of words) {
    const trial = current === '' ? word : `${current} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && current !== '') {
      ctx.fillText(current, x, cursorY);
      cursorY += 16;
      current = word;
    } else {
      current = trial;
    }
  }
  if (current !== '') ctx.fillText(current, x, cursorY);
  return cursorY + 22;
}
