import http from "node:http";
import https from "node:https";
import { URL } from "node:url";

const TARGETS = [
  "http://localhost:8080/index.html",
  "http://localhost:8080/css/styles.css",
  "http://localhost:8080/js/app.js",
  "http://localhost:8080/js/levels/index.js",
  "http://localhost:8080/js/ui/screens.js"
];

const USERS = 80;          // “alumnos”
const ROUNDS = 30;         // cuántas vueltas hace cada “alumno”
const TIMEOUT_MS = 8000;

function get(urlStr) {
  const url = new URL(urlStr);
  const lib = url.protocol === "https:" ? https : http;

  return new Promise((resolve) => {
    const req = lib.get(
      url,
      { timeout: TIMEOUT_MS, headers: { "Connection": "keep-alive" } },
      (res) => {
        // Consumir stream
        res.on("data", () => {});
        res.on("end", () => resolve({ ok: res.statusCode >= 200 && res.statusCode < 400, code: res.statusCode }));
      }
    );

    req.on("timeout", () => {
      req.destroy();
      resolve({ ok: false, code: "timeout" });
    });
    req.on("error", () => resolve({ ok: false, code: "error" }));
  });
}

async function userFlow(id) {
  let ok = 0, fail = 0;
  for (let r = 0; r < ROUNDS; r++) {
    // Cada “alumno” pide varios recursos (como un navegador real)
    for (const t of TARGETS) {
      const res = await get(t);
      if (res.ok) ok++;
      else fail++;
    }
  }
  return { id, ok, fail };
}

(async () => {
  console.log(`Simulando ${USERS} usuarios x ${ROUNDS} rondas...`);
  const start = Date.now();

  const results = await Promise.all(
    Array.from({ length: USERS }, (_, i) => userFlow(i + 1))
  );

  const ms = Date.now() - start;
  const totalOk = results.reduce((a, x) => a + x.ok, 0);
  const totalFail = results.reduce((a, x) => a + x.fail, 0);

  console.log("---- RESULTADO ----");
  console.log("Tiempo total:", (ms / 1000).toFixed(2), "s");
  console.log("OK:", totalOk);
  console.log("FAIL:", totalFail);
  console.log("Promedio req/s:", ((totalOk + totalFail) / (ms / 1000)).toFixed(1));
})();
