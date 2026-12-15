"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, Loader2, Building2 } from "lucide-react";
import {
  CLUSTERS,
  COLLAB_LETTER_STATUSES,
  LEGAL_STATUSES,
  PARTNER_TYPES,
  type Cluster,
  type CollabLetterStatus,
  type LegalStatus,
  type Partner,
  type PartnerStatus,
  type PartnerType,
} from "@/lib/types";
import { formatRWF } from "@/lib/utils";
import { ClusterBadge, PartnerTypeBadge, StatusBadge } from "@/components/StatusBadge";
import { Modal } from "@/components/Modal";
import { ImirengeSelector } from "@/components/ImirengeSelector";
import { useAuth } from "@/components/AuthProvider";

interface PartnerForm {
  partner_name: string;
  acronym: string;
  partner_type: PartnerType;
  legal_personality_status: LegalStatus;
  legal_personality_ref: string;
  collaboration_letter_status: CollabLetterStatus;
  collaboration_letter_ref: string;
  cluster: Cluster;
  imirenge: string[];
  focal_person: string;
  email: string;
  phone: string;
  annual_budget: string;
  status: PartnerStatus;
  notes: string;
}

const EMPTY_FORM: PartnerForm = {
  partner_name: "",
  acronym: "",
  partner_type: "LNNGO",
  legal_personality_status: "Verified",
  legal_personality_ref: "",
  collaboration_letter_status: "Signed",
  collaboration_letter_ref: "",
  cluster: "ECONOMIC",
  imirenge: ["Gisenyi"],
  focal_person: "",
  email: "",
  phone: "+250 788 ",
  annual_budget: "100000000",
  status: "Active",
  notes: "",
};

