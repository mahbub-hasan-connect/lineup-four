// Short sounds made with the Web Audio API, so there are no audio files to download.

let context = null;
let muted = false;

export const setMuted = (value) => {
  muted = value;
};

function tone(frequency, { at = 0, length = 0.12, type = 'sine', volume = 0.2, slideTo } = {}) {
  const start = context.currentTime + at;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + length);
}

const melody = (notes, step, options) =>
  notes.forEach((note, i) => tone(note, { ...options, at: i * step }));

const SOUNDS = {
  drop: () => {
    tone(320, { length: 0.09, slideTo: 140, type: 'triangle', volume: 0.35 });
    tone(900, { length: 0.03, type: 'square', volume: 0.04 });
  },
  hint: () => melody([660, 880], 0.08, { length: 0.14, volume: 0.12 }),
  win: () => melody([523, 659, 784, 1047], 0.11, { length: 0.3, type: 'triangle', volume: 0.25 }),
  lose: () => melody([392, 330, 262], 0.16, { length: 0.34, type: 'triangle', volume: 0.22 }),
  draw: () => melody([440, 440], 0.18, { length: 0.2, type: 'triangle', volume: 0.2 }),
};

export function play(name) {
  if (muted) return;
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
    SOUNDS[name]();
  } catch {
    // No audio on this device: the game does not need it.
  }
}
