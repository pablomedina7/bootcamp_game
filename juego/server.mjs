import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 8080;
const ROOT = __dirname;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav"
};

function safePath(urlPath = "/") {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const normalized = path.posix.normalize(clean); // siempre usa "/"
  const noLeading = normalized.replace(/^\/+/, ""); // quita "/" inicial
  // evita ../
  if (noLeading.includes("..")) return "";
  return noLeading;
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  res.setHeader("Content-Type", MIME[ext] || "application/octet-stream");

  if (ext === ".html") res.setHeader("Cache-Control", "no-store");
  else res.setHeader("Cache-Control", "public, max-age=3600");

  res.statusCode = 200;
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const url = req.url || "/";
  const pathname = decodeURIComponent(url.split("?")[0]);

  // Ruta inicio: "/" -> portal.html si existe, si no index.html
  if (pathname === "/" || pathname === "") {
    const portal = path.join(ROOT, "portal.html");
    const index = path.join(ROOT, "index.html");
    if (fs.existsSync(portal)) return sendFile(res, portal);
    if (fs.existsSync(index)) return sendFile(res, index);

    res.statusCode = 500;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.end("No existe portal.html ni index.html en la raíz del proyecto.");
  }

  // Alias: /jugar -> index.html
  if (pathname === "/jugar" || pathname === "/jugar/") {
    const index = path.join(ROOT, "index.html");
    if (fs.existsSync(index)) return sendFile(res, index);
  }

  const reqPath = safePath(url);
  const fullPath = path.join(ROOT, reqPath);

  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    return sendFile(res, fullPath);
  }

  res.statusCode = 404;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.end("404 - No encontrado. Volvé a /");
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Servidor listo en http://localhost:${PORT}/`);
});
