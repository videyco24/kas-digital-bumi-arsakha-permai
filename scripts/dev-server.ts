// Server API lokal untuk pengembangan & verifikasi (BUKAN bagian deploy).
// Menjalankan handler yang sama dengan Vercel Functions di api/ di atas
// HTTP biasa (port 3001), supaya `vite dev` bisa mem-proxy /api ke sini
// dan supaya alur login/getState/saveState bisa diuji ujung-ke-ujung
// dengan database libSQL file sementara.
//
// Jalankan:  TURSO_DATABASE_URL=file:/tmp/kas-test.db npm run dev:api
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import getStateHandler from "../api/getState.ts";
import saveStateHandler from "../api/saveState.ts";
import loginHandler from "../api/login.ts";
import logoutHandler from "../api/logout.ts";
import seedIfEmptyHandler from "../api/seedIfEmpty.ts";

type Handler = (req: unknown, res: unknown) => Promise<unknown>;

const routes: Record<string, Handler> = {
  "/api/getState": getStateHandler as Handler,
  "/api/saveState": saveStateHandler as Handler,
  "/api/login": loginHandler as Handler,
  "/api/logout": logoutHandler as Handler,
  "/api/seedIfEmpty": seedIfEmptyHandler as Handler,
};

function readBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      const text = Buffer.concat(chunks).toString("utf8");
      if (!text) return resolve({});
      try {
        resolve(JSON.parse(text));
      } catch {
        resolve({});
      }
    });
    req.on("error", reject);
  });
}

const port = Number(process.env.PORT ?? 3001);

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  const handler = routes[url.pathname];
  if (!handler) {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
    return;
  }
  const body = await readBody(req);
  // Handler Vercel hanya membaca req.method & req.body, dan memakai
  // res.status(n).json(obj) — keduanya ditiru di sini.
  const fakeReq = Object.assign(req, { body });
  const fakeRes = {
    status(code: number) {
      res.statusCode = code;
      return this;
    },
    json(obj: unknown) {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(obj));
    },
  };
  try {
    await handler(fakeReq, fakeRes);
  } catch (err) {
    console.error(err);
    if (!res.writableEnded) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Internal server error" }));
    }
  }
});

server.listen(port, () => {
  console.log(`API lokal berjalan di http://localhost:${port}`);
});
