import { NextResponse } from "next/server";
import { getGpuCapacity } from "@/lib/services/gpu-service";

export async function GET() {
  const gpuCapacity = await getGpuCapacity();
  return NextResponse.json({ data: gpuCapacity });
}
