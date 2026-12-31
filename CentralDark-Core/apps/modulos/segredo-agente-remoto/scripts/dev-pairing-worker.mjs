// Developer-only adapter embedded in the native debug binary.
// The existing engine owns all network, consent, verification and revocation.
import path from "node:path";
import process from "node:process";
import { readFile, realpath } from "node:fs/promises";
import { pathToFileURL } from "node:url";

try {
  const [flag, root] = process.argv.slice(-2);
  if (flag !== "--centraldark-dev-pairing-v1" || !root || !path.isAbsolute(root)) {
    throw new Error("DEV_PAIR_TEST_DISABLED");
  }
  const engine = await realpath(root);
  const pkg = JSON.parse(await readFile(path.join(engine, "package.json"), "utf8"));
  if (pkg.name !== "@centraldark/desktop-commander" || pkg.version !== "0.3.3") {
    throw new Error("DEV_PAIR_TEST_ENGINE_MISMATCH");
  }
  const modulePath = path.join(engine, "centraldark", "pairing-test.mjs");
  const { runPairingTest } = await import(pathToFileURL(modulePath).href);
  const result = await runPairingTest({
    deviceName: "CentralDark DEV - teste temporario",
    // Private IPC pipe: only the engine-issued temporary code, never arbitrary output.
    notify: (message) => {
      const match = /^C\u00f3digo de pareamento: ([A-F0-9]{4}-[A-F0-9]{4})$/.exec(String(message));
      if (match) process.stdout.write("CD_DEV_PAIR_CODE=" + match[1] + "\n");
    },
  });
  if (result?.paired !== true || result?.revoked !== true) {
    throw new Error("DEV_PAIR_TEST_NOT_PROVEN");
  }
  process.exitCode = 0;
} catch {
  // Never log exception bodies; the native UI shows a fixed failure state.
  process.exitCode = 1;
}
