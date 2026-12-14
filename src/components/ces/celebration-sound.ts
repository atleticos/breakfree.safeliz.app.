let audio: AudioContext | undefined;
let muted = false;
export function prepareCelebrationSound() {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume().catch(() => {});
  } catch { /* Audio may not be available on this device. */ }
}
export function setCelebrationMuted(value: boolean) { muted = value; }
export function playCelebrationSound(goal: boolean) {
  if (muted) return;
  prepareCelebrationSound();
  const context = audio;
  if (!context || context.state !== 'running') return;
  const start = context.currentTime;
  const notes = goal ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 880];
  notes.forEach((frequency, index) => {
    const oscillator = context.createOscillator(); const gain = context.createGain();
    oscillator.type = 'triangle'; oscillator.frequency.value = frequency;
    const at = start + index * (goal ? .13 : .09);
    gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(goal ? .11 : .06, at + .015);
    gain.gain.exponentialRampToValueAtTime(.001, at + .28);
    oscillator.connect(gain); gain.connect(context.destination); oscillator.start(at); oscillator.stop(at + .3);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  });
}export function playSwipeSound() {
  if (muted) return;
  prepareCelebrationSound();
  const context = audio;
  if (!context || context.state !== 'running') return;
  const at = context.currentTime;
  ([[587.33, 0], [880, .06]] as const).forEach(([frequency, delay]) => {
    const oscillator = context.createOscillator(); const gain = context.createGain();
    oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(frequency * .92, at + delay);
    oscillator.frequency.exponentialRampToValueAtTime(frequency, at + delay + .05);
    gain.gain.setValueAtTime(0, at + delay); gain.gain.linearRampToValueAtTime(.05, at + delay + .012);
    gain.gain.exponentialRampToValueAtTime(.001, at + delay + .22);
    oscillator.connect(gain); gain.connect(context.destination); oscillator.start(at + delay); oscillator.stop(at + delay + .25);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  });
}

function tone(frequency: number, peak: number, length: number, type: OscillatorType = 'sine', delay = 0) {
  if (muted) return;
  prepareCelebrationSound();
  const context = audio;
  if (!context || context.state !== 'running') return;
  const at = context.currentTime + delay;
  const oscillator = context.createOscillator(); const gain = context.createGain();
  oscillator.type = type; oscillator.frequency.setValueAtTime(frequency * 1.25, at);
  oscillator.frequency.exponentialRampToValueAtTime(frequency, at + Math.min(.04, length / 2));
  gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(peak, at + .006);
  gain.gain.exponentialRampToValueAtTime(.0008, at + length);
  oscillator.connect(gain); gain.connect(context.destination); oscillator.start(at); oscillator.stop(at + length + .02);
  oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
}
/** Soft, short "pop" for every button press. */
export function playTapSound() { tone(1320, .035, .07); tone(1980, .012, .05, 'sine', .012); }
/** Countdown beep for the last seconds of a set or rest; the final one is longer and higher. */
export function playCountdownBeep(final: boolean) { if (final) { tone(1046.5, .16, .35, 'triangle'); tone(1568, .08, .3, 'sine', .05); } else tone(880, .12, .14, 'triangle'); }
