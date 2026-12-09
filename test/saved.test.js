
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtemp,
  rm,
  writeFile
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  loadSavedIds,
  saveSavedIds,
  getSavedJobs,
  addSavedJob,
  removeSavedJob
} from "../lib/saved.js";

let tempDir;
let savedPath;

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), "job-board-test-"));
  savedPath = join(tempDir, "saved.json");

  await writeFile(savedPath, "[]", "utf8");
});

afterEach(async () => {
  await rm(tempDir, { recursive: true, force: true });
});

test("loads an empty saved jobs file", async () => {
  assert.deepEqual(await loadSavedIds(savedPath), []);
});

test("saves and loads job IDs", async () => {
  await saveSavedIds(["j1", "j2"], savedPath);

  assert.deepEqual(await loadSavedIds(savedPath), ["j1", "j2"]);
});

test("saves a valid job", async () => {
  const job = await addSavedJob("j1", savedPath);

  assert.equal(job.id, "j1");
  assert.deepEqual(await loadSavedIds(savedPath), ["j1"]);
});

test("does not save duplicate jobs", async () => {
  await addSavedJob("j1", savedPath);
  await addSavedJob("j1", savedPath);

  assert.deepEqual(await loadSavedIds(savedPath), ["j1"]);
});

test("returns null for an unknown job", async () => {
  const result = await addSavedJob("j99", savedPath);

  assert.equal(result, null);
  assert.deepEqual(await loadSavedIds(savedPath), []);
});

test("returns complete saved job details", async () => {
  await addSavedJob("j1", savedPath);

  const jobs = await getSavedJobs(savedPath);

  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].id, "j1");
  assert.equal(jobs[0].title, "Data Analyst Intern");
});

test("removes a saved job", async () => {
  await addSavedJob("j1", savedPath);

  const result = await removeSavedJob("j1", savedPath);

  assert.equal(result, true);
  assert.deepEqual(await loadSavedIds(savedPath), []);
});

test("returns false when removing an unsaved job", async () => {
  const result = await removeSavedJob("j1", savedPath);

  assert.equal(result, false);
});

test("saved jobs persist when loaded again", async () => {
  await saveSavedIds(["j1", "j2"], savedPath);

  const reloadedIds = await loadSavedIds(savedPath);

  assert.deepEqual(reloadedIds, ["j1", "j2"]);
});
