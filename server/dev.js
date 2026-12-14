import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const backend = spawn(process.execPath, [path.join(__dirname, "server.js")], {
  cwd: __dirname,
  stdio: "inherit"
});

const viteCli = path.join(rootDir, "node_modules", "vite", "bin", "vite.js");
const frontend = spawn(process.execPath, [viteCli], {
  cwd: rootDir,
  stdio: "inherit"
});

function shutdown(signal) {
  backend.kill(signal);
  frontend.kill(signal);
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

backend.on("exit", (code) => {
  if (code && code !== 0) {
    frontend.kill();
    process.exit(code);
  }
});

frontend.on("exit", (code) => {
  backend.kill();
  process.exit(code ?? 0);
});
