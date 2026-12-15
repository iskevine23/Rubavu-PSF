"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  Cell,
} from "recharts";
import type { DashboardSummary } from "@/lib/types";
import { formatCompactRWF, formatRWF } from "@/lib/utils";

const CLUSTER_COLORS: Record<string, string> = {
  ECONOMIC: "#1B7F5C",
  SOCIAL: "#2563EB",
  GOVERNANCE: "#C9971A",
};

export function PartnerTypeChart({ data }: { data: DashboardSummary["byPartnerType"] }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 20, left: 16, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
          <YAxis
            dataKey="type"
            type="category"
            width={88}
            tick={{ fontSize: 11, fill: "#334155", fontWeight: 600 }}
          />
          <Tooltip
            formatter={(value: number, name: string) =>
              name === "budget" ? [formatRWF(value), "Annual Budget"] : [value, "Partners"]
            }
            contentStyle={{ borderRadius: 12, borderColor: "#cbd5e1", fontSize: 12 }}
          />
          <Bar dataKey="count" name="Partners" fill="#0F4C5C" radius={[0, 6, 6, 0]} barSize={20}>
            {data.map((entry) => (
              <Cell
                key={entry.type}
                fill={entry.type === "PSF" ? "#1B7F5C" : "#0F4C5C"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ClusterBudgetChart({ data }: { data: DashboardSummary["byCluster"] }) {
  const chartData = data.map((c) => ({
    ...c,
    imihigoM: Number((c.imihigoBudget / 1_000_000).toFixed(1)),
    linkedM: Number((c.linkedBudget / 1_000_000).toFixed(1)),
  }));
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#334155", fontWeight: 600 }} />
          <YAxis
            tickFormatter={(v) => `${v}M`}
            tick={{ fontSize: 11, fill: "#64748b" }}
          />
          <Tooltip
            formatter={(val: number, name: string) => [`RWF ${val.toFixed(1)}M`, name]}
            contentStyle={{ borderRadius: 12, borderColor: "#cbd5e1", fontSize: 12 }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="imihigoM" name="District Imihigo Budget" fill="#0F4C5C" radius={[6, 6, 0, 0]} />
          <Bar dataKey="linkedM" name="Linked Partner Support" fill="#1B7F5C" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SectorCoverageChart({ data }: { data: DashboardSummary["bySector"] }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 26 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="sector"
            angle={-32}
            textAnchor="end"
            interval={0}
            tick={{ fontSize: 10.5, fill: "#475569" }}
          />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
          <Tooltip
            contentStyle={{ borderRadius: 12, borderColor: "#cbd5e1", fontSize: 12 }}
            formatter={(v: number, name: string) =>
              name === "Budget" ? [formatCompactRWF(v), name] : [v, name]
            }
          />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
          <Bar dataKey="partnerCount" name="Partners" fill="#0F4C5C" radius={[4, 4, 0, 0]} />
          <Bar dataKey="actionPlanCount" name="Action Plans" fill="#C9971A" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ContributionsTrendChart({
  data,
}: {
  data: DashboardSummary["contributionsTrend"];
}) {
  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11.5, fill: "#475569" }} />
          <YAxis
            tickFormatter={(v) => `${Math.round(v / 1000)}K`}
            tick={{ fontSize: 11, fill: "#64748b" }}
          />
          <Tooltip
            formatter={(value: number, name: string) => [formatRWF(value), name]}
            contentStyle={{ borderRadius: 12, borderColor: "#cbd5e1", fontSize: 12 }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area
            type="monotone"
            dataKey="mtn"
            name="MTN MoMo"
            stackId="1"
            stroke="#C9971A"
            fill="#FCD34D"
            fillOpacity={0.5}
          />
          <Area
            type="monotone"
            dataKey="airtel"
            name="Airtel Money"
            stackId="1"
            stroke="#E11D48"
            fill="#FDA4AF"
            fillOpacity={0.45}
          />
          <Area
            type="monotone"
            dataKey="card"
            name="ATM Card"
            stackId="1"
            stroke="#0F4C5C"
            fill="#5CC3D2"
            fillOpacity={0.45}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ClusterProgressBars({ data }: { data: DashboardSummary["byCluster"] }) {
  return (
    <div className="space-y-4">
      {data.map((c) => (
        <div key={c.cluster} className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800">
              {c.label} Cluster ({c.partnerCount} partners)
            </span>
            <span className="font-bold text-slate-900 tabular-nums">
              {c.avgImihigoProgress}% avg Imihigo
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, c.avgImihigoProgress)}%`,
                backgroundColor: CLUSTER_COLORS[c.cluster] ?? "#0F4C5C",
              }}
            />
          </div>
          <p className="text-[11px] text-slate-500 tabular-nums">
            Imihigo Budget: {formatCompactRWF(c.imihigoBudget)} • Linked Partner Support:{" "}
            {formatCompactRWF(c.linkedBudget)}
          </p>
        </div>
      ))}
    </div>
  );
}
