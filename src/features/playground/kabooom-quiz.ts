import type { SoundName } from "@/lib/audio/cues";

export interface KabooomQuestion {
  prompt: string;
  options: readonly string[];
  accept: readonly string[];
}

export const KABOOOM_QUESTIONS: readonly KabooomQuestion[] = [
  {
    prompt: "How do players join a KaBooom quiz?",
    options: ["a) room PIN", "b) fax number", "c) carrier pigeon"],
    accept: ["a", "pin", "room pin"],
  },
  {
    prompt: "Görkem is a Founding Engineer at...",
    options: ["a) Gathin", "b) KaBooom", "c) Huddin"],
    accept: ["b", "kabooom"],
  },
  {
    prompt: "Which animal sits beside the wordmark?",
    options: ["a) dog", "b) goose", "c) cat"],
    accept: ["c", "cat"],
  },
];

export interface KabooomQuizState {
  step: number;
}

export interface KabooomTurn {
  state: KabooomQuizState | null;
  lines: string[];
  tone?: SoundName;
}

const BOOM = [
  "",
  "        .  *  .",
  "     *   \\ | /   *",
  "   ---  = B O O M =  ---",
  "     *   / | \\   *",
  "        '  *  '",
  "",
];

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

function questionLines(question: KabooomQuestion): string[] {
  return [question.prompt, ...question.options, ""];
}

export function beginKabooomQuiz(): KabooomTurn {
  return {
    state: { step: 0 },
    lines: [
      "KaBooom quiz — 3 questions.",
      "answer a, b or c (or `quit` to bail).",
      "",
      ...questionLines(KABOOOM_QUESTIONS[0]),
    ],
  };
}

export function answerKabooomQuiz(state: KabooomQuizState, input: string): KabooomTurn {
  const answer = normalize(input);
  if (!answer) {
    return { state, lines: ["pick a, b or c (or `quit`)."] };
  }
  if (answer === "quit" || answer === "exit" || answer === "q") {
    return { state: null, lines: ["quiz abandoned. the crowd is disappointed."], tone: "close" };
  }
  const question = KABOOOM_QUESTIONS[state.step];
  if (!question) return { state: null, lines: ["quiz over."] };

  const correct = question.accept.some((option) => normalize(option) === answer);
  if (!correct) {
    return {
      state: null,
      lines: [...BOOM, "wrong answer — boom.", "type `kabooom` to try again."],
      tone: "hit",
    };
  }

  const nextStep = state.step + 1;
  if (nextStep >= KABOOOM_QUESTIONS.length) {
    return {
      state: null,
      lines: [
        "correct!",
        "",
        "  \\o/  QUIZ COMPLETE  \\o/",
        "",
        "3/3 — you clearly know your way around here.",
        "now go host a real quiz.",
      ],
      tone: "clear",
    };
  }

  return {
    state: { step: nextStep },
    lines: ["correct!", "", ...questionLines(KABOOOM_QUESTIONS[nextStep])],
    tone: "score",
  };
}
