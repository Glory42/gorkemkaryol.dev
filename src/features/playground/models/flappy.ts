import { flap, newFlappy, stepFlappy, type FlappyState } from "@/features/playground/flappy-logic";
import type { GameModel } from "@/features/playground/game-session";

export type FlappyAction = "flap";

export type FlappyHud = {
  score: number;
};

export function createFlappyModel(): GameModel<FlappyState, FlappyAction, FlappyHud> {
  return {
    create: newFlappy,
    step(state) {
      const next = stepFlappy(state);
      if (next === "over") return "over";
      return {
        state: next,
        events: next.score > state.score ? ["score"] : [],
      };
    },
    input(state) {
      return { state: flap(state), events: ["jump"] };
    },
    hud: (state) => ({ score: state.score }),
  };
}
