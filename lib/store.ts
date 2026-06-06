import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jobs } from "./mock-data";
import { ComputeJob, WaitlistEntry } from "./types";

const STORE_DIR = join(process.cwd(), ".data");
const JOBS_STORE_PATH = join(STORE_DIR, "jobs-store.json");
const WAITLIST_STORE_PATH = join(STORE_DIR, "waitlist-store.json");

function ensureStoreDir() {
  if (!existsSync(STORE_DIR)) {
    mkdirSync(STORE_DIR, { recursive: true });
  }
}

function ensureJsonStore<T>(path: string, seedValue: T) {
  ensureStoreDir();

  if (!existsSync(path)) {
    writeFileSync(path, JSON.stringify(seedValue, null, 2), "utf8");
  }
}

export function getJobsStore(): ComputeJob[] {
  ensureJsonStore(JOBS_STORE_PATH, jobs);
  return JSON.parse(readFileSync(JOBS_STORE_PATH, "utf8")) as ComputeJob[];
}

export function saveJobsStore(nextJobs: ComputeJob[]) {
  ensureJsonStore(JOBS_STORE_PATH, jobs);
  writeFileSync(JOBS_STORE_PATH, JSON.stringify(nextJobs, null, 2), "utf8");
}

export function addJob(job: ComputeJob) {
  const currentJobs = getJobsStore();
  const nextJobs = [job, ...currentJobs];
  saveJobsStore(nextJobs);
  return nextJobs;
}

export function getWaitlistStore(): WaitlistEntry[] {
  ensureJsonStore(WAITLIST_STORE_PATH, [] as WaitlistEntry[]);
  return JSON.parse(readFileSync(WAITLIST_STORE_PATH, "utf8")) as WaitlistEntry[];
}

export function addWaitlistEntry(entry: WaitlistEntry) {
  const currentEntries = getWaitlistStore();
  const nextEntries = [entry, ...currentEntries];
  writeFileSync(WAITLIST_STORE_PATH, JSON.stringify(nextEntries, null, 2), "utf8");
  return nextEntries;
}
