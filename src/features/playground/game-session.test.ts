import { describe, expect, it, vi } from "vitest";
import {
  createGameSession,
  type GameEvent,
  type GameModel,
  type GameUpdate,
} from "@/features/playground/game-session";

type State = { steps: number; score: number };
type Action = "score";

const model: GameModel<State, Action, { steps: number }> = {
  create: () => ({ steps: 0, score: 0 }),
  step(state): GameUpdate<State> {
    if (state.steps >= 2) return "over";
    return { state: { ...state, steps: state.steps + 1 } };
  },
  input(state) {
    return { state: { ...state, score: state.score + 1 }, events: ["score"] };
  },
  hud: (state) => ({ steps: state.steps }),
  score: (state) => state.score,
};

function fakeLoop() {
  return { start: vi.fn<() => void>(), stop: vi.fn<() => void>(), running: false };
}

function storage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    values,
  };
}

describe("createGameSession", () => {
  it("starts, resets and stops through the loop", () => {
    const loop = fakeLoop();
    const session = createGameSession(model, { driver: "raf", loop });

    expect(session.phase).toBe("idle");
    session.start();
    expect(session.phase).toBe("playing");
    expect(loop.start).toHaveBeenCalledOnce();

    session.stop();
    expect(session.phase).toBe("idle");
    expect(loop.stop).toHaveBeenCalledOnce();
  });

  it("emits input events and records the best score on game over", () => {
    const loop = fakeLoop();
    const events: GameEvent[] = [];
    const store = storage({ hi: "1" });
    const session = createGameSession(model, {
      driver: "raf",
      loop,
      highScoreKey: "hi",
      storage: store,
      now: () => 100,
      onEvent: (event) => events.push(event),
    });

    expect(session.best).toBe(1);
    session.start();
    session.dispatch("score");
    session.dispatch("score");
    session.frame(0);
    session.frame(16);
    session.frame(32);

    expect(session.phase).toBe("over");
    expect(session.best).toBe(2);
    expect(store.values.get("hi")).toBe("2");
    expect(session.endedAt).toBe(100);
    expect(events).toEqual(["score", "score", "hit"]);
    expect(loop.stop).toHaveBeenCalledOnce();
  });

  it("accumulates fixed steps without running faster than the frame", () => {
    const loop = fakeLoop();
    const counting: GameModel<State, Action, { steps: number }> = {
      ...model,
      step: (state) => ({ state: { ...state, steps: state.steps + 1 } }),
    };
    const session = createGameSession(counting, {
      driver: "raf",
      loop,
      fixedStepMs: 50,
    });

    session.start();
    session.frame(0);
    session.frame(100);
    expect(session.state.steps).toBe(2);

    session.frame(110);
    expect(session.state.steps).toBe(2);

    session.frame(160);
    expect(session.state.steps).toBe(3);
  });
});
