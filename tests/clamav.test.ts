import assert from "node:assert/strict";
import net from "node:net";
import { test } from "node:test";
import { ClamAvScanner } from "../lib/files/scanners.ts";

const HOST = process.env.CLAMAV_HOST ?? "127.0.0.1";
const PORT = Number(process.env.CLAMAV_PORT ?? 3310);
const EICAR = "X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*";

// Estas pruebas necesitan un clamd corriendo; si no hay, se saltan
const clamdUp = await new Promise<boolean>((resolve) => {
  const socket = net.createConnection({ host: HOST, port: PORT });
  socket.once("connect", () => {
    socket.destroy();
    resolve(true);
  });
  socket.once("error", () => resolve(false));
});

test(
  "ClamAV detecta el virus de prueba EICAR",
  { skip: !clamdUp && "clamd no está corriendo" },
  async () => {
    const threat = await new ClamAvScanner(HOST, PORT).scan(new File([EICAR], "eicar.txt"));
    assert.equal(threat, "Eicar-Test-Signature");
  },
);

test(
  "ClamAV deja pasar un archivo limpio",
  { skip: !clamdUp && "clamd no está corriendo" },
  async () => {
    const threat = await new ClamAvScanner(HOST, PORT).scan(
      new File(["hola, soy un texto limpio"], "ok.txt"),
    );
    assert.equal(threat, null);
  },
);

test("si no hay conexión con ClamAV, el escáner lanza error (no asume que está limpio)", async () => {
  const scanner = new ClamAvScanner("127.0.0.1", 1); // puerto donde no hay nada
  await assert.rejects(() => scanner.scan(new File(["hola"], "ok.txt")));
});
