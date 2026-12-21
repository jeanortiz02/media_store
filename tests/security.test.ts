import assert from "node:assert/strict";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { detectKind } from "../lib/files/content-type.ts";
import { isValidFileId } from "../lib/files/file-id.ts";
import { LocalFileStorage } from "../lib/files/local-file-storage.ts";
import { LocalSignatureScanner } from "../lib/files/scanners.ts";
import { UploadService } from "../lib/files/upload-service.ts";
import { defaultRules, RuleValidator } from "../lib/files/validation.ts";
import type { FileScanner } from "../lib/files/types.ts";

const folder = await mkdtemp(path.join(tmpdir(), "mediastore-sec-"));
after(() => rm(folder, { recursive: true }));

const storage = new LocalFileStorage(folder);
const service = new UploadService(
  new RuleValidator(defaultRules),
  new LocalSignatureScanner(),
  storage,
);

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d];
const EICAR = "X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*";
const bytes = (...parts: (number[] | string)[]) =>
  Uint8Array.from(parts.flatMap((p) => (typeof p === "string" ? [...Buffer.from(p)] : p)));

// Cada caso es un archivo malicioso que tiene que ser rechazado
const malicious: [string, File][] = [
  ["script PHP con extensión .php", new File(["<?php system($_GET['c']); ?>"], "shell.php")],
  ["script PHP disfrazado de .png", new File(["<?php system($_GET['c']); ?>"], "foto.png")],
  [
    "ejecutable de Windows (MZ) disfrazado de .jpg",
    new File([bytes([0x4d, 0x5a, 0x90, 0])], "foto.jpg"),
  ],
  [
    "ejecutable ELF disfrazado de .pdf",
    new File([bytes([0x7f, 0x45, 0x4c, 0x46, 2, 1, 1, 0])], "doc.pdf"),
  ],
  [
    "ejecutable Mach-O disfrazado de .mp4",
    new File([bytes([0xcf, 0xfa, 0xed, 0xfe, 7, 0, 0, 1])], "video.mp4"),
  ],
  ["PNG verdadero con extensión .exe", new File([bytes(PNG)], "foto.exe")],
  ["doble extensión .php.png con contenido PHP", new File(["<?php echo 1; ?>"], "a.php.png")],
  [
    "HTML con <script> disfrazado de .txt",
    new File(["<html><script>alert(1)</script></html>"], "a.txt"),
  ],
  ["script de shell disfrazado de .txt", new File(["#!/bin/bash\nrm -rf /"], "a.txt")],
  [
    "PNG válido con PHP escondido al final (políglota)",
    new File([bytes(PNG, "<?php system($_GET['c']); ?>")], "foto.png"),
  ],
  [
    "PDF con JavaScript automático",
    new File(
      ["%PDF-1.4\n1 0 obj<</OpenAction<</S/JavaScript/JS(app.alert(1))>>>>endobj"],
      "doc.pdf",
    ),
  ],
  ["archivo de prueba EICAR (virus de prueba) como .txt", new File([EICAR], "eicar.txt")],
  ["EICAR dentro de un PNG", new File([bytes(PNG, EICAR)], "foto.png")],
  [
    "binario desconocido con extensión .txt",
    new File([bytes([0, 1, 2, 3, 0xff, 0xfe])], "datos.txt"),
  ],
  [
    "archivo de más de 10 MB",
    new File([bytes(PNG, new Array(10 * 1024 * 1024).fill(0))], "grande.png"),
  ],
  ["archivo vacío", new File([], "vacio.png")],
];

for (const [name, file] of malicious) {
  test(`rechaza: ${name}`, async () => {
    const result = await service.upload([file]);
    assert.equal(result.ok, false, result.message);
    assert.deepEqual(await readdir(folder), [], "no debe quedar nada guardado");
  });
}

test("detecta el tipo real por los magic bytes", () => {
  assert.equal(detectKind(bytes(PNG)), "png");
  assert.equal(detectKind(bytes([0xff, 0xd8, 0xff, 0xe0])), "jpeg");
  assert.equal(detectKind(bytes("GIF89a....")), "gif");
  assert.equal(detectKind(bytes("%PDF-1.7")), "pdf");
  assert.equal(detectKind(bytes("hola mundo con ñ")), "txt");
  assert.equal(detectKind(bytes([0x4d, 0x5a, 0x90])), null);
});

test("un archivo legítimo se guarda con nombre aleatorio y sin el nombre original en disco", async () => {
  const result = await service.upload([new File([bytes(PNG)], "../../mi foto.PNG")]);
  assert.equal(result.ok, true, result.message);

  const files = await readdir(folder);
  assert.equal(files.length, 2); // el archivo y su .json
  for (const f of files) assert.match(f, /^[0-9a-f-]{36}\.(png|json)$/);
  assert.ok(!files.some((f) => f.includes("foto")));

  const [saved] = await storage.list();
  assert.equal(saved.name, "mi foto.PNG");
  assert.equal(isValidFileId(saved.id), true);
  assert.equal(saved.mime, "image/png");
  assert.equal((await readFile(path.join(folder, `${saved.id}.png`))).length, PNG.length);
});

test("si el antivirus falla, el archivo NO se guarda (falla cerrado)", async () => {
  const broken: FileScanner = {
    scan: async () => {
      throw new Error("clamd caído");
    },
  };
  const strict = new UploadService(new RuleValidator(defaultRules), broken, storage);
  const before = (await readdir(folder)).length;
  const result = await strict.upload([new File(["hola"], "nota.txt")]);
  assert.equal(result.ok, false);
  assert.match(result.message, /antivirus/);
  assert.equal((await readdir(folder)).length, before);
});
