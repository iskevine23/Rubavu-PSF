"use client";

import React, { useEffect, useState } from "react";
import { Database, ShieldCheck, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import type { GatewayReadiness } from "@/lib/payments/types";

interface GatewayStatusResponse {
  data_mode: "demo" | "supabase";
  supabase_configured: boolean;
  supabase_schema: string;
  payment_mode_requested: "sandbox" | "live";
  gateways: GatewayReadiness[];
}

export default function SettingsPage() {
  const [info, setInfo] = useState<GatewayStatusResponse | null>(null);

  useEffect(() => {
    fetch("/api/settings/gateways", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: GatewayStatusResponse) => setInfo(j))
      .catch(() => null);
  }, []);

  if (!info) {
    return (
      <div className="flex items-center justify-center py-20 gap-2 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading Platform Configuration…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Platform &amp; Payment Gateway Settings
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Live readiness status for Supabase database isolation and pluggable payment gateway adapters. No secret values are ever exposed here.
        </p>
      </div>

      {/* Data Layer Card */}
      <section className="card p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-xl bg-kivu-50 text-kivu-800 flex items-center justify-center">
            <Database className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Database &amp; Auth Backend</h2>
            <p className="text-xs text-slate-500">Supabase PostgreSQL with Row-Level Security (RLS)</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <p className="text-slate-500">Active Mode</p>
            <p className="font-bold text-slate-900 mt-0.5 uppercase">{info.data_mode}</p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <p className="text-slate-500">Supabase Env Vars</p>
            <p className="font-bold text-slate-900 mt-0.5">
              {info.supabase_configured ? "Configured" : "Not Set"}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <p className="text-slate-500">Isolated Schema</p>
            <p className="font-mono font-bold text-kivu-800 mt-0.5">{info.supabase_schema}</p>
          </div>
        </div>
      </section>

      {/* Payment Adapters */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emeraldRwanda-600" />
            Pluggable Payment Gateway Adapters (Mode: {info.payment_mode_requested.toUpperCase()})
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {info.gateways.map((gw) => (
            <div key={gw.method} className="card p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{gw.label}</h3>
                  <p className="text-xs text-slate-500">{gw.provider_name}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase ${
                    gw.mode === "live"
                      ? "bg-emeraldRwanda-50 text-emeraldRwanda-700 border border-emeraldRwanda-100"
                      : "bg-sunGold-50 text-sunGold-700 border border-sunGold-100"
                  }`}
                >
                  {gw.mode === "live" ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <AlertCircle className="h-3 w-3" />
                  )}
                  {gw.mode}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{gw.protocol_note}</p>
              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                  Required Env Vars for Live Mode
                </p>
                <div className="flex flex-wrap gap-1">
                  {gw.required_env_vars.map((v) => {
                    const missing = gw.missing_env_vars.includes(v);
                    return (
                      <span
                        key={v}
                        className={`font-mono text-[10px] rounded px-1.5 py-0.5 border ${
                          missing
                            ? "bg-slate-50 text-slate-500 border-slate-200"
                            : "bg-emeraldRwanda-50 text-emeraldRwanda-700 border-emeraldRwanda-100"
                        }`}
                      >
                        {v}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
