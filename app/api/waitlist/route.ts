import { NextResponse } from "next/server";
import { addWaitlistEntry, getWaitlistStore } from "@/lib/store";
import { WaitlistEntry } from "@/lib/types";

export async function GET() {
  return NextResponse.json({ data: getWaitlistStore() });
}

export async function POST(request: Request) {
  const body = await request.json();

  const entry: WaitlistEntry = {
    id: `wait_${crypto.randomUUID().slice(0, 8)}`,
    fullName: String(body.fullName),
    workEmail: String(body.workEmail),
    companyName: String(body.companyName),
    monthlyGpuSpendBand: String(body.monthlyGpuSpendBand),
    workloadProfile: String(body.workloadProfile),
    submittedAt: new Date().toISOString()
  };

  addWaitlistEntry(entry);

  return NextResponse.json({ data: entry }, { status: 201 });
}
