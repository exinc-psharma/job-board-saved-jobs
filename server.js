// A small job board: a JSON API and one page. Run with `npm start`.
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { loadJobs, searchJobs, findJob } from "./lib/jobs.js";

const PORT = Number(process.env.PORT ?? 3000);

const savedFile = new URL("./saved.json", import.meta.url);

function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

export function createApp(file = savedFile) {
  async function getSavedJobs() {
    const data = await readFile(file, "utf8");
    return JSON.parse(data);
  }
  async function updateSavedJobs(savedJobs) {
    await writeFile(file, JSON.stringify(savedJobs));
  }
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs();
        return sendJson(res, 200, searchJobs(jobs, url.searchParams.get("q")));
      }
      if (req.method === "GET" && url.pathname === "/api/saved") {
        const jobs = await loadJobs();
        const savedIds = await getSavedJobs();
        const savedJobs = jobs.filter(job => savedIds.includes(job.id));      //saves the jobs that are saved by the user
        return sendJson(res, 200, savedJobs);
      }
      if (req.method === "POST" && url.pathname === "/api/saved") {
        let body = "";
        for await (const chunk of req) {
          body += chunk;
        }
        let jobId;
        try {
          jobId = JSON.parse(body)?.jobId;
        } catch {
          return sendJson(res, 400, { error: "Invalid JSON" });
        }
        if (typeof jobId !== "string" || !jobId.trim()) {
          return sendJson(res, 400, { error: "Job ID is required" });
        }
        jobId = jobId.trim();
        const jobs = await loadJobs();                     //for checking if the job exists before saving
        const job = findJob(jobs, jobId);
        if (!job) {
          return sendJson(res, 404, { error: "Job not found" });
        }
        const savedIds = await getSavedJobs();             //for handling duplicates
        if (!savedIds.includes(jobId)) {
          savedIds.push(jobId);
          await updateSavedJobs(savedIds);
        }
        return sendJson(res, 200, { message: "Job saved successfully" });
      }
      if (req.method === "DELETE" && url.pathname.startsWith("/api/saved/")) {
        const jobId = url.pathname.slice("/api/saved/".length);
        const jobs = await loadJobs();
        const job = findJob(jobs, jobId);
        if (!job) {
          return sendJson(res, 404, { error: "Job not found" });
        }
        const savedIds = await getSavedJobs();
        const updatedIds = savedIds.filter(id => id !== jobId);           //filtering out the job id to be deleted from the saved jobs
        await updateSavedJobs(updatedIds);
        return sendJson(res, 200, { message: "Job removed successfully" });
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

// Started directly (npm start), not imported by a test.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createApp().listen(PORT, () => console.log(`Job board on http://localhost:${PORT}`));
}
