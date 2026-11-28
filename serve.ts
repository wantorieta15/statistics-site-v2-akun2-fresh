// TalaStat 2 — tiny local server for app/ (Node 22, standard library only).
//
// Usage: `node serve.ts` then open http://localhost:8080
//        `node serve.ts --port 8091` for another port.
// It only serves files under app/, with the right MIME type, and nothing else.
// This is a development convenience, not a server for the internet.

import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = resolve(fileURLToPath(new URL("./app", import.meta.url)));

const flagAt = process.argv.indexOf("--port");
const wanted = flagAt === -1 ? 8080 : Number(process.argv[flagAt + 1]);
const port = Number.isInteger(wanted) && wanted > 0 && wanted < 65536 ? wanted : 8080;

const types = new Map([
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
]);

const server = createServer((req, res) => {
  let path = "/";
  try {
    path = decodeURIComponent(new URL(req.url ?? "/", "http://127.0.0.1").pathname);
  } catch {
    res.writeHead(400);
    res.end("bad request");
    return;
  }
  if (path.endsWith("/")) path += "index.html";
  const target = resolve(join(appRoot, path));
  if (target !== appRoot && !target.startsWith(appRoot + sep)) {
    res.writeHead(403);
    res.end("forbidden");
    return;
  }
  let bytes;
  try {
    const info = statSync(target);
    if (!info.isFile()) throw new Error("not a file");
    bytes = info.size;
  } catch {
    res.writeHead(404);
    res.end("not found");
    return;
  }
  res.writeHead(200, {
    "content-type": types.get(extname(target).toLowerCase()) ?? "application/octet-stream",
    "content-length": bytes,
    "cache-control": "no-store",
  });
  createReadStream(target).pipe(res);
});

server.listen(port, "127.0.0.1", () => {
  console.log("TalaStat 2 app/ is on http://localhost:" + port);
});
