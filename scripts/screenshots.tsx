// Renders the recipes to PNGs for the README (docs/screenshots/<name>-<light|dark>.png).
// Static markup from our components + approximate Hermes Desktop default
// theme variables, captured with headless Google Chrome over CDP.
// Usage: bun scripts/screenshots.tsx
import { Renderer } from "@openuidev/react-lang";
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { CHARTS, INTERACTIVE, LIST, MAILS } from "../src/examples";
import { library } from "../src/library";
import { settingsToVars } from "../src/theme";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = resolve("docs/screenshots");
const SHOTS = { mails: MAILS, charts: CHARTS, list: LIST, form: INTERACTIVE };

// Default Hermes Desktop skin, resolved from apps/desktop/src/styles.css.
const THEMES = {
  light: {
    base: "#17171a",
    accent: "#0053fd",
    page: "#f8faff",
    red: "#cf2d56",
    green: "#1f8a65",
  },
  dark: {
    base: "#ececf1",
    accent: "#7c8cff",
    page: "#0d0d0e",
    red: "#e75e78",
    green: "#55a583",
  },
};

function page(body: string, t: (typeof THEMES)["light"]) {
  const mix = (pct: number) =>
    `color-mix(in srgb, ${t.base} ${pct}%, transparent)`;
  const accentMix = (a: number, b: number) =>
    `color-mix(in srgb, ${t.accent} ${a}%, ${mix(b)})`;
  const scheme = t.page === "#0d0d0e" ? "dark" : "light";
  return `<!doctype html><html><head><meta charset="utf-8"><style>
:root {
  --ui-base: ${t.base}; --ui-accent: ${t.accent};
  --ui-red: ${t.red}; --ui-green: ${t.green}; --ui-orange: #db704b; --ui-yellow: #c08532;
  --ui-cyan: #4c7f8c; --ui-blue: #0053fd; --ui-purple: #9e94d5;
  --ui-text-primary: ${mix(94)}; --ui-text-secondary: ${mix(74)};
  --ui-text-tertiary: ${mix(54)}; --ui-text-quaternary: ${mix(36)};
  --ui-stroke-primary: ${accentMix(24, 10)}; --ui-stroke-secondary: ${accentMix(16, 7)};
  --ui-stroke-tertiary: ${accentMix(10, 5)}; --ui-stroke-quaternary: ${accentMix(6, 3)};
  --ui-bg-card: color-mix(in srgb, ${t.accent} 4%, ${mix(4)});
  --ui-bg-primary: ${accentMix(16, 10)}; --ui-bg-secondary: ${accentMix(11, 7)};
  --ui-bg-tertiary: ${accentMix(8, 5)}; --ui-bg-quaternary: ${accentMix(5, 4)};
  --ui-bg-input: transparent;
}
html, body { margin: 0; color-scheme: ${scheme}; background: ${t.page}; color: var(--ui-text-primary);
  font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif; }
#shot { width: 640px; padding: 20px; }
</style></head><body><div id="shot">${body}</div></body></html>`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- raw CDP results
type Cdp = (method: string, params?: object) => Promise<any>;

async function connect(port: number): Promise<{ cdp: Cdp; close: () => void }> {
  let target: { webSocketDebuggerUrl: string } | undefined;
  for (let i = 0; i < 50 && !target; i++) {
    try {
      const list = await (
        await fetch(`http://127.0.0.1:${port}/json/list`)
      ).json();
      target = list.find((t: { type: string }) => t.type === "page");
    } catch {
      // Chrome is not listening yet: retry.
    }
    if (!target) await Bun.sleep(100);
  }
  if (!target) throw new Error("Chrome did not start");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok) => ws.addEventListener("open", ok, { once: true }));
  let id = 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- raw CDP results
  const pending = new Map<number, (v: any) => void>();
  ws.addEventListener("message", (e) => {
    const msg = JSON.parse(String(e.data));
    pending.get(msg.id)?.(msg.result);
  });
  const cdp: Cdp = (method, params = {}) =>
    new Promise((ok) => {
      pending.set(++id, ok);
      ws.send(JSON.stringify({ id, method, params }));
    });
  return { cdp, close: () => ws.close() };
}

mkdirSync(OUT, { recursive: true });
const port = 9339;
const chrome = Bun.spawn(
  [
    CHROME,
    "--headless=new",
    `--remote-debugging-port=${port}`,
    "--hide-scrollbars",
    `--user-data-dir=${join(tmpdir(), "houi-shots")}`,
    "about:blank",
  ],
  { stdout: "ignore", stderr: "ignore" },
);
try {
  const { cdp, close } = await connect(port);
  for (const [name, source] of Object.entries(SHOTS)) {
    const markup = renderToStaticMarkup(
      <div style={settingsToVars({}) as React.CSSProperties}>
        <Renderer response={source} library={library} />
      </div>,
    );
    for (const [mode, theme] of Object.entries(THEMES)) {
      const file = join(tmpdir(), `houi-${name}-${mode}.html`);
      await Bun.write(file, page(markup, theme));
      await cdp("Emulation.setDeviceMetricsOverride", {
        width: 680,
        height: 2000,
        deviceScaleFactor: 2,
        mobile: false,
      });
      await cdp("Page.navigate", { url: `file://${file}` });
      await Bun.sleep(400);
      const { result } = await cdp("Runtime.evaluate", {
        expression:
          "JSON.stringify(document.getElementById('shot').getBoundingClientRect())",
        returnByValue: true,
      });
      const box = JSON.parse(result.value);
      const shot = await cdp("Page.captureScreenshot", {
        format: "png",
        clip: {
          x: 0,
          y: 0,
          width: box.width,
          height: Math.ceil(box.height),
          scale: 1,
        },
      });
      const path = join(OUT, `${name}-${mode}.png`);
      await Bun.write(path, Buffer.from(shot.data, "base64"));
      console.log(`wrote ${path}`);
    }
  }
  close();
} finally {
  chrome.kill();
}

export {};
