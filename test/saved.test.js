import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { createApp } from "../server.js";

async function setup(t) {
  const dir = await mkdtemp(join(tmpdir(), "job-board-"));
  const file = join(dir, "saved.json");
  await writeFile(file, "[]");
  const server = createApp(file);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const url = `http://127.0.0.1:${server.address().port}/api/saved`;
  t.after(async () => {
    server.close();
    await rm(dir, { recursive: true });
  });
  return { url, file };
}

async function saveJob(url, jobId) {
  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ jobId })
  });
}

//test 1
test("saved jobs list is initially empty", async (t) => {
  const { url } = await setup(t);
  const res = await fetch(url);
  const jobs = await res.json();
  assert.equal(res.status, 200);
  assert.deepEqual(jobs, []);
});

//test 2
test("saves and retrieves a job", async (t) => {
  const { url } = await setup(t);
  const res = await saveJob(url, "j2");
  assert.equal(res.status, 200);
  const response = await fetch(url);
  const jobs = await response.json();
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].id, "j2");
  assert.equal(jobs[0].title, "Frontend Developer Intern");
});

//test 3
test("does not save duplicate jobs", async (t) => {
  const { url } = await setup(t);
  await saveJob(url, "j1");
  await saveJob(url, "j1");
  const res = await fetch(url);
  const jobs = await res.json();
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].id, "j1");
});

//test 4
test("removes a saved job", async (t) => {
  const { url } = await setup(t);
  await saveJob(url, "j1");
  await saveJob(url, "j2");
  const res = await fetch(`${url}/j1`, {
    method: "DELETE"
  });
  assert.equal(res.status, 200);
  const response = await fetch(url);
  const jobs = await response.json();
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].id, "j2");
});

//test 5
test("returns an error for an unknown job ID", async (t) => {
  const { url } = await setup(t);
  const res = await saveJob(url, "j999");
  const data = await res.json();
  assert.equal(res.status, 404);
  assert.equal(data.error, "Job not found");
});

//test 6
test("returns an error for a missing job ID", async (t) => {
  const { url } = await setup(t);
  const res = await saveJob(url, "");
  const data = await res.json();
  assert.equal(res.status, 400);
  assert.equal(data.error, "Job ID is required");
});

//test 7
test("returns an error when removing an unknown job", async (t) => {
  const { url } = await setup(t);
  const res = await fetch(`${url}/j999`, {
    method: "DELETE"
  });
  const data = await res.json();
  assert.equal(res.status, 404);
  assert.equal(data.error, "Job not found");
});

//test 8
test("stores saved job IDs in the JSON file", async (t) => {
  const { url, file } = await setup(t);
  await saveJob(url, "j1");
  await saveJob(url, "j2");
  const data = await readFile(file, "utf8");
  const savedIds = JSON.parse(data);
  assert.deepEqual(savedIds, ["j1", "j2"]);
});
