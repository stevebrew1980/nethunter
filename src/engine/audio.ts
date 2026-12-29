let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
      const p = audioCtx.resume();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function playTone(
  freq: number,
  durationMs: number,
  type: OscillatorType = 'square',
  gainPeak = 0.035,
  enabled = true
) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  } catch {
    // Ignore hardware audio limits on older Android WebViews
  }
}

export function playSound(
  kind: 'key' | 'ok' | 'error' | 'root' | 'objective' | 'victory',
  enabled = true
) {
  if (!enabled) return;
  switch (kind) {
    case 'key': {
      const jitter = 0.94 + Math.random() * 0.12;
      playTone(620 * jitter, 22, 'triangle', 0.014, true);
      break;
    }
    case 'ok':
      playTone(540, 48, 'sine', 0.025, true);
      break;
    case 'error':
      playTone(170, 120, 'sawtooth', 0.028, true);
      break;
    case 'root':
      playTone(220, 90, 'sawtooth', 0.022, true);
      setTimeout(() => playTone(330, 110, 'triangle', 0.024, true), 70);
      setTimeout(() => playTone(440, 150, 'sine', 0.026, true), 140);
      break;
    case 'objective':
      playTone(660, 80, 'sine', 0.03, true);
      setTimeout(() => playTone(880, 120, 'sine', 0.03, true), 80);
      break;
    case 'victory':
      playTone(523.25, 110, 'triangle', 0.035, true);
      setTimeout(() => playTone(659.25, 110, 'triangle', 0.035, true), 100);
      setTimeout(() => playTone(783.99, 130, 'triangle', 0.035, true), 200);
      setTimeout(() => playTone(1046.5, 240, 'sine', 0.04, true), 310);
      break;
  }
}
