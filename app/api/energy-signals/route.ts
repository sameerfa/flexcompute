import { NextResponse } from "next/server";
import { getEnergySignals } from "@/lib/services/energy-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const energySignals = await getEnergySignals();
  return NextResponse.json({ data: energySignals });
}
