import { NextResponse } from "next/server";
import { actorHasPerm, getCurrentActor } from "@/lib/auth/session";
import { createLinkage, listLinkages } from "@/lib/data/repository";
import { linkageSchema } from "@/lib/validation";

export async function GET() {
  try {
    const actor = await getCurrentActor();
    const data = await listLinkages(actor);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const actor = await getCurrentActor();
  if (!actor.authenticated) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!actorHasPerm(actor, "can_manage_linkages")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const parsed = linkageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 400 });
  }
  try {
    const data = await createLinkage(actor, {
      ...parsed.data,
      target_contribution: parsed.data.target_contribution || null,
      notes: parsed.data.notes || null,
    });
    return NextResponse.json({ data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 400 });
  }
}
