import { NextResponse } from "next/server";
import { addJob, getJobsStore } from "@/lib/store";
import { ComputeJob } from "@/lib/types";

export async function GET() {
  return NextResponse.json({ data: getJobsStore() });
}

export async function POST(request: Request) {
  const body = await request.json();

  const job: ComputeJob = {
    id: `job_${crypto.randomUUID().slice(0, 8)}`,
    customerName: body.customerName,
    workloadType: body.workloadType,
    requiredGpuType: body.requiredGpuType,
    estimatedGpuHours: Number(body.estimatedGpuHours),
    maxDelayHours: Number(body.maxDelayHours),
    artifactUri: body.artifactUri ? String(body.artifactUri) : undefined,
    submittedAt: new Date().toISOString(),
    status: "queued"
  };

  addJob(job);

  return NextResponse.json({ data: job }, { status: 201 });
}