export default function PartnersPage() {
  const { actor, hasPerm } = useAuth();
  const canManage = hasPerm("can_manage_partners");
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [clusterFilter, setClusterFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Partner | null>(null);
  const [form, setForm] = useState<PartnerForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/partners", { cache: "no-store" });
      const j = (await res.json()) as { data?: Partner[]; error?: string };
      if (j.data) setPartners(j.data);
      else setError(j.error || "Failed to load partners.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return partners.filter((p) => {
      if (typeFilter !== "ALL" && p.partner_type !== typeFilter) return false;
      if (clusterFilter !== "ALL" && p.cluster !== clusterFilter) return false;
      if (!q) return true;
      return (
        p.partner_name.toLowerCase().includes(q) ||
        (p.acronym ?? "").toLowerCase().includes(q) ||
        (p.focal_person ?? "").toLowerCase().includes(q) ||
        p.imirenge.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [partners, search, typeFilter, clusterFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (p: Partner) => {
    setEditing(p);
    setForm({
      partner_name: p.partner_name,
      acronym: p.acronym ?? "",
      partner_type: p.partner_type,
      legal_personality_status: p.legal_personality_status,
      legal_personality_ref: p.legal_personality_ref ?? "",
      collaboration_letter_status: p.collaboration_letter_status,
      collaboration_letter_ref: p.collaboration_letter_ref ?? "",
      cluster: p.cluster,
      imirenge: [...(p.imirenge ?? [])],
      focal_person: p.focal_person ?? "",
      email: p.email ?? "",
      phone: p.phone ?? "",
      annual_budget: String(p.annual_budget ?? 0),
      status: p.status,
      notes: p.notes ?? "",
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = { ...form, annual_budget: Number(form.annual_budget) || 0 };
      const res = await fetch(
        editing ? `/api/partners/${editing.id}` : "/api/partners",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(j.error || "Could not save partner.");
        return;
      }
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Partner) => {
    if (!window.confirm(`Delete partner "${p.partner_name}" and its action plans?`)) return;
    const res = await fetch(`/api/partners/${p.id}`, { method: "DELETE" });
    if (res.ok) await load();
  };

  const totalBudget = filtered.reduce((sum, p) => sum + Number(p.annual_budget ?? 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            JADF Partner Registry
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {filtered.length} partner(s) • Combined annual budget:{" "}
            <span className="font-semibold text-slate-800 tabular-nums">{formatRWF(totalBudget)}</span>
          </p>
        </div>
        {canManage ? (
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            Register Partner
          </button>
        ) : null}
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            className="input pl-9"
            placeholder="Search partner, acronym, focal person, or Umurenge…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input !w-auto min-w-[140px]"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by partner type"
        >
          <option value="ALL">All Types</option>
          {PARTNER_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select
          className="input !w-auto min-w-[150px]"
          value={clusterFilter}
          onChange={(e) => setClusterFilter(e.target.value)}
          aria-label="Filter by cluster"
        >
          <option value="ALL">All Clusters</option>
          {CLUSTERS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading Partner Registry…
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-500">
            <Building2 className="h-8 w-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium">No matching partners found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px]">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="th">Partner</th>
                  <th className="th">Type</th>
                  <th className="th">Cluster</th>
                  <th className="th">Legal Status</th>
                  <th className="th">Imirenge</th>
                  {actor?.authenticated ? <th className="th">Focal Person &amp; Email</th> : null}
                  <th className="th text-right">Annual Budget</th>
                  {canManage ? <th className="th text-right">Actions</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition">
                    <td className="td">
                      <p className="font-semibold text-slate-900">{p.partner_name}</p>
                      <p className="text-xs text-slate-500">
                        {p.acronym ? `${p.acronym} • ` : ""}
                        {p.status}
                      </p>
                    </td>
                    <td className="td">
                      <PartnerTypeBadge type={p.partner_type} />
                    </td>
                    <td className="td">
                      <ClusterBadge cluster={p.cluster} />
                    </td>
                    <td className="td">
                      <div className="flex flex-col gap-1 items-start">
                        <span className="text-[10.5px] text-slate-500">
                          Legal: <StatusBadge status={p.legal_personality_status} />
                        </span>
                        <span className="text-[10.5px] text-slate-500">
                          Letter: <StatusBadge status={p.collaboration_letter_status} />
                        </span>
                      </div>
                    </td>
                    <td className="td max-w-[200px]">
                      <div className="flex flex-wrap gap-1">
                        {(p.imirenge ?? []).map((sec) => (
                          <span
                            key={sec}
                            className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-700"
                          >
                            {sec}
                          </span>
                        ))}
                      </div>
                    </td>
                    {actor?.authenticated ? (
                      <td className="td">
                        <p className="text-xs font-semibold text-slate-800">{p.focal_person || "—"}</p>
                        <p className="text-xs text-slate-500">{p.email || "—"}</p>
                      </td>
                    ) : null}
                    <td className="td text-right tabular-nums text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {formatRWF(p.annual_budget)}
                    </td>
                    {canManage ? (
                      <td className="td text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-kivu-800"
                            aria-label={`Edit ${p.partner_name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(p)}
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                            aria-label={`Delete ${p.partner_name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Partner Profile" : "Register JADF Partner"}
        subtitle="Record organization type, legal status, cluster, Imirenge coverage, focal contact, and annual budget."
      >
        {error ? (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        ) : null}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label className="label">Partner Name *</label>
              <input
                className="input"
                value={form.partner_name}
                onChange={(e) => setForm({ ...form, partner_name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Acronym</label>
              <input
                className="input"
                value={form.acronym}
                onChange={(e) => setForm({ ...form, acronym: e.target.value })}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            <div>
              <label className="label">Partner Type *</label>
              <select
                className="input"
                value={form.partner_type}
                onChange={(e) => setForm({ ...form, partner_type: e.target.value as PartnerType })}
              >
                {PARTNER_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Cluster *</label>
              <select
                className="input"
                value={form.cluster}
                onChange={(e) => setForm({ ...form, cluster: e.target.value as Cluster })}
              >
                {CLUSTERS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Registry Status</label>
              <select
                className="input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as PartnerStatus })}
              >
                <option value="Active">Active</option>
                <option value="Pending Review">Pending Review</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5 rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <div>
              <label className="label">Legal Personality Status</label>
              <select
                className="input"
                value={form.legal_personality_status}
                onChange={(e) => setForm({ ...form, legal_personality_status: e.target.value as LegalStatus })}
              >
                {LEGAL_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input
                className="input mt-2"
                placeholder="Certificate / RGB ref #"
                value={form.legal_personality_ref}
                onChange={(e) => setForm({ ...form, legal_personality_ref: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Collaboration Letter Status</label>
              <select
                className="input"
                value={form.collaboration_letter_status}
                onChange={(e) => setForm({ ...form, collaboration_letter_status: e.target.value as CollabLetterStatus })}
              >
                {COLLAB_LETTER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input
                className="input mt-2"
                placeholder="MoU / District ref #"
                value={form.collaboration_letter_ref}
                onChange={(e) => setForm({ ...form, collaboration_letter_ref: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="label">Area of Operation (Imirenge) *</label>
            <ImirengeSelector
              value={form.imirenge}
              onChange={(next) => setForm({ ...form, imirenge: next })}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="label">Focal Person *</label>
              <input
                className="input"
                value={form.focal_person}
                onChange={(e) => setForm({ ...form, focal_person: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Email *</label>
              <input
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Phone</label>
              <input
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Annual Budget (RWF) *</label>
              <input
                type="number"
                min={0}
                className="input tabular-nums"
                value={form.annual_budget}
                onChange={(e) => setForm({ ...form, annual_budget: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="label">Mandate / Program Notes</label>
            <textarea
              rows={2}
              className="input"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editing ? "Save Changes" : "Register Partner"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
