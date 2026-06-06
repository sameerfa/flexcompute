import { ElectricityMapsSnapshot, EnergyRegionConfig } from "@/lib/types";

type ElectricityMapsCarbonResponse = {
  carbonIntensity?: number;
  datetime?: string;
};

type ElectricityMapsRenewableResponse = {
  renewablePercentage?: number;
  datetime?: string;
};

const ELECTRICITY_MAPS_BASE_URL = "https://api.electricitymaps.com/v4";

function getElectricityMapsApiKey() {
  return process.env.ELECTRICITY_MAPS_API_KEY?.trim();
}

async function fetchElectricityMapsJson<T>(
  endpoint: string,
  region: EnergyRegionConfig
): Promise<T> {
  const apiKey = getElectricityMapsApiKey();

  if (!apiKey) {
    throw new Error("Missing ELECTRICITY_MAPS_API_KEY");
  }

  const params = new URLSearchParams({
    lat: String(region.latitude),
    lon: String(region.longitude)
  });

  const response = await fetch(`${ELECTRICITY_MAPS_BASE_URL}${endpoint}?${params.toString()}`, {
    cache: "no-store",
    headers: {
      "auth-token": apiKey
    },
    signal: AbortSignal.timeout(5000)
  });

  if (!response.ok) {
    throw new Error(`Electricity Maps request failed with ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function getElectricityMapsSignal(
  region: EnergyRegionConfig
): Promise<ElectricityMapsSnapshot | null> {
  const apiKey = getElectricityMapsApiKey();

  if (!apiKey) {
    return null;
  }

  const [carbonResult, renewableResult] = await Promise.allSettled([
    fetchElectricityMapsJson<ElectricityMapsCarbonResponse>("/carbon-intensity/latest", region),
    fetchElectricityMapsJson<ElectricityMapsRenewableResponse>(
      "/renewable-percentage/latest",
      region
    )
  ]);

  const carbonData = carbonResult.status === "fulfilled" ? carbonResult.value : null;
  const renewableData = renewableResult.status === "fulfilled" ? renewableResult.value : null;

  if (!carbonData && !renewableData) {
    return null;
  }

  return {
    timestamp:
      carbonData?.datetime ?? renewableData?.datetime ?? new Date().toISOString(),
    carbonIntensityGco2PerKwh: carbonData?.carbonIntensity,
    renewableSharePercent: renewableData?.renewablePercentage
  };
}
