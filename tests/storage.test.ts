import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { LocalFileStorage } from "../lib/files/local-file-storage.ts";
import { MemoryFileStorage } from "./memory-file-storage.ts";

const folder = await mkdtemp(path.join(tmpdir(), "mediastore-"));
after(() => rm(folder, { recursive: true }));

// Liskov: las mismas pruebas tienen que pasar con cualquier almacenamiento
const storages = {
  LocalFileStorage: new LocalFileStorage(folder),
  MemoryFileStorage: new MemoryFileStorage(),
};

for (const [name, storage] of Object.entries(storages)) {
  test(`${name}: guarda, lista, abre y elimina un archivo`, async () => {
    await storage.save(new File(["hola"], "notas.txt"));

    const [saved] = await storage.list();
    assert.equal(saved.name, "notas.txt");
    assert.equal(saved.size, 4);
    assert.equal(saved.category, "Documento");

    const opened = await storage.open(saved.id);
    assert.ok(opened);
    assert.equal(await new Response(opened.content).text(), "hola");

    assert.equal(await storage.remove(saved.id), true);
    assert.deepEqual(await storage.list(), []);
  });

  test(`${name}: responde igual cuando el archivo no existe`, async () => {
    assert.equal(await storage.open("../package.json"), null);
    assert.equal(await storage.open("not-a-uuid"), null);
    assert.equal(await storage.remove("../package.json"), false);
  });
}
