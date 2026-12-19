export const CUES = {
  tap: { ui: true },
  open: { ui: true },
  close: { ui: true },
  external: { ui: true },
  jump: { ui: false },
  score: { ui: false },
  hit: { ui: false },
  move: { ui: false },
  rotate: { ui: false },
  drop: { ui: false },
  clear: { ui: false },
  unlock: { ui: false },
} as const;

export type SoundName = keyof typeof CUES;

export function isSoundName(value: string): value is SoundName {
  return value in CUES;
}

export function isUiCue(name: SoundName): boolean {
  return CUES[name].ui;
}
