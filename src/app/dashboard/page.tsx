"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  AlertTriangle,
  Wallet,
  Target,
  Link2,
  FileSpreadsheet,
  Users,
  Plus,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import type { DashboardSummary } from "@/lib/types";
import { formatCompactRWF, formatRWF } from "@/lib/utils";
import { StatCard } from "@/components/StatCard";
import { ClusterBadge, StatusBadge } from "@/components/StatusBadge";
import {
  ClusterBudgetChart,
  ContributionsTrendChart,
  SectorCoverageChart,
} from "@/components/OverviewCharts";
import { useAuth } from "@/components/AuthProvider";

export default function DashboardPage() {
  const { actor, hasPerm, loading } = useAuth();
  const router = useRouter();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !actor?.authenticated) router.replace("/");
  }, [actor?.authenticated, loading, router]);

  useEffect(() => {
    if (!actor?.authenticated) return;
    fetch("/api/dashboard", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { summary?: DashboardSummary; error?: string }) => {
        if (j.summary) setSummary(j.summary);
        else setError(j.error || "Failed to load dashboard.");
      })
      .catch(() => setError("Network error loading dashboard."));
  }, [actor?.authenticated]);

  if (loading || !actor?.authenticated) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500 gap-2 text-sm">
        <Loader2 className="h-4 w-4 animate-spin" />
        Opening Public Dashboard…
      </div>
    );
  }

  if (error) {
    return <div className="card p-8 text-center text-sm text-rose-700">{error}</div>;
  }

  if (!summary) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500 gap-2 text-sm">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading Command Dashboard…
      </div>
    );
  }

  const s = summary.stats;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {actor?.authenticated && actor.profile
              ? `Welcome back, ${actor.profile.full_name}`
              : "JADF & Rubavu-PSF Command Dashboard"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Operational overview of partners, Imihigo execution, linkages, and member contributions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {hasPerm("can_manage_partners") ? (
            <Link href="/partners" className="btn-secondary !py-2 !text-xs">
              <Plus className="h-3.5 w-3.5" />
              Manage Partners
            </Link>
          ) : null}
          {hasPerm("can_register_members") ? (
            <Link href="/members" className="btn-secondary !py-2 !text-xs">
              <Users className="h-3.5 w-3.5" />
              PSF Members
            </Link>
          ) : null}
          <Link href="/reports" className="btn-primary !py-2 !text-xs">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Export Reports
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Active Partners"
          value={`${s.activePartners} / ${s.totalPartners}`}
          sublabel={`${s.complianceRate}% legal & MoU compliance`}
          icon={<Building2 className="h-5 w-5" />}
          accent="kivu"
        />
        <StatCard
          label="Partner Action Plans"
          value={`${s.avgActionPlanProgress}%`}
          sublabel={`${s.totalActionPlans} initiatives tracked across 12 sectors`}
          icon={<Target className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="Linked Imihigo Budget"
          value={formatCompactRWF(s.totalLinkedBudget)}
          sublabel={`${s.totalLinkages} linkages • ${s.unlinkedImihigoCount} gap(s)`}
          icon={<Link2 className="h-5 w-5" />}
          accent="gold"
        />
        <StatCard
          label="PSF Contributions"
          value={formatCompactRWF(s.totalContributionsCollected)}
          sublabel={`${s.activePsfMembers} active members • ${s.pendingContributionsCount} pending`}
          icon={<Wallet className="h-5 w-5" />}
          accent="sky"
        />
      </section>

      {/* Alert Strip */}
      {(summary.pendingCompliancePartners.length > 0 || summary.unlinkedImihigo.length > 0) ? (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="card p-5 border-l-4 border-l-sunGold-600">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-sunGold-600" />
                Compliance Attention ({summary.pendingCompliancePartners.length})
              </h2>
              <Link href="/partners" className="text-xs font-semibold text-kivu-700 hover:underline">
                Review
              </Link>
            </div>
            <div className="space-y-2">
              {summary.pendingCompliancePartners.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs py-1.5 border-b border-slate-100 last:border-0"
                >
                  <span className="font-semibold text-slate-800">{p.partner_name}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500">Legal:</span>
                    <StatusBadge status={p.legal_personality_status} />
                    <span className="text-slate-500 ml-1">MoU:</span>
                    <StatusBadge status={p.collaboration_letter_status} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5 border-l-4 border-l-emeraldRwanda-600">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emeraldRwanda-600" />
                Imihigo Alignment Gaps ({summary.unlinkedImihigo.length})
              </h2>
              <Link href="/linkage" className="text-xs font-semibold text-kivu-700 hover:underline">
                Open Matrix
              </Link>
            </div>
            {summary.unlinkedImihigo.length === 0 ? (
              <p className="text-xs text-emeraldRwanda-700 bg-emeraldRwanda-50 rounded-xl px-3.5 py-3">
                All {s.totalImihigo} District Imihigo targets currently have at least one linked partner action plan.
              </p>
            ) : (
              <div className="space-y-2">
                {summary.unlinkedImihigo.map((im) => (
                  <div
                    key={im.id}
                    className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-slate-100 last:border-0"
                  >
                    <div>
                      <span className="font-mono font-bold text-kivu-800 mr-2">{im.code}</span>
                      <span className="text-slate-800 font-medium">{im.title}</span>
                    </div>
                    <ClusterBadge cluster={im.pillar} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      ) : null}

      {/* Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-5">
          <h2 className="text-sm font-bold text-slate-900">
            Monthly PSF Contributions by Method
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            MTN Mobile Money, Airtel Money &amp; ATM Card settlements (Jul–Dec 2026)
          </p>
          <ContributionsTrendChart data={summary.contributionsTrend} />
          <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
            {summary.contributionsByMethod.map((m) => (
              <div key={m.method} className="rounded-xl bg-slate-50 px-2 py-2">
                <p className="text-[10.5px] font-semibold text-slate-500 truncate">{m.label}</p>
                <p className="text-xs font-bold text-slate-900 tabular-nums mt-0.5">
                  {formatRWF(m.amount)}
                </p>
                <p className="text-[10px] text-slate-400">{m.count} txns</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-bold text-slate-900">
            Cluster Budget vs. Linked Partner Support
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            RWF millions allocated across Economic, Social &amp; Governance
          </p>
          <ClusterBudgetChart data={summary.byCluster} />
        </div>
      </section>

      <section className="card p-5">
        <h2 className="text-sm font-bold text-slate-900">
          Sector Distribution Across All 12 Imirenge
        </h2>
        <p className="text-xs text-slate-500 mt-0.5 mb-4">
          Active partners and action plans per sector in Rubavu District
        </p>
        <SectorCoverageChart data={summary.bySector} />
      </section>
    </div>
  );
}
