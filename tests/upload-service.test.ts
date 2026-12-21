import assert from "node:assert/strict";
import { test } from "node:test";
import { LocalSignatureScanner } from "../lib/files/scanners.ts";
import { UploadService } from "../lib/files/upload-service.ts";
import { defaultRules, RuleValidator, type FileRule } from "../lib/files/validation.ts";
import { MemoryFileStorage } from "./memory-file-storage.ts";

function setup(rules: FileRule[] = defaultRules) {
  const storage = new MemoryFileStorage();
  const scanner = new LocalSignatureScanner();
  return { storage, service: new UploadService(new RuleValidator(rules), scanner, storage) };
}

test("sube varios archivos válidos", async () => {
  const { storage, service } = setup();
  const result = await service.upload([
    new File(["a"], "a.txt"),
    new File(["%PDF-1.4 hola"], "b.PDF"),
  ]);
  assert.deepEqual(result, { ok: true, message: "Se subieron 2 archivo(s) correctamente." });
  assert.equal((await storage.list()).length, 2);
});

test("pide al menos un archivo", async () => {
  const { service } = setup();
  assert.deepEqual(await service.upload([]), {
    ok: false,
    message: "Elige al menos un archivo.",
  });
});

test("si un archivo no es válido no guarda ninguno", async () => {
  const { storage, service } = setup();
  const result = await service.upload([new File(["a"], "a.txt"), new File(["x"], "virus.exe")]);
  assert.equal(result.message, '"virus.exe" tiene un tipo de archivo no permitido.');
  assert.deepEqual(await storage.list(), []);
});

test("rechaza archivos vacíos y de más de 10 MB", async () => {
  const { service } = setup();
  const empty = await service.upload([new File([], "vacio.txt")]);
  const bytes = new Uint8Array(10 * 1024 * 1024 + 1);
  bytes.set([0x25, 0x50, 0x44, 0x46, 0x2d]); // "%PDF-": con firma válida, solo falla por el tamaño
  const big = await service.upload([new File([bytes], "g.pdf")]);
  assert.equal(empty.message, '"vacio.txt" está vacío.');
  assert.equal(big.message, '"g.pdf" pesa más de 10 MB.');
});

test("acepta una regla nueva sin cambiar el servicio", async () => {
  const noSpaces: FileRule = (file) => (file.name.includes(" ") ? "No uses espacios." : null);
  const { service } = setup([...defaultRules, noSpaces]);
  const result = await service.upload([new File(["a"], "mi nota.txt")]);
  assert.deepEqual(result, { ok: false, message: "No uses espacios." });
});
