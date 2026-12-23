// Serves the static export in out/ the way a static host would.
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { createBrotliCompress, createGzip } from "node:zlib";

const root = path.resolve("out");
const port = Number(process.env.PORT ?? 3000);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
};
const compressible = /^(text\/|application\/json|image\/svg)/;

async function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const target = path.join(root, clean);
  if (!target.startsWith(root)) return null;
  try {
    const info = await stat(target);
    if (info.isDirectory()) {
      const index = path.join(target, "index.html");
      await stat(index);
      return { file: index, redirect: clean.endsWith("/") ? null : `${clean}/` };
    }
    return { file: target };
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  const found = await resolveFile(req.url ?? "/");
  if (found?.redirect) {
    res.writeHead(308, { Location: found.redirect });
    res.end();
    return;
  }
  const file = found?.file ?? path.join(root, "404.html");
  const type = types[path.extname(file)] ?? "application/octet-stream";
  const immutable = file.includes(`${path.sep}_next${path.sep}static${path.sep}`);
  const accepts = String(req.headers["accept-encoding"] ?? "");
  const encoding = !compressible.test(type) ? null : /\bbr\b/.test(accepts) ? "br" : /\bgzip\b/.test(accepts) ? "gzip" : null;
  res.writeHead(found ? 200 : 404, {
    "Content-Type": type,
    "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
    Vary: "Accept-Encoding",
    ...(encoding ? { "Content-Encoding": encoding } : {}),
  });
  const stream = createReadStream(file);
  if (encoding === "br") stream.pipe(createBrotliCompress()).pipe(res);
  else if (encoding === "gzip") stream.pipe(createGzip()).pipe(res);
  else stream.pipe(res);
}).listen(port, () => {
  console.log(`Serving out/ at http://localhost:${port}`);
});
