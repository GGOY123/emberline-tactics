// Campaign framing for the three crossings: a briefing before each map, an
// interlude after it, and the small print that tells the player what changed
// in the host's composition. Pure text and lookup — the maps themselves live
// in config and state, and this module never touches a rule.

export const BRIEFINGS = [
  {
    mapIndex: 0,
    name: 'Map I — Lantern Causeway',
    headline: 'Hold the near bridge until the ash thins.',
    paragraphs: [
      'The causeway floods a little more every winter, and this winter the',
      'ash came with the water. Four keepers, one shrine, and a bridge the',
      'host must cross in lantern light if it wants the far shore.',
      'Wraiths will test the dark edges first. Keep them in Sella\'s aura,',
      'let Bram own the bridge centre, and let Noor decide who stands in',
      'the shallows. The bell at the back is the real clock.',
    ],
    hostNotes: [
      'Wraiths probe both flanks; do not chase them into darkness.',
      'The brute holds the bridge mouth and splashes clustered keepers.',
      'Smoke archers trade from reeds — take a lantern post to answer.',
    ],
    keeperNotes: [
      'Sella moves before Kit whenever the initiative bar allows.',
      'Threaten the shrine relight even if you intend to rout.',
      'End turns in reeds, in light, behind Bram — in that order.',
    ],
  },
  {
    mapIndex: 1,
    name: 'Map II — The Sunken Tollhouse',
    headline: 'The toll is paid in activations now.',
    paragraphs: [
      'The old tollhouse drowned standing up, and its pillars still break',
      'the water into lanes. Whoever owns the lanes owns the crossing.',
      'The host has learned to screen its bell with bodies and to shoot',
      'from reed beds the keepers cannot easily reach.',
      'Stone is your second shield here. Stage Kit behind pillars, mend',
      'from cover, and make every archer walk into the light to shoot.',
    ],
    hostNotes: [
      'Archers sit deeper in cover; line of sight matters more than range.',
      'Wraiths arrive bell-buffed sooner, so the bell hunt starts earlier.',
      'The brute guards the shrine steps instead of the bridge.',
    ],
    keeperNotes: [
      'Push screens sideways into water to open Kit\'s lane to the bell.',
      'A relight threat pulls the brute off the steps — use it as a lever.',
      'Guard the keeper the archers can actually see, not the nearest one.',
    ],
  },
  {
    mapIndex: 2,
    name: 'Map III — Ember Shrine Steps',
    headline: 'Relight it, or be the last light on the road.',
    paragraphs: [
      'The shrine steps are the end of the causeway and the start of every',
      'story the keepers tell about it. The host knows both victories now',
      'and defends the steps and the bridge with the same bodies.',
      'This is the map where threatening both endings stops being advice',
      'and becomes the only arithmetic that works.',
      'Split the host, spend its activations on water and stone, and take',
      'the ending it chose not to defend.',
    ],
    hostNotes: [
      'The bell is screened in depth; a single dash will not reach it.',
      'Brutes rotate between bridge and steps as threats move.',
      'Wraiths flank the shrine keeper the moment a relight is threatened.',
    ],
    keeperNotes: [
      'Keep two relight threats alive; one is a target, two are a dilemma.',
      'Flare on the round the host must cross, not the round you chase.',
      'Mend the anchor whose position matters, not the lowest health bar.',
    ],
  },
];

export const INTERLUDES = [
  {
    afterMap: 0,
    title: 'The water keeps what it is given',
    lines: [
      'Bram wrings ash out of his cloak and says nothing, which for Bram',
      'is a speech. Sella trims the lantern. Somewhere ahead, a bell that',
      'should not ring is deciding whether to ring again.',
      'Kit counts arrows that are not theirs. Noor watches the tide take',
      'the footprints off the bridge, one keeper at a time.',
    ],
  },
  {
    afterMap: 1,
    title: 'A toll paid in full',
    lines: [
      'The tollhouse gives up a dry room, a cold hearth, and a ledger of',
      'crossings older than the flood. The last entry is in a keeper\'s',
      'hand: four names, one shrine, no fare charged.',
      'Outside, the reeds are already whispering with the next argument.',
    ],
  },
  {
    afterMap: 2,
    title: 'The far shore, lit',
    lines: [
      'The shrine takes the flame the way dry wood takes a match: all at',
      'once, and then as if it had always been burning.',
      'Behind them the causeway is just a road again — wet, narrow, and',
      'crossable by anyone with a lantern and four stubborn friends.',
    ],
  },
];

export function briefingFor(mapIndex) {
  return BRIEFINGS.find((briefing) => briefing.mapIndex === mapIndex) ?? BRIEFINGS[0];
}

export function interludeFor(mapIndex) {
  return INTERLUDES.find((interlude) => interlude.afterMap === mapIndex) ?? null;
}

export function campaignSummary(mapsWon) {
  if (mapsWon <= 0) return 'The causeway is still dark.';
  if (mapsWon === 1) return 'One crossing held; the bell still rings ahead.';
  if (mapsWon === 2) return 'Two crossings held; the shrine steps are in sight.';
  return 'The far shore is lit. The keepers keep it that way.';
}

// Briefing overlay, shown when a map starts and dismissed by any confirm.
// Drawn as a centred card so the board remains visible at the edges — the
// player should already be reading the ground while reading the words.
export function drawBriefing(ctx, briefing) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 14, 0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 240;
  const y = 84;
  const w = 800;
  const h = 552;
  ctx.fillStyle = '#101a20';
  ctx.strokeStyle = 'rgba(255, 206, 126, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
  let cursorY = y + 52;
  ctx.fillStyle = '#ffd98c';
  ctx.font = '700 28px Georgia, serif';
  ctx.fillText(briefing.name, x + 36, cursorY);
  cursorY += 32;
  ctx.fillStyle = '#ffce7e';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(briefing.headline, x + 36, cursorY);
  cursorY += 34;
  ctx.fillStyle = 'rgba(238, 243, 238, 0.92)';
  ctx.font = '15px Georgia, serif';
  for (const line of briefing.paragraphs) {
    ctx.fillText(line, x + 36, cursorY);
    cursorY += 22;
  }
  cursorY += 12;
  ctx.fillStyle = '#ff9d7a';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('The ash host', x + 36, cursorY);
  cursorY += 22;
  ctx.fillStyle = 'rgba(238, 243, 238, 0.88)';
  ctx.font = '14px Georgia, serif';
  for (const note of briefing.hostNotes) {
    ctx.fillText(`•  ${note}`, x + 36, cursorY);
    cursorY += 21;
  }
  cursorY += 10;
  ctx.fillStyle = '#a8e6b0';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('Keeper\'s notes', x + 36, cursorY);
  cursorY += 22;
  ctx.fillStyle = 'rgba(238, 243, 238, 0.88)';
  ctx.font = '14px Georgia, serif';
  for (const note of briefing.keeperNotes) {
    ctx.fillText(`•  ${note}`, x + 36, cursorY);
    cursorY += 21;
  }
  cursorY += 16;
  ctx.fillStyle = 'rgba(238, 243, 238, 0.6)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Enter or click to begin — C opens the codex, T toggles the guided crossing', x + 36, cursorY);
  ctx.restore();
}
