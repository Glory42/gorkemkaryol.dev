import { lazy } from "react";

const SnakeGame = lazy(() =>
  import("@/features/playground/components/games/SnakeGame").then((module) => ({
    default: module.SnakeGame,
  })),
);
const FlappyGame = lazy(() =>
  import("@/features/playground/components/games/FlappyGame").then((module) => ({
    default: module.FlappyGame,
  })),
);
const TetrisGame = lazy(() =>
  import("@/features/playground/components/games/TetrisGame").then((module) => ({
    default: module.TetrisGame,
  })),
);
const RunnerGame = lazy(() =>
  import("@/features/playground/components/games/RunnerGame").then((module) => ({
    default: module.RunnerGame,
  })),
);

export const GAMES = [
  { id: "snake", label: "SNAKE", Component: SnakeGame },
  { id: "flappy", label: "FLAPPY BIRD", Component: FlappyGame },
  { id: "tetris", label: "TETRIS", Component: TetrisGame },
  { id: "runner", label: "LOST PACKET", Component: RunnerGame },
] as const;

export type GameId = (typeof GAMES)[number]["id"];
