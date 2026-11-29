import { spawn, type ChildProcess } from "node:child_process";
import { execFile } from "node:child_process";
import { once } from "node:events";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const serverUrl = "http://127.0.0.1:3101/login";

function hasExited(server: ChildProcess): boolean {
  return server.exitCode !== null || server.signalCode !== null;
}

async function waitForExit(server: ChildProcess, timeoutMs: number): Promise<void> {
  if (hasExited(server)) return;

  let timeout: NodeJS.Timeout | undefined;
  try {
    await Promise.race([
      once(server, "exit").then(() => undefined),
      new Promise<never>((_, reject) => {
        timeout = setTimeout(() => reject(new Error("Timed out waiting for the E2E server to exit.")), timeoutMs);
      }),
    ]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

async function stopServer(server: ChildProcess): Promise<void> {
  if (!server.pid || hasExited(server)) return;

  if (server.kill("SIGINT")) {
    try {
      await waitForExit(server, 10_000);
      return;
    } catch {
      // Fall through to a forced process-tree shutdown after the bounded graceful wait.
    }
  }

  if (process.platform === "win32") {
    try {
      await execFileAsync("taskkill", ["/PID", String(server.pid), "/T", "/F"]);
    } catch (error) {
      if (!hasExited(server)) {
        throw new Error("Failed to terminate the E2E server process tree.", { cause: error });
      }
    }
  } else {
    if (!server.kill("SIGTERM") && !hasExited(server)) {
      throw new Error("Failed to signal the E2E server process.");
    }
    try {
      await waitForExit(server, 10_000);
      return;
    } catch {
      if (!server.kill("SIGKILL") && !hasExited(server)) {
        throw new Error("Failed to force-stop the E2E server process.");
      }
    }
  }

  await waitForExit(server, 10_000);
}

export default async function globalSetup(): Promise<() => Promise<void>> {
  const server = spawn(process.execPath, ["scripts/start-test-e2e-server.cjs"], {
    stdio: "inherit",
    env: process.env,
  });

  let exited = false;
  server.once("exit", () => { exited = true; });
  const deadline = Date.now() + 120_000;

  while (Date.now() < deadline) {
    if (exited) throw new Error("The guarded E2E server exited before becoming ready.");
    try {
      const response = await fetch(serverUrl);
      if (response.ok) {
        return async () => stopServer(server);
      }
    } catch {
      // The server is still starting; try again until the bounded deadline.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  await stopServer(server);
  throw new Error("The guarded E2E server did not become ready within 120 seconds.");
}
