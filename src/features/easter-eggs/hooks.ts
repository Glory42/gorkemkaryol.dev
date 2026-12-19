import { useEffect, useState, useSyncExternalStore } from "react";
import {
  isEggEnabled,
  isLateNightInIstanbul,
  subscribeEggs,
  type EggFlag,
} from "@/lib/easter-eggs";

export function useEggFlag(flag: EggFlag): boolean {
  return useSyncExternalStore(
    subscribeEggs,
    () => isEggEnabled(flag),
    () => false,
  );
}

export function useLateNightIstanbul(): boolean {
  const [late, setLate] = useState(false);

  useEffect(() => {
    const update = () => setLate(isLateNightInIstanbul());
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return late;
}
