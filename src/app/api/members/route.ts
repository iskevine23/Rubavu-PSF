import { NextResponse } from "next/server";
import { actorHasPerm, getCurrentActor } from "@/lib/auth/session";
import { createMember, listMembers } from "@/lib/data/repository";
import { memberSchema } from "@/lib/validation";

export async function GET() {
  const actor = await getCurrentActor();
  if (!actor.authenticated) {
    return NextResponse.json({ error: "Authentication required to view PSF member profiles." }, { status: 401 });
  }
  try {
    const data = await listMembers(actor);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const actor = await getCurrentActor();
  if (!actor.authenticated) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!actorHasPerm(actor, "can_register_members")) {
    return NextResponse.json({ error: "Insufficient permissions to register PSF members." }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const parsed = memberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid member details." }, { status: 400 });
  }
  try {
    const member = await createMember(actor, {
      ...parsed.data,
      partner_id: parsed.data.partner_id || null,
    });
    return NextResponse.json({ data: member }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Registration failed." }, { status: 400 });
  }
}
