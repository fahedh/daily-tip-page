// Tiny local static server for previewing the page. No dependencies.
// Serves only the page's own files, on the loopback address only.
// Usage: node scripts/serve.mjs   (optional: PORT=8000)
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const host = "127.0.0.1";
const port = Number(process.env.PORT) || 8000;

const files = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/index.html": ["index.html", "text/html; charset=utf-8"],
  "/style.css": ["style.css", "text/css; charset=utf-8"],
  "/tips.js": ["tips.js", "text/javascript; charset=utf-8"],
  "/pick-tip.js": ["pick-tip.js", "text/javascript; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"]
};

const server = createServer(async (request, response) => {
  const path = new URL(request.url, `http://${host}`).pathname;
  const entry = Object.hasOwn(files, path) ? files[path] : null;
  if (!entry || (request.method !== "GET" && request.method !== "HEAD")) {
    response.writeHead(entry ? 405 : 404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(entry ? "Method not allowed" : "Not found");
    return;
  }
  try {
    const body = await readFile(join(root, entry[0]));
    response.writeHead(200, { "Content-Type": entry[1], "Cache-Control": "no-store" });
    response.end(request.method === "HEAD" ? undefined : body);
  } catch {
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Could not read file");
  }
});

server.listen(port, host, () => {
  console.log(`Daily tip page: http://${host}:${port}/`);
});
