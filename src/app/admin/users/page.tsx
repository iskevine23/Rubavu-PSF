"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Lock, Loader2, History } from "lucide-react";
import type {
  AuditLog,
  PermissionKey,
  RolePermissions,
  UserProfile,
  UserRole,
} from "@/lib/types";
import { formatDateTime } from "@/lib/utils";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/components/AuthProvider";

const PERM_LABELS: { key: PermissionKey; label: string }[] = [
  { key: "can_manage_partners", label: "Manage Partners" },
  { key: "can_manage_action_plans", label: "Manage Action Plans" },
  { key: "can_manage_imihigo", label: "Manage District Imihigo" },
  { key: "can_manage_linkages", label: "Manage Linkages" },
  { key: "can_view_members", label: "View All PSF Members" },
  { key: "can_register_members", label: "Register / Edit Members" },
  { key: "can_record_contributions", label: "Record Any Payment" },
  { key: "can_verify_payments", label: "Verify / Settle Payments" },
  { key: "can_export_reports", label: "Export Excel & PDF" },
];

export default function AdminUsersPage() {
  const { actor, isSuperadmin } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [perms, setPerms] = useState<RolePermissions[]>([]);
  const [audit, setAudit] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!isSuperadmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [uR, pR, aR] = await Promise.all([
        fetch("/api/admin/users", { cache: "no-store" }),
        fetch("/api/admin/permissions", { cache: "no-store" }),
        fetch("/api/admin/audit", { cache: "no-store" }),
      ]);
      const uJ = (await uR.json()) as { data?: UserProfile[] };
      const pJ = (await pR.json()) as { data?: RolePermissions[] };
      const aJ = (await aR.json()) as { data?: AuditLog[] };
      setUsers(uJ.data ?? []);
      setPerms(pJ.data ?? []);
      setAudit(aJ.data ?? []);
    } finally {
      setLoading(false);
    }
  }, [isSuperadmin]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!actor?.authenticated || !isSuperadmin) {
    return (
      <div className="card p-10 text-center max-w-lg mx-auto my-8 space-y-3">
        <span className="mx-auto h-12 w-12 rounded-2xl bg-kivu-50 text-kivu-800 flex items-center justify-center">
          <Lock className="h-5 w-5" />
        </span>
        <h1 className="text-lg font-bold text-slate-900">Superadmin Access Required</h1>
        <p className="text-sm text-slate-500">
          Only Superadmins can manage user accounts, assign roles, edit the permissions matrix, and inspect system audit logs.
        </p>
        <Link href="/dashboard" className="btn-primary inline-flex">Return to Dashboard</Link>
      </div>
    );
  }

  const updateUser = async (user_id: string, patch: { role?: UserRole; is_active?: boolean }) => {
    setNotice(null);
    setError(null);
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id, ...patch }),
    });
    const j = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(j.error || "Could not update user.");
      return;
    }
    setNotice("User role/status updated.");
    await load();
  };

  const togglePerm = async (role: "admin" | "member", key: PermissionKey, nextVal: boolean) => {
    setNotice(null);
    setError(null);
    const res = await fetch("/api/admin/permissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role, [key]: nextVal }),
    });
    const j = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(j.error || "Could not update permission.");
      return;
    }
    setNotice(`Updated "${key}" for role "${role}".`);
    await load();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 gap-2 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading Governance Console…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-kivu-800" />
          Users, Roles &amp; Permissions Matrix
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Superadmin governance controls enforcing server-side API authorization and PostgreSQL RLS policies.
        </p>
      </div>

      {notice ? (
        <div className="rounded-xl bg-emeraldRwanda-50 border border-emeraldRwanda-100 px-4 py-2.5 text-xs font-semibold text-emeraldRwanda-700">
          {notice}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700">
          {error}
        </div>
      ) : null}

      {/* Users Table */}
      <section className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900">Registered System Accounts</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="th">User</th>
                <th className="th">Department</th>
                <th className="th">Role</th>
                <th className="th">Status</th>
                <th className="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="td">
                    <p className="font-semibold text-slate-900">{u.full_name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="td text-xs text-slate-600">{u.department}</td>
                  <td className="td">
                    <select
                      className="input !py-1.5 !w-36 text-xs font-semibold"
                      value={u.role}
                      disabled={u.id === actor.userId}
                      onChange={(e) => void updateUser(u.id, { role: e.target.value as UserRole })}
                    >
                      <option value="superadmin">superadmin</option>
                      <option value="admin">admin</option>
                      <option value="member">member</option>
                    </select>
                  </td>
                  <td className="td">
                    <StatusBadge status={u.is_active ? "Active" : "Suspended"} />
                  </td>
                  <td className="td text-right">
                    <button
                      type="button"
                      disabled={u.id === actor.userId}
                      onClick={() => void updateUser(u.id, { is_active: !u.is_active })}
                      className="btn-secondary !py-1.5 !px-3 !text-xs"
                    >
                      {u.is_active ? "Suspend" : "Reactivate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Permission Matrix */}
      <section className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900">Role Permission Matrix</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Changes apply immediately across API routes and database RLS policies. Superadmin always retains full authority.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="th">Permission Capability</th>
                <th className="th text-center">Superadmin</th>
                <th className="th text-center">Admin</th>
                <th className="th text-center">Member</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PERM_LABELS.map((perm) => {
                const adminRow = perms.find((p) => p.role === "admin");
                const memberRow = perms.find((p) => p.role === "member");
                return (
                  <tr key={perm.key}>
                    <td className="td text-xs font-semibold text-slate-800">{perm.label}</td>
                    <td className="td text-center">
                      <input type="checkbox" checked disabled className="h-4 w-4 accent-kivu-800" />
                    </td>
                    <td className="td text-center">
                      <input
                        type="checkbox"
                        checked={Boolean(adminRow?.[perm.key])}
                        onChange={(e) => void togglePerm("admin", perm.key, e.target.checked)}
                        className="h-4 w-4 accent-kivu-800 cursor-pointer"
                      />
                    </td>
                    <td className="td text-center">
                      <input
                        type="checkbox"
                        checked={Boolean(memberRow?.[perm.key])}
                        onChange={(e) => void togglePerm("member", perm.key, e.target.checked)}
                        className="h-4 w-4 accent-kivu-800 cursor-pointer"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Audit Log */}
      <section className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <History className="h-4 w-4 text-slate-500" />
          <h2 className="text-sm font-bold text-slate-900">Recent Audit Log</h2>
        </div>
        <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
          {audit.map((log) => (
            <div key={log.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-mono font-bold text-kivu-800 mr-2">{log.action}</span>
                <span className="text-slate-700">{log.summary}</span>
              </div>
              <span className="text-slate-400 tabular-nums whitespace-nowrap">
                {log.actor_email || "system"} • {formatDateTime(log.created_at)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
