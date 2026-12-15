import { NextResponse } from "next/server";
import { actorIsSuperadmin, getCurrentActor } from "@/lib/auth/session";
import { listUserProfiles, updateUserProfile } from "@/lib/data/repository";
import { userRoleUpdateSchema } from "@/lib/validation";

export async function GET() {
  const actor = await getCurrentActor();
  if (!actor.authenticated) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!actorIsSuperadmin(actor)) {
    return NextResponse.json({ error: "Superadmin access required." }, { status: 403 });
  }
  try {
    const data = await listUserProfiles();
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const actor = await getCurrentActor();
  if (!actor.authenticated) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!actorIsSuperadmin(actor)) {
    return NextResponse.json({ error: "Only Superadmins can manage user roles and accounts." }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const parsed = userRoleUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  }
  // Prevent self-demotion or self-deactivation lockout
  if (
    parsed.data.user_id === actor.userId &&
    ((parsed.data.role && parsed.data.role !== "superadmin") ||
      parsed.data.is_active === false)
  ) {
    return NextResponse.json(
      { error: "You cannot demote or deactivate your own Superadmin account." },
      { status: 400 }
    );
  }
  try {
    const { user_id, ...rest } = parsed.data;
    const data = await updateUserProfile(actor, user_id, rest);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}
