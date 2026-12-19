import type { SoundName } from "@/lib/audio/cues";

export interface AudioEngine {
  play(name: SoundName): void;
}

let ctx: AudioContext | null = null;

function context(): AudioContext | null {
  if (ctx) return ctx;
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();
  return ctx;
}

function tone(
  audio: AudioContext,
  frequency: number,
  offset: number,
  duration: number,
  volume: number,
) {
  const start = audio.currentTime + offset;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function sweep(audio: AudioContext, from: number, to: number, duration: number, volume: number) {
  const start = audio.currentTime + 0.004;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export const webAudioEngine: AudioEngine = {
  play(name) {
    const audio = context();
    if (!audio) return;
    if (audio.state === "suspended") void audio.resume();

    switch (name) {
      case "tap":
        tone(audio, 640, 0.004, 0.045, 0.03);
        break;
      case "open":
        tone(audio, 523, 0.004, 0.055, 0.022);
        tone(audio, 784, 0.05, 0.07, 0.027);
        break;
      case "close":
        tone(audio, 784, 0.004, 0.05, 0.022);
        tone(audio, 523, 0.045, 0.06, 0.019);
        break;
      case "external":
        tone(audio, 880, 0.004, 0.04, 0.022);
        tone(audio, 660, 0.04, 0.045, 0.018);
        break;
      case "jump":
        sweep(audio, 300, 620, 0.09, 0.024);
        break;
      case "score":
        tone(audio, 880, 0.004, 0.04, 0.02);
        tone(audio, 1320, 0.045, 0.05, 0.018);
        break;
      case "hit":
        sweep(audio, 220, 90, 0.18, 0.03);
        break;
      case "move":
        tone(audio, 520, 0.004, 0.025, 0.014);
        break;
      case "rotate":
        tone(audio, 760, 0.004, 0.035, 0.015);
        break;
      case "drop":
        sweep(audio, 260, 120, 0.07, 0.025);
        break;
      case "clear":
        tone(audio, 660, 0.004, 0.05, 0.018);
        tone(audio, 880, 0.045, 0.06, 0.018);
        tone(audio, 1320, 0.09, 0.08, 0.016);
        break;
      case "unlock":
        tone(audio, 523, 0.004, 0.09, 0.022);
        tone(audio, 659, 0.085, 0.09, 0.021);
        tone(audio, 784, 0.17, 0.1, 0.021);
        tone(audio, 1047, 0.26, 0.16, 0.022);
        break;
    }
  },
};
