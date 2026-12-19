import { useEffect } from "react";
import { createKonamiDetector, isEggEnabled, setEggEnabled } from "@/lib/easter-eggs";
import { contactItems } from "@/lib/profile";
import { playSound } from "@/lib/sound";
import { MatrixRain } from "@/features/easter-eggs/MatrixRain";

let greeted = false;

function ownsTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

export function EasterEggHost() {
  useEffect(() => {
    if (!greeted) {
      greeted = true;
      const mail = contactItems.find((item) => item.icon === "mail")?.href.replace(/^mailto:/, "");
      const art = [
        "",
        " /\\_/\\",
        "( o.o )  you opened the console.",
        " > ^ <   say hi → " + (mail ?? "me@gorkemkaryol.dev"),
        "",
      ].join("\n");
      console.info(
        `%c${art}`,
        "color:#a855f7;font-family:'JetBrains Mono',ui-monospace,monospace;font-size:12px;line-height:1.4",
      );
    }

    const konami = createKonamiDetector(() => {
      const next = !isEggEnabled("cat-mode");
      setEggEnabled("cat-mode", next);
      playSound(next ? "unlock" : "close");
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (ownsTyping(event.target)) return;
      konami.push(event.key);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return <MatrixRain />;
}
