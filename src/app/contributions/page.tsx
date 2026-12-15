"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Wallet,
  CreditCard,
  Smartphone,
  FileDown,
  Lock,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  FileSpreadsheet,
} from "lucide-react";
import {
  PAYMENT_METHOD_LABELS,
  type Contribution,
  type Member,
} from "@/lib/types";
import { formatDateTime, formatRWF } from "@/lib/utils";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { PaymentCheckoutModal } from "@/components/PaymentCheckoutModal";
import { useAuth } from "@/components/AuthProvider";

export default function ContributionsPage() {
  const { actor, hasPerm } = useAuth();
  const canVerify = hasPerm("can_verify_payments");
  const canExport = hasPerm("can_export_reports");
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const load = useCallback(async () => {
    if (!actor?.authenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [cR, mR] = await Promise.all([
        fetch("/api/contributions", { cache: "no-store" }),
        fetch("/api/members", { cache: "no-store" }),
      ]);
      const cJ = (await cR.json()) as { data?: Contribution[] };
      const mJ = (await mR.json()) as { data?: Member[] };
      setContributions(cJ.data ?? []);
      setMembers(mJ.data ?? []);
    } finally {
      setLoading(false);
    }
  }, [actor?.authenticated]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!actor?.authenticated) {
    return (
      <div className="card p-10 text-center max-w-lg mx-auto my-8 space-y-3">
        <span className="mx-auto h-12 w-12 rounded-2xl bg-kivu-50 text-kivu-800 flex items-center justify-center">
          <Lock className="h-5 w-5" />
        </span>
        <h1 className="text-lg font-bold text-slate-900">Member Contributions &amp; Payments</h1>
        <p className="text-sm text-slate-500">
          Sign in to make a contribution via MTN Mobile Money, Airtel Money, or ATM card, and download verified PDF receipts.
        </p>
        <Link href="/login" className="btn-primary inline-flex">Sign In to Continue</Link>
      </div>
    );
  }

  const completed = contributions.filter((c) => c.status === "completed");
  const collected = completed.reduce((s, c) => s + Number(c.amount || 0), 0);
  const momoTotal = completed
    .filter((c) => c.payment_method === "MTN_MOMO")
    .reduce((s, c) => s + Number(c.amount || 0), 0);
  const airtelTotal = completed
    .filter((c) => c.payment_method === "AIRTEL_MONEY")
    .reduce((s, c) => s + Number(c.amount || 0), 0);
  const cardTotal = completed
    .filter((c) => c.payment_method === "ATM_CARD")
    .reduce((s, c) => s + Number(c.amount || 0), 0);

  const settlePending = async (c: Contribution, outcome: "completed" | "failed") => {
    const res = await fetch("/api/payments/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contribution_id: c.id, outcome }),
    });
    if (res.ok) await load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Contributions &amp; Payment Ledger
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            MTN Mobile Money, Airtel Money &amp; ATM Card contributions with instant tokenized PDF receipts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canExport ? (
            <a href="/api/reports/export?type=contributions&format=xlsx" className="btn-secondary !py-2 !text-xs">
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Excel Ledger
            </a>
          ) : null}
          <button
            type="button"
            disabled={members.length === 0}
            onClick={() => setCheckoutOpen(true)}
            className="btn-emerald"
          >
            <Wallet className="h-4 w-4" />
            Make Contribution
          </button>
        </div>
      </div>

      {/* PCI Security Notice */}
      <div className="flex items-start gap-3 rounded-2xl bg-kivu-50 border border-kivu-100 px-4 py-3 text-xs text-kivu-900">
        <ShieldCheck className="h-4 w-4 mt-0.5 text-kivu-700 shrink-0" />
        <p>
          <strong>Payment Security Architecture:</strong> Pluggable adapters route live payments to MTN MoMo Collection API, Airtel Money OpenAPI, and hosted PCI-DSS card checkout when configured in environment variables. Currently operating in <strong>Sandbox Simulation</strong> mode — raw card numbers, CVVs, and PINs are never persisted.
        </p>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Collected"
          value={formatRWF(collected)}
          sublabel={`${completed.length} confirmed receipt(s)`}
          icon={<Wallet className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="MTN Mobile Money"
          value={formatRWF(momoTotal)}
          sublabel="*182# Collection Channel"
          icon={<Smartphone className="h-5 w-5" />}
          accent="gold"
        />
        <StatCard
          label="Airtel Money"
          value={formatRWF(airtelTotal)}
          sublabel="*500# Collection Channel"
          icon={<Smartphone className="h-5 w-5" />}
          accent="sky"
        />
        <StatCard
          label="ATM / Bank Cards"
          value={formatRWF(cardTotal)}
          sublabel="Visa & Mastercard (Tokenized)"
          icon={<CreditCard className="h-5 w-5" />}
          accent="kivu"
        />
      </section>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading Contributions Ledger…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px]">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="th">Receipt #</th>
                  <th className="th">Member</th>
                  <th className="th">Purpose</th>
                  <th className="th">Method &amp; Masked Instrument</th>
                  <th className="th text-right">Amount</th>
                  <th className="th">Mode</th>
                  <th className="th">Status</th>
                  <th className="th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {contributions.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition">
                    <td className="td">
                      <p className="font-mono text-xs font-bold text-kivu-800">{c.receipt_number}</p>
                      <p className="text-[11px] text-slate-500">{formatDateTime(c.paid_at || c.created_at)}</p>
                    </td>
                    <td className="td text-xs">
                      <p className="font-semibold text-slate-900">{c.member_name}</p>
                      <p className="font-mono text-[11px] text-slate-500">{c.member_code}</p>
                    </td>
                    <td className="td text-xs text-slate-700">{c.payment_purpose}</td>
                    <td className="td text-xs">
                      <p className="font-medium text-slate-900">{PAYMENT_METHOD_LABELS[c.payment_method]}</p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        {c.payer_masked_phone || `${c.instrument_brand ?? "Card"} •••• ${c.instrument_last4 ?? "0000"}`}
                      </p>
                    </td>
                    <td className="td text-right text-xs font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatRWF(c.amount)}
                    </td>
                    <td className="td">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                        {c.provider_mode}
                      </span>
                    </td>
                    <td className="td"><StatusBadge status={c.status} /></td>
                    <td className="td text-right whitespace-nowrap space-x-1.5">
                      {(c.status === "pending" || c.status === "processing") && canVerify ? (
                        <button
                          type="button"
                          onClick={() => void settlePending(c, "completed")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emeraldRwanda-50 border border-emeraldRwanda-100 px-2 py-1 text-[11px] font-semibold text-emeraldRwanda-700 hover:bg-emeraldRwanda-100"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Mark Paid
                        </button>
                      ) : null}
                      <a
                        href={`/api/payments/receipt/${c.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-kivu-50 hover:text-kivu-800"
                      >
                        <FileDown className="h-3 w-3" />
                        Receipt
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PaymentCheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        members={members}
        onComplete={() => void load()}
      />
    </div>
  );
}
