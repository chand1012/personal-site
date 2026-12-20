import { spawn } from "node:child_process";
import { once } from "node:events";
import { healthy } from "./healthcheck.mjs";

// Run outside Next's event loop so a stuck server cannot stall its own probe.
let stopping = false;
let child;
function shutdown() {
  stopping = true;
  child?.kill("SIGTERM");
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

while (!stopping) {
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start"],
    {
      stdio: "inherit",
    },
  );
  child = server;
  let failures = 0;
  const timer = setInterval(async () => {
    if (stopping || server !== child) return;
    failures = (await healthy()) ? 0 : failures + 1;
    if (failures === 3 && !stopping && server === child) {
      console.error("[Health] Three failed probes. Restarting Next.js.");
      server.kill("SIGKILL");
    }
  }, 30000);

  const [code] = await once(server, "exit");
  clearInterval(timer);
  child = undefined;
  if (stopping || failures < 3) {
    // Let Overmind handle ordinary exits, including startup failures.
    process.exitCode = stopping ? 0 : (code ?? 1);
    break;
  }
}
