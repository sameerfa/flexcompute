import { NextResponse } from "next/server";
import { getJobsStore } from "@/lib/store";
import { scheduleJobs } from "@/lib/scheduler";
import { getEnergySignals } from "@/lib/services/energy-service";
import { getGpuCapacity } from "@/lib/services/gpu-service";

export async function POST() {
  const [energySignals, gpuCapacity] = await Promise.all([getEnergySignals(), getGpuCapacity()]);
  const scheduled = scheduleJobs(getJobsStore(), energySignals, gpuCapacity);
  return NextResponse.json({ data: scheduled });
}
