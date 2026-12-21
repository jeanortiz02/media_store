import net from "node:net";
import type { FileScanner } from "./types.ts";

// ---------------------------------------------------------------------------
// 1) Escáner local: busca firmas y patrones peligrosos sin instalar nada.
//    Es la alternativa "ligera" cuando no hay ClamAV; no reemplaza a un antivirus de verdad.
// ---------------------------------------------------------------------------

// Cadena de prueba oficial de EICAR: todos los antivirus la detectan, pero es inofensiva
const EICAR = "X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*";

const EXECUTABLE_HEADERS: { name: string; bytes: number[] }[] = [
  { name: "ejecutable de Windows (MZ)", bytes: [0x4d, 0x5a] },
  { name: "ejecutable de Linux (ELF)", bytes: [0x7f, 0x45, 0x4c, 0x46] },
  { name: "ejecutable de macOS (Mach-O)", bytes: [0xcf, 0xfa, 0xed, 0xfe] },
  { name: "ejecutable de macOS (Mach-O)", bytes: [0xce, 0xfa, 0xed, 0xfe] },
  { name: "ejecutable de macOS/Java (CAFEBABE)", bytes: [0xca, 0xfe, 0xba, 0xbe] },
  { name: "script de shell (#!)", bytes: [0x23, 0x21] },
];

// Código que se ejecutaría en el servidor o en el navegador si alguien lo interpreta
const SCRIPT_PATTERNS: { name: string; regex: RegExp }[] = [
  { name: "código PHP incrustado", regex: /<\?(php|=)/i },
  { name: "etiqueta <script>", regex: /<script[\s>]/i },
  { name: "código ASP/JSP incrustado", regex: /<%[@=!\s]/ },
  { name: "evento HTML ejecutable (onerror=, onload=...)", regex: /\bon(error|load)\s*=/i },
  {
    name: "PDF con JavaScript o acción automática",
    regex: /\/(JavaScript|JS|Launch|OpenAction)\b/,
  },
];

export class LocalSignatureScanner implements FileScanner {
  async scan(file: File): Promise<string | null> {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const text = Buffer.from(bytes).toString("latin1");

    if (text.includes(EICAR)) return "Eicar-Test-Signature";

    const header = EXECUTABLE_HEADERS.find(({ bytes: sig }) => sig.every((b, i) => bytes[i] === b));
    if (header) return header.name;

    return SCRIPT_PATTERNS.find(({ regex }) => regex.test(text))?.name ?? null;
  }
}

// ---------------------------------------------------------------------------
// 2) ClamAV: se habla con el demonio clamd por TCP usando el comando INSTREAM.
//    Se manda el archivo en trozos y clamd responde "stream: OK" o "stream: <virus> FOUND".
// ---------------------------------------------------------------------------

const CHUNK_SIZE = 64 * 1024;

export class ClamAvScanner implements FileScanner {
  private readonly host: string;
  private readonly port: number;
  private readonly timeoutMs: number;

  constructor(host: string, port: number, timeoutMs = 20_000) {
    this.host = host;
    this.port = port;
    this.timeoutMs = timeoutMs;
  }

  async scan(file: File): Promise<string | null> {
    const content = Buffer.from(await file.arrayBuffer());
    const answer = await this.instream(content);

    if (answer.endsWith("FOUND")) return answer.replace(/^stream:\s*/, "").replace(/\s*FOUND$/, "");
    if (answer.endsWith("OK")) return null;
    throw new Error(`Respuesta inesperada de ClamAV: ${answer}`);
  }

  private instream(content: Buffer): Promise<string> {
    return new Promise((resolve, reject) => {
      const socket = net.createConnection({ host: this.host, port: this.port });
      const chunks: Buffer[] = [];

      socket.setTimeout(this.timeoutMs, () => socket.destroy(new Error("ClamAV tardó demasiado")));
      socket.on("error", reject);
      socket.on("data", (data) => chunks.push(data));
      socket.on("close", () => {
        const answer = Buffer.concat(chunks).toString("utf8").replace(/\0/g, "").trim();
        if (answer) resolve(answer);
        else reject(new Error("ClamAV cerró la conexión sin responder"));
      });

      socket.on("connect", () => {
        socket.write("zINSTREAM\0");
        for (let i = 0; i < content.length; i += CHUNK_SIZE) {
          const chunk = content.subarray(i, i + CHUNK_SIZE);
          const size = Buffer.alloc(4);
          size.writeUInt32BE(chunk.length);
          socket.write(size);
          socket.write(chunk);
        }
        socket.write(Buffer.alloc(4)); // longitud 0 = fin del archivo
      });
    });
  }
}

// ---------------------------------------------------------------------------
// 3) Junta varios escáneres: el archivo tiene que pasarlos todos.
// ---------------------------------------------------------------------------

export class CompositeScanner implements FileScanner {
  private readonly scanners: FileScanner[];

  constructor(scanners: FileScanner[]) {
    this.scanners = scanners;
  }

  async scan(file: File): Promise<string | null> {
    for (const scanner of this.scanners) {
      const threat = await scanner.scan(file);
      if (threat) return threat;
    }
    return null;
  }
}
