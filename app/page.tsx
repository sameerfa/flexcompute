import Image from "next/image";
import WaitlistForm from "@/components/waitlist-form";

const proofPoints = [
  {
    label: "What we optimize",
    value: "Delay-tolerant AI jobs",
    description:
      "Training, embeddings, synthetic data, rendering, and offline inference that can wait for a better slot."
  },
  {
    label: "Why it matters",
    value: "Lower blended GPU cost",
    description:
      "If a job can move by hours instead of milliseconds, energy timing becomes an economic lever."
  },
  {
    label: "Phase 1 wedge",
    value: "Software before owned hardware",
    description:
      "Flex Compute starts as an orchestration layer that aligns external GPU supply with cheap or clean power windows."
  }
];

const audience = [
  "AI labs with overnight training reruns",
  "SaaS teams running batch inference pipelines",
  "Studios doing rendering or generation in bursts",
  "Data teams producing embeddings and synthetic datasets"
];

export default function HomePage() {
  return (
    <>
      <section className="hero waitlistHero">
        <div className="waitlistIntro">
          <div className="heroLogoFrame">
            <Image
              src="/flexcompute-logo.png"
              alt="Flex Compute logo"
              width={640}
              height={427}
              className="heroLogo"
              priority
            />
          </div>
          <span className="eyebrow">Flex Compute</span>
          <h1>Queue AI jobs now. Run them later when GPUs and electricity get cheaper.</h1>
          <p>
            Flex Compute schedules delay-tolerant GPU jobs into cleaner, lower-price energy windows.
            If your workload can wait a few hours, you should not be paying peak-hour economics.
          </p>
          <div className="waitlistCallout">
            <strong>Early access:</strong>
            <span>
              We’re onboarding a small set of design partners who already spend real money on
              batch GPU workloads and want a cheaper dispatch layer.
            </span>
          </div>
        </div>

        <div className="waitlistPanel" id="waitlist">
          <div className="waitlistPanelHeader">
            <span className="storyKicker">Join the waitlist</span>
            <h2>Tell us who you are and what jobs you want flexibly scheduled.</h2>
          </div>
          <WaitlistForm />
        </div>
      </section>

      <section className="storyGrid">
        {proofPoints.map((point) => (
          <article key={point.label} className="storyCard">
            <span className="storyKicker">{point.label}</span>
            <h2>{point.value}</h2>
            <p>{point.description}</p>
          </article>
        ))}
      </section>

      <section className="grid-2" style={{ marginTop: 18 }}>
        <div className="card">
          <div className="sectionHeader">
            <div>
              <h2>How the product works</h2>
              <p className="muted">
                Delay tolerance is the product primitive. Everything else is scheduling.
              </p>
            </div>
          </div>
          <div className="promiseList">
            <p>1. You upload a job with a GPU profile and a maximum delay window.</p>
            <p>2. Flex Compute watches regional power, carbon, and supply signals.</p>
            <p>3. The scheduler waits for a better dispatch lane instead of launching immediately.</p>
            <p>4. The job lands where capacity, timing, and energy economics overlap best.</p>
          </div>
        </div>

        <div className="card">
          <div className="sectionHeader">
            <div>
              <h2>Who we want to talk to</h2>
              <p className="muted">
                The best fit is already spending on GPUs, but doesn’t need every run to start instantly.
              </p>
            </div>
          </div>
          <div className="workloadGrid">
            {audience.map((item) => (
              <div key={item} className="workloadChip">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
