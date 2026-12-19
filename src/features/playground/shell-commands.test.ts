import { describe, expect, it } from "vitest";
import { runShellCommand } from "@/features/playground/shell-commands";

describe("runShellCommand", () => {
  it("returns nothing for a blank line", () => {
    expect(runShellCommand("   ")).toEqual({ lines: [] });
  });

  it("lists commands on help", () => {
    expect(runShellCommand("help").lines.length).toBeGreaterThan(0);
  });

  it("prints a known file on cat", () => {
    const result = runShellCommand("cat about.txt");
    expect(result.lines[0].length).toBeGreaterThan(0);
  });

  it("errors on an unknown file", () => {
    expect(runShellCommand("cat nope.txt").lines[0]).toMatch(/no such file/);
  });

  it("navigates on cd to a known section", () => {
    expect(runShellCommand("cd projects").navigateTo).toBe("/projects");
    expect(runShellCommand("cd /").navigateTo).toBe("/");
  });

  it("navigates on cd to a sub-page, a toy or bare home", () => {
    expect(runShellCommand("cd interests/reading").navigateTo).toBe("/interests/reading");
    expect(runShellCommand("cd ~/playground/games").navigateTo).toBe("/playground/games");
    expect(runShellCommand("cd").navigateTo).toBe("/");
  });

  it("lists the files and every section directory on ls", () => {
    expect(runShellCommand("ls").lines[1]).toBe("projects/  experience/  interests/");
  });

  it("errors on cd to an unknown section", () => {
    expect(runShellCommand("cd nowhere").navigateTo).toBeUndefined();
  });

  it("signals a clear on clear", () => {
    expect(runShellCommand("clear")).toEqual({ lines: [], clear: true });
  });

  it("signals a navigate on exit", () => {
    expect(runShellCommand("exit").navigateTo).toBe("/");
  });

  it("echoes its argument", () => {
    expect(runShellCommand("echo hi there").lines).toEqual(["hi there"]);
  });

  it("falls back to command-not-found", () => {
    expect(runShellCommand("banana").lines[0]).toMatch(/command not found/);
  });

  it("pairs ascii art with system info on fastfetch", () => {
    const result = runShellCommand("fastfetch");
    expect(result.lines.length).toBeGreaterThan(10);
    expect(result.lines.some((l) => l.includes("gorkem@portfolio"))).toBe(true);
    expect(result.lines.some((l) => l.includes("Dotfiles: github.com/Glory42/arch-config"))).toBe(
      true,
    );
    expect(result.lines.some((l) => l.includes("OS:"))).toBe(true);
  });

  it("fills every fastfetch field from the setup list", () => {
    const fields = runShellCommand("fastfetch").lines.flatMap((line) => {
      const m = line.match(/\b(OS|Host|WM|Terminal|Editor|Browser):(.*)$/);
      return m ? [m] : [];
    });
    expect(fields).toHaveLength(6);
    for (const [, name, value] of fields) {
      expect(value.replace("x86_64", "").trim(), name).not.toBe("");
    }
  });

  it("hides .cat until ls -a and reveals the konami hint on cat .cat", () => {
    expect(runShellCommand("ls").lines[0]).not.toContain(".cat");
    expect(runShellCommand("ls -a").lines[0]).toContain(".cat");
    const hint = runShellCommand("cat .cat").lines;
    expect(hint.length).toBeGreaterThan(20);
    expect(hint.join("\n")).toContain("↑ ↑ ↓ ↓ ← → ← → B A");
  });

  it("keeps the hidden commands out of help", () => {
    const help = runShellCommand("help").lines.join("\n");
    for (const secret of ["kabooom", "catmode", "fortune", "vim", "history", "sl "]) {
      expect(help).not.toContain(secret);
    }
  });

  it("traps you in vim until you force quit", () => {
    expect(runShellCommand("vim").lines.join("\n")).toContain("to exit: press :q");
    expect(runShellCommand(":q").lines[0]).toMatch(/still in vim/);
    expect(runShellCommand(":q!").lines[0]).toMatch(/back to the shell/);
    expect(runShellCommand(":wq").lines[0]).toMatch(/back to the shell/);
  });

  it("refuses rm -rf / with an edge joke", () => {
    const root = runShellCommand("rm -rf /").lines.join("\n");
    expect(root).toContain("Cloudflare");
    expect(root).toContain("not your disk");
    expect(runShellCommand("rm -rf /*").lines.join("\n")).toContain("Cloudflare");
    expect(runShellCommand("rm notes.txt").lines[0]).toMatch(/nothing to remove/);
  });

  it("answers fortune, sl, history, kabooom and catmode", () => {
    expect(runShellCommand("fortune").lines[0].length).toBeGreaterThan(10);
    expect(runShellCommand("sl").lines.join("\n")).toContain("choo choo");
    expect(runShellCommand("history").lines.join("\n")).toContain("sudo rm -rf /");
    expect(runShellCommand("kabooom")).toEqual({ lines: [], startQuiz: true });
    expect(runShellCommand("catmode")).toEqual({ lines: [], toggleCatMode: true });
    expect(runShellCommand("cat .cat").lines.join("\n")).toContain("catmode");
  });
});
