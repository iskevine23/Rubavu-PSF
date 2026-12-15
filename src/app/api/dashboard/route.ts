import { NextResponse } from "next/server";
import { getCurrentActor } from "@/lib/auth/session";
import { getDashboardSummary } from "@/lib/data/repository";

export async function GET() {
  try {
    const actor = await getCurrentActor();
    const summary = await getDashboardSummary(actor);
    return NextResponse.json({ summary, actor });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load dashboard";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
