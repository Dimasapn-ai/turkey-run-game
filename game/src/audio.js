// Gobble Run sound: tiny WebAudio chirps made in code, no audio files.
// A gobble when Tilly jumps, a squawk when she is hurt, a cheerful arpeggio
// when she reaches the freedom gate, and a low thud when she is caught.
export function createSoundBank() {
  let context = null;

  function ensureContext() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      context = new AudioCtor();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freqStart, freqEnd, duration, type, volume, delay = 0) {
    const ctx = ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  return {
    unlock() { ensureContext(); },
    gobble() { tone(620, 240, 0.14, 'square', 0.06); tone(880, 300, 0.1, 'square', 0.04, 0.05); },
    corn() { tone(980, 1320, 0.09, 'sine', 0.07); },
    squawk() { tone(340, 90, 0.28, 'sawtooth', 0.09); },
    nearMiss() { tone(1200, 1600, 0.07, 'triangle', 0.05); },
    caught() { tone(220, 55, 0.6, 'sawtooth', 0.1); tone(160, 40, 0.7, 'triangle', 0.08, 0.1); },
    escaped() {
      tone(523, 523, 0.12, 'triangle', 0.08);
      tone(659, 659, 0.12, 'triangle', 0.08, 0.12);
      tone(784, 784, 0.12, 'triangle', 0.08, 0.24);
      tone(1046, 1046, 0.3, 'triangle', 0.09, 0.36);
    },
  };
}
