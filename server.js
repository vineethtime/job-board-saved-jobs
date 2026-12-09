// A small job board: a JSON API and one page. Run with `npm start`.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { loadJobs, searchJobs } from "./lib/jobs.js";
import { getSavedJobs, addSavedJob, removeSavedJob } from "./lib/saved.js";

const PORT = Number(process.env.PORT ?? 3000);

const HEARTBEAT_TIMEOUT = 10000;
const activeTabs = new Map();
let shutdownTimer = null;


function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  const chunks = [];

  for await (const chunk of req) {
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString("utf8");

  return JSON.parse(raw);
}

export function createApp({ savedPath } = {}) {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs();
        return sendJson(res, 200, searchJobs(jobs, url.searchParams.get("q")));
      }


      // Register an active browser tab
      if (req.method === "POST" && url.pathname === "/api/heartbeat") {
        let body;

        try {
          body = await readJson(req);
        } catch {
          return sendJson(res, 400, { error: "Invalid JSON body" });
        }

        if (!body || typeof body.tabId !== "string" || !body.tabId) {
          return sendJson(res, 400, { error: "Valid tabId required" });
        }

        activeTabs.set(body.tabId, Date.now());

        if (shutdownTimer) {
          clearTimeout(shutdownTimer);
          shutdownTimer = null;
        }

        return sendJson(res, 200, { success: true });
      }

      // Remove a browser tab when it closes
      if (req.method === "POST" && url.pathname === "/api/heartbeat/close") {
        let body;

        try {
          body = await readJson(req);
        } catch {
          return sendJson(res, 400, { error: "Invalid JSON body" });
        }

        if (body && typeof body.tabId === "string") {
          activeTabs.delete(body.tabId);
        }

        return sendJson(res, 200, { success: true });
      }

      
      if (req.method === "GET" && url.pathname === "/api/saved") {
       const jobs = await getSavedJobs(savedPath);
       return sendJson(res, 200, jobs);
      }
      if (req.method === "POST" && url.pathname === "/api/saved") {
      let body;

      try {
      body = await readJson(req);
      } catch {
      return sendJson(res, 400, { error: "Invalid JSON body" });
      }

      if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      typeof body.jobId !== "string" ||
      !body.jobId.trim()
      ) {
      return sendJson(res, 400, {
      error: "A valid jobId is required"
      });
      }

      const job = await addSavedJob(body.jobId.trim(), savedPath);

      if (!job) {
      return sendJson(res, 404, {
      error: "Job not found"
      });
      }

      return sendJson(res, 201, { job });
      }

      const savedMatch = url.pathname.match(/^\/api\/saved\/([^/]+)$/);

if (req.method === "DELETE" && savedMatch) {
  let jobId;

  try {
    jobId = decodeURIComponent(savedMatch[1]);
  } catch {
    return sendJson(res, 400, { error: "Invalid job ID" });
  }

  const removed = await removeSavedJob(jobId, savedPath);

  if (!removed) {
    return sendJson(res, 404, {
      error: "Saved job not found"
    });
  }

  return sendJson(res, 200, {
    success: true,
    message: "Job removed from saved jobs"
  });
}

      if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/app.js")) {
        const file = url.pathname === "/" ? "index.html" : "app.js";
        const type = file.endsWith(".html") ? "text/html" : "text/javascript";
        const body = await readFile(new URL(`./public/${file}`, import.meta.url));
        res.writeHead(200, { "content-type": `${type}; charset=utf-8` });
        return res.end(body);
      }
      sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      console.error(err);
      sendJson(res, 500, { error: "Something went wrong" });
    }
  });
}



function startHeartbeatMonitor(server) {
  let hasReceivedHeartbeat = false;

  const monitor = setInterval(() => {
    const now = Date.now();

    // Remove tabs that have stopped sending heartbeats
    for (const [tabId, lastSeen] of activeTabs) {
      if (now - lastSeen > HEARTBEAT_TIMEOUT) {
        activeTabs.delete(tabId);
      }
    }

    // Wait until the browser has registered its first tab
    if (activeTabs.size > 0) {
      hasReceivedHeartbeat = true;

      if (shutdownTimer) {
        clearTimeout(shutdownTimer);
        shutdownTimer = null;
      }

      return;
    }

    // Only begin shutdown after at least one tab was registered
    if (hasReceivedHeartbeat && activeTabs.size === 0 && !shutdownTimer) {
      console.log("No active tabs. Shutting down in 10 seconds...");

      shutdownTimer = setTimeout(() => {
        if (activeTabs.size === 0) {
          console.log("No active Job Board tabs. Shutting down.");

          clearInterval(monitor);

          server.close(() => {
            process.exit(0);
          });
        }

        shutdownTimer = null;
      }, 10000);
    }
  }, 1000);
}


// Started directly (npm start), not imported by a test.

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createApp();

  server.listen(PORT, () => {
    const url = `http://localhost:${PORT}`;

    console.log(`Job board on ${url}`);

    startHeartbeatMonitor(server);

    
  });
}
