import { NextResponse } from "next/server";
import { actorIsSuperadmin, getCurrentActor } from "@/lib/auth/session";
import { listRolePermissions, updateRolePermissions } from "@/lib/data/repository";
import { permissionsUpdateSchema } from "@/lib/validation";

export async function GET() {
  const actor = await getCurrentActor();
  if (!actor.authenticated) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  try {
    const data = await listRolePermissions();
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const actor = await getCurrentActor();
  if (!actor.authenticated) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!actorIsSuperadmin(actor)) {
    return NextResponse.json({ error: "Only Superadmins can edit the permissions matrix." }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const parsed = permissionsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  }
  try {
    const { role, ...updates } = parsed.data;
    const data = await updateRolePermissions(actor, role, updates);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}
