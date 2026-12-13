// Tales of the causeway: the short history the keepers tell about why four
// people with lanterns are holding a flooded road against the ash. Opened
// with L, browsed with arrow keys. None of it changes a rule; all of it
// explains why the rules feel the way they do — why light is a weapon, why
// the bell is feared, and why the shrine is worth a keeper's life.

export const TALES = [
  {
    id: 'first-lantern',
    title: 'The First Lantern',
    body: [
      'Before the causeway there was a ferry, and before the ferry a woman',
      'with a lantern who walked the shallows at dusk so carts could see',
      'where the stones were. She charged a penny, then a loaf, then',
      'nothing at all, because the road had started charging people itself.',
      'The keepers claim descent from her the way sailors claim descent',
      'from the weather: not literally, and completely.',
      'Every lantern post on the causeway is lit in her memory, which is',
      'why standing on one steadies a shot. The road remembers being seen.',
    ],
  },
  {
    id: 'year-of-ash',
    title: 'The Year of Ash',
    body: [
      'The ash did not arrive as an army. It arrived as weather: a grey',
      'season when the reeds whispered without wind and the shrine flame',
      'burned blue at the edges, as if something were breathing on it.',
      'First the wraiths, thin as rumours. Then the brutes, who had once',
      'been toll-keepers, or so the tollhouse ledger suggests in a hand',
      'that gets less steady toward the last page.',
      'The bell came last, and the keepers understood: the ash had brought',
      'its own lantern, and it rang instead of shining.',
    ],
  },
  {
    id: 'bram-shield',
    title: 'Why Bram\'s Shield Is Dented Inward',
    body: [
      'New keepers ask why the dents face Bram instead of the enemy.',
      'He tells them the shield was made from a tollhouse door, and doors',
      'are dented by knocking, and everything on the causeway knocks.',
      'The truth, which Sella tells when Bram is out of earshot, is that',
      'he once held the bridge centre for a whole night against things',
      'that hit the shield from inside the light, where they were solid,',
      'and the metal remembered every blow from the wrong side.',
      'He has never asked for a new shield. The dents are a map of the',
      'night the line held, and he navigates by it.',
    ],
  },
  {
    id: 'sella-aura',
    title: 'Sella and the Borrowed Light',
    body: [
      'Sella\'s lantern is not hers. It belonged to the ferrywoman, or to',
      'the shrine, or to a keeper whose name the ledger lost to water.',
      'What matters is the terms: the light works for whoever carries it',
      'toward someone else. Carried away from the fight, it dims to a',
      'candle. Carried into the reeds where Kit is bleeding, it flares.',
      'This is why her aura is a team decision and not a private weapon.',
      'The lantern has opinions, and its opinion is: stand where you help.',
    ],
  },
  {
    id: 'noor-tide',
    title: 'Noor\'s Bargain with the Tide',
    body: [
      'Noor grew up mending nets in a village the flood took politely,',
      'one street a year, until the village was a rumour with a jetty.',
      'She learned the tide the way other people learn a difficult relative:',
      'its moods, its debts, the exact hour it can be asked for a favour.',
      'Tide Push is not strength. It is timing. The water was already',
      'going that way; Noor merely introduces the wraith to the idea.',
      'She mends keepers the same way she mended nets: quickly, without',
      'ceremony, and with strong views about knots.',
    ],
  },
  {
    id: 'kit-reeds',
    title: 'Kit, Who Owes the Reeds Money',
    body: [
      'Kit arrived at the causeway owing money in three villages and',
      'apologising in a fourth. The reeds hid Kit from the first village,',
      'the second, and — Kit insists — a very determined goat.',
      'In return Kit keeps the reed beds trimmed, the paths through them',
      'secret, and the ash out of them when possible.',
      'The dash after a kill is not magic. It is a person who knows every',
      'dry stone in the shallows and has already decided where to land.',
    ],
  },
  {
    id: 'hollow-bell',
    title: 'What the Hollow Bell Was',
    body: [
      'It was the tollhouse bell, rung for carts, weddings, and the one',
      'winter the river froze hard enough to walk on.',
      'When the ash took the tollhouse it took the bell\'s voice first,',
      'because a voice that gathers people can be taught to gather wraiths.',
      'It rings now for the opposite of arrival. Every keeper who hears',
      'it knows the wraiths are listening too, and moving faster for it.',
      'Silencing it is not revenge. It is giving the road its voice back.',
    ],
  },
  {
    id: 'shrine-flame',
    title: 'The Shrine Flame and Its Terms',
    body: [
      'The ember shrine does not burn wood. It burns attention: a keeper',
      'standing beside it, meaning to be there, is fuel enough.',
      'That is why relighting ends a map. The flame, once truly lit, makes',
      'the whole causeway visible at once, and ash cannot hold a road',
      'that everyone can see.',
      'It is also why the shrine mends keepers who linger. Warmth is just',
      'attention with the temperature turned up.',
    ],
  },
  {
    id: 'keepers-ledger',
    title: 'The Keepers\' Ledger',
    body: [
      'Every crossing is written down: rounds, losses, accuracy, who',
      'pushed what into which water. New keepers think this is vanity.',
      'Older keepers know it is reconnaissance. The ash reads no ledger,',
      'but the next four people on this road will, in the rain, at dusk,',
      'with something whispering in the reeds.',
      'Honours are just the ledger\'s way of underlining. First Crossing.',
      'Bell Silencer. No One Left in the Dark. The underlining is for',
      'whoever comes next, so they know it can be done, because it was.',
    ],
  },
  {
    id: 'far-shore',
    title: 'The Far Shore',
    body: [
      'Nobody agrees what is on the far shore. A village, a harbour, a',
      'road that stays dry, a place where lanterns are decoration.',
      'The keepers have stopped asking. The causeway is the job: four',
      'people, one light, and a flooded road that other people need.',
      'On the last map, when the shrine takes the flame, the far shore',
      'is briefly visible — and it looks, Sella says, like somewhere',
      'worth crossing to. Bram says it looks like more road.',
      'Both of them are smiling when they say it. That is the whole tale.',
    ],
  },
];

