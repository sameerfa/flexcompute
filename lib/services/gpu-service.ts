import { gpuCapacity } from "@/lib/mock-data";
import { GpuCapacity } from "@/lib/types";

export async function getGpuCapacity(): Promise<GpuCapacity[]> {
  return gpuCapacity;
}
