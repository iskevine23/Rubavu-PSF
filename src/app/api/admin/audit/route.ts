import { NextResponse } from "next/server";
import { actorHasPerm, getCurrentActor } from "@/lib/auth/session";
import { listAuditLogs } from "@/lib/data/repository";

export async function GET() {
  const actor = await getCurrentActor();
  if (!actor.authenticated) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!actorHasPerm(actor, "can_manage_users") && actor.profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  try {
    const data = await listAuditLogs();
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}
