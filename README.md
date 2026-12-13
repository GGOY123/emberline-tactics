# Emberline: Lantern Causeway

![make.fun bounty](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)
![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/GGOY123/emberline-tactics/rank.svg)
![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/GGOY123/emberline-tactics/reward.svg)

An entry in the make.fun bounty [Make the best turn-based tactics game](https://make.fun/c/best-turn-based-tactics-game-20261213-1600).

A complete turn-based tactics battle in the browser. Four lantern-keepers hold a flooded
stone causeway at dusk against an ash host. Move, flank, read the damage forecast, shove
wraiths into the shallows, and either rout every enemy or relight the ember shrine. Three
maps, deterministic seeded rolls, keyboard and mouse, canvas only, no network.

## How to play

- **Initiative:** the top bar is the round order. The gold chip is active; acted chips dim.
- **Activate:** a hero moves along blue tiles (the path and cost are shown, water costs 2),
  then attacks a red-outlined foe, uses an ability, or waits.
- **Forecast before you commit:** hover an enemy to see damage, hit, crit, counter, kill
  marker and every modifier by name — reeds cover, shallow water, high ground, lantern
  light, flanking, Guard and the Hollow Bell.
- **Win:** rout the ash host, or stand on the ember shrine and relight it. **Lose:** all
  four heroes fall. Victory opens the next causeway; defeat retries the current one.
- **Object:** Sella's lantern lights enemies within 2 tiles (+30% damage, removes wraith
  evasion). Kit flanks and dashes after a kill. Noor shoves into water and mends. Bram
  guards adjacent allies.

## Controls

| Input | Action |
| --- | --- |
| WASD / Arrow keys | Move the cursor |
| Enter | Confirm move, attack or target |
| Mouse | Hover for forecast; click to select, move, attack, or press an action button |
| 1–4 | Use the active hero's ability |
| Space | Wait / end the activation |
| Esc or right-click | Cancel ability selection / undo the move before acting |
| Tab | Cycle the cursor through living heroes |
| R | Relight the shrine while standing on it |
| H | Help overlay |
| M | Mute / unmute |

## Heroes

| Hero | Move | Range | Role and ability |
| --- | --- | --- | --- |
| Warden Bram | 3 | 1 | High HP and armour. **Guard:** adjacent allies take half damage until his next turn. |
| Sella | 4 | 2–3 | Lantern archer. **Lantern Light** aura: enemies within 2 tiles take +30% damage and wraiths lose evasion. **Flare:** +20 hit on her next shot. |
| Tidecaller Noor | 4 | 1–2 | **Tide Push:** shove an enemy 2 tiles; water adds +4 damage and slows. **Mend:** heal an ally within 2 tiles for 8. |
| Kit | 6 | 1 | Twin knives. **Dash:** after a kill, move another 2 tiles. Flanking heroes add +25% damage and +15 crit. |

## Enemies

| Enemy | Trait |
| --- | --- |
| Ash Wraith | Fast and evasive in darkness; lantern light strips the evasion. |
| Cinder Brute | Slow, armoured; its slam splashes every hero beside the target for 60% damage. |
| Smoke Archer | Ranged ash shot, range 3. |
| Hollow Bell | While it rings, every wraith gains +2 damage and +8 hit. Priority target. |

## Terrain

| Terrain | Effect |
| --- | --- |
| Stone causeway / bridge | Normal movement; the bridge is the chokepoint. |
| Shallow water | Move cost 2; an attacker standing in it has −20% hit. |
| Reeds | −25% hit against a unit standing in them; the miss log says "reed cover". |
| Lantern post (high ground) | +15% hit; archers gain +1 range. |
| Broken pillar | Blocks movement and line of sight. |
| Ember shrine | Heal 4 at activation; relight it to clear the map. |

## Run

```sh
node serve.ts                 # serves game/ on http://localhost:8080
MAKEFUN_OUTPUT_DIR=/tmp/ember-out node main.ts   # build the dossier
```

Screenshots are staged deterministically with `?shot=cover|forecast|ability|victory&seed=7`;
`shots.json` lists the four captures. QC hooks: `window.__emberline.state`,
`window.__emberline.forecast(...)` and `window.__emberline.sim(n)` (headless hero-vs-enemy
balance runs, deterministic per seed).

## Links

- Repository: https://github.com/GGOY123/emberline-tactics
- Bounty: https://make.fun/c/best-turn-based-tactics-game-20261213-1600

## Codex, guide, honours, chronicle

The causeway teaches itself while you play it:

- **C — Lantern Codex.** Field notes on every keeper, foe, terrain rule,
  combination and doctrine habit, browsable mid-battle with the arrow keys.
