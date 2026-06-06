import { ComputeJob, EnergySignal, GpuCapacity, ScheduledJob } from "@/lib/types";

type AdminDashboardProps = {
  energySignals: EnergySignal[];
  gpuCapacity: GpuCapacity[];
  jobs: ComputeJob[];
  scheduled: ScheduledJob[];
};

function formatNumber(value?: number, digits = 0) {
  if (value === undefined) {
    return "n/a";
  }

  return value.toFixed(digits);
}

function scale(value: number, max: number, minimum = 12) {
  if (max <= 0) {
    return minimum;
  }

  return Math.max(minimum, (value / max) * 100);
}

function inverseScale(value: number, max: number, minimum = 12) {
  if (max <= 0) {
    return minimum;
  }

  return Math.max(minimum, 100 - (value / max) * 100);
}

function SourcePills({ sources }: { sources: string[] }) {
  return (
    <div className="chipRow">
      {sources.map((source) => (
        <span key={source} className="chip">
          {source.replace("_", " ")}
        </span>
      ))}
    </div>
  );
}

function Meter({
  label,
  value,
  width,
  tone = "sky"
}: {
  label: string;
  value: string;
  width: number;
  tone?: "sky" | "mint" | "gold" | "rose";
}) {
  return (
    <div className="meter">
      <div className="meterTop">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div className="meterTrack">
        <div className={`meterFill meter-${tone}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

function EnergySignalCard({
  signal,
  maxSurplus,
  maxPrice,
  maxCarbon
}: {
  signal: EnergySignal;
  maxSurplus: number;
  maxPrice: number;
  maxCarbon: number;
}) {
  const sources = signal.sourceLabels ?? [signal.source];

  return (
    <article className="vizCard">
      <div className="vizHeader">
        <div>
          <h3>{signal.region}</h3>
          <p>
            {signal.countryCode} grid window
            <span className="muted"> · {new Date(signal.timestamp).toLocaleString()}</span>
          </p>
        </div>
        <SourcePills sources={sources} />
      </div>
      <div className="meterGroup">
        <Meter
          label="Renewable surplus score"
          value={`${formatNumber(signal.renewableSurplusScore)} / 100`}
          width={signal.renewableSurplusScore ?? 0}
          tone="sky"
        />
        <Meter
          label="Available surplus"
          value={`${formatNumber(signal.availableSurplusMw, 2)} MW`}
          width={scale(signal.availableSurplusMw ?? 0, maxSurplus)}
          tone="mint"
        />
        <Meter
          label="Price advantage"
          value={
            signal.priceEurPerMwh === undefined
              ? "n/a"
              : `€${formatNumber(signal.priceEurPerMwh, 0)}/MWh`
          }
          width={
            signal.priceEurPerMwh === undefined
              ? 12
              : inverseScale(signal.priceEurPerMwh, maxPrice)
          }
          tone="gold"
        />
        <Meter
          label="Grid cleanliness"
          value={
            signal.carbonIntensityGco2PerKwh === undefined
              ? "n/a"
              : `${formatNumber(signal.carbonIntensityGco2PerKwh, 0)} g/kWh`
          }
          width={
            signal.carbonIntensityGco2PerKwh === undefined
              ? 12
              : inverseScale(signal.carbonIntensityGco2PerKwh, maxCarbon)
          }
          tone="rose"
        />
      </div>
    </article>
  );
}

function GpuCapacityCard({
  gpu,
  maxGpuHours,
  maxGpuPrice
}: {
  gpu: GpuCapacity;
  maxGpuHours: number;
  maxGpuPrice: number;
}) {
  return (
    <article className="vizCard compactCard">
      <div className="vizHeader">
        <div>
          <h3>{gpu.gpuType}</h3>
          <p>
            {gpu.provider}
            <span className="muted"> · {gpu.region}</span>
          </p>
        </div>
        <span className="microBadge">€{gpu.basePriceEurPerGpuHour}/GPUh</span>
      </div>
      <div className="meterGroup">
        <Meter
          label="Available capacity"
          value={`${gpu.availableGpuHours} GPUh`}
          width={scale(gpu.availableGpuHours, maxGpuHours)}
          tone="sky"
        />
        <Meter
          label="Price competitiveness"
          value={`€${gpu.basePriceEurPerGpuHour}/GPUh`}
          width={inverseScale(gpu.basePriceEurPerGpuHour, maxGpuPrice)}
          tone="mint"
        />
      </div>
    </article>
  );
}

function ScheduleCard({
  job,
  maxCost,
  maxEnergy
}: {
  job: ScheduledJob;
  maxCost: number;
  maxEnergy: number;
}) {
  const energyShare = job.estimatedTotalCost
    ? Math.max(6, (job.estimatedEnergyCost / job.estimatedTotalCost) * 100)
    : 0;
  const gpuShare = Math.max(16, 100 - energyShare);

  return (
    <article className="scheduleCard">
      <div className="scheduleHeader">
        <div>
          <div className="scheduleTitle">{job.customerName}</div>
          <p>
            {job.workloadType}
            <span className="muted"> · {job.requiredGpuType}</span>
          </p>
        </div>
        <span className="badge">{job.id}</span>
      </div>
      <div className="routeLine">
        <span>{job.scheduledRegion}</span>
        <span className="routeArrow">→</span>
        <span>{job.scheduledProvider}</span>
      </div>
      <div className="stackTrack" aria-label={`Cost breakdown for ${job.customerName}`}>
        <div className="stackSegment stackEnergy" style={{ width: `${energyShare}%` }} />
        <div className="stackSegment stackGpu" style={{ width: `${gpuShare}%` }} />
      </div>
      <div className="legendRow">
        <span>Energy €{job.estimatedEnergyCost}</span>
        <span>GPU €{job.estimatedGpuCost}</span>
        <span>Total €{job.estimatedTotalCost}</span>
      </div>
      <div className="meterGroup">
        <Meter
          label="Energy draw"
          value={`${job.estimatedEnergyKwh} kWh`}
          width={scale(job.estimatedEnergyKwh, maxEnergy)}
          tone="gold"
        />
        <Meter
          label="Total cost"
          value={`€${job.estimatedTotalCost}`}
          width={scale(job.estimatedTotalCost, maxCost)}
          tone="sky"
        />
      </div>
      <p className="muted scheduleReason">{job.reason}</p>
    </article>
  );
}

type SlotCandidate = {
  provider: string;
  region: string;
  gpuType: string;
  availableGpuHours: number;
  startsAt: string;
  renewableSurplusScore: number;
  priceEurPerMwh?: number;
};

export default function AdminDashboard({
  energySignals,
  gpuCapacity,
  jobs,
  scheduled
}: AdminDashboardProps) {
  const totalSurplus = energySignals.reduce(
    (sum, signal) => sum + (signal.availableSurplusMw ?? 0),
    0
  );
  const totalGpuHours = gpuCapacity.reduce((sum, gpu) => sum + gpu.availableGpuHours, 0);
  const activeEnergySources = Array.from(
    new Set(energySignals.flatMap((signal) => signal.sourceLabels ?? [signal.source]))
  );
  const maxSurplus = Math.max(...energySignals.map((signal) => signal.availableSurplusMw ?? 0), 1);
  const maxPrice = Math.max(...energySignals.map((signal) => signal.priceEurPerMwh ?? 0), 1);
  const maxCarbon = Math.max(
    ...energySignals.map((signal) => signal.carbonIntensityGco2PerKwh ?? 0),
    1
  );
  const maxGpuHours = Math.max(...gpuCapacity.map((gpu) => gpu.availableGpuHours), 1);
  const maxGpuPrice = Math.max(...gpuCapacity.map((gpu) => gpu.basePriceEurPerGpuHour), 1);
  const maxScheduledCost = Math.max(...scheduled.map((job) => job.estimatedTotalCost), 1);
  const maxScheduledEnergy = Math.max(...scheduled.map((job) => job.estimatedEnergyKwh), 1);

  const jobsByUrgency = [...jobs].sort(
    (left, right) => left.maxDelayHours - right.maxDelayHours
  );
  const oldestQueuedJob = [...jobs].sort(
    (left, right) =>
      new Date(left.submittedAt).getTime() - new Date(right.submittedAt).getTime()
  )[0];
  const nextJobToAssign =
    [...scheduled].sort(
      (left, right) =>
        new Date(left.submittedAt).getTime() - new Date(right.submittedAt).getTime()
    )[0] ?? null;
  const unscheduledJobs = jobs.filter(
    (job) => !scheduled.some((scheduledJob) => scheduledJob.id === job.id)
  );

  const slotCandidates = gpuCapacity
    .map<SlotCandidate | null>((gpu) => {
      const signal = energySignals.find((energy) => energy.region === gpu.region);
      if (!signal) {
        return null;
      }

      return {
        provider: gpu.provider,
        region: gpu.region,
        gpuType: gpu.gpuType,
        availableGpuHours: gpu.availableGpuHours,
        startsAt: signal.timestamp,
        renewableSurplusScore: signal.renewableSurplusScore ?? 0,
        priceEurPerMwh: signal.priceEurPerMwh
      };
    })
    .filter((candidate): candidate is SlotCandidate => candidate !== null)
    .sort((left, right) => {
      const timeDelta =
        new Date(left.startsAt).getTime() - new Date(right.startsAt).getTime();

      if (timeDelta !== 0) {
        return timeDelta;
      }

      return right.renewableSurplusScore - left.renewableSurplusScore;
    });

  const nextFreeSlot = slotCandidates[0] ?? null;

  const demandByGpuType = jobs.reduce<Record<string, number>>((accumulator, job) => {
    accumulator[job.requiredGpuType] =
      (accumulator[job.requiredGpuType] ?? 0) + job.estimatedGpuHours;
    return accumulator;
  }, {});
  const supplyByGpuType = gpuCapacity.reduce<Record<string, number>>((accumulator, gpu) => {
    accumulator[gpu.gpuType] = (accumulator[gpu.gpuType] ?? 0) + gpu.availableGpuHours;
    return accumulator;
  }, {});

  const mostConstrainedGpuType = Object.entries(demandByGpuType)
    .map(([gpuType, demandHours]) => {
      const supplyHours = supplyByGpuType[gpuType] ?? 1;
      return {
        gpuType,
        demandHours,
        supplyHours,
        pressure: demandHours / supplyHours
      };
    })
    .sort((left, right) => right.pressure - left.pressure)[0];

  const plannedCoverage = jobs.length ? Math.round((scheduled.length / jobs.length) * 100) : 0;
  const urgentJobs = jobsByUrgency.filter((job) => job.maxDelayHours <= 6).length;

  return (
    <>
      <section className="hero">
        <span className="eyebrow">Admin Operations</span>
        <h1>Run the dispatch floor for flexible AI energy arbitrage.</h1>
        <p>
          This is the operator surface: monitor where supply is opening up, which job should go
          next, and where queue risk is building before cheap and clean windows close.
        </p>
      </section>

      <section className="grid">
        <div className="card">
          <span className="muted">Renewable headroom</span>
          <div className="metric">{totalSurplus.toFixed(2)} MW</div>
          <span className="good">{activeEnergySources.join(" + ")}</span>
        </div>
        <div className="card">
          <span className="muted">GPU supply online</span>
          <div className="metric">{totalGpuHours.toLocaleString()} GPUh</div>
          <span className="good">{gpuCapacity.length} regional supply lanes</span>
        </div>
        <div className="card">
          <span className="muted">Jobs with a current plan</span>
          <div className="metric">{plannedCoverage}%</div>
          <span className="warn">{scheduled.length} of {jobs.length} queued jobs mapped</span>
        </div>
      </section>

      <section className="opsGrid">
        <article className="opsCard">
          <span className="opsLabel">Next job to assign</span>
          {nextJobToAssign ? (
            <>
              <h3>{nextJobToAssign.customerName}</h3>
              <p>
                {nextJobToAssign.workloadType}
                <span className="muted"> · {nextJobToAssign.requiredGpuType}</span>
              </p>
              <div className="opsValue">
                {nextJobToAssign.scheduledRegion} → {nextJobToAssign.scheduledProvider}
              </div>
              <p className="muted">
                Estimated total cost €{nextJobToAssign.estimatedTotalCost} for
                {" "}
                {nextJobToAssign.estimatedEnergyKwh} kWh.
              </p>
            </>
          ) : (
            <p className="muted">No job currently fits the available energy and GPU windows.</p>
          )}
        </article>

        <article className="opsCard">
          <span className="opsLabel">Next free slot</span>
          {nextFreeSlot ? (
            <>
              <h3>{nextFreeSlot.region}</h3>
              <p>
                {nextFreeSlot.provider}
                <span className="muted"> · {nextFreeSlot.gpuType}</span>
              </p>
              <div className="opsValue">{new Date(nextFreeSlot.startsAt).toLocaleString()}</div>
              <p className="muted">
                {nextFreeSlot.availableGpuHours} GPUh open with surplus score
                {" "}
                {nextFreeSlot.renewableSurplusScore}.
              </p>
            </>
          ) : (
            <p className="muted">No synchronized energy slot is visible right now.</p>
          )}
        </article>

        <article className="opsCard">
          <span className="opsLabel">Bottleneck GPU lane</span>
          {mostConstrainedGpuType ? (
            <>
              <h3>{mostConstrainedGpuType.gpuType}</h3>
              <div className="opsValue">
                {(mostConstrainedGpuType.pressure * 100).toFixed(0)}% demand pressure
              </div>
              <p className="muted">
                {mostConstrainedGpuType.demandHours} GPUh requested against
                {" "}
                {mostConstrainedGpuType.supplyHours} GPUh live capacity.
              </p>
            </>
          ) : (
            <p className="muted">No GPU pressure signal yet.</p>
          )}
        </article>

        <article className="opsCard">
          <span className="opsLabel">Queue risk watch</span>
          {oldestQueuedJob ? (
            <>
              <h3>{oldestQueuedJob.customerName}</h3>
              <div className="opsValue">{urgentJobs} urgent jobs</div>
              <p className="muted">
                Oldest queued item submitted
                {" "}
                {new Date(oldestQueuedJob.submittedAt).toLocaleString()}.
              </p>
              <p className="muted">
                {unscheduledJobs.length} jobs still have no dispatch plan.
              </p>
            </>
          ) : (
            <p className="muted">Queue is empty.</p>
          )}
        </article>
      </section>

      <section className="grid-2">
        <div className="card">
          <div className="sectionHeader">
            <div>
              <h2>Regional energy graph</h2>
              <p className="muted">
                Higher bars are better for surplus, lower bars are rewarded for price and carbon.
              </p>
            </div>
          </div>
          <div className="vizGrid">
            {energySignals.map((signal) => (
              <EnergySignalCard
                key={signal.id}
                signal={signal}
                maxSurplus={maxSurplus}
                maxPrice={maxPrice}
                maxCarbon={maxCarbon}
              />
            ))}
          </div>
        </div>

        <div className="card">
          <div className="sectionHeader">
            <div>
              <h2>GPU capacity graph</h2>
              <p className="muted">
                Capacity bars show how much burst room each supply lane can absorb.
              </p>
            </div>
          </div>
          <div className="vizGrid">
            {gpuCapacity.map((gpu) => (
              <GpuCapacityCard
                key={`${gpu.provider}-${gpu.region}-${gpu.gpuType}`}
                gpu={gpu}
                maxGpuHours={maxGpuHours}
                maxGpuPrice={maxGpuPrice}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="card" style={{ marginTop: 18 }}>
        <div className="sectionHeader">
          <div>
            <h2>Scheduler match graph</h2>
            <p className="muted">
              Each card shows where a job landed, how cost splits between compute and energy, and
              how heavy the run is relative to the rest of the queue.
            </p>
          </div>
        </div>
        <div className="scheduleGrid">
          {scheduled.map((job) => (
            <ScheduleCard
              key={job.id}
              job={job}
              maxCost={maxScheduledCost}
              maxEnergy={maxScheduledEnergy}
            />
          ))}
        </div>
      </section>
    </>
  );
}
