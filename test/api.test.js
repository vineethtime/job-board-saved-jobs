
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../server.js";

let tempDir;
let savedPath;
let server;
let baseUrl;

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), "job-board-api-test-"));
  savedPath = join(tempDir, "saved.json");
  await writeFile(savedPath, "[]", "utf8");

  server = createApp({ savedPath });

  await new Promise((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });

  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterEach(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });

  await rm(tempDir, { recursive: true, force: true });
});

test("GET /api/saved returns an empty array initially", async () => {
  const response = await fetch(`${baseUrl}/api/saved`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), []);
});

test("POST /api/saved saves a valid job", async () => {
  const response = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jobId: "j1" })
  });

  const data = await response.json();

  assert.equal(response.status, 201);
  assert.equal(data.job.id, "j1");
});

test("POST /api/saved does not save duplicate jobs", async () => {
  const options = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jobId: "j1" })
  };

  await fetch(`${baseUrl}/api/saved`, options);
  await fetch(`${baseUrl}/api/saved`, options);

  const response = await fetch(`${baseUrl}/api/saved`);
  const jobs = await response.json();

  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].id, "j1");
});

test("POST /api/saved returns 404 for an unknown job", async () => {
  const response = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jobId: "unknown" })
  });

  assert.equal(response.status, 404);
});

test("POST /api/saved returns 400 for invalid JSON", async () => {
  const response = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: '{"jobId":'
  });

  assert.equal(response.status, 400);
});

test("POST /api/saved returns 400 when jobId is invalid", async () => {
  const response = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jobId: 123 })
  });

  assert.equal(response.status, 400);
});

test("DELETE /api/saved/:jobId removes a saved job", async () => {
  await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jobId: "j1" })
  });

  const response = await fetch(`${baseUrl}/api/saved/j1`, {
    method: "DELETE"
  });

  assert.equal(response.status, 200);

  const savedResponse = await fetch(`${baseUrl}/api/saved`);
  assert.deepEqual(await savedResponse.json(), []);
});

test("DELETE /api/saved/:jobId returns 404 for an unsaved job", async () => {
  const response = await fetch(`${baseUrl}/api/saved/j1`, {
    method: "DELETE"
  });

  assert.equal(response.status, 404);
});