export function taleById(id) {
  return TALES.find((tale) => tale.id === id) ?? null;
}

export function moveTaleSelection(index, delta) {
  const next = index + delta;
  if (next < 0) return TALES.length - 1;
  if (next >= TALES.length) return 0;
  return next;
}

// Overlay: tale list on the left, the selected tale on the right. Arrow
// keys browse, L or Esc closes. Set like a page from the ledger itself.
export function drawLore(ctx, selectedIndex) {
  const clamped = Math.max(0, Math.min(TALES.length - 1, selectedIndex));
  const tale = TALES[clamped];
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 14, 0.82)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 110;
  const y = 64;
  const w = 1060;
  const h = 592;
  ctx.fillStyle = '#141a16';
  ctx.strokeStyle = 'rgba(255, 206, 126, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd98c';
  ctx.font = '700 28px Georgia, serif';
  ctx.fillText('Tales of the Causeway', x + 30, y + 50);
  let listY = y + 104;
  TALES.forEach((entry, index) => {
    const selected = index === clamped;
    if (selected) {
      ctx.fillStyle = 'rgba(255, 206, 126, 0.15)';
      ctx.beginPath();
      ctx.roundRect(x + 20, listY - 17, 300, 24, 6);
      ctx.fill();
    }
    ctx.fillStyle = selected ? '#ffe9bd' : 'rgba(238, 243, 238, 0.8)';
    ctx.font = selected ? '700 14px Georgia, serif' : '14px Georgia, serif';
    ctx.fillText(entry.title, x + 30, listY);
    listY += 27;
  });
  const bodyX = x + 364;
  let bodyY = y + 110;
  ctx.fillStyle = '#ffe9bd';
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText(tale.title, bodyX, bodyY);
  bodyY += 40;
  ctx.fillStyle = 'rgba(238, 243, 238, 0.92)';
  ctx.font = '16px Georgia, serif';
  for (const line of tale.body) {
    ctx.fillText(line, bodyX, bodyY);
    bodyY += 25;
  }
  ctx.fillStyle = 'rgba(238, 243, 238, 0.55)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`${clamped + 1} / ${TALES.length} — arrows browse, L or Esc closes`, x + 30, y + h - 22);
  ctx.restore();
}
