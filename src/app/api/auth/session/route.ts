import { NextResponse } from "next/server";
import { DEMO_ROLE_COOKIE, getCurrentActor } from "@/lib/auth/session";
import { isDemoMode } from "@/lib/utils";
import { z } from "zod";

export async function GET() {
  const actor = await getCurrentActor();
  return NextResponse.json(actor);
}

const switchSchema = z.object({
  role: z.enum(["superadmin", "admin", "member", "anon"]),
});

export async function POST(req: Request) {
  if (!isDemoMode()) {
    return NextResponse.json(
      { error: "Demo role switching is disabled in production Supabase mode." },
      { status: 403 }
    );
  }
  const body = await req.json().catch(() => null);
  const parsed = switchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }
  const res = NextResponse.json({ ok: true, role: parsed.data.role });
  if (parsed.data.role === "anon") {
    res.cookies.delete(DEMO_ROLE_COOKIE);
  } else {
    res.cookies.set(DEMO_ROLE_COOKIE, parsed.data.role, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
  }
  return res;
}
