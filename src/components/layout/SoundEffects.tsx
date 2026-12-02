import { useEffect } from "react";
import { cueForTarget, describeTarget } from "@/lib/audio/target";
import { playSound } from "@/lib/sound";

export function SoundEffects() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = describeTarget(event.target);
      if (!target) return;
      const cue = cueForTarget(target, location.origin);
      if (cue) playSound(cue);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