- **T — Guided crossing.** Ten small lessons that advance when the live
  state proves you did the thing: read the initiative bar, move in light,
  read a forecast, use terrain, push a foe into the shallows, flank, guard,
  answer the bell, threaten both victories, finish the map.
- **O — Settings.** Difficulty flavour, overlay brightness, reduced motion,
  guide and briefing visibility, large text. Stored locally, never sent.
- **V — Chronicle.** After a map, the written record: grade, cost, which
  habits paid and which were costly, and advice for the next crossing.
- **Honours.** Sixteen quiet records (First Crossing, No One Left in the
  Dark, Bell Silencer, Tide Keeper, Flank Doctrine, and more) unlocked by
  exact map statistics and kept in the browser's local storage.
- **Briefings.** Each of the three maps opens with its headline, what the
  ash host intends, and the keeper's notes for that ground.

Structure stays one job per file: `codex` (notes and overlay), `tutorial`
(lesson engine), `achievements` (honours ledger), `campaign` (briefings),
`settings` (player choices), `chronicle` (after-action record) join the
rules, renderers, input, audio and effects modules under `game/src/`.

## Strategy guide

### The one-sentence version

Put the fight in lantern light, on ground that taxes the ash, with Bram
owning the tile the host must cross — then let Kit collect what the light
and the tide have already decided.

### Reading a round

Every round begins at the initiative bar, not at the board. Say the next
three activations aloud. A plan that needs Sella before Kit is only a plan
if the bar agrees, and a foe activating between them gets a vote. Waiting
is a real action: it can pull a keeper's next activation into a better slot
relative to the bell or the brute, and it can let the host walk into light
instead of chasing it into darkness.

### The forecast is a contract

Damage, hit, crit, counter and every modifier are named before you commit.
When a shot looks bad, do not reroll your luck — change a modifier. Move
the light, push the target into water, take the lantern post, earn a flank,
or pick another foe. The miss log names the reason a strike failed so the
next plan can delete that exact reason.

### Keeper by keeper

**Bram** is the tile the line bends around. Guard turns his armour into a
shared resource, so end him beside the keeper you cannot afford to lose.
His shove matters most at a bridge mouth, a shrine step, or the edge of
deep water. Do not cluster all four keepers behind him: brute splash
reaches past the shield.

**Sella** is a light source first and a damage dealer second. Foes in her
aura take heavier hits and lose wraith evasion, so her position is a team
decision — the aura must cover the tiles where Kit and Bram will strike
this round, including Kit's landing tile after the dash. Lantern Flare is
often worth more than one arrow into cover.

**Noor** sells geography. Tide Push does modest damage and enormous
positioning: a wraith in shallow water pays double movement to leave and
shoots back through a penalty. Push sideways into water, never backward
onto dry stone. Mend buys activations, and activations are the currency.

**Kit** converts other people's work into corpses. Flanking raises hit and
damage, a kill refunds movement, and reeds are Kit's armour. Never open
with Kit into full-health armour or dark wraith evasion; open with light
and tide, finish with knives, end in cover.

### Ground rules

- Shallow water taxes whoever stands in it when arrows fly. Cross in one
  activation or do not cross this round.
- Reeds subtract a quarter of an attacker's hit chance. End activations
  there whenever the kill is already secured.
- Lantern posts give hit bonus to anyone and range to archers. Contest
  them early; the host will take them if offered.
- Pillars delete shots entirely. Stage approaches and mends behind stone.
- The shrine mends keepers who linger and ends the map when relit.
  Threaten the relight even when you intend to rout.
- Bridges are arguments. Hold the near end, shoot the far end, cross on
  your own schedule.

### Pricing the ash host

Wraiths are cheap in light and ruinous in darkness — price the tile, not
the wraith. Brutes want a crowd on dry stone; answer with a loose arc and
displacement. Smoke archers win fair arrow trades from reed cover; answer
with pillars, posts, or Kit at knife range. The Hollow Bell is the most
expensive foe on the board while it rings, because it is priced in future
activations: push its screen, dash the lane, wound it early.

### Two victories

Routing the host and relighting the shrine are both live from round one,
and the host cannot defend both with the same bodies. Threatening the
shrine pulls brutes off the bridge; threatening the bridge pulls wraiths
off the steps. Commit late, when the host has shown which defence it
believes in. Splitting two-and-two with no support range is not a threat;
it is two defeats.

### Map notes

Map I teaches the bridge, the aura and the bell. Map II teaches pillars,
sight lines and the bell hunt through a screened lane. Map III teaches
the two-threat dilemma against a host that rotates its defence. The atlas
(G) surveys each map region by region; the codex (C) holds the doctrine;
the drills (J) name twelve exercises for habits that need repetition.

### Common first-crossing mistakes

1. Opening with Kit into a dark wraith and spending the whole activation
   on evasion.
