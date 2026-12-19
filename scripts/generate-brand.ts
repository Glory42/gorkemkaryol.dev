import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { renderMarkSvg } from "../src/lib/mark";
import { SECTION_LIST, SECTIONS } from "../src/lib/sections";

const root = join(import.meta.dir, "..");
const publicDir = join(root, "public", "brand");
const fontDir = join(root, "node_modules/@fontsource");

mkdirSync(publicDir, { recursive: true });

const ink = "#ffffff";
const muted = "#a3a3a3";
const faint = "#7a7a7a";
const paper = "#000000";
const accent = "#a855f7";

function run(command: string, args: string[]) {
  execFileSync(command, args, { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
}

writeFileSync(join(publicDir, "mark.svg"), renderMarkSvg({ width: 380, height: 180, color: ink }));

function faviconSvg(accent: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <defs><clipPath id="plate"><rect width="64" height="64" rx="13"/></clipPath></defs>
  <g clip-path="url(#plate)">
    <rect width="64" height="64" fill="${paper}"/>
    <rect y="53" width="64" height="11" fill="${accent}"/>
    <text x="32" y="38" text-anchor="middle" font-family="JetBrainsMono Nerd Font, JetBrains Mono, monospace" font-weight="700" font-size="28" fill="${ink}">GK</text>
  </g>
</svg>`;
}

rmSync(join(publicDir, "favicon.svg"), { force: true });

const catBg = join(publicDir, ".favicon-cat-bg.png");
run("magick", [
  "-size",
  "64x64",
  "xc:black",
  "-fill",
  SECTIONS.me.accentHex,
  "-draw",
  "rectangle 0,53 63,63",
  "(",
  "+size",
  "xc:none",
  "-fill",
  "white",
  "-draw",
  "roundrectangle 0,0 63,63 13,13",
  ")",
  "-compose",
  "DstIn",
  "-composite",
  catBg,
]);
run("magick", [
  catBg,
  "(",
  "-size",
  "114x128",
  "xc:white",
  "(",
  join(publicDir, "cat-mascot.png"),
  "-alpha",
  "extract",
  ")",
  "-compose",
  "CopyOpacity",
  "-composite",
  "-resize",
  "44x50",
  ")",
  "-gravity",
  "north",
  "-geometry",
  "+0+2",
  "-compose",
  "over",
  "-composite",
  join(publicDir, "favicon-cat.png"),
]);
rmSync(catBg, { force: true });

for (const section of [...SECTION_LIST, SECTIONS.playground]) {
  const svgPath = join(publicDir, `.favicon-${section.slug}.svg`);
  writeFileSync(svgPath, faviconSvg(section.accentHex));
  run("rsvg-convert", [
    "-w",
    "64",
    "-h",
    "64",
    svgPath,
    "-o",
    join(publicDir, `favicon-${section.slug}.png`),
  ]);
  rmSync(svgPath, { force: true });
}

const homeIcon = join(publicDir, ".favicon-me.svg");
writeFileSync(homeIcon, faviconSvg(SECTIONS.me.accentHex));
run("rsvg-convert", ["-w", "32", "-h", "32", homeIcon, "-o", join(publicDir, "favicon-32x32.png")]);
run("rsvg-convert", [
  "-w",
  "180",
  "-h",
  "180",
  homeIcon,
  "-o",
  join(publicDir, "apple-touch-icon.png"),
]);
run("magick", [
  join(publicDir, "favicon-32x32.png"),
  "-define",
  "icon:auto-resize=48,32,16",
  join(publicDir, "favicon.ico"),
]);
rmSync(homeIcon, { force: true });

const W = 1200;
const H = 630;
const sora = `file://${join(fontDir, "sora/files/sora-latin-400-normal.woff2")}`;
const soraSemi = `file://${join(fontDir, "sora/files/sora-latin-600-normal.woff2")}`;
const mono = `file://${join(fontDir, "jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2")}`;
const monoBold = `file://${join(fontDir, "jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2")}`;

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face { font-family: Sora; src: url("${sora}"); font-weight: 400; }
  @font-face { font-family: Sora; src: url("${soraSemi}"); font-weight: 600; }
  @font-face { font-family: Mono; src: url("${mono}"); font-weight: 400; }
  @font-face { font-family: Mono; src: url("${monoBold}"); font-weight: 700; }

  * { box-sizing: border-box; }
  html, body { margin: 0; width: ${W}px; height: ${H}px; background: ${paper}; }
  body { color: ${ink}; font-family: Sora, sans-serif; }
  .frame { position: absolute; inset: 24px; border: 1px solid rgba(255,255,255,.12); }
  .inner { position: relative; height: 100%; padding: 50px 56px 42px; display: flex; }
  .top { position: absolute; top: 42px; left: 56px; right: 56px; display: flex; justify-content: space-between; align-items: center; font-family: Mono, monospace; font-size: 14px; letter-spacing: .08em; color: ${faint}; }
  .top b { color: ${accent}; font-weight: 400; }
  .left { width: 63%; display: flex; flex-direction: column; justify-content: center; padding-top: 12px; }
  .prompt { font-family: Mono, monospace; font-size: 15px; letter-spacing: .04em; color: ${muted}; }
  .prompt b { color: ${accent}; font-weight: 400; }
  h1 { margin: 18px 0 0; font-family: Mono, monospace; font-weight: 700; font-size: 64px; line-height: 1; letter-spacing: -.055em; }
  .role { margin-top: 16px; font-family: Mono, monospace; font-size: 17px; letter-spacing: .02em; color: ${ink}; }
  .role b { color: ${accent}; font-weight: 400; margin-right: 8px; }
  .meta { margin-top: 8px; font-family: Mono, monospace; font-size: 12px; line-height: 1.7; letter-spacing: .04em; color: ${muted}; }
  .meta .ok { color: #4ade80; }
  .lede { margin: 22px 0 0; max-width: 560px; font-family: Sora, sans-serif; font-size: 17px; line-height: 1.55; color: ${muted}; }
  .list { margin-top: 22px; font-family: Mono, monospace; font-size: 12px; line-height: 1.8; color: ${muted}; }
  .list b { display: block; margin-bottom: 2px; color: ${accent}; font-weight: 400; }
  .list em { color: ${ink}; font-style: normal; }
  .right { width: 37%; display: flex; flex-direction: column; align-items: center; justify-content: center; border-left: 1px solid rgba(255,255,255,.1); }
  .mark { position: relative; width: 260px; height: 260px; overflow: hidden; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(255,255,255,.16); border-radius: 52px; background: #050505; }
  .mark span { position: relative; z-index: 1; color: ${ink}; font-family: Mono, monospace; font-size: 96px; font-weight: 700; letter-spacing: -.06em; transform: translateY(-10px); }
  .mark i { position: absolute; left: 0; right: 0; bottom: 0; height: 44px; background: ${accent}; }
  .mark-label { margin-top: 18px; font-family: Mono, monospace; font-size: 10px; letter-spacing: .16em; color: ${faint}; text-transform: uppercase; }
  .bottom { position: absolute; left: 56px; right: 56px; bottom: 36px; display: flex; justify-content: space-between; font-family: Mono, monospace; font-size: 11px; letter-spacing: .08em; color: ${faint}; text-transform: lowercase; }
  .bottom em { color: ${muted}; font-style: normal; }
</style>
</head>
<body>
  <div class="frame"></div>
  <div class="inner">
    <div class="top">
      <span><b>~/</b>gorkemkaryol</span>
      <span>2026</span>
    </div>
    <div class="left">
      <div class="prompt"><b>~$</b> whoami</div>
      <h1>Görkem Karyol</h1>
      <div class="role"><b>→</b>full-stack engineer</div>
      <div class="meta">Istanbul, Türkiye&nbsp; · &nbsp;<span class="ok">open to full-time &amp; freelance work</span></div>
      <div class="lede">Founding engineer at KaBooom. I build web apps end to end, in TypeScript: React and Next.js on the front, NestJS or Bun with Postgres behind it.</div>
      <div class="list"><b>~$ ls ~/projects</b><em>kabooom</em> / <em>interis</em> / <em>rigcheck</em></div>
    </div>
    <div class="right">
      <div class="mark" aria-hidden="true"><span>GK</span><i></i></div>
      <div class="mark-label">~/identity · GK</div>
    </div>
    <div class="bottom">
      <span><em>istanbul, türkiye</em></span>
      <span>gorkemkaryol.dev&nbsp; · &nbsp;github.com/Glory42&nbsp; · &nbsp;linkedin.com/in/glory42</span>
    </div>
  </div>
</body>
</html>`;

const ogHtml = join(publicDir, ".og.html");
writeFileSync(ogHtml, html);
run("chromium", [
  "--headless=new",
  "--no-sandbox",
  "--disable-gpu",
  "--hide-scrollbars",
  "--force-device-scale-factor=1",
  `--window-size=${W},${H}`,
  "--virtual-time-budget=2500",
  `--screenshot=${join(publicDir, "og.png")}`,
  `file://${ogHtml}`,
]);

for (const temp of [".og.html", ".app-icon.svg", ".favicon-64.svg"]) {
  rmSync(join(publicDir, temp), { force: true });
}

console.log("brand assets written to public/");
