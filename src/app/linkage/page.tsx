"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Loader2, Link2, CheckCircle2, AlertTriangle } from "lucide-react";
import type {
  ActionPlanLinkage,
  AlignmentType,
  DistrictImihigo,
  LinkageStatus,
  PartnerActionPlan,
} from "@/lib/types";
import { formatCompactRWF, formatRWF } from "@/lib/utils";
import { ClusterBadge, StatusBadge } from "@/components/StatusBadge";
import { StatCard } from "@/components/StatCard";
import { Modal } from "@/components/Modal";
import { useAuth } from "@/components/AuthProvider";

export default function LinkagePage() {
  const { hasPerm } = useAuth();
  const canManage = hasPerm("can_manage_linkages");
  const [linkages, setLinkages] = useState<ActionPlanLinkage[]>([]);
  const [plans, setPlans] = useState<PartnerActionPlan[]>([]);
  const [imihigo, setImihigo] = useState<DistrictImihigo[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    partner_action_plan_id: "",
    district_imihigo_id: "",
    alignment_type: "Direct Contribution" as AlignmentType,
    contribution_amount: "50000000",
    target_contribution: "",
    status: "Active" as LinkageStatus,
    notes: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [lR, pR, iR] = await Promise.all([
        fetch("/api/linkages", { cache: "no-store" }),
        fetch("/api/action-plans", { cache: "no-store" }),
        fetch("/api/imihigo", { cache: "no-store" }),
      ]);
      const lJ = (await lR.json()) as { data?: ActionPlanLinkage[] };
      const pJ = (await pR.json()) as { data?: PartnerActionPlan[] };
      const iJ = (await iR.json()) as { data?: DistrictImihigo[] };
      setLinkages(lJ.data ?? []);
      setPlans(pJ.data ?? []);
      setImihigo(iJ.data ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const linkedImihigoIds = new Set(linkages.map((l) => l.district_imihigo_id));
  const unlinkedImihigo = imihigo.filter((i) => !linkedImihigoIds.has(i.id));
  const linkedPlanIds = new Set(linkages.map((l) => l.partner_action_plan_id));
  const unlinkedPlans = plans.filter((p) => !linkedPlanIds.has(p.id));
  const totalLinkedAmount = linkages.reduce((s, l) => s + Number(l.contribution_amount || 0), 0);

  const openCreate = () => {
    setForm({
      partner_action_plan_id: plans[0]?.id ?? "",
      district_imihigo_id: imihigo[0]?.id ?? "",
      alignment_type: "Direct Contribution",
      contribution_amount: "50000000",
      target_contribution: "",
      status: "Active",
      notes: "",
    });
    setError(null);
    setModalOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/linkages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          contribution_amount: Number(form.contribution_amount) || 0,
        }),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(j.error || "Could not create linkage.");
        return;
      }
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleVerify = async (l: ActionPlanLinkage) => {
    const res = await fetch(`/api/linkages/${l.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Verified" }),
    });
    if (res.ok) await load();
  };

  const handleDelete = async (l: ActionPlanLinkage) => {
    if (!window.confirm("Remove this Partner-to-Imihigo linkage?")) return;
    const res = await fetch(`/api/linkages/${l.id}`, { method: "DELETE" });
    if (res.ok) await load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Action Plan ↔ Imihigo Linkage Matrix
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Maps partner commitments directly to Rubavu District performance contracts to eliminate duplication and funding gaps.
          </p>
        </div>
        {canManage ? (
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            Link Action Plan
          </button>
        ) : null}
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Active Linkages"
          value={String(linkages.length)}
          sublabel={`${formatCompactRWF(totalLinkedAmount)} aligned partner budget`}
          icon={<Link2 className="h-5 w-5" />}
          accent="kivu"
        />
        <StatCard
          label="Unlinked Imihigo"
          value={String(unlinkedImihigo.length)}
          sublabel={unlinkedImihigo.length === 0 ? "100% of Imihigo have partner support" : "Require partner mobilization"}
          icon={unlinkedImihigo.length === 0 ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
          accent={unlinkedImihigo.length === 0 ? "emerald" : "gold"}
        />
        <StatCard
          label="Unlinked Partner Plans"
          value={String(unlinkedPlans.length)}
          sublabel="Partner initiatives awaiting Imihigo mapping"
          icon={<AlertTriangle className="h-5 w-5" />}
          accent="sky"
        />
      </section>

      {unlinkedPlans.length > 0 ? (
        <div className="card p-4 border-l-4 border-l-sunGold-600 bg-sunGold-50/40">
          <p className="text-xs font-bold text-sunGold-700 mb-2">
            Unlinked Partner Action Plan(s) Needing Alignment:
          </p>
          <div className="flex flex-wrap gap-2">
            {unlinkedPlans.map((ap) => (
              <span
                key={ap.id}
                className="rounded-lg bg-white border border-sunGold-100 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                {ap.partner_acronym || ap.partner_name}: {ap.title}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading Linkage Matrix…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px]">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="th">District Imihigo</th>
                  <th className="th">Pillar</th>
                  <th className="th">Partner &amp; Action Plan</th>
                  <th className="th">Alignment Type</th>
                  <th className="th text-right">Contribution</th>
                  <th className="th">Status</th>
                  {canManage ? <th className="th text-right">Actions</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {linkages.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70 transition">
                    <td className="td max-w-[260px]">
                      <span className="font-mono text-xs font-bold text-kivu-800 block">
                        {l.imihigo_code}
                      </span>
                      <span className="text-xs text-slate-800 font-medium">{l.imihigo_title}</span>
                    </td>
                    <td className="td">{l.pillar ? <ClusterBadge cluster={l.pillar} /> : "—"}</td>
                    <td className="td max-w-[280px]">
                      <p className="font-semibold text-slate-900 text-xs">{l.action_plan_title}</p>
                      <p className="text-xs text-slate-500">{l.partner_name}</p>
                    </td>
                    <td className="td"><StatusBadge status={l.alignment_type} /></td>
                    <td className="td text-right text-xs font-semibold tabular-nums whitespace-nowrap">
                      {formatRWF(l.contribution_amount)}
                    </td>
                    <td className="td"><StatusBadge status={l.status} /></td>
                    {canManage ? (
                      <td className="td text-right whitespace-nowrap space-x-1">
                        {l.status === "Active" ? (
                          <button
                            type="button"
                            onClick={() => void handleVerify(l)}
                            className="text-xs font-semibold text-emeraldRwanda-700 hover:underline px-2 py-1"
                          >
                            Verify
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => void handleDelete(l)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                          aria-label="Remove linkage"
                        >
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
        title="Link Partner Action Plan to District Imihigo"
        subtitle="Establish explicit alignment and budget contribution."
      >
        {error ? (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700">{error}</div>
        ) : null}
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Partner Action Plan *</label>
            <select
              className="input"
              value={form.partner_action_plan_id}
              onChange={(e) => setForm({ ...form, partner_action_plan_id: e.target.value })}
              required
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.partner_name} — {p.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">District Imihigo Commitment *</label>
            <select
              className="input"
              value={form.district_imihigo_id}
              onChange={(e) => setForm({ ...form, district_imihigo_id: e.target.value })}
              required
            >
              {imihigo.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.code} — {i.title}
                </option>
              ))}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="label">Alignment Type *</label>
              <select
                className="input"
                value={form.alignment_type}
                onChange={(e) => setForm({ ...form, alignment_type: e.target.value as AlignmentType })}
              >
                <option value="Direct Contribution">Direct Contribution</option>
                <option value="Co-Funded">Co-Funded</option>
                <option value="Complementary">Complementary</option>
                <option value="Technical Support">Technical Support</option>
              </select>
            </div>
            <div>
              <label className="label">Contribution Amount (RWF) *</label>
              <input
                type="number"
                min={0}
                className="input tabular-nums"
                value={form.contribution_amount}
                onChange={(e) => setForm({ ...form, contribution_amount: e.target.value })}
                required
              />
            </div>
          </div>
          <div>
            <label className="label">Target Output Contribution</label>
            <input
              className="input"
              placeholder="e.g., 400 households connected or 10km road upgraded"
              value={form.target_contribution}
              onChange={(e) => setForm({ ...form, target_contribution: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Coordination Notes</label>
            <textarea
              rows={2}
              className="input"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Create Linkage
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
