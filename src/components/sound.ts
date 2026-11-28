/**
 * Small synthesized sounds (no audio files): a tick as each word passes, a chime when the reel lands, a soft tap
 * for buttons. Browsers only allow audio after a tap, so the audio engine starts on the first sound that a tap causes.
 */
const KEY = "sd-sound";
let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let muted = false;

export function soundMuted() {
  try { muted = localStorage.getItem(KEY) === "off"; } catch { /* private mode */ }
  return muted;
}
export function setSoundMuted(m: boolean) {
  muted = m;
  try { localStorage.setItem(KEY, m ? "off" : "on"); } catch { /* private mode */ }
}

function audio() {
  if (muted || typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

/** One note: `type` wave at `freq`, fading from `gain` to silence over `dur` seconds, starting `at` seconds from now. */
function note(type: OscillatorType, freq: number, gain: number, dur: number, at = 0, slideTo?: number) {
  // Sound is decoration: if the browser refuses audio for any reason, carry on silently.
  try { play(type, freq, gain, dur, at, slideTo); } catch { /* no audio here */ }
}
function play(type: OscillatorType, freq: number, gain: number, dur: number, at: number, slideTo?: number) {
  const ac = audio();
  if (!ac || !out) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** A reel tick. `p` runs 0 to 1 through the spin; the pitch drops a little as the reel slows. */
export function tick(p: number) {
  note("triangle", 1500 - p * 450 + Math.random() * 60, 0.09, 0.04);
  note("sine", 300, 0.06, 0.03);
}
/** The landing chime: a short rising major chord. */
export function chime() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    note("sine", f, 0.16, 0.9, i * 0.07);
    note("triangle", f * 2, 0.03, 0.5, i * 0.07);
  });
  note("sine", 130.81, 0.2, 0.5);
}
/** A soft button tap. */
export function tap() {
  note("sine", 240, 0.16, 0.07, 0, 150);
}
/** The spin starting: a quick rising sweep. */
export function whoosh() {
  note("sine", 180, 0.14, 0.28, 0, 520);
}
/** A short buzz on phones that support it (Android); follows the mute switch. */
export function buzz() {
  if (muted) return;
  try { navigator.vibrate?.([14, 40, 26]); } catch { /* not supported */ }
}
