import { NextResponse } from "next/server";
import { actorHasPerm, getCurrentActor } from "@/lib/auth/session";
import { createImihigo, listImihigo } from "@/lib/data/repository";
import { imihigoSchema } from "@/lib/validation";

export async function GET() {
  try {
    const actor = await getCurrentActor();
    const data = await listImihigo(actor);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const actor = await getCurrentActor();
  if (!actor.authenticated) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!actorHasPerm(actor, "can_manage_imihigo")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const parsed = imihigoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 400 });
  }
  try {
    const data = await createImihigo(actor, {
      ...parsed.data,
      description: parsed.data.description || null,
      q1_target: parsed.data.q1_target || null,
      q2_target: parsed.data.q2_target || null,
      q3_target: parsed.data.q3_target || null,
      q4_target: parsed.data.q4_target || null,
    });
    return NextResponse.json({ data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}
