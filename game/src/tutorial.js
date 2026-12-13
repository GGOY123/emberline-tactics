// Guided first crossing: a sequence of small, checkable lessons that watch
// the live state and advance when the player actually does the thing, not
// when they press a "next" button. T toggles the guide; it never blocks
// input, never moves a unit, and can be ignored by anyone who already knows
// why wraiths hate lanterns. Each lesson names the exact evidence it wants.

export const LESSONS = [
  {
    id: 'read-order',
    title: 'Read the initiative bar',
    prompt: 'The bar at the top is the round in order. Find who acts after the active keeper.',
    evidence: 'You looked at the order before moving — the habit that prevents most ambushes.',
    check: (facts) => facts.round >= 1 && facts.activeSide === 'hero',
  },
  {
    id: 'move-in-light',
    title: 'Move inside the lantern aura',
    prompt: 'Blue tiles are movement, numbers are cost. End a move where Sella\'s light covers the tile.',
    evidence: 'A keeper ended movement inside lantern light, where wraiths lose their evasion.',
    check: (facts) => facts.heroesInLight >= 2,
  },
  {
    id: 'read-forecast',
    title: 'Read a combat forecast',
    prompt: 'Hover or target a foe. Damage, hit, crit, counter and every modifier are named before you commit.',
    evidence: 'A forecast was open with its modifiers listed — no shot here is a surprise.',
    check: (facts) => facts.forecastOpen === true,
  },
  {
    id: 'use-terrain',
    title: 'Let terrain argue for you',
    prompt: 'End a keeper in reeds, on a lantern post, or behind a pillar — anywhere the ground helps.',
    evidence: 'A keeper is using cover, high ground or stone instead of standing in the open.',
    check: (facts) => facts.heroesOnHelpfulGround >= 1,
  },
  {
    id: 'push-water',
    title: 'Push something into the shallows',
    prompt: 'Noor\'s Tide Push or Bram\'s shove: put a foe in water and watch its options shrink.',
    evidence: 'A foe is standing in the shallows paying the water tax.',
    check: (facts) => facts.foesInWater >= 1,
  },
  {
    id: 'flank',
    title: 'Strike from a flank',
    prompt: 'Put keepers on two sides of one foe. The forecast will name the flank bonus.',
    evidence: 'A flank modifier appeared in a forecast — positioning became damage.',
    check: (facts) => facts.flankForecastSeen === true,
  },
  {
    id: 'guard-anchor',
    title: 'Anchor with Guard',
    prompt: 'End Bram beside the keeper you cannot lose, with Guard raised.',
    evidence: 'Bram is guarding the line instead of chasing a kill of his own.',
    check: (facts) => facts.bramGuarding === true,
  },
  {
    id: 'answer-bell',
    title: 'Answer the Hollow Bell',
    prompt: 'While the bell rings, wraiths are faster. Wound it, push its screen, or break its lane.',
    evidence: 'The bell has been wounded or its screen displaced — the buff engine is contested.',
    check: (facts) => facts.bellWounded === true || facts.bellGone === true,
  },
  {
    id: 'two-victories',
    title: 'Threaten both victories',
    prompt: 'Keep a keeper within reach of the ember shrine while the rout is still possible.',
    evidence: 'A keeper can threaten the relight; the host must defend two endings at once.',
    check: (facts) => facts.heroNearShrine === true,
  },
  {
    id: 'finish-map',
    title: 'Finish the crossing',
    prompt: 'Rout the ash host or relight the shrine. Either ending is a kept causeway.',
    evidence: 'The map ended by rout or relight — the lanterns hold another night.',
    check: (facts) => facts.mapOver === true && facts.winner === 'heroes',
  },
];

export function createTutorial() {
  return {
    enabled: true,
    index: 0,
    completed: [],
    dismissed: false,
    lastEvidence: '',
  };
}

export function currentLesson(tutorial) {
  if (!tutorial.enabled || tutorial.dismissed) return null;
  if (tutorial.index >= LESSONS.length) return null;
  return LESSONS[tutorial.index];
}

export function toggleTutorial(tutorial) {
  tutorial.enabled = !tutorial.enabled;
  if (tutorial.enabled) tutorial.dismissed = false;
  return tutorial.enabled;
}

export function dismissTutorial(tutorial) {
  tutorial.dismissed = true;
  tutorial.enabled = false;
}

// Facts are gathered by the main loop from live state so this module stays
// a pure lesson engine: same facts in, same advancement out, easy to test.
export function advanceTutorial(tutorial, facts) {
  const lesson = currentLesson(tutorial);
  if (lesson === null) return null;
  let advanced = null;
  // A single strong turn can satisfy several lessons; walk forward while
  // the evidence holds, but report only the last one completed.
  while (tutorial.index < LESSONS.length) {
    const candidate = LESSONS[tutorial.index];
    let satisfied = false;
    try {
      satisfied = candidate.check(facts) === true;
    } catch {
      satisfied = false;
    }
    if (!satisfied) break;
    tutorial.completed.push(candidate.id);
    tutorial.lastEvidence = candidate.evidence;
    advanced = candidate;
    tutorial.index += 1;
    // The opening lesson is about looking, not doing; never chain past
    // the forecast lesson in one frame or the guide outruns the player.
    if (candidate.id === 'read-forecast') break;
  }
  return advanced;
}

export function tutorialProgress(tutorial) {
  return {
    done: tutorial.completed.length,
    total: LESSONS.length,
    finished: tutorial.index >= LESSONS.length,
    fraction: LESSONS.length === 0 ? 1 : tutorial.completed.length / LESSONS.length,
  };
}

export function lessonById(id) {
  return LESSONS.find((lesson) => lesson.id === id) ?? null;
}

// Banner drawn under the objective bar. Kept narrow and quiet: a lesson is
// a whisper from an older keeper, not a second objective competing for eyes.
export function drawTutorial(ctx, tutorial) {
  const lesson = currentLesson(tutorial);
  if (lesson === null) return;
  ctx.save();
  const x = 24;
  const y = 640;
  const w = 760;
  const h = 64;
  ctx.fillStyle = 'rgba(10, 18, 24, 0.88)';
  ctx.strokeStyle = 'rgba(255, 206, 126, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd98c';
  ctx.font = '700 15px Georgia, serif';
  const heading = `Guided crossing ${tutorial.index + 1}/${LESSONS.length} — ${lesson.title}`;
  ctx.fillText(heading, x + 16, y + 24);
  ctx.fillStyle = 'rgba(238, 243, 238, 0.9)';
  ctx.font = '14px Georgia, serif';
  const words = lesson.prompt.split(' ');
  let line = '';
  let lineY = y + 45;
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > w - 32 && line !== '') {
      ctx.fillText(line, x + 16, lineY);
      line = word;
      lineY += 17;
      if (lineY > y + h - 6) break;
    } else {
      line = trial;
    }
  }
  if (line !== '' && lineY <= y + h - 6) ctx.fillText(line, x + 16, lineY);
  ctx.restore();
}
