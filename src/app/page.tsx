"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Target,
  Link2,
  Users,
  ArrowRight,
  Wallet,
  ShieldCheck,
  Loader2,
  FileSpreadsheet,
} from "lucide-react";
import type { DashboardSummary } from "@/lib/types";
import { formatCompactRWF, formatRWF } from "@/lib/utils";
import { StatCard } from "@/components/StatCard";
import { ClusterBadge, StatusBadge } from "@/components/StatusBadge";
import {
  ClusterBudgetChart,
  ClusterProgressBars,
  PartnerTypeChart,
  SectorCoverageChart,
} from "@/components/OverviewCharts";
import { useAuth } from "@/components/AuthProvider";

export default function PublicOverviewPage() {
  const { actor } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/dashboard", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { summary?: DashboardSummary; error?: string }) => {
        if (j.summary) setSummary(j.summary);
        else setError(j.error || "Unable to load overview data.");
      })
      .catch(() => setError("Network error loading overview portal."));
  }, []);

  if (error) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm font-semibold text-rose-700">{error}</p>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500 gap-2 text-sm">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading Rubavu JADF Icyerekezo Overview…
      </div>
    );
  }

  const s = summary.stats;

  return (
    <div className="space-y-6">
      {/* Executive Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-kivu-950 via-kivu-900 to-kivu-800 px-6 sm:px-9 py-8 text-white shadow-elevated">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full opacity-20"
          style={{
            background:
              "radial-gradient(circle, rgba(221,168,40,0.85) 0%, rgba(15,76,92,0) 70%)",
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full opacity-20"
          style={{
            background:
              "radial-gradient(circle, rgba(34,155,112,0.9) 0%, rgba(15,76,92,0) 70%)",
          }}
        />
        <div className="relative max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-sunGold-500">
            JADF ICYEREKEZO &amp; RUBAVU-PSF UNIFIED PORTAL
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
            Coordinating Rubavu District Development Partners, Imihigo &amp; Private Sector Growth
          </h1>
          <p className="text-sm text-slate-200 leading-relaxed max-w-2xl">
            Public transparency overview tracking active NGOs, FBOs, cooperatives, companies, and Private Sector Federation (PSF) members operating across all 12 Imirenge of Rubavu District.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href={actor?.authenticated ? "/dashboard" : "/login"} className="btn-emerald">
              {actor?.authenticated ? "Open Command Dashboard" : "Sign In to Workspace"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/linkage"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition"
            >
              <Link2 className="h-4 w-4" />
              Explore Linkage Matrix
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Active JADF Partners"
          value={String(s.activePartners)}
          sublabel={`${formatCompactRWF(s.totalPartnerBudget)} annual budget • ${s.complianceRate}% compliant`}
          icon={<Building2 className="h-5 w-5" />}
          accent="kivu"
        />
        <StatCard
          label="District Imihigo Progress"
          value={`${s.avgImihigoProgress}%`}
          sublabel={`${s.totalImihigo} performance targets across 3 clusters`}
          icon={<Target className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="Aligned Partner Linkages"
          value={String(s.totalLinkages)}
          sublabel={`${formatCompactRWF(s.totalLinkedBudget)} aligned to Imihigo`}
          icon={<Link2 className="h-5 w-5" />}
          accent="gold"
        />
        <StatCard
          label="PSF Members & Dues"
          value={String(s.activePsfMembers)}
          sublabel={`${formatCompactRWF(s.totalContributionsCollected)} collected FY 2026/2027`}
          icon={<Users className="h-5 w-5" />}
          accent="sky"
        />
      </section>

      {/* Charts Row 1 */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-5">
          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Partners by Registration Type
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                LNNGO, INGO, FBO, Company, Cooperative, PSF &amp; Others
              </p>
            </div>
            <Link href="/partners" className="text-xs font-semibold text-kivu-700 hover:underline">
              View registry
            </Link>
          </div>
          <PartnerTypeChart data={summary.byPartnerType} />
        </div>

        <div className="card p-5">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-slate-900">
              Imihigo Budget vs. Linked Partner Support
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Millions of RWF across Economic, Social &amp; Governance pillars
            </p>
          </div>
          <ClusterBudgetChart data={summary.byCluster} />
        </div>
      </section>

      {/* Charts Row 2 */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-slate-900">
              Area of Operation Coverage (12 Imirenge)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Partner presence and active action plans by Rubavu sector
            </p>
          </div>
          <SectorCoverageChart data={summary.bySector} />
        </div>

        <div className="card p-5">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-slate-900">Cluster Performance</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Average District Imihigo completion
            </p>
          </div>
          <ClusterProgressBars data={summary.byCluster} />
        </div>
      </section>

      {/* Imihigo Snapshot Table */}
      <section className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              FY 2026/2027 District Imihigo Tracker
            </h2>
            <p className="text-xs text-slate-500">
              Public performance snapshot aligned with partner action plans
            </p>
          </div>
          <Link href="/imihigo" className="text-xs font-semibold text-kivu-700 hover:underline">
            View all targets →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px]">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="th">Code</th>
                <th className="th">Imihigo Commitment</th>
                <th className="th">Pillar</th>
                <th className="th">Progress</th>
                <th className="th text-right">Budget</th>
                <th className="th">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary.imihigoHighlight.slice(0, 6).map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition">
                  <td className="td font-mono text-xs font-semibold text-kivu-800 whitespace-nowrap">
                    {item.code}
                  </td>
                  <td className="td">
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <p className="text-xs text-slate-500">{item.lead_unit}</p>
                  </td>
                  <td className="td">
                    <ClusterBadge cluster={item.pillar} />
                  </td>
                  <td className="td w-40">
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emeraldRwanda-600"
                          style={{ width: `${Math.min(100, item.progress_pct)}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold tabular-nums text-slate-700 w-10 text-right">
                        {item.progress_pct}%
                      </span>
                    </div>
                  </td>
                  <td className="td text-right tabular-nums text-xs font-medium whitespace-nowrap">
                    {formatRWF(item.planned_budget)}
                  </td>
                  <td className="td">
                    <StatusBadge status={item.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Module Directory */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            title: "Partner Registry & Compliance",
            desc: "Track legal personality, collaboration letters, focal contacts, clusters, and budgets.",
            href: "/partners",
            icon: ShieldCheck,
          },
          {
            title: "PSF Member Contributions",
            desc: "Member profiles with MTN MoMo, Airtel Money & tokenized ATM card payment receipts.",
            href: "/contributions",
            icon: Wallet,
          },
          {
            title: "Executive Report Production",
            desc: "Export formatted Excel (.xlsx) workbooks and PDF briefings across all modules.",
            href: "/reports",
            icon: FileSpreadsheet,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="card p-5 group hover:border-kivu-600/40 hover:shadow-elevated transition"
            >
              <span className="inline-flex h-10 w-10 rounded-xl bg-kivu-50 text-kivu-800 items-center justify-center mb-3 group-hover:bg-kivu-800 group-hover:text-white transition">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="text-sm font-bold text-slate-900">{card.title}</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{card.desc}</p>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
