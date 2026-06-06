import { EnergyRegionConfig, EntsoePriceSnapshot } from "@/lib/types";

const ENTSOE_API_URL = "https://web-api.tp.entsoe.eu/api";

function getEntsoeToken() {
  return process.env.ENTSOE_API_TOKEN?.trim();
}

function formatEntsoeDate(date: Date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");

  return `${year}${month}${day}${hours}${minutes}`;
}

function parseResolutionToMinutes(resolution: string) {
  const hoursMatch = resolution.match(/^PT(\d+)H$/);
  if (hoursMatch) {
    return Number(hoursMatch[1]) * 60;
  }

  const minutesMatch = resolution.match(/^PT(\d+)M$/);
  if (minutesMatch) {
    return Number(minutesMatch[1]);
  }

  return 60;
}

function extractPointPrice(pointXml: string) {
  const priceMatch =
    pointXml.match(/<price\.amount>([^<]+)<\/price\.amount>/) ??
    pointXml.match(/<procurement_Price\.amount>([^<]+)<\/procurement_Price\.amount>/) ??
    pointXml.match(/<quantity>([^<]+)<\/quantity>/);

  if (!priceMatch) {
    return null;
  }

  const price = Number(priceMatch[1]);
  return Number.isFinite(price) ? price : null;
}

function parseEntsoePricePoints(xml: string): EntsoePriceSnapshot[] {
  const periodStartMatch = xml.match(/<timeInterval>\s*<start>([^<]+)<\/start>/);
  const resolutionMatch = xml.match(/<resolution>([^<]+)<\/resolution>/);

  if (!periodStartMatch || !resolutionMatch) {
    return [];
  }

  const periodStart = new Date(periodStartMatch[1]);
  const resolutionMinutes = parseResolutionToMinutes(resolutionMatch[1]);
  const pointRegex = /<Point>([\s\S]*?)<\/Point>/g;
  const snapshots: EntsoePriceSnapshot[] = [];

  let pointMatch: RegExpExecArray | null = pointRegex.exec(xml);

  while (pointMatch) {
    const pointXml = pointMatch[1];
    const positionMatch = pointXml.match(/<position>(\d+)<\/position>/);
    const price = extractPointPrice(pointXml);

    if (positionMatch && price !== null) {
      const position = Number(positionMatch[1]);
      const timestamp = new Date(
        periodStart.getTime() + (position - 1) * resolutionMinutes * 60_000
      ).toISOString();

      snapshots.push({
        timestamp,
        priceEurPerMwh: price
      });
    }

    pointMatch = pointRegex.exec(xml);
  }

  return snapshots;
}

export async function getEntsoeDayAheadPrice(
  region: EnergyRegionConfig
): Promise<EntsoePriceSnapshot | null> {
  const token = getEntsoeToken();

  if (!token || !region.entsoeDomain) {
    return null;
  }

  const dayStart = new Date();
  dayStart.setUTCHours(0, 0, 0, 0);
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60_000);

  const params = new URLSearchParams();
  params.set("securityToken", token);
  params.set("documentType", "A44");
  params.set("in_Domain", region.entsoeDomain);
  params.set("out_Domain", region.entsoeDomain);
  params.set("contract_MarketAgreement.Type", "A01");
  params.set("periodStart", formatEntsoeDate(dayStart));
  params.set("periodEnd", formatEntsoeDate(dayEnd));

  const response = await fetch(`${ENTSOE_API_URL}?${params.toString()}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(7000)
  });

  if (!response.ok) {
    throw new Error(`ENTSO-E request failed with ${response.status}`);
  }

  const xml = await response.text();
  const pricePoints = parseEntsoePricePoints(xml);

  if (!pricePoints.length) {
    return null;
  }

  const now = Date.now();
  return (
    pricePoints.find((point) => new Date(point.timestamp).getTime() >= now - 60 * 60_000) ??
    pricePoints[0]
  );
}
