import {
  newSnake,
  stepSnake,
  turn,
  type Dir,
  type Mode,
  type SnakeState,
} from "@/features/playground/snake-logic";
import type { GameModel } from "@/features/playground/game-session";

export type SnakeHud = {
  score: number;
};

export function createSnakeModel(mode: Mode): GameModel<SnakeState, Dir, SnakeHud> {
  return {
    create: () => newSnake(mode),
    step(state) {
      const next = stepSnake(state);
      if (next === "over") return "over";
      return {
        state: next,
        events: next.score > state.score ? ["score"] : [],
      };
    },
    input(state, dir) {
      const next = turn(state, dir);
      return {
        state: next,
        events: next.next === state.next ? [] : ["move"],
      };
    },
    hud: (state) => ({ score: state.score }),
  };
}
