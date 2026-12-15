"use client";

import React from "react";
import Link from "next/link";
import {
  FileSpreadsheet,
  FileDown,
  Building2,
  Link2,
  Users,
  Wallet,
  LayoutDashboard,
  Printer,
  Lock,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const REPORT_TEMPLATES = [
  {
    type: "overview",
    title: "Unified Executive Summary Report",
    desc: "Complete multi-sheet Excel workbook (Summary, Partners, Imihigo, Action Plans, Linkages, Members, Contributions) or executive PDF briefing.",
    icon: LayoutDashboard,
    badge: "Recommended",
  },
  {
    type: "partners",
    title: "JADF Partner Registry Report",
    desc: "All registered LNNGO, INGO, FBO, Company, Cooperative, PSF & Other partners with legal personality, collaboration letters, Imirenge, focal contacts, and annual budgets.",
    icon: Building2,
    badge: "JADF",
  },
  {
    type: "linkage",
    title: "Action Plans & District Imihigo Linkage",
    desc: "Maps every partner activity to Rubavu District Imihigo commitments with contribution values, alignment types, and target outputs.",
    icon: Link2,
    badge: "Imihigo",
  },
  {
    type: "members",
    title: "Rubavu-PSF Member Directory Report",
    desc: "Full Excel spreadsheet and summarized PDF profile listing of registered private sector members (First/Last Name, Email, Phone, Workplace, Occupation).",
    icon: Users,
    badge: "PSF",
  },
  {
    type: "contributions",
    title: "Contributions & Payments Ledger",
    desc: "Audit-ready transaction log covering MTN Mobile Money, Airtel Money, and tokenized ATM card contributions with receipt numbers and statuses.",
    icon: Wallet,
    badge: "Finance",
  },
];

export default function ReportsPage() {
  const { actor, hasPerm } = useAuth();
  const canExport = hasPerm("can_export_reports");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Report Production Center
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Generate official Rubavu District JADF Icyerekezo &amp; PSF reports in Excel (<code>.xlsx</code>) and PDF (<code>.pdf</code>) formats.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-secondary no-print"
        >
          <Printer className="h-4 w-4" />
          Print This View
        </button>
      </div>

      {!actor?.authenticated ? (
        <div className="card p-6 border-l-4 border-l-kivu-700 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-kivu-800 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-slate-900">Sign in to download Excel &amp; PDF exports</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Official exports include member profiles and partner contact details restricted to Admin &amp; Superadmin accounts.
              </p>
            </div>
          </div>
          <Link href="/login" className="btn-primary !py-2 !text-xs">Sign In</Link>
        </div>
      ) : !canExport ? (
        <div className="card p-5 border-l-4 border-l-sunGold-600 bg-sunGold-50/50 text-xs text-sunGold-700">
          Your current role (<strong>{actor.profile?.role}</strong>) does not have <code>can_export_reports</code> permission. Ask a Superadmin to enable exports or sign in with an Admin/Superadmin account.
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {REPORT_TEMPLATES.map((tpl) => {
          const Icon = tpl.icon;
          return (
            <div key={tpl.type} className="card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <span className="h-10 w-10 rounded-xl bg-kivu-50 text-kivu-800 flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-slate-600">
                    {tpl.badge}
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-900">{tpl.title}</h2>
                <p className="text-xs text-slate-500 leading-relaxed">{tpl.desc}</p>
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                <a
                  href={`/api/reports/export?type=${tpl.type}&format=xlsx`}
                  className={`btn-emerald !py-2 !text-xs ${!canExport ? "opacity-40 pointer-events-none" : ""}`}
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  Download Excel (.xlsx)
                </a>
                <a
                  href={`/api/reports/export?type=${tpl.type}&format=pdf`}
                  className={`btn-primary !py-2 !text-xs ${!canExport ? "opacity-40 pointer-events-none" : ""}`}
                >
                  <FileDown className="h-3.5 w-3.5" />
                  Download PDF (.pdf)
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
