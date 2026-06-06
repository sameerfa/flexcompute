import { EnergyRegionConfig, OpenMeteoForecastSample } from "@/lib/types";

type OpenMeteoResponse = {
  hourly?: {
    time?: string[];
    shortwave_radiation?: number[];
    wind_speed_10m?: number[];
    cloud_cover?: number[];
    temperature_2m?: number[];
  };
};

const OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast";

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function round(value: number, digits: number) {
  return Number(value.toFixed(digits));
}

function calculateRenewableSurplusScore(
  shortwaveRadiationWm2: number,
  windSpeed10mKmh: number,
  cloudCoverPercent: number,
  temperature2mC: number
) {
  const solarScore = clamp(shortwaveRadiationWm2 / 800, 0, 1) * 45;
  const windScore = clamp(windSpeed10mKmh / 35, 0, 1) * 30;
  const clearSkyScore = clamp((100 - cloudCoverPercent) / 100, 0, 1) * 15;
  const temperatureScore = (1 - clamp(Math.abs(temperature2mC - 18) / 25, 0, 1)) * 10;

  return round(clamp(solarScore + windScore + clearSkyScore + temperatureScore, 0, 100), 0);
}

function estimateAvailableSurplusMw(
  region: EnergyRegionConfig,
  shortwaveRadiationWm2: number,
  windSpeed10mKmh: number
) {
  const solarFactor = clamp(shortwaveRadiationWm2 / 800, 0, 1);
  const windFactor = clamp(windSpeed10mKmh / 35, 0, 1);
  const weightedWeatherFactor = solarFactor * 0.55 + windFactor * 0.45;
  const estimatedSurplusMw =
    region.mockAvailableSurplusMw * (0.35 + weightedWeatherFactor * 1.15);

  return round(Math.max(0.05, estimatedSurplusMw), 2);
}

export async function getOpenMeteoEnergySignal(
  region: EnergyRegionConfig
): Promise<OpenMeteoForecastSample | null> {
  const params = new URLSearchParams({
    latitude: String(region.latitude),
    longitude: String(region.longitude),
    hourly: "shortwave_radiation,wind_speed_10m,cloud_cover,temperature_2m",
    forecast_hours: "12",
    timezone: "UTC"
  });

  const response = await fetch(`${OPEN_METEO_URL}?${params.toString()}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(5000)
  });

  if (!response.ok) {
    throw new Error(`Open-Meteo request failed with ${response.status}`);
  }

  const data = (await response.json()) as OpenMeteoResponse;
  const hourly = data.hourly;

  if (
    !hourly?.time?.length ||
    !hourly.shortwave_radiation?.length ||
    !hourly.wind_speed_10m?.length ||
    !hourly.cloud_cover?.length ||
    !hourly.temperature_2m?.length
  ) {
    return null;
  }

  let bestSample: OpenMeteoForecastSample | null = null;

  for (let index = 0; index < hourly.time.length; index += 1) {
    const shortwaveRadiationWm2 = hourly.shortwave_radiation[index] ?? 0;
    const windSpeed10mKmh = hourly.wind_speed_10m[index] ?? 0;
    const cloudCoverPercent = hourly.cloud_cover[index] ?? 0;
    const temperature2mC = hourly.temperature_2m[index] ?? 0;
    const renewableSurplusScore = calculateRenewableSurplusScore(
      shortwaveRadiationWm2,
      windSpeed10mKmh,
      cloudCoverPercent,
      temperature2mC
    );

    const candidate: OpenMeteoForecastSample = {
      timestamp: hourly.time[index],
      shortwaveRadiationWm2,
      windSpeed10mKmh,
      cloudCoverPercent,
      temperature2mC,
      renewableSurplusScore,
      availableSurplusMw: estimateAvailableSurplusMw(
        region,
        shortwaveRadiationWm2,
        windSpeed10mKmh
      )
    };

    if (!bestSample || candidate.renewableSurplusScore > bestSample.renewableSurplusScore) {
      bestSample = candidate;
    }
  }

  return bestSample;
}
