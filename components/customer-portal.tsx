"use client";

import { FormEvent, useState } from "react";
import { ComputeJob, ScheduledJob } from "@/lib/types";

type CustomerPortalProps = {
  initialJobs: ComputeJob[];
  initialScheduled: ScheduledJob[];
};

type JobsResponse = {
  data: ComputeJob[];
};

type ScheduleResponse = {
  data: ScheduledJob[];
};

function statusLabel(job: ComputeJob, scheduledMap: Map<string, ScheduledJob>) {
  if (job.status !== "queued") {
    return job.status;
  }

  if (scheduledMap.has(job.id)) {
    return "planned";
  }

  return "queued";
}

export default function CustomerPortal({
  initialJobs,
  initialScheduled
}: CustomerPortalProps) {
  const [jobs, setJobs] = useState(initialJobs);
  const [scheduled, setScheduled] = useState(initialScheduled);
  const [result, setResult] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const scheduledMap = new Map(scheduled.map((job) => [job.id, job]));
  const plannedJobs = jobs.filter((job) => scheduledMap.has(job.id)).length;
  const queuedJobs = jobs.filter((job) => !scheduledMap.has(job.id)).length;
  const estimatedSpend = scheduled.reduce((sum, job) => sum + job.estimatedTotalCost, 0);

  async function refreshJobsAndSchedule() {
    const [jobsResponse, scheduleResponse] = await Promise.all([
      fetch("/api/jobs", { cache: "no-store" }),
      fetch("/api/schedule", { method: "POST" })
    ]);

    const jobsPayload = (await jobsResponse.json()) as JobsResponse;
    const schedulePayload = (await scheduleResponse.json()) as ScheduleResponse;

    setJobs(jobsPayload.data);
    setScheduled(schedulePayload.data);
  }

  async function submitJob(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      customerName: String(formData.get("customerName")),
      workloadType: String(formData.get("workloadType")),
      requiredGpuType: String(formData.get("requiredGpuType")),
      estimatedGpuHours: Number(formData.get("estimatedGpuHours")),
      maxDelayHours: Number(formData.get("maxDelayHours")),
      artifactUri: String(formData.get("artifactUri") || "")
    };

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      await refreshJobsAndSchedule();
      setResult(JSON.stringify(data, null, 2));
      form.reset();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <section className="hero">
        <span className="eyebrow">Customer Portal</span>
        <h1>Track your batch jobs and hand Flex Compute the waiting game.</h1>
        <p>
          Submit delay-tolerant AI workloads, watch their queue status, and see the current
          dispatch plan without caring which region or provider the scheduler picks behind
          the scenes.
        </p>
      </section>

      <section className="grid">
        <div className="card">
          <span className="muted">Jobs in portal</span>
          <div className="metric">{jobs.length}</div>
          <span className="good">{plannedJobs} currently have a dispatch plan</span>
        </div>
        <div className="card">
          <span className="muted">Still queued</span>
          <div className="metric">{queuedJobs}</div>
          <span className="warn">Waiting for a better price / energy window</span>
        </div>
        <div className="card">
          <span className="muted">Projected total spend</span>
          <div className="metric">€{estimatedSpend.toFixed(0)}</div>
          <span className="good">Based on the current scheduler outlook</span>
        </div>
      </section>

      <section className="customerGrid">
        <div className="card">
          <div className="sectionHeader">
            <div>
              <h2>Upload a new job</h2>
              <p className="muted">
                Give the scheduler the workload profile and a delay window. It handles the rest.
              </p>
            </div>
          </div>
          <form className="form" onSubmit={submitJob}>
            <label>
              Customer name
              <input name="customerName" placeholder="Acme AI Lab" required />
            </label>
            <label>
              Workload type
              <select name="workloadType" required>
                <option value="training">Training</option>
                <option value="fine-tuning">Fine-tuning</option>
                <option value="batch-inference">Batch inference</option>
              </select>
            </label>
            <label>
              Required GPU
              <select name="requiredGpuType" required>
                <option value="A100">A100</option>
                <option value="H100">H100</option>
                <option value="L40S">L40S</option>
              </select>
            </label>
            <label>
              Estimated GPU hours
              <input name="estimatedGpuHours" type="number" min="1" defaultValue="50" required />
            </label>
            <label>
              Maximum delay in hours
              <input name="maxDelayHours" type="number" min="1" defaultValue="8" required />
            </label>
            <label>
              Artifact URL
              <input
                name="artifactUri"
                type="url"
                placeholder="https://storage.example.com/jobs/run-123"
              />
            </label>
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Uploading..." : "Upload job"}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="sectionHeader">
            <div>
              <h2>Latest API response</h2>
              <p className="muted">
                Handy for the demo: see exactly what the mocked backend accepted.
              </p>
            </div>
          </div>
          <pre>{result || "Upload a job to see the API response here."}</pre>
        </div>
      </section>

      <section className="card" style={{ marginTop: 18 }}>
        <div className="sectionHeader">
          <div>
            <h2>Your jobs</h2>
            <p className="muted">
              Status reflects the live queue, while the placement card shows the scheduler’s
              current best plan.
            </p>
          </div>
        </div>
        <div className="jobList">
          {jobs.map((job) => {
            const projectedPlacement = scheduledMap.get(job.id);
            const label = statusLabel(job, scheduledMap);

            return (
              <article key={job.id} className="jobCard">
                <div className="jobCardHeader">
                  <div>
                    <h3>{job.customerName}</h3>
                    <p>
                      {job.workloadType}
                      <span className="muted"> · {job.requiredGpuType}</span>
                    </p>
                  </div>
                  <span className={`statusPill status-${label.replace(/\s+/g, "-")}`}>
                    {label}
                  </span>
                </div>
                <div className="detailGrid">
                  <div>
                    <span className="detailLabel">Submitted</span>
                    <strong>{new Date(job.submittedAt).toLocaleString()}</strong>
                  </div>
                  <div>
                    <span className="detailLabel">GPU hours</span>
                    <strong>{job.estimatedGpuHours}</strong>
                  </div>
                  <div>
                    <span className="detailLabel">Max delay</span>
                    <strong>{job.maxDelayHours}h</strong>
                  </div>
                  <div>
                    <span className="detailLabel">Artifact</span>
                    <strong>{job.artifactUri || "Not provided"}</strong>
                  </div>
                </div>

                {projectedPlacement ? (
                  <div className="placementCard">
                    <span className="detailLabel">Current dispatch plan</span>
                    <div className="routeLine">
                      <span>{projectedPlacement.scheduledRegion}</span>
                      <span className="routeArrow">→</span>
                      <span>{projectedPlacement.scheduledProvider}</span>
                    </div>
                    <p className="muted">
                      Estimated total cost €{projectedPlacement.estimatedTotalCost} with
                      {" "}
                      {projectedPlacement.estimatedEnergyKwh} kWh energy draw.
                    </p>
                  </div>
                ) : (
                  <p className="muted">
                    No dispatch plan yet. The job is still waiting for compatible GPU capacity and
                    a strong energy window.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
