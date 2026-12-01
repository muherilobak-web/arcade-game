// Server lokal kecil untuk memainkan Komet Kurir di browser.
// Menyajikan folder game sebagai file statis di port lokal.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const gameDir = resolve(fileURLToPath(new URL("./game", import.meta.url)));
const port = Number(process.env.PORT || 8901);

const mimeTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const server = createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
    const safePath = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
    const filePath = join(gameDir, safePath);
    if (!filePath.startsWith(gameDir)) {
      res.writeHead(403);
      res.end("forbidden");
      return;
    }
    const data = await readFile(filePath);
    res.writeHead(200, { "content-type": mimeTypes[extname(filePath)] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("not found");
  }
});

server.listen(port, () => {
  console.log("Komet Kurir dimainkan di http://localhost:" + port + "/");
});
