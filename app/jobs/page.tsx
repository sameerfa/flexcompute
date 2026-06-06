import CustomerPortal from "@/components/customer-portal";
import { getJobsStore } from "@/lib/store";
import { scheduleJobs } from "@/lib/scheduler";
import { getEnergySignals } from "@/lib/services/energy-service";
import { getGpuCapacity } from "@/lib/services/gpu-service";

export const dynamic = "force-dynamic";

export default async function JobsAliasPage() {
  const jobsStore = getJobsStore();
  const [energySignals, gpuCapacity] = await Promise.all([getEnergySignals(), getGpuCapacity()]);
  const scheduled = scheduleJobs(jobsStore, energySignals, gpuCapacity);

  return (
    <CustomerPortal
      initialJobs={[...jobsStore]}
      initialScheduled={scheduled}
    />
  );
}
