"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ActorSession, PermissionKey } from "@/lib/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AuthContextValue {
  actor: ActorSession | null;
  loading: boolean;
  refresh: () => Promise<void>;
  hasPerm: (perm: PermissionKey) => boolean;
  isSuperadmin: boolean;
  switchDemoRole: (role: "superadmin" | "admin" | "member" | "anon") => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [actor, setActor] = useState<ActorSession | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as ActorSession;
        setActor(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const hasPerm = useCallback(
    (perm: PermissionKey) => {
      if (!actor?.authenticated || !actor.profile?.is_active) return false;
      if (actor.profile.role === "superadmin") return true;
      return Boolean(actor.permissions?.[perm]);
    },
    [actor]
  );

  const isSuperadmin = Boolean(
    actor?.authenticated && actor.profile?.is_active && actor.profile.role === "superadmin"
  );

  const switchDemoRole = useCallback(
    async (role: "superadmin" | "admin" | "member" | "anon") => {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        await refresh();
        window.location.reload();
      }
    },
    [refresh]
  );

  const signOut = useCallback(async () => {
    if (actor?.mode === "demo") {
      await switchDemoRole("anon");
      return;
    }
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
    await refresh();
    window.location.href = "/";
  }, [actor?.mode, refresh, switchDemoRole]);

  return (
    <AuthContext.Provider
      value={{ actor, loading, refresh, hasPerm, isSuperadmin, switchDemoRole, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
