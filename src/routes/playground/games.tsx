import { Suspense, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { TerminalTabs } from "@/components/ui/TerminalTabs";
import { GAMES, type GameId } from "@/features/playground/games";

export const Route = createFileRoute("/playground/games")({
  head: () =>
    pageHead(
      "Games",
      "Snake, Flappy Bird, Tetris, and Lost Packet in the browser.",
      "/playground/games",
    ),
  component: GamesPage,
});

function GamesPage() {
  const [active, setActive] = useState<GameId>("snake");
  const Game = GAMES.find((game) => game.id === active)?.Component ?? GAMES[0].Component;

  return (
    <>
      <TerminalTabs options={GAMES} value={active} onChange={setActive} className="mb-8" />

      <div className="flex min-h-[420px] items-start justify-center">
        <Suspense
          fallback={
            <div className="mono flex h-[420px] items-center text-[11px] text-fg-4">loading…</div>
          }
        >
          {active === "runner" ? (
            <div className="w-full max-w-[720px]">
              <Game />
            </div>
          ) : (
            <Game />
          )}
        </Suspense>
      </div>
    </>
  );
}
