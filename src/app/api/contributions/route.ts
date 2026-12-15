import { NextResponse } from "next/server";
import { getCurrentActor } from "@/lib/auth/session";
import { listContributions } from "@/lib/data/repository";

export async function GET() {
  const actor = await getCurrentActor();
  if (!actor.authenticated) {
    return NextResponse.json({ error: "Authentication required to view contributions ledger." }, { status: 401 });
  }
  try {
    const data = await listContributions(actor);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}
