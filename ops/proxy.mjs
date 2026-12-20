// Proxy inverso sencillo para practicar el incidente 502 (hace el papel de Nginx).
// Recibe las visitas en PROXY_PORT y las manda a la app de Next.js en UPSTREAM_PORT.
// Si la app no responde, devuelve "502 Bad Gateway" y lo escribe en el log.
import http from "node:http";

const PROXY_PORT = Number(process.env.PROXY_PORT ?? 8080);
const UPSTREAM_HOST = process.env.UPSTREAM_HOST ?? "127.0.0.1";
const UPSTREAM_PORT = Number(process.env.UPSTREAM_PORT ?? 3000);

const now = () => new Date().toISOString();
const log = (text) => process.stdout.write(text + "\n");

const server = http.createServer((req, res) => {
  const upstream = http.request(
    {
      host: UPSTREAM_HOST,
      port: UPSTREAM_PORT,
      path: req.url,
      method: req.method,
      headers: req.headers,
    },
    (upRes) => {
      log(`${now()} [access] ${req.method} ${req.url} -> ${upRes.statusCode}`);
      res.writeHead(upRes.statusCode ?? 502, upRes.headers);
      upRes.pipe(res);
    },
  );

  upstream.on("error", (err) => {
    log(
      `${now()} [error] ${err.code} al conectar con el upstream ${UPSTREAM_HOST}:${UPSTREAM_PORT} (${req.method} ${req.url})`,
    );
    log(`${now()} [access] ${req.method} ${req.url} -> 502`);
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "text/html; charset=utf-8" });
    }
    res.end(
      "<html><body><center><h1>502 Bad Gateway</h1></center><hr><center>proxy MediaStore</center></body></html>",
    );
  });

  req.pipe(upstream);
});

server.listen(PROXY_PORT, () => {
  log(
    `${now()} [info] proxy en http://localhost:${PROXY_PORT} -> http://${UPSTREAM_HOST}:${UPSTREAM_PORT}`,
  );
});
