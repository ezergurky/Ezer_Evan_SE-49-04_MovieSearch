const http = require("http");
const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");

const ROOT = __dirname;
const PORT = 3000;

const CPP_PROGRAM = path.join(ROOT, "build", "cinefind.exe");
const DEFAULT_BENCHMARK_SIZES = [100, 200, 400, 600, 800, 1000];

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });

  res.end(JSON.stringify(data));
}

function sendFile(res, filePath, contentType) {
  fs.readFile(filePath, (error, content) => {
    if (error) {
      console.error("\n===== FILE ERROR =====");
      console.error("File:", filePath);
      console.error("Error:", error.code);
      console.error("Detail:", error.message);
      console.error("======================\n");

      res.writeHead(500, {
        "Content-Type": "text/plain; charset=utf-8",
      });

      res.end("Gagal membaca file: " + filePath);
      return;
    }

    res.writeHead(200, {
      "Content-Type": contentType,
    });

    res.end(content);
  });
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    let totalSize = 0;
    const maxSize = 10 * 1024;

    req.on("data", (chunk) => {
      totalSize += chunk.length;

      if (totalSize > maxSize) {
        reject(new Error("Request terlalu besar."));
        req.destroy();
        return;
      }

      body += chunk;
    });

    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(new Error("Format JSON tidak valid."));
      }
    });

    req.on("error", (error) => {
      reject(error);
    });
  });
}

function execCpp(args) {
  return new Promise((resolve, reject) => {
    execFile(
      CPP_PROGRAM,
      args,
      {
        cwd: ROOT,
        windowsHide: true,
        encoding: "utf8",
        maxBuffer: 5 * 1024 * 1024,
      },
      (error, stdout, stderr) => {
        let result;

        try {
          result = JSON.parse(stdout);
        } catch (parseError) {
          const detail =
            stderr.trim() ||
            (error ? error.message : "") ||
            "Output backend tidak valid.";

          reject(new Error(detail));
          return;
        }

        if (!result.success) {
          reject(new Error(result.message || "Eksekusi backend gagal."));
          return;
        }

        resolve(result);
      }
    );
  });
}

function runCppSearch(title, algorithm) {
  return execCpp([title, algorithm]);
}

function runCppBenchmark(scenario, sizes) {
  return execCpp(["--benchmark", scenario, sizes.join(",")]);
}

function normalizeScenario(raw) {
  const value = String(raw || "average").trim().toLowerCase();

  if (value === "best" || value === "best case") return "best";
  if (value === "worst" || value === "worst case") return "worst";
  if (value === "average" || value === "average case") return "average";

  return null;
}

async function handleRequest(req, res) {
  const requestURL = new URL(
    req.url,
    `http://${req.headers.host || "localhost"}`
  );
  const pathname = requestURL.pathname;

  if (req.method === "GET" && pathname === "/") {
    sendFile(res, path.join(ROOT, "index.html"), "text/html; charset=utf-8");
    return;
  }

  if (req.method === "GET" && pathname === "/static/css/style.css") {
    sendFile(
      res,
      path.join(ROOT, "static", "css", "style.css"),
      "text/css; charset=utf-8"
    );
    return;
  }

  if (req.method === "GET" && pathname === "/static/js/script.js") {
    sendFile(
      res,
      path.join(ROOT, "static", "js", "script.js"),
      "application/javascript; charset=utf-8"
    );
    return;
  }

  if (pathname === "/api/search") {
    if (req.method !== "POST") {
      sendJSON(res, 405, {
        success: false,
        message: "Method tidak diizinkan.",
      });
      return;
    }

    let body;

    try {
      body = await readRequestBody(req);
    } catch (error) {
      sendJSON(res, 400, {
        success: false,
        message: error.message,
      });
      return;
    }

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const algorithm = body.algorithm;

    if (!title) {
      sendJSON(res, 400, {
        success: false,
        message: "Judul film harus diisi.",
      });
      return;
    }

    if (algorithm !== "linear" && algorithm !== "binary") {
      sendJSON(res, 400, {
        success: false,
        message: "Algoritma tidak dikenal.",
      });
      return;
    }

    try {
      const result = await runCppSearch(title, algorithm);
      sendJSON(res, 200, result);
    } catch (error) {
      sendJSON(res, 500, {
        success: false,
        message: error.message,
      });
    }

    return;
  }

  if (pathname === "/api/benchmark") {
    if (req.method !== "POST") {
      sendJSON(res, 405, {
        success: false,
        message: "Method tidak diizinkan.",
      });
      return;
    }

    let body;

    try {
      body = await readRequestBody(req);
    } catch (error) {
      sendJSON(res, 400, {
        success: false,
        message: error.message,
      });
      return;
    }

    const scenario = normalizeScenario(body.scenario);

    if (!scenario) {
      sendJSON(res, 400, {
        success: false,
        message: "Skenario benchmark tidak valid (gunakan best, average, atau worst).",
      });
      return;
    }

    let sizes = DEFAULT_BENCHMARK_SIZES;

    if (Array.isArray(body.sizes) && body.sizes.length > 0) {
      const parsed = body.sizes
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n > 0 && n <= 50000);

      if (parsed.length > 0) {
        sizes = parsed;
      }
    }

    try {
      const result = await runCppBenchmark(scenario, sizes);
      sendJSON(res, 200, result);
    } catch (error) {
      const hint =
        error.message === "Algoritma tidak dikenal."
          ? " Backend C++ belum dikompilasi ulang dengan mode --benchmark. Jalankan perintah kompilasi g++ terlebih dahulu."
          : "";

      sendJSON(res, 500, {
        success: false,
        message: `${error.message}${hint}`,
      });
    }

    return;
  }

  sendJSON(res, 404, {
    success: false,
    message: "Halaman tidak ditemukan.",
  });
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((error) => {
    console.error("Server error:", error);

    if (!res.headersSent) {
      sendJSON(res, 500, {
        success: false,
        message: "Terjadi kesalahan pada server.",
      });
    }
  });
});

server.listen(PORT, () => {
  console.log("================================");
  console.log("       CINEFIND SERVER");
  console.log("================================");
  console.log(`Server berjalan di http://localhost:${PORT}`);
  console.log("Backend: C++");
  console.log("Frontend: HTML, CSS, JavaScript");
  console.log("================================");
});