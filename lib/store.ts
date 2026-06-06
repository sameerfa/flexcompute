import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { jobs } from "./mock-data";
import { ComputeJob, WaitlistEntry } from "./types";

const STORE_DIR = process.env.VERCEL
  ? join(tmpdir(), "flex-compute-data")
  : join(process.cwd(), ".data");
const JOBS_STORE_PATH = join(STORE_DIR, "jobs-store.json");
const WAITLIST_STORE_PATH = join(STORE_DIR, "waitlist-store.json");
const memoryStore = {
  jobs: cloneValue(jobs),
  waitlist: [] as WaitlistEntry[]
};

function cloneValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function ensureStoreDir() {
  if (!existsSync(STORE_DIR)) {
    mkdirSync(STORE_DIR, { recursive: true });
  }
}

function ensureJsonStore<T>(path: string, seedValue: T) {
  try {
    ensureStoreDir();

    if (!existsSync(path)) {
      writeFileSync(path, JSON.stringify(seedValue, null, 2), "utf8");
    }
    return true;
  } catch {
    return false;
  }
}

export function getJobsStore(): ComputeJob[] {
  try {
    if (ensureJsonStore(JOBS_STORE_PATH, jobs)) {
      return JSON.parse(readFileSync(JOBS_STORE_PATH, "utf8")) as ComputeJob[];
    }
  } catch {
    // Fall through to the in-memory demo store when the runtime filesystem is unavailable.
  }

  return cloneValue(memoryStore.jobs);
}

export function saveJobsStore(nextJobs: ComputeJob[]) {
  memoryStore.jobs = cloneValue(nextJobs);

  try {
    if (ensureJsonStore(JOBS_STORE_PATH, jobs)) {
      writeFileSync(JOBS_STORE_PATH, JSON.stringify(nextJobs, null, 2), "utf8");
    }
  } catch {
    // The app is still a demo if the Vercel runtime discards writes between invocations.
  }
}

export function addJob(job: ComputeJob) {
  const currentJobs = getJobsStore();
  const nextJobs = [job, ...currentJobs];
  saveJobsStore(nextJobs);
  return nextJobs;
}

export function getWaitlistStore(): WaitlistEntry[] {
  try {
    if (ensureJsonStore(WAITLIST_STORE_PATH, [] as WaitlistEntry[])) {
      return JSON.parse(readFileSync(WAITLIST_STORE_PATH, "utf8")) as WaitlistEntry[];
    }
  } catch {
    // Fall through to the in-memory demo store when the runtime filesystem is unavailable.
  }

  return cloneValue(memoryStore.waitlist);
}

export function addWaitlistEntry(entry: WaitlistEntry) {
  const currentEntries = getWaitlistStore();
  const nextEntries = [entry, ...currentEntries];
  memoryStore.waitlist = cloneValue(nextEntries);

  try {
    if (ensureJsonStore(WAITLIST_STORE_PATH, [] as WaitlistEntry[])) {
      writeFileSync(WAITLIST_STORE_PATH, JSON.stringify(nextEntries, null, 2), "utf8");
    }
  } catch {
    // The waitlist still works as a demo even if the deployment runtime is ephemeral.
  }

  return nextEntries;
}
