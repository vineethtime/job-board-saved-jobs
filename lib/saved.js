
import { readFile, writeFile } from "node:fs/promises";
import { loadJobs, findJob } from "./jobs.js";

const SAVED_FILE = new URL("../saved.json", import.meta.url);

export async function loadSavedIds(path = SAVED_FILE) {
  try {
    const raw = await readFile(path, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

export async function saveSavedIds(ids, path = SAVED_FILE) {
  await writeFile(path, JSON.stringify(ids, null, 2), "utf8");
}

export async function getSavedJobs(
  savedPath = SAVED_FILE,
  jobsPath
) {
  const jobs = await loadJobs(jobsPath);
  const savedIds = await loadSavedIds(savedPath);

  return savedIds
    .map((id) => findJob(jobs, id))
    .filter(Boolean);
}

export async function addSavedJob(
  jobId,
  savedPath = SAVED_FILE,
  jobsPath
) {
  const jobs = await loadJobs(jobsPath);
  const job = findJob(jobs, jobId);

  if (!job) {
    return null;
  }

  const savedIds = await loadSavedIds(savedPath);

  if (!savedIds.includes(jobId)) {
    savedIds.push(jobId);
    await saveSavedIds(savedIds, savedPath);
  }

  return job;
}

export async function removeSavedJob(
  jobId,
  savedPath = SAVED_FILE
) {
  const savedIds = await loadSavedIds(savedPath);

  if (!savedIds.includes(jobId)) {
    return false;
  }

  const updatedIds = savedIds.filter((id) => id !== jobId);

  await saveSavedIds(updatedIds, savedPath);

  return true;
}
