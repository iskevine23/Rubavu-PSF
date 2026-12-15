"use client";

import React from "react";
import { RUBAVU_IMIRENGE } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ImirengeSelector({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const toggle = (sector: string) => {
    if (value.includes(sector)) {
      onChange(value.filter((s) => s !== sector));
    } else {
      onChange([...value, sector]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-slate-500">
          {value.length} of 12 Imirenge selected
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onChange([...RUBAVU_IMIRENGE])}
            className="text-[11px] font-semibold text-kivu-700 hover:underline"
          >
            Select all
          </button>
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-[11px] font-semibold text-slate-500 hover:underline"
          >
            Clear
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {RUBAVU_IMIRENGE.map((sector) => {
          const active = value.includes(sector);
          return (
            <button
              key={sector}
              type="button"
              onClick={() => toggle(sector)}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-medium border transition",
                active
                  ? "bg-kivu-800 text-white border-kivu-800"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:border-kivu-400"
              )}
            >
              {sector}
            </button>
          );
        })}
      </div>
    </div>
  );
}