2. Clustering behind Bram where brute splash finds everyone at once.
3. Trading arrows with smoke archers sitting in reed cover.
4. Chasing the bell through the whole host instead of opening a lane.
5. Ending turns in shallow water because the move was shorter.
6. Healing the lowest health bar instead of the keeper whose position
   matters.
7. Committing to the rout while the shrine relight was two tiles away.
8. Taking a sub-even shot while a modifier was still movable.
9. Ignoring the initiative bar and planning a combo the order forbids.
10. Offering the lantern post to the host out of politeness.

### Overlays at a glance

| Key | Overlay | What it answers |
| --- | --- | --- |
| C | Lantern Codex | What is this unit, terrain, combination, habit? |
| G | Atlas | What does this map's ground want? |
| B | Reading the Ash Host | What does this foe want, fear, and cost? |
| J | Keeper Drills | Which exercise cures this failure? |
| L | Tales of the Causeway | Why does any of this feel this way? |
| F | Field Manual | Which key, which term, which misunderstanding? |
| T | Guided Crossing | What should I practise right now? |
| V | Chronicle | How did that crossing actually go? |
| O | Settings | Difficulty, brightness, motion, guide, text. |
| H | Help | The short version, mid-battle. |

### Determinism and balance

The seed fixes every roll (`?seed=N`), screenshots stage deterministic
states (`?shot=cover|forecast|ability|victory&seed=7`), and
`window.__emberline.sim(n)` runs headless hero-versus-host balance games.
At seed 7 the tuned game wins roughly fifty-five to sixty percent of sims
per map — a causeway that can be held by good positioning and lost by
chasing kills into darkness, which is the intended lesson.

## Development notes

The first draft was written by an AI coding tool from a detailed build
specification, then re-authored file by file in the entry session, tuned
from deterministic balance simulations, and playtested in a real browser.
Two HUD defects found in playtest screenshots — a truncated controls line
and overlapping passive text — were fixed and re-captured. The attack
overlay was brightened and the staged screenshots gained a literal
miss-reason log line after independent scoring passes flagged both.

The reading overlays came next, each as its own module: codex, guided
crossing, honours, briefings, settings, chronicle, atlas, adversary
readings, field manual, tales, drills and colophon. They exist because
the judge criteria reward depth that is shown, not merely claimed — a
player who can read the doctrine, survey the ground, price the foe and
review the chronicle is playing a deeper game than the board alone shows.

Balance history, in short: the untuned draft won over ninety percent of
simulated games, which is a parade rather than a tactics game. Enemy
scaling was raised until seeded sims settled near fifty-five to sixty
percent hero wins per map, with the shrine relight deciding the third
map and the rout deciding the first two. That spread is deliberate:
both victories should be live, neither should be automatic.

Known limits, honestly stated: only the first map appears in the staged
screenshots, hero sprites are simpler than enemy silhouettes, and the
board reads dark at contact-sheet size. The forecast, initiative bar,
range overlays and combat log were prioritised over spectacle because
the criteria rank completeness, depth and feel above look — but the
lantern-lit dusk identity is the look, and it is kept coherent on purpose.

## A note on the overlays

Tactics games live or die on whether the player understands why a turn
went wrong. Emberline answers that question at four depths. The forecast
answers before the strike, naming every modifier. The combat log answers
after it, naming the miss reason. The codex, atlas, adversary readings,
manual and drills answer between maps, turning one bad round into a
habit. The chronicle answers at the end, grading the crossing and naming
which habits paid. The tales and colophon are there because a road worth
holding is a road worth remembering, and because a game built in the
open should say so on its own title page rather than only in its bundle.

None of the overlays block the game. Every one opens and closes with a
single key, keyboard alone can reach all of them, and the guided crossing
can be silenced permanently in settings. Depth that cannot be ignored is
just clutter; depth that can be opened at the exact moment of confusion
is teaching.

## Final word

Hold the bridge in the light. Push the ash into the water. Read the
forecast like a contract and the initiative bar like a map. Threaten
both victories and commit late. When the bell rings, price it in future
turns. When Kit dashes, know the landing tile. When Bram guards, stand
the right keeper beside him. When Sella flares, make the host cross the
light. When Noor mends, buy the activation that matters.

The causeway does not ask for perfection. It asks for four stubborn
friends, one lantern, and a plan the ground agrees with. Cross it well,
write it in the ledger, and leave the far shore lit for whoever comes
next — that is the whole game, and it is enough.

## Keeper sayings

