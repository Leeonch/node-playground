import { open, realpath } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { extname, join, resolve, sep } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { H5_BIZ_URL } from "../h5-biz-url/index.ts";

const host = "127.0.0.1";
const port = 7078;
const origin = `http://${host}:${port}`;
const h5Dir = fileURLToPath(new URL("../../files/h5-dir/", import.meta.url));

const contentTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".wasm": "application/wasm",
};

async function serveH5(request: IncomingMessage, response: ServerResponse): Promise<void> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  const url = new URL(request.url ?? "/", origin);
  const [, key, ...segments] = url.pathname.split("/").map(decodeURIComponent);

  if (!key || !Object.hasOwn(H5_BIZ_URL, key)) {
    response.writeHead(404).end();
    return;
  }

  if (segments.length === 0) {
    response.writeHead(308, { Location: `/${encodeURIComponent(key)}/${url.search}` }).end();
    return;
  }

  const packageDir = join(await realpath(h5Dir), key);
  const resourcePath = segments.join("/") || "index.html";
  if (resourcePath.includes("\0")) {
    response.writeHead(400).end();
    return;
  }

  const packagePrefix = `${packageDir}${sep}`;
  const candidate = resolve(packageDir, resourcePath);
  if (!candidate.startsWith(packagePrefix)) {
    response.writeHead(404).end();
    return;
  }

  const filePath = await realpath(candidate);
  if (!filePath.startsWith(packagePrefix)) {
    response.writeHead(404).end();
    return;
  }

  const file = await open(filePath, "r");
  try {
    const info = await file.stat();
    if (!info.isFile()) {
      response.writeHead(404).end();
      return;
    }

    response.writeHead(200, {
      "Content-Type":
        contentTypes[extname(resourcePath).toLowerCase()] ?? "application/octet-stream",
      "Content-Length": info.size,
    });

    if (request.method === "HEAD") {
      response.end();
      return;
    }

    await pipeline(file.createReadStream({ autoClose: false }), response);
  } finally {
    await file.close();
  }
}

const server = createServer((request, response) => {
  void serveH5(request, response).catch((error: NodeJS.ErrnoException) => {
    if (response.headersSent || response.destroyed) {
      response.destroy();
      return;
    }

    if (error instanceof URIError || error.code === "ERR_INVALID_URL") {
      response.writeHead(400).end();
    } else if (error.code === "ENOENT" || error.code === "ENOTDIR" || error.code === "EISDIR") {
      response.writeHead(404).end();
    } else {
      console.error(error);
      response.writeHead(500).end();
    }
  });
});

server.listen(port, host, () => console.log(`H5 本地 HTTP Server 已启动：${origin}`));
