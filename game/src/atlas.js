// Causeway atlas: a surveyor's reading of the three maps — where the water
// argues, where the stone shelters, and which tiles decide each crossing.
// Opened with G. The atlas is descriptive, never prescriptive in the way a
// solution would be: it names the ground so the player's own plan can use it.

export const ATLAS_MAPS = [
  {
    mapIndex: 0,
    name: 'Map I — Lantern Causeway',
    survey: [
      'A straight flooded road with one dry argument down the middle.',
      'The bridge is narrow enough that Bram alone can close it, and the',
      'shallows on both sides punish anyone who tries to walk around him.',
      'Reed beds guard the approaches; lantern posts guard the sight lines.',
      'The shrine sits beyond the bridge, close enough to threaten, far',
      'enough that threatening it costs a real commitment.',
    ],
    regions: [
      {
        name: 'Near shore',
        tiles: 'Western columns, keeper deployment',
        reading: 'Safe staging. Sella\'s aura from here covers the bridge mouth but not the far reeds.',
        danger: 'Smoke archers can already reach the front rank on round one.',
      },
      {
        name: 'Bridge mouth',
        tiles: 'Centre crossing, dry stone',
        reading: 'The strongest tile Bram can own. Guard here and the host pays to arrive.',
        danger: 'Brute splash reaches keepers standing directly behind the shield.',
      },
      {
        name: 'North shallows',
        tiles: 'Upper water and reed edge',
        reading: 'Noor\'s workshop. Anything pushed here wades out under fire.',
        danger: 'Wraiths use the reeds here as a covered flank route.',
      },
      {
        name: 'South reeds',
        tiles: 'Lower reed beds',
        reading: 'Kit\'s road. Cover the whole way, light only if Sella commits south.',
        danger: 'A wraith in these reeds is nearly unhittable outside the aura.',
      },
      {
        name: 'Lantern posts',
        tiles: 'Raised posts, both banks',
        reading: 'Sella on a post covers bridge and shrine steps with one bow.',
        danger: 'No cover on the post itself; archers trade up against her.',
      },
      {
        name: 'Shrine steps',
        tiles: 'Eastern ember shrine',
        reading: 'Healing ground and the relight ending, guarded by whoever the host can spare.',
        danger: 'Relight range is also brute range. Arrive with Guard or not at all.',
      },
    ],
    crossings: [
      'Dry: bridge only, contested from round two.',
      'Wet north: two water tiles, archer sight lines the whole way.',
      'Wet south: reeds and shallows, slow but covered, wraith country.',
    ],
  },
  {
    mapIndex: 1,
    name: 'Map II — The Sunken Tollhouse',
    survey: [
      'Pillars break the water into lanes, and every lane has a toll.',
      'Line of sight, not distance, is the currency here: stone deletes',
      'shots entirely, so staging behind pillars is staging for free.',
      'The host screens its bell in depth and shoots from reed beds that',
      'take two activations to reach and one to regret reaching.',
    ],
    regions: [
      {
        name: 'Tollhouse pillars',
        tiles: 'Central stone columns',
        reading: 'Free cover for Noor\'s Mend and Kit\'s approach. Rotate around them.',
        danger: 'Wraiths stage behind the same pillars, invisible to forecasts.',
      },
      {
        name: 'Archer reeds',
        tiles: 'Eastern reed beds',
        reading: 'Smoke archers own these until a keeper physically arrives.',
        danger: 'Trading arrows into reed cover loses on arithmetic alone.',
      },
      {
        name: 'Bell lane',
        tiles: 'Northern lane behind the screen',
        reading: 'Opened by pushing the screening wraith sideways into water.',
        danger: 'The lane closes on the enemy turn; Kit must already be moving.',
      },
      {
        name: 'Shrine approach',
        tiles: 'Steps and the brute\'s post',
        reading: 'The brute guards here instead of the bridge; threaten to move it.',
        danger: 'Splash on the steps hits the relight keeper and their escort.',
      },
      {
        name: 'South shallows',
        tiles: 'Lower water lanes',
        reading: 'A slow flank the host watches less carefully than the pillars.',
        danger: 'Water tax plus archer fire is the worst tile on the map.',
      },
    ],
    crossings: [
      'Pillar lanes: covered, narrow, wraith ambushes at the exits.',
      'North lane: the bell hunt route, opened by displacement.',
      'South shallows: slow, wet, and surprisingly unguarded.',
    ],
  },
  {
    mapIndex: 2,
    name: 'Map III — Ember Shrine Steps',
    survey: [
      'The steps are wide, the bridge is watched, and the host has finally',
      'learned to defend both endings with the same bodies — by moving.',
      'Every threat the keepers make pulls a defender from somewhere else.',
      'The map is won by making two threats the host cannot both answer,',
      'then taking the ending it chose not to defend.',
    ],
    regions: [
      {
        name: 'The steps',
        tiles: 'Shrine terraces, eastern side',
        reading: 'Two keepers in relight range is a dilemma; one is merely a target.',
        danger: 'Wraiths flank the relight keeper the moment the threat is real.',
      },
      {
        name: 'Watched bridge',
        tiles: 'Centre crossing',
        reading: 'Brutes rotate here when the steps are threatened. That rotation is the opening.',
        danger: 'Crossing into a waiting slam is the fastest way to lose Bram.',
      },
      {
        name: 'Bell depth',
        tiles: 'Rear screen, multiple bodies',
        reading: 'A single dash no longer reaches the bell; push, then dash, then strike.',
        danger: 'Chasing the bell through the whole host spends every activation.',
      },
      {
        name: 'Flank reeds',
        tiles: 'North and south reed beds',
        reading: 'Kit\'s staging for the second threat. Cover in, dash out.',
        danger: 'Bell-buffed wraiths hunt these reeds specifically.',
      },
    ],
    crossings: [
      'Bridge: watched, but empties when the steps are threatened.',
      'Steps: the relight ending, defended by rotation.',
      'Reed flanks: how the second threat arrives unseen.',
    ],
  },
];

