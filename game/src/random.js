// A small seeded random number generator (mulberry32): the same seed gives the same game,
// which is what makes the screenshot scenes and the balance sim repeatable. Rules always
// draw from one stream in a fixed order, so replaying a seed replays every roll.

export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A whole number in [min, max], inclusive, from a seeded random function. */
export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

/** True with `percent` chance in 0..100. */
export function chance(random, percent) {
  return random() * 100 < percent;
}

/** One element of `list`, deterministically. */
export function pick(random, list) {
  return list[Math.min(list.length - 1, Math.floor(random() * list.length))];
}

/** A fresh stream derived from a seed and two map/game numbers, so trials never share rolls. */
export function mixSeed(seed, a = 0, b = 0) {
  return (Math.imul(seed | 0, 0x9e3779b1) ^ Math.imul(a | 0, 0x85ebca6b) ^ Math.imul(b | 0, 0xc2b2ae35)) | 0;
}
