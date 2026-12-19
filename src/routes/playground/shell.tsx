import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { isLateNightInIstanbul, isEggEnabled, setEggEnabled } from "@/lib/easter-eggs";
import { runShellCommand } from "@/features/playground/shell-commands";
import {
  answerKabooomQuiz,
  beginKabooomQuiz,
  type KabooomQuizState,
} from "@/features/playground/kabooom-quiz";
import { playSound } from "@/lib/sound";
import type { ShellSegment } from "@/features/playground/shell-commands";

export const Route = createFileRoute("/playground/shell")({
  head: () => pageHead("shell", "A real prompt, unlike the rest of the site.", "/playground/shell"),
  component: ShellPage,
});

interface Entry {
  cmd: string;
  rows: ShellSegment[][];
}

const INTRO: Entry = {
  cmd: "",
  rows: [[{ text: "a real shell. type 'help' to see what's here." }]],
};

const LATE_NIGHT_INTRO: Entry = {
  cmd: "",
  rows: [
    [{ text: "it's 3am in Istanbul. why are you still up?" }],
    [{ text: "(the cat is asleep — try `ls -a` quietly)" }],
  ],
};

const toRows = (lines: string[]): ShellSegment[][] => lines.map((line) => [{ text: line }]);

function ShellPage() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<Entry[]>([INTRO]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [quiz, setQuiz] = useState<KabooomQuizState | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [entries]);

  useEffect(() => {
    if (isLateNightInIstanbul(new Date())) setEntries([LATE_NIGHT_INTRO]);
  }, []);

  function focusInput() {
    inputRef.current?.focus();
  }

  function remember(cmd: string) {
    setHistoryIndex(-1);
    if (cmd.trim()) setHistory((prev) => [...prev, cmd]);
  }

  function submit(cmd: string) {
    if (quiz) {
      const turn = answerKabooomQuiz(quiz, cmd);
      if (cmd.trim()) playSound("tap");
      setEntries((prev) => [...prev, { cmd, rows: toRows(turn.lines) }]);
      setQuiz(turn.state);
      if (turn.tone) playSound(turn.tone);
      remember(cmd);
      return;
    }

    const result = runShellCommand(cmd);
    if (cmd.trim()) playSound("tap");

    if (result.clear) {
      setEntries([]);
    } else if (result.startQuiz) {
      const turn = beginKabooomQuiz();
      setQuiz(turn.state);
      setEntries((prev) => [...prev, { cmd, rows: toRows(turn.lines) }]);
    } else if (result.toggleCatMode) {
      const next = !isEggEnabled("cat-mode");
      setEggEnabled("cat-mode", next);
      playSound(next ? "unlock" : "close");
      setEntries((prev) => [
        ...prev,
        {
          cmd,
          rows: toRows([
            next
              ? "cat mode on — check the footer. meow."
              : "cat mode off. the cats go back to sleep.",
          ]),
        },
      ]);
    } else {
      const rows = result.rich ?? toRows(result.lines);
      setEntries((prev) => [...prev, { cmd, rows }]);
    }

    remember(cmd);

    if (result.navigateTo) {
      window.setTimeout(() => navigate({ to: result.navigateTo as never }), 400);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      submit(value);
      setValue("");
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const next = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setValue(history[next]);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex === -1) return;
      const next = historyIndex + 1;
      if (next >= history.length) {
        setHistoryIndex(-1);
        setValue("");
      } else {
        setHistoryIndex(next);
        setValue(history[next]);
      }
    }
  }

  return (
    <div className="mono min-h-[50vh] text-[12px] leading-[2] text-fg-2" onClick={focusInput}>
      {entries.map((entry, i) => (
        <div key={i}>
          {entry.cmd && <p className="text-accent/[0.7]">~$ {entry.cmd}</p>}
          {entry.rows.length > 0 && (
            <div className="overflow-x-auto">
              {entry.rows.map((row, r) => (
                <div key={r} className="whitespace-pre text-fg-2">
                  {row.map((seg, s) => (
                    <span key={s} style={seg.color ? { color: seg.color } : undefined}>
                      {seg.text}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      <div className="flex gap-2">
        <span className="shrink-0 text-accent/[0.7]">
          {quiz ? `kabooom ${quiz.step + 1}/3 ›` : "~$"}
        </span>
        <input
          ref={inputRef}
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={quiz ? "a, b, c or quit" : undefined}
          aria-label={quiz ? "KaBooom quiz answer" : "Shell input"}
          className="mono w-full min-w-0 bg-transparent text-fg-2 outline-none placeholder:text-fg-4"
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
        />
      </div>
      <div ref={bottomRef} />
    </div>
  );
}
