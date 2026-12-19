export const KONAMI_SEQUENCE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
] as const;

export interface KonamiDetector {
  push(key: string): boolean;
  reset(): void;
}

export function createKonamiDetector(onUnlock: () => void): KonamiDetector {
  let index = 0;

  return {
    push(key) {
      const normalized = key.length === 1 ? key.toLowerCase() : key;
      if (normalized === KONAMI_SEQUENCE[index]) {
        index += 1;
        if (index === KONAMI_SEQUENCE.length) {
          index = 0;
          onUnlock();
          return true;
        }
      } else {
        index = normalized === KONAMI_SEQUENCE[0] ? 1 : 0;
      }
      return false;
    },
    reset() {
      index = 0;
    },
  };
}

export type EggFlag = "cat-mode" | "lost-packet";

const STORAGE_KEYS: Record<EggFlag, string> = {
  "cat-mode": "portfolio:egg:cat-mode",
  "lost-packet": "portfolio:egg:lost-packet",
};

const CHANGE_EVENT = "portfolio:egg-change";
const memory = new Map<EggFlag, boolean>();

export const CAT_ICON = "/brand/favicon-cat.png";
export const LOST_PACKET_UNLOCK_SCORE = 404;
export const MATRIX_EVENT = "portfolio:egg-matrix";

export function isEggEnabled(flag: EggFlag): boolean {
  if (typeof window === "undefined") return false;
  if (memory.has(flag)) return memory.get(flag) ?? false;
  try {
    return window.localStorage.getItem(STORAGE_KEYS[flag]) === "1";
  } catch {
    return false;
  }
}

export function setEggEnabled(flag: EggFlag, enabled: boolean): void {
  if (typeof window === "undefined") return;
  if (isEggEnabled(flag) === enabled) return;
  memory.set(flag, enabled);
  try {
    if (enabled) window.localStorage.setItem(STORAGE_KEYS[flag], "1");
    else window.localStorage.removeItem(STORAGE_KEYS[flag]);
  } catch {
    // Storage disabled: the flag still lives for this page view.
  }
  window.dispatchEvent(
    new CustomEvent<{ flag: EggFlag; enabled: boolean }>(CHANGE_EVENT, {
      detail: { flag, enabled },
    }),
  );
}

export function subscribeEggs(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || Object.values(STORAGE_KEYS).includes(event.key)) {
      memory.clear();
      listener();
    }
  };
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function triggerMatrixRain(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(MATRIX_EVENT));
}

const istanbulPartsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Istanbul",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  hourCycle: "h23",
});

function istanbulParts(date: Date): { month: number; day: number; hour: number } {
  const parts = istanbulPartsFormatter.formatToParts(date);
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return { month: value("month"), day: value("day"), hour: value("hour") };
}

export function isLaunchAnniversary(date: Date = new Date()): boolean {
  const { month, day } = istanbulParts(date);
  return month === 10 && day === 1;
}

export function isLateNightInIstanbul(date: Date = new Date()): boolean {
  const { hour } = istanbulParts(date);
  return hour >= 3 && hour < 5;
}
