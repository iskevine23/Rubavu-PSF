"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, Pencil, Trash2, Loader2, Lock, FileSpreadsheet, FileDown } from "lucide-react";
import {
  BUSINESS_CATEGORIES,
  RUBAVU_IMIRENGE,
  type Member,
  type MembershipStatus,
  type Partner,
} from "@/lib/types";
import { formatDate, formatRWF } from "@/lib/utils";
import { StatusBadge } from "@/components/StatusBadge";
import { Modal } from "@/components/Modal";
import { useAuth } from "@/components/AuthProvider";

export default function MembersPage() {
  const { actor, hasPerm } = useAuth();
  const canRegister = hasPerm("can_register_members");
  const canExport = hasPerm("can_export_reports");
  const [members, setMembers] = useState<Member[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sectorFilter, setSectorFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "+250 788 ",
    place_of_working: "",
    occupation: "",
    sector: "Gisenyi",
    business_category: "Services & Trade",
    partner_id: "",
    membership_status: "Active" as MembershipStatus,
    annual_dues: "120000",
  });

  const load = useCallback(async () => {
    if (!actor?.authenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [mR, pR] = await Promise.all([
        fetch("/api/members", { cache: "no-store" }),
        fetch("/api/partners", { cache: "no-store" }),
      ]);
      const mJ = (await mR.json()) as { data?: Member[] };
      const pJ = (await pR.json()) as { data?: Partner[] };
      setMembers(mJ.data ?? []);
      setPartners(pJ.data ?? []);
    } finally {
      setLoading(false);
    }
  }, [actor?.authenticated]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (sectorFilter !== "ALL" && m.sector !== sectorFilter) return false;
      if (!q) return true;
      return (
        `${m.first_name} ${m.last_name}`.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.place_of_working.toLowerCase().includes(q) ||
        m.occupation.toLowerCase().includes(q) ||
        m.member_code.toLowerCase().includes(q)
      );
    });
  }, [members, search, sectorFilter]);

  if (!actor?.authenticated) {
    return (
      <div className="card p-10 text-center max-w-lg mx-auto my-8 space-y-3">
        <span className="mx-auto h-12 w-12 rounded-2xl bg-kivu-50 text-kivu-800 flex items-center justify-center">
          <Lock className="h-5 w-5" />
        </span>
        <h1 className="text-lg font-bold text-slate-900">Protected PSF Member Directory</h1>
        <p className="text-sm text-slate-500">
          Member emails, phone numbers, and business profiles are restricted to authenticated Rubavu-PSF members and District administrators.
        </p>
        <Link href="/login" className="btn-primary inline-flex">Sign In to Access</Link>
      </div>
    );
  }

  const openCreate = () => {
    setEditing(null);
    setForm({
      first_name: "",
      last_name: "",
      email: "",
      phone: "+250 788 ",
      place_of_working: "",
      occupation: "",
      sector: "Gisenyi",
      business_category: "Services & Trade",
      partner_id: "",
      membership_status: "Active",
      annual_dues: "120000",
    });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (m: Member) => {
    setEditing(m);
    setForm({
      first_name: m.first_name,
      last_name: m.last_name,
      email: m.email,
      phone: m.phone,
      place_of_working: m.place_of_working,
      occupation: m.occupation,
      sector: m.sector,
      business_category: m.business_category,
      partner_id: m.partner_id ?? "",
      membership_status: m.membership_status,
      annual_dues: String(m.annual_dues),
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = canRegister
        ? {
            ...form,
            partner_id: form.partner_id || null,
            annual_dues: Number(form.annual_dues) || 0,
          }
        : {
            first_name: form.first_name,
            last_name: form.last_name,
            phone: form.phone,
            place_of_working: form.place_of_working,
            occupation: form.occupation,
            sector: form.sector,
            business_category: form.business_category,
          };

      const res = await fetch(
        editing ? `/api/members/${editing.id}` : "/api/members",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(j.error || "Could not save member profile.");
        return;
      }
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (m: Member) => {
    if (!window.confirm(`Delete member ${m.first_name} ${m.last_name}?`)) return;
    const res = await fetch(`/api/members/${m.id}`, { method: "DELETE" });
    const j = (await res.json()) as { error?: string };
    if (!res.ok) {
      window.alert(j.error || "Delete failed.");
      return;
    }
    await load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {canRegister ? "Rubavu-PSF Member Directory" : "My PSF Member Profile"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {canRegister
              ? `${filtered.length} registered private sector member profile(s) in Rubavu District.`
              : "View and keep your contact, workplace, and occupation details up to date."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canExport ? (
            <>
              <a href="/api/reports/export?type=members&format=xlsx" className="btn-secondary !py-2 !text-xs">
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Excel
              </a>
              <a href="/api/reports/export?type=members&format=pdf" className="btn-secondary !py-2 !text-xs">
                <FileDown className="h-3.5 w-3.5" />
                PDF
              </a>
            </>
          ) : null}
          {canRegister ? (
            <button type="button" onClick={openCreate} className="btn-primary !py-2 !text-xs">
              <Plus className="h-4 w-4" />
              Register Member
            </button>
          ) : null}
        </div>
      </div>

      {canRegister ? (
        <div className="card p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              className="input pl-9"
              placeholder="Search name, code, email, workplace, or occupation…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input !w-auto min-w-[150px]"
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
          >
            <option value="ALL">All 12 Imirenge</option>
            {RUBAVU_IMIRENGE.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      ) : null}

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading Member Profiles…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[940px]">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="th">Code &amp; Member</th>
                  <th className="th">Email &amp; Phone</th>
                  <th className="th">Place of Working</th>
                  <th className="th">Occupation</th>
                  <th className="th">Sector</th>
                  <th className="th text-right">Annual Dues</th>
                  <th className="th">Status</th>
                  <th className="th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70 transition">
                    <td className="td">
                      <p className="font-semibold text-slate-900">{m.first_name} {m.last_name}</p>
                      <p className="font-mono text-[11px] text-kivu-800">{m.member_code} • Joined {formatDate(m.joined_at)}</p>
                    </td>
                    <td className="td text-xs">
                      <p className="text-slate-800">{m.email}</p>
                      <p className="text-slate-500 tabular-nums">{m.phone}</p>
                    </td>
                    <td className="td text-xs">
                      <p className="font-medium text-slate-900">{m.place_of_working}</p>
                      <p className="text-slate-500">{m.business_category}</p>
                    </td>
                    <td className="td text-xs text-slate-700">{m.occupation}</td>
                    <td className="td text-xs font-medium text-slate-700">{m.sector}</td>
                    <td className="td text-right text-xs font-semibold tabular-nums whitespace-nowrap">
                      {formatRWF(m.annual_dues)}
                    </td>
                    <td className="td"><StatusBadge status={m.membership_status} /></td>
                    <td className="td text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(m)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-kivu-800"
                        aria-label={`Edit ${m.first_name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {canRegister ? (
                        <button
                          type="button"
                          onClick={() => void handleDelete(m)}
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                          aria-label={`Delete ${m.first_name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Member Profile" : "Register New PSF Member"}
        subtitle="First name, last name, email, phone number, place of working, and occupation."
      >
        {error ? (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700">{error}</div>
        ) : null}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="label">First Name *</label>
              <input className="input" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} required />
            </div>
            <div>
              <label className="label">Last Name *</label>
              <input className="input" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} required />
            </div>
            <div>
              <label className="label">Email Address *</label>
              <input
                type="email"
                className="input"
                disabled={Boolean(editing && !canRegister)}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Phone Number *</label>
              <input className="input tabular-nums" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            </div>
            <div>
              <label className="label">Place of Working *</label>
              <input className="input" value={form.place_of_working} onChange={(e) => setForm({ ...form, place_of_working: e.target.value })} required />
            </div>
            <div>
              <label className="label">Occupation *</label>
              <input className="input" value={form.occupation} onChange={(e) => setForm({ ...form, occupation: e.target.value })} required />
            </div>
            <div>
              <label className="label">Umurenge (Sector)</label>
              <select className="input" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })}>
                {RUBAVU_IMIRENGE.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Business Category</label>
              <select className="input" value={form.business_category} onChange={(e) => setForm({ ...form, business_category: e.target.value })}>
                {BUSINESS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {canRegister ? (
            <div className="grid sm:grid-cols-3 gap-3.5 rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <div>
                <label className="label">Linked JADF Partner</label>
                <select className="input" value={form.partner_id} onChange={(e) => setForm({ ...form, partner_id: e.target.value })}>
                  <option value="">None</option>
                  {partners.map((p) => <option key={p.id} value={p.id}>{p.partner_name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Membership Status</label>
                <select className="input" value={form.membership_status} onChange={(e) => setForm({ ...form, membership_status: e.target.value as MembershipStatus })}>
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
              <div>
                <label className="label">Annual Dues (RWF)</label>
                <input type="number" min={0} className="input tabular-nums" value={form.annual_dues} onChange={(e) => setForm({ ...form, annual_dues: e.target.value })} />
              </div>
            </div>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editing ? "Save Changes" : "Register Member"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
