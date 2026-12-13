// After-action chronicle: turns a finished map's statistics into the short
// written record the keepers would actually keep — what the crossing cost,
// which habits paid, and which habit to carry into the next map. Pure
// functions over a stats object; the victory overlay and the codex both
// quote from here so the story never disagrees with the numbers.

export function gradeCrossing(stats) {
  if (stats.winner !== 'heroes') return { grade: '—', label: 'The ash keeps this crossing' };
  let score = 100;
  score -= stats.heroesLost * 18;
  score -= Math.max(0, stats.rounds - 7) * 2;
  if (stats.accuracy < 60) score -= 8;
  if (stats.accuracy >= 85) score += 5;
  if (stats.shrineWin) score += 4;
  if (stats.bellKilled) score += 4;
  if (score >= 95) return { grade: 'S', label: 'A crossing for the ledger\'s first page' };
  if (score >= 85) return { grade: 'A', label: 'Clean work, lanterns steady' };
  if (score >= 70) return { grade: 'B', label: 'Held, with lessons attached' };
  if (score >= 55) return { grade: 'C', label: 'Held by stubbornness' };
  return { grade: 'D', label: 'Held, barely, and everyone knows it' };
}

export function costReport(stats) {
  const lines = [];
  if (stats.heroesLost === 0) {
    lines.push('All four keepers walked off the causeway under their own power.');
  } else if (stats.heroesLost === 1) {
    lines.push('One keeper was carried off the stones; the other three kept the light.');
  } else {
    lines.push(`${stats.heroesLost} keepers fell, and the crossing was held by whoever remained.`);
  }
  lines.push(`The host lost ${stats.kills} of its number across ${stats.rounds} rounds.`);
  if (stats.healingDone > 0) {
    lines.push(`Noor and the shrine returned ${stats.healingDone} hit points to the line.`);
  }
  if (stats.damageTaken >= 80) {
    lines.push('The keepers absorbed a punishing amount of ash and kept standing anyway.');
  } else if (stats.damageTaken <= 25 && stats.winner === 'heroes') {
    lines.push('Barely a scratch worth naming — positioning did the fighting.');
  }
  return lines;
}

export function habitReport(stats) {
  const habits = [];
  if (stats.flankHits >= 4) {
    habits.push({
      habit: 'Flanking',
      verdict: 'paid',
      note: `${stats.flankHits} flanking strikes — the forecast kept naming the bonus and you kept collecting it.`,
    });
  }
  if (stats.pushesIntoWater >= 2) {
    habits.push({
      habit: 'Tide discipline',
      verdict: 'paid',
      note: `${stats.pushesIntoWater} foes were put in the shallows to pay the water tax.`,
    });
  }
  if (stats.guardRounds >= 3) {
    habits.push({
      habit: 'The anchor',
      verdict: 'paid',
      note: `Bram guarded on ${stats.guardRounds} rounds; the line had a centre and the host knew it.`,
    });
  }
  if (stats.accuracy < 55 && stats.shotsTaken >= 8) {
    habits.push({
      habit: 'Shot selection',
      verdict: 'costly',
      note: 'Too many arrows were spent into cover and evasion. Change a modifier before changing your luck.',
    });
  }
  if (stats.heroesLost > 0 && stats.healingDone === 0) {
    habits.push({
      habit: 'Mending',
      verdict: 'costly',
      note: 'A keeper fell with no healing spent all map. Activations bought early are cheaper than funerals.',
    });
  }
  if (stats.bellKilled === false && stats.rounds >= 10) {
    habits.push({
      habit: 'The bell',
      verdict: 'costly',
      note: 'The Hollow Bell rang for ten rounds or more. Its buff is priced in future turns.',
    });
  }
  if (stats.shrineWin) {
    habits.push({
      habit: 'Two victories',
      verdict: 'paid',
      note: 'The relight ended what the rout would have taken rounds to finish.',
    });
  }
  return habits;
}

export function nextMapAdvice(stats, nextMapIndex) {
  if (stats.winner !== 'heroes') {
    return 'Re-cross with the codex open: light first, tide second, knives last.';
  }
  if (nextMapIndex === 1) {
    return 'Ahead, pillars break sight lines. Stage Kit behind stone and make archers walk into light.';
  }
  if (nextMapIndex === 2) {
    return 'Ahead, the shrine steps. Keep two relight threats alive and split the host\'s defence.';
  }
  return 'The causeway is lit end to end. Cross it again faster, or on Warden difficulty.';
}

export function chronicleLines(stats, mapName) {
  const graded = gradeCrossing(stats);
  const lines = [
    `${mapName} — grade ${graded.grade}: ${graded.label}.`,
    ...costReport(stats),
  ];
  for (const habit of habitReport(stats)) {
    lines.push(`${habit.habit} (${habit.verdict}): ${habit.note}`);
  }
  lines.push(nextMapAdvice(stats, (stats.mapIndex ?? 0) + 1));
  return lines;
}

// Compact overlay panel for the chronicle, drawn after the victory card
// when the player asks for the written record with V. Text wraps by word
// so a long habit note never runs off the parchment.
export function drawChronicle(ctx, stats, mapName) {
  const lines = chronicleLines(stats, mapName);
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 14, 0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 290;
  const y = 96;
  const w = 700;
  const h = 528;
  ctx.fillStyle = '#101a20';
  ctx.strokeStyle = 'rgba(255, 206, 126, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd98c';
  ctx.font = '700 26px Georgia, serif';
  ctx.fillText('Chronicle of the Crossing', x + 32, y + 48);
  let cursorY = y + 92;
  ctx.font = '15px Georgia, serif';
  for (const line of lines) {
    const words = line.split(' ');
    let current = '';
    for (const word of words) {
      const trial = current === '' ? word : `${current} ${word}`;
      if (ctx.measureText(trial).width > w - 64 && current !== '') {
        ctx.fillStyle = 'rgba(238, 243, 238, 0.92)';
        ctx.fillText(current, x + 32, cursorY);
        cursorY += 21;
        current = word;
      } else {
        current = trial;
      }
    }
    if (current !== '') {
      ctx.fillStyle = 'rgba(238, 243, 238, 0.92)';
      ctx.fillText(current, x + 32, cursorY);
      cursorY += 21;
    }
    cursorY += 8;
    if (cursorY > y + h - 48) break;
  }
  ctx.fillStyle = 'rgba(238, 243, 238, 0.6)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('V or Esc closes the chronicle', x + 32, y + h - 22);
  ctx.restore();
}
