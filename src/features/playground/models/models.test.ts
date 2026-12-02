import { describe, expect, it } from "vitest";
import { createFlappyModel } from "@/features/playground/models/flappy";
import { createRunnerModel } from "@/features/playground/models/runner";
import { createSnakeModel } from "@/features/playground/models/snake";
import { createTetrisModel, tetrisPalette } from "@/features/playground/models/tetris";

describe("game models", () => {
  it("maps snake turns to move events", () => {
    const model = createSnakeModel("walls");
    const update = model.input(model.create(), "U");
    expect(update).not.toBe("over");
    if (update !== "over") expect(update.events).toEqual(["move"]);
  });

  it("maps a flap to a jump event", () => {
    const model = createFlappyModel();
    const update = model.input(model.create(), "flap");
    expect(update).not.toBe("over");
    if (update !== "over") expect(update.events).toEqual(["jump"]);
  });

  it("maps a runner jump to a jump event and scores by distance", () => {
    const model = createRunnerModel();
    const update = model.input(model.create(), "jump");
    expect(update).not.toBe("over");
    if (update !== "over") {
      expect(update.events).toEqual(["jump"]);
      expect(model.score?.(update.state)).toBe(0);
    }
  });

  it("locks a hard-dropped tetris piece into the board", () => {
    const model = createTetrisModel(tetrisPalette("245 179 1"));
    const update = model.input(model.create(), "hardDrop");
    expect(update).not.toBe("over");
    if (update === "over") return;
    expect(update.events).toContain("drop");
    expect(update.state.board.flat().some(Boolean)).toBe(true);
    expect(model.hud(update.state).level).toBe(1);
  });
});
