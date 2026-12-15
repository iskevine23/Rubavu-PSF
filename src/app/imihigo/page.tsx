"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Loader2, Link2 } from "lucide-react";
import {
  CLUSTERS,
  type ActionPlanLinkage,
  type Cluster,
  type DistrictImihigo,
  type ImihigoStatus,
} from "@/lib/types";
import { formatRWF, cn } from "@/lib/utils";
import { ClusterBadge, StatusBadge } from "@/components/StatusBadge";
import { Modal } from "@/components/Modal";
import { ImirengeSelector } from "@/components/ImirengeSelector";
import { useAuth } from "@/components/AuthProvider";

export default function ImihigoPage() {
  const { hasPerm } = useAuth();
  const canManage = hasPerm("can_manage_imihigo");
  const [items, setItems] = useState<DistrictImihigo[]>([]);
  const [linkages, setLinkages] = useState<ActionPlanLinkage[]>([]);
  const [pillar, setPillar] = useState<"ALL" | Cluster>("ALL");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DistrictImihigo | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    code: "",
    title: "",
    description: "",
    pillar: "ECONOMIC" as Cluster,
    lead_unit: "",
    target_imirenge: ["Gisenyi"] as string[],
    indicator: "",
    unit: "households",
    baseline_value: "0",
    target_value: "100",
    achieved_value: "0",
    planned_budget: "200000000",
    status: "On Track" as ImihigoStatus,
    q1_target: "",
    q2_target: "",
    q3_target: "",
    q4_target: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [iRes, lRes] = await Promise.all([
        fetch("/api/imihigo", { cache: "no-store" }),
        fetch("/api/linkages", { cache: "no-store" }),
      ]);
      const iJ = (await iRes.json()) as { data?: DistrictImihigo[] };
      const lJ = (await lRes.json()) as { data?: ActionPlanLinkage[] };
      setItems(iJ.data ?? []);
      setLinkages(lJ.data ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = pillar === "ALL" ? items : items.filter((i) => i.pillar === pillar);

  const openCreate = () => {
    setEditing(null);
    setForm({
      code: `IMH-EC-0${items.length + 1}`,
      title: "",
      description: "",
      pillar: "ECONOMIC",
      lead_unit: "",
      target_imirenge: ["Gisenyi"],
      indicator: "",
      unit: "units",
      baseline_value: "0",
      target_value: "100",
      achieved_value: "0",
      planned_budget: "200000000",
      status: "On Track",
      q1_target: "",
      q2_target: "",
      q3_target: "",
      q4_target: "",
    });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (i: DistrictImihigo) => {
    setEditing(i);
    setForm({
      code: i.code,
      title: i.title,
      description: i.description ?? "",
      pillar: i.pillar,
      lead_unit: i.lead_unit,
      target_imirenge: [...(i.target_imirenge ?? [])],
      indicator: i.indicator,
      unit: i.unit,
      baseline_value: String(i.baseline_value),
      target_value: String(i.target_value),
      achieved_value: String(i.achieved_value),
      planned_budget: String(i.planned_budget),
      status: i.status,
      q1_target: i.q1_target ?? "",
      q2_target: i.q2_target ?? "",
      q3_target: i.q3_target ?? "",
      q4_target: i.q4_target ?? "",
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
      const progress_pct =
        target > 0 ? Math.min(100, Number(((achieved / target) * 100).toFixed(1))) : 0;
      const payload = {
        ...form,
        baseline_value: Number(form.baseline_value) || 0,
        target_value: target,
        achieved_value: achieved,
        progress_pct,
        planned_budget: Number(form.planned_budget) || 0,
      };
      const res = await fetch(editing ? `/api/imihigo/${editing.id}` : "/api/imihigo", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(j.error || "Could not save Imihigo target.");
        return;
      }
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (i: DistrictImihigo) => {
    if (!window.confirm(`Delete Imihigo "${i.code}: ${i.title}"?`)) return;
    const res = await fetch(`/api/imihigo/${i.id}`, { method: "DELETE" });
    if (res.ok) await load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            District Action Plan &amp; Imihigo
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Rubavu District performance contracts, quarterly targets, and linked partner support.
          </p>
        </div>
        {canManage ? (
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Imihigo Target
          </button>
        ) : null}
      </div>

      {/* Pillar Tabs */}
      <div className="flex flex-wrap gap-2">
        {(["ALL", ...CLUSTERS] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setPillar(tab)}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-semibold border transition",
              pillar === tab
                ? "bg-kivu-800 text-white border-kivu-800"
                : "bg-white text-slate-600 border-slate-200 hover:border-kivu-400"
            )}
          >
            {tab === "ALL" ? `All Pillars (${items.length})` : tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading Imihigo contracts…
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const linked = linkages.filter((l) => l.district_imihigo_id === item.id);
            const linkedSum = linked.reduce((s, l) => s + Number(l.contribution_amount || 0), 0);
            return (
              <div key={item.id} className="card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-kivu-800 bg-kivu-50 border border-kivu-100 rounded-md px-2 py-0.5">
                          {item.code}
                        </span>
                        <ClusterBadge cluster={item.pillar} />
                        <StatusBadge status={item.status} />
                      </div>
                      <h2 className="text-base font-bold text-slate-900">{item.title}</h2>
                      <p className="text-xs text-slate-500">{item.lead_unit}</p>
                    </div>
                    {canManage ? (
                      <div className="flex items-center gap-1 shrink-0">
                        <button type="button" onClick={() => openEdit(item)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-kivu-800">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => void handleDelete(item)} className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ) : null}
                  </div>

                  {item.description ? (
                    <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                  ) : null}

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium">{item.indicator}</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {item.achieved_value.toLocaleString()} / {item.target_value.toLocaleString()} {item.unit} ({item.progress_pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emeraldRwanda-600 transition-all"
                        style={{ width: `${Math.min(100, item.progress_pct)}%` }}
                      />
                    </div>
                  </div>

                  {/* Quarterly Milestones */}
                  <div className="grid grid-cols-4 gap-2 text-center">
                    {[
                      { q: "Q1", val: item.q1_target },
                      { q: "Q2", val: item.q2_target },
                      { q: "Q3", val: item.q3_target },
                      { q: "Q4", val: item.q4_target },
                    ].map((m) => (
                      <div key={m.q} className="rounded-lg bg-slate-50 border border-slate-100 px-2 py-1.5">
                        <p className="text-[10px] font-bold text-slate-400">{m.q}</p>
                        <p className="text-[11px] font-semibold text-slate-700 truncate">{m.val || "—"}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600 tabular-nums">
                    District Budget: <strong className="text-slate-900">{formatRWF(item.planned_budget)}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emeraldRwanda-700 bg-emeraldRwanda-50 border border-emeraldRwanda-100 rounded-full px-2.5 py-0.5 tabular-nums">
                    <Link2 className="h-3 w-3" />
                    {linked.length} partner link(s) • {formatRWF(linkedSum)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Imihigo Target" : "Add District Imihigo Target"}
      >
        {error ? (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700">{error}</div>
        ) : null}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-3.5">
            <div>
              <label className="label">Code *</label>
              <input className="input font-mono" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
            </div>
            <div>
              <label className="label">Pillar *</label>
              <select className="input" value={form.pillar} onChange={(e) => setForm({ ...form, pillar: e.target.value as Cluster })}>
                {CLUSTERS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ImihigoStatus })}>
                {["Achieved", "On Track", "At Risk", "Behind", "Not Started"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="label">Title *</label>
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <label className="label">Lead District Unit *</label>
            <input className="input" value={form.lead_unit} onChange={(e) => setForm({ ...form, lead_unit: e.target.value })} required />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea rows={2} className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="label">Target Imirenge *</label>
            <ImirengeSelector value={form.target_imirenge} onChange={(next) => setForm({ ...form, target_imirenge: next })} />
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
              <label className="label">Baseline Value</label>
              <input type="number" min={0} className="input tabular-nums" value={form.baseline_value} onChange={(e) => setForm({ ...form, baseline_value: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="label">Q1 Target</label>
              <input className="input" value={form.q1_target} onChange={(e) => setForm({ ...form, q1_target: e.target.value })} />
            </div>
            <div>
              <label className="label">Q2 Target</label>
              <input className="input" value={form.q2_target} onChange={(e) => setForm({ ...form, q2_target: e.target.value })} />
            </div>
            <div>
              <label className="label">Q3 Target</label>
              <input className="input" value={form.q3_target} onChange={(e) => setForm({ ...form, q3_target: e.target.value })} />
            </div>
            <div>
              <label className="label">Q4 Target</label>
              <input className="input" value={form.q4_target} onChange={(e) => setForm({ ...form, q4_target: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editing ? "Save Changes" : "Create Imihigo"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
