/* eslint-disable no-console */
// Arranca el proyecto (next dev) junto con el antivirus ClamAV y, cuando se detiene
// el proyecto (Ctrl+C), apaga el ClamAV que este script haya arrancado.
// Uso: npm run dev
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import net from "node:net";

const HOST = "127.0.0.1";
const PORT = Number(process.env.CLAMAV_PORT ?? 3310);
const CANDIDATES = [
  "/opt/homebrew/opt/clamav/sbin/clamd", // Mac con chip Apple
  "/usr/local/opt/clamav/sbin/clamd", // Mac con Intel
  "/usr/sbin/clamd", // Linux
];

function isUp() {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: HOST, port: PORT });
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });
}

let clamd = null; // solo se guarda si lo arrancó este script

async function startClamAv() {
  if (await isUp()) {
    console.log("[clamav] ya estaba corriendo; lo dejo como está");
    return;
  }
  const bin = CANDIDATES.find((p) => existsSync(p));
  if (!bin) {
    console.warn("[clamav] no encontré clamd (brew install clamav). Las subidas se rechazarán.");
    return;
  }
  clamd = spawn(bin, ["--foreground"], { stdio: "ignore" });
  clamd.on("exit", () => (clamd = null));
  console.log("[clamav] arrancando (tarda unos 30 segundos)...");
  for (let i = 0; i < 60; i++) {
    if (await isUp()) return console.log("[clamav] listo ✔");
    await new Promise((r) => setTimeout(r, 2000));
  }
  console.warn("[clamav] no respondió a tiempo");
}

function stopClamAv() {
  if (clamd) {
    clamd.kill("SIGTERM");
    clamd = null;
    console.log("[clamav] detenido");
  }
}

const next = spawn("npx", ["next", "dev", ...process.argv.slice(2)], { stdio: "inherit" });
startClamAv();

// Ctrl+C también le llega a next (mismo grupo de procesos); aquí solo esperamos a que termine
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => next.kill(signal));
}
process.on("exit", stopClamAv);
next.on("exit", (code) => {
  stopClamAv();
  process.exit(code ?? 0);
});
// Si por algo no existe npx
next.on("error", (e) => {
  console.error(e);
  stopClamAv();
  process.exit(1);
});
