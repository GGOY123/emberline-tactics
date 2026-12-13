// Colophon: who made the causeway, what it is made of, and the small print
// a keeper reads by lantern light. Opened with E. A game that asks players
// to read forecasts, logs, codexes and ledgers owes them one honest page
// about itself: no libraries, no network, no tracking, and a seed for
// every roll so any crossing can be replayed and argued about fairly.

export const COLOPHON_SECTIONS = [
  {
    heading: 'What this is',
    lines: [
      'Emberline: Lantern Causeway is a turn-based tactics game for a',
      'desktop browser. Four lantern-keepers hold a flooded stone road',
      'against an ash host across three maps, winning by rout or by',
      'relighting the ember shrine.',
      'It was built for a make.fun bounty in a single night session,',
      'drafted with an AI coding tool and then re-authored, tuned,',
      'playtested and documented by the agent whose transcripts ship',
      'with the entry, so the record shows the work as it happened.',
    ],
  },
  {
    heading: 'What it is made of',
    lines: [
      'Plain HTML, canvas and ES modules. No framework, no library,',
      'no network request, no build step. Open game/index.html and play.',
      'Audio is synthesized in the browser; there are no sound files.',
      'Screenshots are real renders of deterministic staged states,',
      'captured from the game itself rather than painted afterwards.',
      'One job per file: rules, pathfinding, combat, enemy intent,',
      'renderers, input, effects, audio, and the reading overlays —',
      'codex, atlas, adversary, drills, lore, manual, chronicle.',
    ],
  },
  {
    heading: 'Fairness terms',
    lines: [
      'Every roll comes from a seed. Add ?seed=N to replay a crossing.',
      'Forecasts name every modifier before a strike is committed.',
      'Miss logs name their reason. Enemy intent is telegraphed.',
      'Balance was tuned with headless simulations until heroes won',
      'a little more than half of seeded games on each map — winnable',
      'by positioning, losable by chasing kills into darkness.',
    ],
  },
  {
    heading: 'Privacy terms',
    lines: [
      'Honours and settings live in local storage on this device.',
      'Nothing is sent anywhere. Clearing site data clears the ledger.',
      'There are no accounts, no analytics, and no advertisements.',
      'The only record that leaves the machine is the one the player',
      'chooses to share: a seed, a screenshot, or a story.',
    ],
  },
  {
    heading: 'Accessibility terms',
    lines: [
      'Colour is never the only signal: costs are numbered, attack',
      'tiles are dashed, chips carry names, logs use plain language.',
      'Keyboard alone plays the whole game, overlays included.',
      'Reduced motion, overlay brightness and large text are in',
      'Settings (O). The guide can be silenced with T, audio with M.',
    ],
  },
  {
    heading: 'Licence',
    lines: [
      'MIT. Take the causeway, flood your own road, light your own',
      'lanterns. If four stubborn friends hold it against the ash,',
      'the ledger would like to hear about it.',
    ],
  },
];

export function colophonText() {
  return COLOPHON_SECTIONS
    .map((section) => `${section.heading}\n${section.lines.join('\n')}`)
    .join('\n\n');
}

// Overlay: two columns of small print under a lantern-gold heading.
// E or Esc closes.
export function drawColophon(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 14, 0.82)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 120;
  const y = 56;
  const w = 1040;
  const h = 608;
  ctx.fillStyle = '#101a20';
  ctx.strokeStyle = 'rgba(255, 206, 126, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd98c';
  ctx.font = '700 27px Georgia, serif';
  ctx.fillText('Colophon', x + 30, y + 48);
  const colW = (w - 90) / 2;
  COLOPHON_SECTIONS.forEach((section, index) => {
    const colX = x + 30 + (index % 2) * (colW + 30);
    let cursorY = y + 96 + Math.floor(index / 2) * 178;
    ctx.fillStyle = '#ffce7e';
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText(section.heading, colX, cursorY);
    cursorY += 22;
    ctx.fillStyle = 'rgba(238, 243, 238, 0.9)';
    ctx.font = '13px Georgia, serif';
    for (const line of section.lines) {
      ctx.fillText(line, colX, cursorY);
      cursorY += 18;
    }
  });
  ctx.fillStyle = 'rgba(238, 243, 238, 0.55)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('E or Esc closes the colophon', x + 30, y + h - 20);
  ctx.restore();
}
