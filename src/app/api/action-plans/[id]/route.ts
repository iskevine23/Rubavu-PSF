import { NextResponse } from "next/server";
import { actorHasPerm, getCurrentActor } from "@/lib/auth/session";
import { deleteActionPlan, updateActionPlan } from "@/lib/data/repository";
import { partnerActionPlanSchema } from "@/lib/validation";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getCurrentActor();
  if (!actor.authenticated) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!actorHasPerm(actor, "can_manage_action_plans")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = partnerActionPlanSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 400 });
  }
  try {
    const data = await updateActionPlan(actor, id, parsed.data);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Update failed." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getCurrentActor();
  if (!actor.authenticated) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!actorHasPerm(actor, "can_manage_action_plans")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  const { id } = await context.params;
  try {
    await deleteActionPlan(actor, id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Delete failed." }, { status: 500 });
  }
}
