import { NextResponse } from "next/server";
import { actorHasPerm, getCurrentActor } from "@/lib/auth/session";
import { deleteMember, getMemberById, updateMember } from "@/lib/data/repository";
import { memberSchema, memberSelfUpdateSchema } from "@/lib/validation";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getCurrentActor();
  if (!actor.authenticated) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { id } = await context.params;
  const isStaff = actorHasPerm(actor, "can_register_members");

  const existing = await getMemberById(actor, id);
  if (!existing) return NextResponse.json({ error: "Member not found." }, { status: 404 });
  const isSelf = existing.user_id === actor.userId || existing.email === actor.email;

  if (!isStaff && !isSelf) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = isStaff
    ? memberSchema.partial().safeParse(body)
    : memberSelfUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 400 });
  }
  try {
    const data = await updateMember(actor, id, parsed.data);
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
  if (!actorHasPerm(actor, "can_register_members")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  const { id } = await context.params;
  try {
    await deleteMember(actor, id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Delete failed." }, { status: 400 });
  }
}
