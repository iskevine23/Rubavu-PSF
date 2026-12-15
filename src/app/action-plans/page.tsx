"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, Loader2 } from "lucide-react";
import {
  CLUSTERS,
  type ActionPlanStatus,
  type Cluster,
  type Partner,
  type PartnerActionPlan,
  type Quarter,
} from "@/lib/types";
import { formatRWF } from "@/lib/utils";
import { ClusterBadge, StatusBadge } from "@/components/StatusBadge";
import { Modal } from "@/components/Modal";
import { ImirengeSelector } from "@/components/ImirengeSelector";
import { useAuth } from "@/components/AuthProvider";

export default function ActionPlansPage() {
  const { hasPerm } = useAuth();
  const canManage = hasPerm("can_manage_action_plans");
  const [plans, setPlans] = useState<PartnerActionPlan[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [clusterFilter, setClusterFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PartnerActionPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    partner_id: "",
    title: "",
    objective: "",
    cluster: "ECONOMIC" as Cluster,
    imirenge: ["Gisenyi"] as string[],
    quarter: "Annual" as Quarter,
    indicator: "",
    unit: "beneficiaries",
    target_value: "100",
    achieved_value: "0",
    progress_pct: "0",
    planned_budget: "50000000",
    spent_budget: "0",
    status: "On Track" as ActionPlanStatus,
    remarks: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, apRes] = await Promise.all([
        fetch("/api/partners", { cache: "no-store" }),
        fetch("/api/action-plans", { cache: "no-store" }),
      ]);
      const pJson = (await pRes.json()) as { data?: Partner[] };
      const apJson = (await apRes.json()) as { data?: PartnerActionPlan[] };
      setPartners(pJson.data ?? []);
      setPlans(apJson.data ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return plans.filter((ap) => {
      if (clusterFilter !== "ALL" && ap.cluster !== clusterFilter) return false;
      if (!q) return true;
      return (
        ap.title.toLowerCase().includes(q) ||
        (ap.partner_name ?? "").toLowerCase().includes(q) ||
        ap.imirenge.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [plans, search, clusterFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      partner_id: partners[0]?.id ?? "",
      title: "",
      objective: "",
      cluster: "ECONOMIC",
      imirenge: ["Gisenyi"],
      quarter: "Q3",
      indicator: "",
      unit: "beneficiaries",
      target_value: "100",
      achieved_value: "0",
      progress_pct: "0",
      planned_budget: "50000000",
      spent_budget: "0",
      status: "On Track",
      remarks: "",
    });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (ap: PartnerActionPlan) => {
    setEditing(ap);
    setForm({
      partner_id: ap.partner_id,
      title: ap.title,
      objective: ap.objective ?? "",
      cluster: ap.cluster,
      imirenge: [...(ap.imirenge ?? [])],
      quarter: ap.quarter,
      indicator: ap.indicator,
      unit: ap.unit,
      target_value: String(ap.target_value),
      achieved_value: String(ap.achieved_value),
      progress_pct: String(ap.progress_pct),
      planned_budget: String(ap.planned_budget),
      spent_budget: String(ap.spent_budget),
      status: ap.status,
      remarks: ap.remarks ?? "",
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const target = Number(form.target_value) || 0;
      const achieved = Number(form.achieved_value) || 0;
      const computedPct =
        target > 0 ? Math.min(100, Number(((achieved / target) * 100).toFixed(1))) : Number(form.progress_pct) || 0;
      const payload = {
        ...form,
        target_value: target,
        achieved_value: achieved,
        progress_pct: computedPct,
        planned_budget: Number(form.planned_budget) || 0,
        spent_budget: Number(form.spent_budget) || 0,
      };
      const res = await fetch(
        editing ? `/api/action-plans/${editing.id}` : "/api/action-plans",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(j.error || "Save failed.");
        return;
      }
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ap: PartnerActionPlan) => {
    if (!window.confirm(`Delete action plan "${ap.title}"?`)) return;
    const res = await fetch(`/api/action-plans/${ap.id}`, { method: "DELETE" });
    if (res.ok) await load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Partner Action Plans
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Annual and quarterly initiatives reported by JADF partners for FY 2026/2027.
          </p>
        </div>
        {canManage ? (
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Action Plan
          </button>
        ) : null}
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            className="input pl-9"
            placeholder="Search initiative, partner, or sector…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input !w-auto min-w-[150px]"
          value={clusterFilter}
          onChange={(e) => setClusterFilter(e.target.value)}
        >
          <option value="ALL">All Clusters</option>
          {CLUSTERS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading Partner Action Plans…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px]">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="th">Activity &amp; Partner</th>
                  <th className="th">Cluster</th>
                  <th className="th">Quarter</th>
                  <th className="th">Target / Achieved</th>
                  <th className="th">Progress</th>
                  <th className="th text-right">Planned / Spent</th>
                  <th className="th">Status</th>
                  {canManage ? <th className="th text-right">Actions</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((ap) => (
                  <tr key={ap.id} className="hover:bg-slate-50/70 transition">
                    <td className="td max-w-[280px]">
                      <p className="font-semibold text-slate-900">{ap.title}</p>
                      <p className="text-xs text-slate-500">{ap.partner_name}</p>
                    </td>
                    <td className="td"><ClusterBadge cluster={ap.cluster} /></td>
                    <td className="td text-xs font-semibold text-slate-700">{ap.quarter}</td>
                    <td className="td text-xs tabular-nums">
                      <span className="font-semibold text-slate-900">{ap.achieved_value.toLocaleString()}</span>
                      <span className="text-slate-500"> / {ap.target_value.toLocaleString()} {ap.unit}</span>
                    </td>
                    <td className="td w-36">
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-kivu-700"
                            style={{ width: `${Math.min(100, ap.progress_pct)}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold tabular-nums w-9 text-right">
                          {ap.progress_pct}%
                        </span>
                      </div>
                    </td>
                    <td className="td text-right text-xs tabular-nums whitespace-nowrap">
                      <p className="font-semibold text-slate-900">{formatRWF(ap.planned_budget)}</p>
                      <p className="text-slate-500">Spent: {formatRWF(ap.spent_budget)}</p>
                    </td>
                    <td className="td"><StatusBadge status={ap.status} /></td>
                    {canManage ? (
                      <td className="td text-right whitespace-nowrap">
                        <button type="button" onClick={() => openEdit(ap)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => void handleDelete(ap)} className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    ) : null}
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
        title={editing ? "Update Partner Action Plan" : "Add Partner Action Plan"}
        subtitle="Progress percentage recalculates automatically from Achieved ÷ Target."
      >
        {error ? (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700">{error}</div>
        ) : null}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="label">Partner *</label>
              <select className="input" value={form.partner_id} onChange={(e) => setForm({ ...form, partner_id: e.target.value })} required>
                {partners.map((p) => <option key={p.id} value={p.id}>{p.partner_name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Quarter *</label>
              <select className="input" value={form.quarter} onChange={(e) => setForm({ ...form, quarter: e.target.value as Quarter })}>
                {["Q1", "Q2", "Q3", "Q4", "Annual"].map((q) => <option key={q} value={q}>{q}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="label">Activity Title *</label>
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="label">Cluster *</label>
              <select className="input" value={form.cluster} onChange={(e) => setForm({ ...form, cluster: e.target.value as Cluster })}>
                {CLUSTERS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ActionPlanStatus })}>
                {["Not Started", "On Track", "At Risk", "Delayed", "Completed"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="label">Imirenge *</label>
            <ImirengeSelector value={form.imirenge} onChange={(next) => setForm({ ...form, imirenge: next })} />
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="label">Indicator *</label>
              <input className="input" value={form.indicator} onChange={(e) => setForm({ ...form, indicator: e.target.value })} required />
            </div>
            <div>
              <label className="label">Unit *</label>
              <input className="input" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} required />
            </div>
            <div>
              <label className="label">Target Value *</label>
              <input type="number" min={0} className="input tabular-nums" value={form.target_value} onChange={(e) => setForm({ ...form, target_value: e.target.value })} required />
            </div>
            <div>
              <label className="label">Achieved Value</label>
              <input type="number" min={0} className="input tabular-nums" value={form.achieved_value} onChange={(e) => setForm({ ...form, achieved_value: e.target.value })} />
            </div>
            <div>
              <label className="label">Planned Budget (RWF)</label>
              <input type="number" min={0} className="input tabular-nums" value={form.planned_budget} onChange={(e) => setForm({ ...form, planned_budget: e.target.value })} required />
            </div>
            <div>
              <label className="label">Spent Budget (RWF)</label>
              <input type="number" min={0} className="input tabular-nums" value={form.spent_budget} onChange={(e) => setForm({ ...form, spent_budget: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="label">Remarks</label>
            <textarea rows={2} className="input" value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editing ? "Save Changes" : "Create Action Plan"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
