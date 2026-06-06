export type Region = "DE_NORTH" | "DE_SOUTH" | "NL_WEST" | "DK_WEST";

export type EnergySignalSource = "mock" | "open_meteo" | "electricity_maps" | "entsoe";

export type EnergySignalFieldSources = {
  priceEurPerMwh?: EnergySignalSource;
  carbonIntensityGco2PerKwh?: EnergySignalSource;
  renewableSharePercent?: EnergySignalSource;
  renewableSurplusScore?: EnergySignalSource;
  availableSurplusMw?: EnergySignalSource;
};

export type EnergySignal = {
  id: string;
  region: Region;
  countryCode: string;
  timestamp: string;
  priceEurPerMwh?: number;
  carbonIntensityGco2PerKwh?: number;
  renewableSharePercent?: number;
  renewableSurplusScore?: number;
  availableSurplusMw?: number;
  source: EnergySignalSource;
  sourceLabels?: EnergySignalSource[];
  sourceBreakdown?: EnergySignalFieldSources;
};

export type EnergyRegionConfig = {
  id: string;
  region: Region;
  countryCode: string;
  latitude: number;
  longitude: number;
  electricityMapsZone?: string;
  entsoeDomain?: string;
  mockPriceEurPerMwh: number;
  mockCarbonIntensityGco2PerKwh: number;
  mockRenewableSharePercent: number;
  mockRenewableSurplusScore: number;
  mockAvailableSurplusMw: number;
};

export type OpenMeteoForecastSample = {
  timestamp: string;
  shortwaveRadiationWm2: number;
  windSpeed10mKmh: number;
  cloudCoverPercent: number;
  temperature2mC: number;
  renewableSurplusScore: number;
  availableSurplusMw: number;
};

export type ElectricityMapsSnapshot = {
  timestamp: string;
  carbonIntensityGco2PerKwh?: number;
  renewableSharePercent?: number;
};

export type EntsoePriceSnapshot = {
  timestamp: string;
  priceEurPerMwh: number;
};

export type GpuCapacity = {
  provider: "MockGPUCloud" | "PartnerGPU";
  region: Region;
  gpuType: "A100" | "H100" | "L40S";
  availableGpuHours: number;
  basePriceEurPerGpuHour: number;
};

export type ComputeJob = {
  id: string;
  customerName: string;
  workloadType: "training" | "fine-tuning" | "batch-inference";
  requiredGpuType: "A100" | "H100" | "L40S";
  estimatedGpuHours: number;
  maxDelayHours: number;
  artifactUri?: string;
  submittedAt: string;
  status: "queued" | "scheduled" | "running" | "completed";
};

export type WaitlistEntry = {
  id: string;
  fullName: string;
  workEmail: string;
  companyName: string;
  monthlyGpuSpendBand: string;
  workloadProfile: string;
  submittedAt: string;
};

export type ScheduledJob = ComputeJob & {
  scheduledRegion: Region;
  scheduledProvider: string;
  energyPriceEurPerKwh: number;
  estimatedEnergyKwh: number;
  estimatedEnergyCost: number;
  estimatedGpuCost: number;
  estimatedTotalCost: number;
  carbonIntensity: number;
  reason: string;
};
