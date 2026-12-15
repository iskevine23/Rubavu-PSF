import React from "react";
import { cn } from "@/lib/utils";
import type { Cluster, PartnerType } from "@/lib/types";

const BASE = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap border";

export function ClusterBadge({ cluster }: { cluster: Cluster }) {
  const styles: Record<Cluster, string> = {
    ECONOMIC: "bg-emeraldRwanda-50 text-emeraldRwanda-700 border-emeraldRwanda-100",
    SOCIAL: "bg-sky-50 text-sky-700 border-sky-200/70",
    GOVERNANCE: "bg-sunGold-50 text-sunGold-700 border-sunGold-100",
  };
  return (
    <span className={cn(BASE, styles[cluster])}>
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          cluster === "ECONOMIC"
            ? "bg-emeraldRwanda-500"
            : cluster === "SOCIAL"
              ? "bg-sky-500"
              : "bg-sunGold-600"
        )}
      />
      {cluster}
    </span>
  );
}

export function PartnerTypeBadge({ type }: { type: PartnerType }) {
  const isPsf = type === "PSF";
  return (
    <span
      className={cn(
        BASE,
        isPsf
          ? "bg-kivu-50 text-kivu-800 border-kivu-100"
          : "bg-slate-100 text-slate-700 border-slate-200/80"
      )}
    >
      {type}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  let style = "bg-slate-100 text-slate-700 border-slate-200";
  if (
    ["active", "verified", "signed", "completed", "achieved", "on track"].includes(s)
  ) {
    style = "bg-emeraldRwanda-50 text-emeraldRwanda-700 border-emeraldRwanda-100";
  } else if (["pending", "pending review", "processing", "not started"].includes(s)) {
    style = "bg-sunGold-50 text-sunGold-700 border-sunGold-100";
  } else if (["expired", "at risk", "delayed", "behind", "failed", "suspended", "none", "refunded"].includes(s)) {
    style = "bg-rose-50 text-rose-700 border-rose-200/80";
  } else if (["direct contribution", "co-funded"].includes(s)) {
    style = "bg-kivu-50 text-kivu-800 border-kivu-100";
  } else if (["complementary", "technical support"].includes(s)) {
    style = "bg-sky-50 text-sky-700 border-sky-200/70";
  }
  return <span className={cn(BASE, style)}>{status}</span>;
}
