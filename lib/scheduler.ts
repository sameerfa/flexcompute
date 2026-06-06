import { getMockEnergySignals, gpuCapacity } from "./mock-data";
import { ComputeJob, EnergySignal, GpuCapacity, ScheduledJob } from "./types";

const GPU_KWH_PER_HOUR = {
  A100: 0.4,
  H100: 0.7,
  L40S: 0.32
};

type SchedulerCandidate = {
  capacity: GpuCapacity;
  signal: EnergySignal;
  estimatedEnergyKwh: number;
  energyCost: number;
  gpuCost: number;
  totalCost: number;
  score: number;
};

export function scheduleJobs(
  jobs: ComputeJob[],
  energySignals: EnergySignal[] = getMockEnergySignals(),
  availableGpuCapacity: GpuCapacity[] = gpuCapacity
): ScheduledJob[] {
  return jobs
    .filter((job) => job.status === "queued")
    .map((job) => {
      const candidates = availableGpuCapacity
        .filter(
          (capacity) =>
            capacity.gpuType === job.requiredGpuType &&
            capacity.availableGpuHours >= job.estimatedGpuHours
        )
        .map<SchedulerCandidate | null>((capacity) => {
          const signal = energySignals.find((energy) => energy.region === capacity.region);
          if (!signal || signal.availableSurplusMw === undefined || signal.priceEurPerMwh === undefined) {
            return null;
          }

          const estimatedEnergyKwh = job.estimatedGpuHours * GPU_KWH_PER_HOUR[job.requiredGpuType];
          const availableSurplusKwh = signal.availableSurplusMw * 1000;
          const canUseSurplus = availableSurplusKwh >= estimatedEnergyKwh;
          if (!canUseSurplus) return null;

          const energyCost = estimatedEnergyKwh * (signal.priceEurPerMwh / 1000);
          const gpuCost = job.estimatedGpuHours * capacity.basePriceEurPerGpuHour;
          const totalCost = energyCost + gpuCost;
          const carbonIntensity = signal.carbonIntensityGco2PerKwh ?? 250;
          const renewableBonus =
            (signal.renewableSharePercent ?? signal.renewableSurplusScore ?? 0) / 100;

          return {
            capacity,
            signal,
            estimatedEnergyKwh,
            energyCost,
            gpuCost,
            totalCost,
            score: totalCost + carbonIntensity / 1000 - renewableBonus
          };
        })
        .filter((candidate): candidate is SchedulerCandidate => candidate !== null)
        .sort((a, b) => a.score - b.score);

      const best = candidates[0];
      if (!best) return null;

      const signalSources = best.signal.sourceLabels ?? [best.signal.source];

      return {
        ...job,
        status: "scheduled",
        scheduledRegion: best.capacity.region,
        scheduledProvider: best.capacity.provider,
        energyPriceEurPerKwh: Number((best.signal.priceEurPerMwh! / 1000).toFixed(4)),
        estimatedEnergyKwh: Number(best.estimatedEnergyKwh.toFixed(2)),
        estimatedEnergyCost: Number(best.energyCost.toFixed(2)),
        estimatedGpuCost: Number(best.gpuCost.toFixed(2)),
        estimatedTotalCost: Number(best.totalCost.toFixed(2)),
        carbonIntensity: best.signal.carbonIntensityGco2PerKwh ?? 0,
        reason: `Matched ${job.requiredGpuType} capacity in ${best.capacity.region} with ${(best.signal.availableSurplusMw! * 1000).toFixed(0)} kWh-equivalent surplus, energy at €${(best.signal.priceEurPerMwh! / 1000).toFixed(3)}/kWh, and sources ${signalSources.join(", ")}.`
      } satisfies ScheduledJob;
    })
    .filter(Boolean) as ScheduledJob[];
}