export function atlasFor(mapIndex) {
  return ATLAS_MAPS.find((entry) => entry.mapIndex === mapIndex) ?? ATLAS_MAPS[0];
}

export function atlasRegionCount() {
  return ATLAS_MAPS.reduce((total, entry) => total + entry.regions.length, 0);
}

// Overlay: survey on top, regions as a two-column gazetteer below. G or Esc
// closes. Drawn over a dimmed board so the ground stays in peripheral view.
export function drawAtlas(ctx, mapIndex) {
  const atlas = atlasFor(mapIndex);
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 14, 0.8)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 80;
  const y = 48;
  const w = 1120;
  const h = 624;
  ctx.fillStyle = '#101a20';
  ctx.strokeStyle = 'rgba(255, 206, 126, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd98c';
  ctx.font = '700 27px Georgia, serif';
  ctx.fillText(`Atlas — ${atlas.name}`, x + 30, y + 46);
  let cursorY = y + 78;
  ctx.fillStyle = 'rgba(238, 243, 238, 0.9)';
  ctx.font = 'italic 15px Georgia, serif';
  for (const line of atlas.survey) {
    ctx.fillText(line, x + 30, cursorY);
    cursorY += 21;
  }
  cursorY += 14;
  const colW = (w - 90) / 2;
  atlas.regions.forEach((region, index) => {
    const colX = x + 30 + (index % 2) * (colW + 30);
    const rowY = cursorY + Math.floor(index / 2) * 118;
    ctx.fillStyle = '#ffce7e';
    ctx.font = '700 16px Georgia, serif';
    ctx.fillText(region.name, colX, rowY);
    ctx.fillStyle = 'rgba(238, 243, 238, 0.62)';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillText(region.tiles, colX, rowY + 17);
    ctx.fillStyle = 'rgba(238, 243, 238, 0.9)';
    ctx.font = '13px Georgia, serif';
    wrapLine(ctx, region.reading, colX, rowY + 36, colW, 17);
    ctx.fillStyle = '#ff9d7a';
    ctx.font = '13px Georgia, serif';
    wrapLine(ctx, `Danger: ${region.danger}`, colX, rowY + 74, colW, 17);
  });
  const footY = y + h - 64;
  ctx.fillStyle = '#a8e6b0';
  ctx.font = '700 14px Georgia, serif';
  ctx.fillText('Crossings', x + 30, footY);
  ctx.fillStyle = 'rgba(238, 243, 238, 0.88)';
  ctx.font = '13px Georgia, serif';
  atlas.crossings.forEach((crossing, index) => {
    ctx.fillText(`•  ${crossing}`, x + 30, footY + 20 + index * 17);
  });
  ctx.fillStyle = 'rgba(238, 243, 238, 0.55)';
  ctx.fillText('G or Esc closes the atlas', x + w - 190, y + h - 20);
  ctx.restore();
}

function wrapLine(ctx, text, x, y, maxWidth, lineHeight) {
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
  return cursorY;
}
