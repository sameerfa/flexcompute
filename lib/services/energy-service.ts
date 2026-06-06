import { energyRegions, getMockEnergySignals } from "@/lib/mock-data";
import {
  EnergyRegionConfig,
  EnergySignal,
  EnergySignalSource,
  EntsoePriceSnapshot,
  ElectricityMapsSnapshot,
  OpenMeteoForecastSample
} from "@/lib/types";
import { getElectricityMapsSignal } from "@/lib/services/electricity-maps-service";
import { getEntsoeDayAheadPrice } from "@/lib/services/entsoe-service";
import { getOpenMeteoEnergySignal } from "@/lib/services/open-meteo-service";

function orderedSources(sourceSet: Set<EnergySignalSource>) {
  const order: EnergySignalSource[] = ["open_meteo", "electricity_maps", "entsoe", "mock"];
  return order.filter((source) => sourceSet.has(source));
}

function primarySource(
  weather: OpenMeteoForecastSample | null,
  electricityMaps: ElectricityMapsSnapshot | null,
  entsoe: EntsoePriceSnapshot | null
): EnergySignalSource {
  if (weather) {
    return "open_meteo";
  }

  if (electricityMaps) {
    return "electricity_maps";
  }

  if (entsoe) {
    return "entsoe";
  }

  return "mock";
}

function mergeSignal(
  region: EnergyRegionConfig,
  mockSignal: EnergySignal,
  weather: OpenMeteoForecastSample | null,
  electricityMaps: ElectricityMapsSnapshot | null,
  entsoe: EntsoePriceSnapshot | null
) {
  const signal: EnergySignal = {
    ...mockSignal,
    id: `energy-${region.region}-${Date.now()}`,
    timestamp:
      weather?.timestamp ??
      electricityMaps?.timestamp ??
      entsoe?.timestamp ??
      mockSignal.timestamp,
    source: primarySource(weather, electricityMaps, entsoe),
    sourceBreakdown: {
      ...mockSignal.sourceBreakdown
    }
  };
  const sourceSet = new Set<EnergySignalSource>();

  if (weather) {
    signal.renewableSurplusScore = weather.renewableSurplusScore;
    signal.availableSurplusMw = weather.availableSurplusMw;
    signal.sourceBreakdown!.renewableSurplusScore = "open_meteo";
    signal.sourceBreakdown!.availableSurplusMw = "open_meteo";
    sourceSet.add("open_meteo");
  } else {
    sourceSet.add("mock");
  }

  if (electricityMaps?.carbonIntensityGco2PerKwh !== undefined) {
    signal.carbonIntensityGco2PerKwh = electricityMaps.carbonIntensityGco2PerKwh;
    signal.sourceBreakdown!.carbonIntensityGco2PerKwh = "electricity_maps";
    sourceSet.add("electricity_maps");
  } else {
    sourceSet.add("mock");
  }

  if (electricityMaps?.renewableSharePercent !== undefined) {
    signal.renewableSharePercent = electricityMaps.renewableSharePercent;
    signal.sourceBreakdown!.renewableSharePercent = "electricity_maps";
    sourceSet.add("electricity_maps");
  } else {
    sourceSet.add("mock");
  }

  if (entsoe?.priceEurPerMwh !== undefined) {
    signal.priceEurPerMwh = entsoe.priceEurPerMwh;
    signal.sourceBreakdown!.priceEurPerMwh = "entsoe";
    sourceSet.add("entsoe");
  } else {
    sourceSet.add("mock");
  }

  signal.sourceLabels = orderedSources(sourceSet);

  return signal;
}

async function getRegionSignal(
  region: EnergyRegionConfig,
  mockSignal: EnergySignal
): Promise<EnergySignal> {
  const [weatherResult, electricityMapsResult, entsoeResult] = await Promise.allSettled([
    getOpenMeteoEnergySignal(region),
    getElectricityMapsSignal(region),
    getEntsoeDayAheadPrice(region)
  ]);

  const weather = weatherResult.status === "fulfilled" ? weatherResult.value : null;
  const electricityMaps =
    electricityMapsResult.status === "fulfilled" ? electricityMapsResult.value : null;
  const entsoe = entsoeResult.status === "fulfilled" ? entsoeResult.value : null;

  return mergeSignal(region, mockSignal, weather, electricityMaps, entsoe);
}

export async function getEnergySignals(): Promise<EnergySignal[]> {
  const mockSignals = getMockEnergySignals();
  const mockByRegion = new Map(mockSignals.map((signal) => [signal.region, signal]));

  return Promise.all(
    energyRegions.map((region) => {
      const mockSignal = mockByRegion.get(region.region);

      if (!mockSignal) {
        throw new Error(`Missing mock signal for region ${region.region}`);
      }

      return getRegionSignal(region, mockSignal);
    })
  );
}
