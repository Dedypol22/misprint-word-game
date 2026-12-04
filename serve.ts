// serve.ts — tiny static server for playing MISPRINT! locally.
// Job: serve the game/ folder over HTTP on port 8080 (or --port N)
// using only the Node standard library. Paths outside game/ are
// refused, so the repository's other files stay private.
// Run: node serve.ts  →  open http://localhost:8080

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = dirname(fileURLToPath(import.meta.url));
const gameRoot = resolve(join(repoDir, "game"));

const portFlag = process.argv.indexOf("--port");
const port = portFlag >= 0 ? Number(process.argv[portFlag + 1]) || 8080 : 8080;

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === "/") pathname = "/index.html";
    const filePath = resolve(join(gameRoot, normalize(pathname)));
    if (filePath !== gameRoot && !filePath.startsWith(gameRoot + "/")) {
      res.writeHead(403, { "Content-Type": "text/plain" });
      res.end("Forbidden: outside the game folder.");
      return;
    }
    const body = await readFile(filePath);
    res.writeHead(200, {
      "Content-Type": MIME[extname(filePath).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found.");
  }
});

server.listen(port, () => {
  console.log(`MISPRINT! is on the presses at http://localhost:${port}`);
});
