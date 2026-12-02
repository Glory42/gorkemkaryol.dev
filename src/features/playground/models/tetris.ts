import { accentMix } from "@/lib/accent";
import {
  BOARD_W,
  dropIntervalMs,
  fits,
  kickRotate,
  levelFor,
  lineClearScore,
  lockPiece,
  mkBoard,
  type Board,
  type Piece,
  type Shape,
} from "@/features/playground/tetris-logic";
import type { GameModel, GameUpdate } from "@/features/playground/game-session";

export type TetrisAction = "left" | "right" | "rotate" | "softDrop" | "hardDrop";

export type TetrisHud = {
  score: number;
  lines: number;
  level: number;
};

export interface TetrisState {
  board: Board;
  cur: Piece | null;
  next: NextPiece;
  score: number;
  lines: number;
  lastTick: number;
}

type NextPiece = Pick<Piece, "shape" | "color">;

const PIECE_DEFS: { shape: Shape; tint: number }[] = [
  { shape: [[1, 1, 1, 1]], tint: 0.35 },
  {
    shape: [
      [1, 1],
      [1, 1],
    ],
    tint: 0,
  },
  {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
    ],
    tint: -0.15,
  },
  {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
    ],
    tint: -0.28,
  },
  {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
    ],
    tint: -0.4,
  },
  {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
    ],
    tint: -0.08,
  },
  {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
    ],
    tint: 0.6,
  },
];

export function tetrisPalette(accentRgb: string): string[] {
  return PIECE_DEFS.map((piece) => accentMix(accentRgb, piece.tint));
}

function randPiece(palette: string[]): NextPiece {
  const index = Math.floor(Math.random() * PIECE_DEFS.length);
  return { shape: PIECE_DEFS[index].shape, color: palette[index] };
}

function spawn(state: TetrisState, palette: string[]): TetrisState | null {
  const piece = state.next;
  const next = randPiece(palette);
  const x = Math.floor((BOARD_W - piece.shape[0].length) / 2);
  if (!fits(state.board, piece.shape, x, 0)) return null;
  return { ...state, cur: { ...piece, x, y: 0 }, next };
}

function lock(state: TetrisState, palette: string[]): GameUpdate<TetrisState> {
  if (!state.cur) return { state };
  const locked = lockPiece(state.board, state.cur);
  const next: TetrisState = {
    ...state,
    board: locked.board,
    score: state.score + lineClearScore(locked.cleared, levelFor(state.lines)),
    lines: state.lines + locked.cleared,
  };
  const spawned = spawn(next, palette);
  if (!spawned) return "over";
  return { state: spawned, events: locked.cleared > 0 ? ["clear"] : [] };
}

export function createTetrisModel(
  palette: string[],
): GameModel<TetrisState, TetrisAction, TetrisHud> {
  return {
    create() {
      const next = randPiece(palette);
      const empty: TetrisState = {
        board: mkBoard(),
        cur: null,
        next,
        score: 0,
        lines: 0,
        lastTick: 0,
      };
      return spawn(empty, palette) ?? empty;
    },
    step(state, time) {
      if (time - state.lastTick < dropIntervalMs(levelFor(state.lines))) return { state };
      const next = { ...state, lastTick: time };
      if (next.cur && fits(next.board, next.cur.shape, next.cur.x, next.cur.y + 1)) {
        return { state: { ...next, cur: { ...next.cur, y: next.cur.y + 1 } } };
      }
      return lock(next, palette);
    },
    input(state, action) {
      if (!state.cur) return { state };

      if (action === "left" || action === "right") {
        const x = state.cur.x + (action === "left" ? -1 : 1);
        if (!fits(state.board, state.cur.shape, x, state.cur.y)) return { state };
        return { state: { ...state, cur: { ...state.cur, x } }, events: ["move"] };
      }

      if (action === "rotate") {
        const rotated = kickRotate(state.board, state.cur);
        if (!rotated) return { state };
        return { state: { ...state, cur: rotated }, events: ["rotate"] };
      }

      if (action === "softDrop") {
        if (fits(state.board, state.cur.shape, state.cur.x, state.cur.y + 1)) {
          return { state: { ...state, cur: { ...state.cur, y: state.cur.y + 1 } } };
        }
        return lock(state, palette);
      }

      let y = state.cur.y;
      while (fits(state.board, state.cur.shape, state.cur.x, y + 1)) y += 1;
      const dropped = { ...state, cur: { ...state.cur, y } };
      const result = lock(dropped, palette);
      if (result === "over") return "over";
      return {
        state: result.state,
        events: [...(y > state.cur.y ? (["drop"] as const) : []), ...(result.events ?? [])],
      };
    },
    hud: (state) => ({
      score: state.score,
      lines: state.lines,
      level: levelFor(state.lines),
    }),
  };
}
