// Tiny WebAudio synth: move ticks, bow shots, hits, miss whooshes, heal chimes, guard
// thumps, push sweeps, death falls and the victory arpeggio. No audio files, no network.
// The context is created lazily on the first play, so autoplay policies never throw.

export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (typeof window === 'undefined') return null;
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (Ctor === undefined) return null;
    if (context === null) {
      try {
        context = new Ctor();
        master = context.createGain();
        master.gain.value = 0.22;
        master.connect(context.destination);
      } catch {
        context = null;
        master = null;
        return null;
      }
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function tone(frequency, duration, type = 'sine', volume = 0.25, delay = 0, slideTo = null) {
    const ctx = ensure();
    if (ctx === null || master === null) return;
    const start = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(Math.max(30, frequency), start);
    if (slideTo !== null) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + Math.min(0.02, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
  }

  function noise(duration, volume = 0.16, filterFrequency = 1200, delay = 0) {
    const ctx = ensure();
    if (ctx === null || master === null) return;
    const frames = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < frames; index += 1) {
      data[index] = (Math.random() * 2 - 1) * (1 - index / frames);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFrequency;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(ctx.currentTime + delay);
  }

  function play(name) {
    if (muted) return;
    switch (name) {
      case 'move':
        tone(330, 0.07, 'triangle', 0.12, 0, 250);
        break;
      case 'select':
        tone(520, 0.05, 'sine', 0.1);
        break;
      case 'turn':
        tone(392, 0.1, 'triangle', 0.12);
        tone(523, 0.12, 'triangle', 0.1, 0.08);
        break;
      case 'bow':
        noise(0.13, 0.14, 1800);
        tone(880, 0.16, 'triangle', 0.18, 0, 310);
        break;
      case 'hit':
        noise(0.1, 0.2, 700);
        tone(130, 0.13, 'square', 0.18, 0, 80);
        break;
      case 'crit':
        noise(0.14, 0.22, 1000);
        tone(180, 0.18, 'sawtooth', 0.2, 0, 70);
        tone(720, 0.12, 'triangle', 0.12, 0.03, 420);
        break;
      case 'miss':
        noise(0.18, 0.1, 2600);
        tone(600, 0.2, 'sine', 0.09, 0, 180);
        break;
      case 'heal':
        tone(523, 0.16, 'sine', 0.14);
        tone(659, 0.16, 'sine', 0.12, 0.09);
        tone(784, 0.24, 'sine', 0.12, 0.18);
        break;
      case 'guard':
        tone(180, 0.2, 'triangle', 0.16, 0, 130);
        noise(0.09, 0.08, 500);
        break;
      case 'push':
        tone(280, 0.28, 'sine', 0.15, 0, 760);
        noise(0.16, 0.08, 900);
        break;
      case 'death':
        tone(320, 0.34, 'triangle', 0.16, 0, 70);
        noise(0.22, 0.1, 600);
        break;
      case 'enemy':
        tone(150, 0.24, 'sawtooth', 0.11, 0, 120);
        break;
      case 'victory':
        [523, 659, 784, 1046].forEach((note, index) => tone(note, 0.34, 'triangle', 0.17, index * 0.11));
        break;
      case 'defeat':
        [392, 330, 262, 196].forEach((note, index) => tone(note, 0.4, 'sine', 0.14, index * 0.13));
        break;
      case 'ui':
        tone(660, 0.04, 'sine', 0.08);
        break;
      default:
        tone(440, 0.06, 'sine', 0.09);
    }
  }

  function toggleMute() {
    muted = !muted;
    if (master !== null) master.gain.value = muted ? 0 : 0.22;
    return muted;
  }

  return { play, toggleMute, isMuted: () => muted };
}
