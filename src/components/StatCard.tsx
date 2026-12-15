import React from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  sublabel,
  icon,
  accent = "kivu",
}: {
  label: string;
  value: string;
  sublabel?: string;
  icon: React.ReactNode;
  accent?: "kivu" | "emerald" | "gold" | "sky";
}) {
  const bg = {
    kivu: "bg-kivu-50 text-kivu-800",
    emerald: "bg-emeraldRwanda-50 text-emeraldRwanda-700",
    gold: "bg-sunGold-50 text-sunGold-700",
    sky: "bg-sky-50 text-sky-700",
  }[accent];

  return (
    <div className="card p-5 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <span className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", bg)}>
          {icon}
        </span>
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-900 tracking-tight tabular-nums">
          {value}
        </p>
        {sublabel ? (
          <p className="text-xs text-slate-500 mt-1 leading-snug">{sublabel}</p>
        ) : null}
      </div>
    </div>
  );
}
