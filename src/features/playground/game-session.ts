import { useEffect, useRef, useState } from "react";
import { readAccentRgb } from "@/lib/accent";
import { sectionAccentRgb } from "@/lib/sections";
import { playSound, type SoundName } from "@/lib/sound";
import { createGameLoop, type GameLoop, type LoopDriver } from "@/features/playground/gameLoop";

export type GamePhase = "idle" | "playing" | "over";

export type GameEvent = "jump" | "score" | "hit" | "move" | "rotate" | "drop" | "clear";

export type GameUpdate<S> = { state: S; events?: GameEvent[] } | "over";

export interface GameModel<S, A, H> {
  create(): S;
  step(state: S, time: number): GameUpdate<S>;
  input(state: S, action: A): GameUpdate<S>;
  hud(state: S): H;
  score?(state: S): number;
}

export interface GameSnapshot<S, H> {
  phase: GamePhase;
  state: S;
  hud: H;
  best: number;
  endedAt: number;
}

export interface GameSession<S, A, H> {
  readonly phase: GamePhase;
  readonly state: S;
  readonly hud: H;
  readonly best: number;
  readonly endedAt: number;
  start(reset?: () => S): void;
  stop(): void;
  dispatch(action: A): void;
  frame(time: number): void;
}

interface SessionOptions<S, H> {
  driver: LoopDriver;
  tickMs?: number;
  fixedStepMs?: number;
  highScoreKey?: string;
  storage?: Pick<Storage, "getItem" | "setItem"> | null;
  now?: () => number;
  loop?: GameLoop;
  onEvent?: (event: GameEvent) => void;
  onUpdate?: (snapshot: GameSnapshot<S, H>) => void;
}

function readBest(key: string | undefined, storage: SessionOptions<unknown, unknown>["storage"]) {
  if (!key || !storage) return 0;
  try {
    return Number(storage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

export function createGameSession<S, A, H>(
  model: GameModel<S, A, H>,
  options: SessionOptions<S, H>,
): GameSession<S, A, H> {
  let phase: GamePhase = "idle";
  let state = model.create();
  let hud = model.hud(state);
  let best = readBest(options.highScoreKey, options.storage);
  let endedAt = -Infinity;
  let lastTime: number | null = null;
  let accumulator = 0;
  const now = options.now ?? (() => performance.now());

  function snapshot(): GameSnapshot<S, H> {
    return { phase, state, hud, best, endedAt };
  }

  function saveBest(value: number): void {
    if (!options.highScoreKey || !options.storage) return;
    try {
      options.storage.setItem(options.highScoreKey, String(value));
    } catch {
      // Private mode or blocked storage: the best score just won't persist.
    }
  }

  function emit(events: GameEvent[] | undefined): void {
    for (const event of events ?? []) options.onEvent?.(event);
  }

  function finish(): void {
    phase = "over";
    endedAt = now();
    loop.stop();
    const score = model.score?.(state) ?? 0;
    if (score > best) {
      best = score;
      saveBest(best);
    }
    options.onEvent?.("hit");
    options.onUpdate?.(snapshot());
  }

  function apply(update: GameUpdate<S>): boolean {
    if (update === "over") {
      finish();
      return true;
    }
    state = update.state;
    hud = model.hud(state);
    emit(update.events);
    options.onUpdate?.(snapshot());
    return false;
  }

  function frame(time: number): void {
    if (phase !== "playing") return;

    if (options.fixedStepMs) {
      const step = options.fixedStepMs;
      const previous = lastTime ?? time;
      lastTime = time;
      accumulator += Math.min(100, time - previous);
      while (accumulator >= step) {
        accumulator -= step;
        if (apply(model.step(state, time))) return;
      }
      return;
    }

    apply(model.step(state, time));
  }

  const loop =
    options.loop ??
    createGameLoop({
      driver: options.driver,
      tickMs: options.tickMs,
      step: frame,
    });

  function start(reset?: () => S): void {
    state = reset ? reset() : model.create();
    hud = model.hud(state);
    phase = "playing";
    endedAt = -Infinity;
    lastTime = null;
    accumulator = 0;
    loop.start();
    options.onUpdate?.(snapshot());
  }

  function stop(): void {
    if (phase !== "over") phase = "idle";
    loop.stop();
  }

  function dispatch(action: A): void {
    if (phase !== "playing") return;
    apply(model.input(state, action));
  }

  return {
    get phase() {
      return phase;
    },
    get state() {
      return state;
    },
    get hud() {
      return hud;
    },
    get best() {
      return best;
    },
    get endedAt() {
      return endedAt;
    },
    start,
    stop,
    dispatch,
    frame,
  };
}

const GAME_SOUNDS: Record<GameEvent, SoundName> = {
  jump: "jump",
  score: "score",
  hit: "hit",
  move: "move",
  rotate: "rotate",
  drop: "drop",
  clear: "clear",
};

function browserStorage(): Pick<Storage, "getItem" | "setItem"> | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function sameHud<H extends Record<string, number>>(a: H, b: H): boolean {
  return Object.keys(b).every((key) => a[key] === b[key]);
}

export function useGameSession<S, A, H extends Record<string, number>>(
  model: GameModel<S, A, H>,
  options: {
    driver: LoopDriver;
    tickMs?: number;
    fixedStepMs?: number;
    highScoreKey?: string;
    draw?: (state: S) => void;
  },
) {
  const [phase, setPhase] = useState<GamePhase>("idle");
  const [hud, setHud] = useState<H>(() => model.hud(model.create()));
  const [best, setBest] = useState(0);
  const drawRef = useRef(options.draw);
  drawRef.current = options.draw;

  const sessionRef = useRef<GameSession<S, A, H> | null>(null);
  if (!sessionRef.current) {
    sessionRef.current = createGameSession(model, {
      ...options,
      storage: browserStorage(),
      onEvent: (event) => playSound(GAME_SOUNDS[event]),
      onUpdate: (snapshot) => {
        setPhase((previous) => (previous === snapshot.phase ? previous : snapshot.phase));
        setHud((previous) => (sameHud(previous, snapshot.hud) ? previous : snapshot.hud));
        setBest((previous) => (previous === snapshot.best ? previous : snapshot.best));
        drawRef.current?.(snapshot.state);
      },
    });
  }

  const session = sessionRef.current;
  useEffect(() => () => session.stop(), [session]);

  return {
    phase,
    hud,
    best,
    state: session.state,
    endedAt: session.endedAt,
    playing: phase === "playing",
    start: session.start,
    dispatch: session.dispatch,
  };
}

export function useGameCanvas({
  responsive = false,
  aspect,
  draw,
}: {
  responsive?: boolean;
  aspect: number;
  draw: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const accentRef = useRef(sectionAccentRgb("playground"));
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const canvas = canvasRef.current;
    accentRef.current = readAccentRgb(canvas);
    drawRef.current();
    if (!responsive || !canvas) return;

    const resize = () => {
      const width = canvas.clientWidth;
      if (!width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const nextWidth = Math.round(width * dpr);
      const nextHeight = Math.round(width * aspect * dpr);
      if (canvas.width === nextWidth && canvas.height === nextHeight) return;
      canvas.width = nextWidth;
      canvas.height = nextHeight;
      drawRef.current();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [responsive, aspect]);

  return { canvasRef, accentRef };
}
