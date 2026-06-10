import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const child = spawn("lhci", ["autorun", "--config=./lighthouserc.json"], {
  stdio: "inherit",
  env: {
    ...process.env,
    CHROME_PATH: chromium.executablePath(),
  },
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  }
  process.exit(code ?? 1);
});
