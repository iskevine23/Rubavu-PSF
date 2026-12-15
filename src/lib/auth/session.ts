import { cookies } from "next/headers";
import type { ActorSession, PermissionKey, RolePermissions, UserProfile } from "../types";
import { isDemoMode } from "../utils";
import { getDemoDb } from "../data/demo-store";
import { createSupabaseAdminClient, createSupabaseServerClient } from "../supabase/server";

export const DEMO_ROLE_COOKIE = "rubavu_demo_role";

export async function getCurrentActor(): Promise<ActorSession> {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const demoRole = cookieStore.get(DEMO_ROLE_COOKIE)?.value;
    if (!demoRole || demoRole === "anon") {
      return {
        authenticated: false,
        mode: "demo",
        userId: null,
        email: null,
        profile: null,
        permissions: null,
      };
    }
    const db = getDemoDb();
    const profile =
      db.user_profiles.find((u) => u.role === demoRole && u.is_active) ?? null;
    if (!profile) {
      return {
        authenticated: false,
        mode: "demo",
        userId: null,
        email: null,
        profile: null,
        permissions: null,
      };
    }
    const permissions =
      db.role_permissions.find((p) => p.role === profile.role) ?? null;
    return {
      authenticated: true,
      mode: "demo",
      userId: profile.id,
      email: profile.email,
      profile,
      permissions,
    };
  }

  // Production / Live Supabase mode
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return {
        authenticated: false,
        mode: "supabase",
        userId: null,
        email: null,
        profile: null,
        permissions: null,
      };
    }

    // Read own profile & permissions using authenticated client (RLS allows id = auth.uid())
    const { data: profileRow } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    let profile = profileRow as UserProfile | null;

    // If user signed up via Supabase Auth without a rubavu_psf profile row yet, create member profile via admin client if configured.
    if (!profile) {
      const admin = createSupabaseAdminClient();
      const { data: created } = await admin
        .from("user_profiles")
        .upsert(
          {
            id: user.id,
            email: user.email ?? "",
            full_name:
              (user.user_metadata?.full_name as string | undefined) ||
              (user.email ? user.email.split("@")[0] : "Member"),
            phone: (user.user_metadata?.phone as string | undefined) || null,
            role: "member",
            department: "Private Sector Member",
            is_active: true,
          },
          { onConflict: "id" }
        )
        .select("*")
        .single();
      profile = created as UserProfile | null;
    }

    if (!profile || !profile.is_active) {
      return {
        authenticated: false,
        mode: "supabase",
        userId: null,
        email: null,
        profile: null,
        permissions: null,
      };
    }

    const { data: permRow } = await supabase
      .from("role_permissions")
      .select("*")
      .eq("role", profile.role)
      .maybeSingle();

    return {
      authenticated: true,
      mode: "supabase",
      userId: user.id,
      email: user.email ?? profile.email,
      profile,
      permissions: permRow as RolePermissions | null,
    };
  } catch {
    return {
      authenticated: false,
      mode: "supabase",
      userId: null,
      email: null,
      profile: null,
      permissions: null,
    };
  }
}

export function actorHasPerm(actor: ActorSession, perm: PermissionKey): boolean {
  if (!actor.authenticated || !actor.profile || !actor.profile.is_active) {
    return false;
  }
  if (actor.profile.role === "superadmin") return true;
  return Boolean(actor.permissions?.[perm]);
}

export function actorIsSuperadmin(actor: ActorSession): boolean {
  return Boolean(
    actor.authenticated &&
      actor.profile?.is_active &&
      actor.profile.role === "superadmin"
  );
}
