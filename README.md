# Flex Compute

Flex Compute is a Phase 1 prototype for a startup idea: schedule delay-tolerant AI and GPU batch jobs when electricity is cheaper, cleaner, or unusually abundant.

The core business idea is simple:

- Many AI jobs do not need to start immediately.
- Electricity prices and carbon intensity change by region and by hour.
- GPU capacity is also fragmented across providers and regions.
- If a job can wait, software can route it into a better energy and compute window.

In other words, Flex Compute treats patience as an economic input.

## What This Repo Is

This repo is a **demo and simulation**, not a production platform.

It is meant to answer a product question:

> Does the workflow of matching flexible AI jobs to energy-aware GPU windows make intuitive business sense?

This demo does **not** include:

- real customer authentication
- real billing
- real job execution on GPUs
- secure artifact handling
- production-grade queueing or orchestration
- production-ready energy market integrations

It is intentionally lightweight and hackathon-level, built to show the workflow clearly.

## Business In One Gist

Flex Compute sits between:

1. customers with batch AI workloads
2. GPU providers with regional capacity
3. energy/grid/VPP signals that imply when power is cheaper or cleaner

Customers submit jobs like:

- model training
- fine-tuning
- embeddings pipelines
- synthetic data generation
- batch inference
- rendering or generation workloads

Instead of promising "run this job now", the customer says:

> "Run this job before my deadline, but optimize for cost and energy conditions if possible."

The scheduler then tries to find the best region/provider/time combination based on:

- available GPU capacity
- electricity price
- carbon intensity
- renewable/surplus proxy signal
- job GPU-hours
- delay tolerance

## What The Simulation Does

This prototype simulates the full workflow:

1. fetch or mock regional energy signals
2. fetch or mock GPU provider capacity
3. accept delay-tolerant jobs
4. score scheduling candidates
5. show where each job would likely be dispatched

Today the energy layer combines:

- Open-Meteo for weather-based renewable surplus proxy
- optional Electricity Maps support for carbon and renewable mix
- optional ENTSO-E support for day-ahead prices
- mock fallback values when credentials are missing or providers fail

The system normalizes those into internal `EnergySignal` objects so the UI and scheduler stay simple.

## Pages

### `/`

Public waitlist landing page.

This page explains the value proposition at a high level and collects interest from prospective design partners who already spend meaningful money on delay-tolerant GPU jobs.

### `/admin`

Internal operations dashboard.

This is the main admin/demo surface and includes:

- energy graph by region
- GPU capacity graph by provider/region
- scheduler match graph
- next job to assign
- next free slot
- bottleneck GPU lane
- queue risk watch

This is where the "does the business loop feel real?" story comes together.

### `/customer`

Internal customer portal demo.

This page lets a customer:

- upload a batch job
- see their current jobs
- inspect status and projected placement

It is kept in the repo for the demo flow, but it is not publicly linked from the landing page.

### `/jobs`

Compatibility alias for `/customer`.

## API Routes

- `GET /api/energy-signals`
- `GET /api/gpu-capacity`
- `GET /api/jobs`
- `POST /api/jobs`
- `POST /api/schedule`
- `GET /api/waitlist`
- `POST /api/waitlist`

These routes back the demo UI. They are intentionally simple and return normalized app-friendly data rather than raw upstream provider responses.

## How Data Works

### Energy

Energy signals are assembled through the service layer in `lib/services/`.

- Open-Meteo contributes a renewable surplus proxy score
- Electricity Maps can contribute carbon intensity and renewable share if `ELECTRICITY_MAPS_API_KEY` is set
- ENTSO-E can contribute day-ahead price data if `ENTSOE_API_TOKEN` is set
- mock data fills any missing fields

This means the app stays runnable even with no credentials.

### Jobs

Jobs are stored in a tiny file-backed local store under `.data/`.

This is still demo-only, but it is more reliable than an in-memory store for local development because all routes and pages see the same data.

### GPU Capacity

GPU capacity is currently mocked and served through a service abstraction so it can be replaced later with real provider inventory feeds.

## Run Locally

```bash
npm install
npm run dev
```

Then open:

- [http://localhost:3000](http://localhost:3000)
- [http://localhost:3000/admin](http://localhost:3000/admin)

## Environment Variables

Create a local env file if you want live provider enrichments:

```bash
ELECTRICITY_MAPS_API_KEY=
ENTSOE_API_TOKEN=
```

If these are missing, the app falls back gracefully to mock values.

## Why This Exists

This repo is a product-thinking prototype, not an infrastructure company in code form yet.

The goal is to make it easy to answer questions like:

- Would customers accept delayed execution for lower price?
- Does regional energy variability create enough scheduling advantage?
- Can GPU supply and energy signals be presented in a way operators trust?
- Does the workflow look compelling enough to justify a deeper build?

If the answer is yes, later phases can add real execution, partner integrations, auth, billing, and actual orchestration.
