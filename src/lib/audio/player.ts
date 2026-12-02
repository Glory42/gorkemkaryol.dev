import { isUiCue, type SoundName } from "@/lib/audio/cues";
import { webAudioEngine, type AudioEngine } from "@/lib/audio/engine";

const UI_COOLDOWN_MS = 25;

export function createSoundPlayer(
  engine: AudioEngine,
  options: { now?: () => number } = {},
): (name: SoundName) => void {
  const now = options.now ?? (() => performance.now());
  let lastUiAt = -Infinity;

  return (name) => {
    if (isUiCue(name)) {
      const at = now();
      if (at - lastUiAt < UI_COOLDOWN_MS) return;
      lastUiAt = at;
    }
    engine.play(name);
  };
}

export const playSound = createSoundPlayer(webAudioEngine);