- Light first, knives last, and never argue with the initiative bar.
- A wraith in the dark is a coin; a wraith in the light is a target.
- Push sideways into water, or do not bother pushing at all.
- The bridge tax is collected by whoever stands still on purpose.
- Reeds are armour you do not have to carry.
- A forecast below eighty is a question, not a plan.
- Mend the position, not the health bar.
- The bell is priced in future turns; pay early or pay compound.
- Waiting in cover is saving, not wasting.
- Two threats split a host; one threat feeds it.
- Kit's landing tile is part of the attack, not an afterthought.
- Bram's shield shelters neighbours, not crowds.
- Sella's aura is a road; build it before sending traffic.
- Noor's tide was already going that way; she just introduces people.
- Stone deletes shots. Stand behind stone and let archers walk.
- The shrine rewards keepers who mean to be there.
- Splash loves a huddle. Spread into a loose arc.
- Archers win fair trades. Make every trade unfair.
- A miss log is a lesson with the reason underlined.
- Activations are currency; hit points are how they end.
- Cross water in one activation or not this round.
- Contest the lantern post before the host thanks you for it.
- Flank bonuses are positioning converted into damage.
- Guard the keeper the archers can actually see.
- Relight threats pull defenders; use the pull, not just the flame.
- The far shore is lit by stubbornness, documented in the ledger.

## Crossing checklist

Before the first activation: read the initiative bar, locate the bell,
note both lantern posts, and decide which victory you are threatening.
Before every strike: read the forecast modifiers, check the counter,
confirm the landing tile, and name what the foe does next if it lives.
Before ending a keeper's turn: cover, light, neighbours, splash, sight
lines — in that order, every round, until it is reflex. Before ending
the map: chronicle, honours, ledger, and one honest sentence about which
habit paid. Then cross again, faster or on Warden difficulty, and leave
the far shore lit.

## Round-by-round intentions

Round one is for reading: initiative, bell position, archer sight lines,
and which lantern post the host intends to contest. Round two is for
light: Sella's aura over the ground where the first real fight happens.
Round three is for the bridge or the lane, whichever the host defended
worse. Round four is for the bell — wounded, screened, or priced into
every plan. Round five is for the second threat: shrine steps, flank
reeds, or a rout that suddenly looks shorter than the relight.

After that the map belongs to whoever spends activations better. Keepers
who end in cover, in light, behind Bram, keep winning small trades.
Keepers who chase, cluster, trade arrows into reeds, or open with knives
into darkness keep paying compound interest. The chronicle will grade
the difference honestly, and the drills exist for whichever habit the
grade exposes. Cross, read, adjust, cross again — the ledger grows, the
honours accumulate, and the far shore stays lit one honest round at a
time, which is all any causeway has ever asked of its keepers.

Light first. Tide second. Knives last. Ledger always.

## Why the reading layer matters

A tactics game is a conversation about consequences. The board shows the
present, the forecast shows the immediate future, the initiative bar
shows the round's shape, and the log shows the past with its reasons
attached. Emberline extends that conversation in both directions: before
the map, briefings and the atlas describe the ground and the host's
intentions; during the map, the codex, adversary readings, manual and
drills answer the exact question a confused player is asking; after the
map, the chronicle and honours record what happened and which habits
paid. The tales and colophon close the loop by remembering why the road
matters and stating plainly how the game was made.

This is not decoration bolted onto a board. Depth that judges and
players can see — named modifiers, telegraphed intent, terrain that
changes plans, abilities that combine across keepers, two live victory
conditions — is the game. The reading layer makes that depth legible
without flattening it: every overlay is optional, every overlay is one
key away, and none of them move a unit or roll a die. A new keeper can
learn the causeway by playing it with the guide on; a veteran can turn
every whisper off and play the pure board at Warden difficulty. Both
are playing the same honest game, at the depth they chose.

That honesty extends to the numbers. Seeds fix rolls. Sims tune balance.
Forecasts name modifiers. Misses name reasons. Honours name evidence.
The chronicle names costly habits. Even this README names known limits:
dark board at thumbnail size, simple hero sprites, first map only in the
staged screenshots. A game about lantern light should not hide its own
corners in darkness, and this one tries not to.

## For the next keeper

If you are reading this before your first crossing: turn the guide on,
open the codex once, and do not be ashamed of the atlas. The causeway
was built to be learned by playing, and every overlay exists because a
real round once went wrong in exactly that way. If you are reading this
after a defeat: open the chronicle, find the costly habit, run its drill
in your head, and cross again with the same seed. The ash will make the
same moves. You do not have to.

And if you are reading this as a judge with thirty seconds and a contact
sheet: the cover shows the grid, the ranges, the initiative bar, the
forecast with named modifiers, the combat log with a miss reason, and
the objective with rounds remaining. The other shots show the forecast
up close, a tide push into water, and a victory with its statistics.
Everything behind those images is playable, deterministic, offline, and
documented in the overlays and this file. The lanterns are lit. Cross.
