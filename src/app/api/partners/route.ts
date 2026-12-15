import { NextResponse } from "next/server";
import { actorHasPerm, getCurrentActor } from "@/lib/auth/session";
import { createPartner, listPartners } from "@/lib/data/repository";
import { partnerSchema } from "@/lib/validation";

export async function GET() {
  try {
    const actor = await getCurrentActor();
    const partners = await listPartners(actor);
    return NextResponse.json({ data: partners });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load partners" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const actor = await getCurrentActor();
  if (!actor.authenticated) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!actorHasPerm(actor, "can_manage_partners")) {
    return NextResponse.json({ error: "Insufficient permissions to register partners." }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const parsed = partnerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid partner data." },
      { status: 400 }
    );
  }
  try {
    const partner = await createPartner(actor, {
      ...parsed.data,
      acronym: parsed.data.acronym || null,
      legal_personality_ref: parsed.data.legal_personality_ref || null,
      collaboration_letter_ref: parsed.data.collaboration_letter_ref || null,
      phone: parsed.data.phone || null,
      website: parsed.data.website || null,
      notes: parsed.data.notes || null,
    });
    return NextResponse.json({ data: partner }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create partner" },
      { status: 500 }
    );
  }
}
