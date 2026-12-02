import { describe, expect, it } from "vitest";
import type { SoundName } from "@/lib/audio/cues";
import { createSoundPlayer } from "@/lib/audio/player";

describe("createSoundPlayer", () => {
  it("throttles UI cues but never game cues", () => {
    const played: SoundName[] = [];
    let now = 0;
    const play = createSoundPlayer({ play: (name) => played.push(name) }, { now: () => now });

    play("tap");
    now = 10;
    play("tap");
    now = 26;
    play("tap");
    play("score");
    play("score");

    expect(played).toEqual(["tap", "tap", "score", "score"]);
  });
});
