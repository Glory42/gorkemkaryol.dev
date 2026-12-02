import {
  jump,
  newRunner,
  releaseJump,
  runnerScore,
  stepRunner,
  type RunnerState,
} from "@/features/playground/runner-logic";
import type { GameModel } from "@/features/playground/game-session";

export type RunnerAction = "jump" | "release";

export type RunnerHud = {
  score: number;
};

export function createRunnerModel(): GameModel<RunnerState, RunnerAction, RunnerHud> {
  return {
    create: newRunner,
    step(state) {
      const next = stepRunner(state);
      return next === "over" ? "over" : { state: next };
    },
    input(state, action) {
      return action === "jump"
        ? { state: jump(state), events: ["jump"] }
        : { state: releaseJump(state) };
    },
    hud: (state) => ({ score: runnerScore(state) }),
    score: runnerScore,
  };
}
