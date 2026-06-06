import { ComputeJob, EnergyRegionConfig, EnergySignal, GpuCapacity } from "./types";

export const energyRegions: EnergyRegionConfig[] = [
  {
    id: "de-north-hamburg",
    region: "DE_NORTH",
    countryCode: "DE",
    latitude: 53.5511,
    longitude: 9.9937,
    electricityMapsZone: "DE",
    entsoeDomain: "10Y1001A1001A82H",
    mockPriceEurPerMwh: 45,
    mockCarbonIntensityGco2PerKwh: 58,
    mockRenewableSharePercent: 63,
    mockRenewableSurplusScore: 86,
    mockAvailableSurplusMw: 0.84
  },
  {
    id: "de-south-munich",
    region: "DE_SOUTH",
    countryCode: "DE",
    latitude: 48.1351,
    longitude: 11.582,
    electricityMapsZone: "DE",
    entsoeDomain: "10Y1001A1001A82H",
    mockPriceEurPerMwh: 110,
    mockCarbonIntensityGco2PerKwh: 220,
    mockRenewableSharePercent: 29,
    mockRenewableSurplusScore: 62,
    mockAvailableSurplusMw: 0.21
  },
  {
    id: "nl-west-amsterdam",
    region: "NL_WEST",
    countryCode: "NL",
    latitude: 52.3676,
    longitude: 4.9041,
    electricityMapsZone: "NL",
    entsoeDomain: "10YNL----------L",
    mockPriceEurPerMwh: 65,
    mockCarbonIntensityGco2PerKwh: 95,
    mockRenewableSharePercent: 57,
    mockRenewableSurplusScore: 78,
    mockAvailableSurplusMw: 0.43
  },
  {
    id: "dk-west-aarhus",
    region: "DK_WEST",
    countryCode: "DK",
    latitude: 56.1629,
    longitude: 10.2039,
    electricityMapsZone: "DK-DK1",
    entsoeDomain: "10YDK-1--------W",
    mockPriceEurPerMwh: 35,
    mockCarbonIntensityGco2PerKwh: 41,
    mockRenewableSharePercent: 79,
    mockRenewableSurplusScore: 91,
    mockAvailableSurplusMw: 0.99
  }
];

export function getMockEnergySignals(now = new Date()): EnergySignal[] {
  const timestamp = now.toISOString();

  return energyRegions.map((region) => ({
    id: `mock-${region.region}-${timestamp}`,
    region: region.region,
    countryCode: region.countryCode,
    timestamp,
    priceEurPerMwh: region.mockPriceEurPerMwh,
    carbonIntensityGco2PerKwh: region.mockCarbonIntensityGco2PerKwh,
    renewableSharePercent: region.mockRenewableSharePercent,
    renewableSurplusScore: region.mockRenewableSurplusScore,
    availableSurplusMw: region.mockAvailableSurplusMw,
    source: "mock",
    sourceLabels: ["mock"],
    sourceBreakdown: {
      priceEurPerMwh: "mock",
      carbonIntensityGco2PerKwh: "mock",
      renewableSharePercent: "mock",
      renewableSurplusScore: "mock",
      availableSurplusMw: "mock"
    }
  }));
}

export const energySignals = getMockEnergySignals();

export const gpuCapacity: GpuCapacity[] = [
  {
    provider: "MockGPUCloud",
    region: "DE_NORTH",
    gpuType: "A100",
    availableGpuHours: 260,
    basePriceEurPerGpuHour: 1.9
  },
  {
    provider: "PartnerGPU",
    region: "DE_NORTH",
    gpuType: "H100",
    availableGpuHours: 120,
    basePriceEurPerGpuHour: 3.8
  },
  {
    provider: "MockGPUCloud",
    region: "NL_WEST",
    gpuType: "L40S",
    availableGpuHours: 420,
    basePriceEurPerGpuHour: 0.95
  },
  {
    provider: "PartnerGPU",
    region: "DK_WEST",
    gpuType: "A100",
    availableGpuHours: 330,
    basePriceEurPerGpuHour: 1.7
  }
];

export const jobs: ComputeJob[] = [
  {
    id: "job_001",
    customerName: "SyntheticBio Lab",
    workloadType: "training",
    requiredGpuType: "A100",
    estimatedGpuHours: 90,
    maxDelayHours: 8,
    submittedAt: new Date(Date.now() - 60 * 60_000).toISOString(),
    status: "queued"
  },
  {
    id: "job_002",
    customerName: "Retail Forecast AI",
    workloadType: "batch-inference",
    requiredGpuType: "L40S",
    estimatedGpuHours: 140,
    maxDelayHours: 12,
    submittedAt: new Date(Date.now() - 2 * 60 * 60_000).toISOString(),
    status: "queued"
  },
  {
    id: "job_003",
    customerName: "Voice Clone Studio",
    workloadType: "fine-tuning",
    requiredGpuType: "H100",
    estimatedGpuHours: 60,
    maxDelayHours: 4,
    submittedAt: new Date(Date.now() - 30 * 60_000).toISOString(),
    status: "queued"
  }
];
