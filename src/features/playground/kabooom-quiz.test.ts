import { describe, expect, it } from "vitest";
import {
  answerKabooomQuiz,
  beginKabooomQuiz,
  KABOOOM_QUESTIONS,
} from "@/features/playground/kabooom-quiz";

describe("KaBooom quiz", () => {
  it("starts with the first question and three questions total", () => {
    const turn = beginKabooomQuiz();
    expect(KABOOOM_QUESTIONS).toHaveLength(3);
    expect(turn.state).toEqual({ step: 0 });
    expect(turn.lines.join("\n")).toContain(KABOOOM_QUESTIONS[0].prompt);
    expect(turn.lines.join("\n")).toContain("a) room PIN");
  });

  it("advances on a correct letter or keyword", () => {
    const first = answerKabooomQuiz({ step: 0 }, "A");
    expect(first.state).toEqual({ step: 1 });
    expect(first.tone).toBe("score");
    expect(first.lines.join("\n")).toContain(KABOOOM_QUESTIONS[1].prompt);

    const second = answerKabooomQuiz(first.state!, "ka-booom");
    expect(second.state).toEqual({ step: 2 });
  });

  it("finishes after three correct answers", () => {
    let state = beginKabooomQuiz().state;
    for (const answer of ["pin", "b", "cat"]) {
      const turn = answerKabooomQuiz(state!, answer);
      state = turn.state;
      if (state === null) {
        expect(turn.lines.join("\n")).toContain("QUIZ COMPLETE");
        expect(turn.tone).toBe("clear");
      }
    }
    expect(state).toBeNull();
  });

  it("explodes on a wrong answer and ends the quiz", () => {
    const turn = answerKabooomQuiz({ step: 0 }, "c");
    expect(turn.state).toBeNull();
    expect(turn.tone).toBe("hit");
    expect(turn.lines.join("\n")).toContain("B O O M");
  });

  it("quits and ignores empty answers", () => {
    const empty = answerKabooomQuiz({ step: 1 }, "   ");
    expect(empty.state).toEqual({ step: 1 });
    expect(empty.lines[0]).toMatch(/pick/);

    const quit = answerKabooomQuiz({ step: 1 }, "quit");
    expect(quit.state).toBeNull();
    expect(quit.lines[0]).toMatch(/abandoned/);
  });
});
