// Generates an alarm beep sequence purely with the Web Audio API, so the app
// never depends on shipping/loading an external audio file.
// A repeating pair of urgent tones, similar to a classic kitchen-timer alarm.

let sharedCtx = null;

function getAudioContext() {
  if (!sharedCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    sharedCtx = new AudioCtx();
  }
  // Browsers suspend AudioContext until a user gesture; resume defensively.
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume();
  }
  return sharedCtx;
}

function beep(ctx, startTime, freq, duration, gainPeak = 0.18) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.02);
  gain.gain.linearRampToValueAtTime(0, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

// Plays a short alarm burst: three rising double-beeps. Returns nothing;
// fire-and-forget. Safe to call repeatedly (e.g. for a snooze loop).
export function playAlarmBurst() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const pattern = [0, 0.28, 0.56]; // beep start offsets
    pattern.forEach((offset) => {
      beep(ctx, now + offset, 880, 0.16);
      beep(ctx, now + offset + 0.18, 1108, 0.16);
    });
  } catch (err) {
    console.error('Unable to play alarm tone', err);
  }
}

// Plays a softer single chime, used for the "5 minutes left" pre-alert
// and for the focus-session-complete sound.
export function playChime() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    beep(ctx, now, 660, 0.22, 0.14);
    beep(ctx, now + 0.22, 990, 0.28, 0.14);
  } catch (err) {
    console.error('Unable to play chime', err);
  }
}

// Unlocks the AudioContext on first user interaction. Call this from any
// click handler early in the app's life (e.g. the first Start press).
export function primeAudio() {
  try {
    getAudioContext();
  } catch {
    /* no-op: best effort */
  }
}
