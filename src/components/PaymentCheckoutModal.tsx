"use client";

import React, { useState } from "react";
import {
  CreditCard,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Loader2,
  FileDown,
} from "lucide-react";
import { Modal } from "./Modal";
import type { Contribution, Member, PaymentMethod } from "@/lib/types";
import { formatRWF, cn } from "@/lib/utils";

const PURPOSES = [
  "Annual Membership Dues",
  "Trade Fair Sponsorship",
  "PSF Capacity Building Levy",
  "Cross-Border Trade Initiative",
  "General Contribution",
];

export function PaymentCheckoutModal({
  open,
  onClose,
  members,
  defaultMemberId,
  onComplete,
}: {
  open: boolean;
  onClose: () => void;
  members: Member[];
  defaultMemberId?: string;
  onComplete: () => void;
}) {
  const [step, setStep] = useState<"form" | "confirm" | "done">("form");
  const [method, setMethod] = useState<PaymentMethod>("MTN_MOMO");
  const [memberId, setMemberId] = useState(defaultMemberId || members[0]?.id || "");
  const [amount, setAmount] = useState("120000");
  const [purpose, setPurpose] = useState(PURPOSES[0]);
  const [phone, setPhone] = useState("0788000201");
  const [cardholder, setCardholder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiryMonth, setExpiryMonth] = useState("12");
  const [expiryYear, setExpiryYear] = useState("2028");
  const [cvv, setCvv] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingTx, setPendingTx] = useState<Contribution | null>(null);
  const [instructions, setInstructions] = useState<string>("");

  const resetAndClose = () => {
    setStep("form");
    setError(null);
    setPendingTx(null);
    setCardNumber("");
    setCvv("");
    onClose();
  };

  const handleInitiate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const payload =
        method === "ATM_CARD"
          ? {
              payment_method: "ATM_CARD",
              member_id: memberId || members[0]?.id,
              amount: Number(amount),
              payment_purpose: purpose,
              cardholder_name: cardholder,
              card_number: cardNumber,
              expiry_month: Number(expiryMonth),
              expiry_year: Number(expiryYear),
              cvv,
            }
          : {
              payment_method: method,
              member_id: memberId || members[0]?.id,
              amount: Number(amount),
              payment_purpose: purpose,
              phone_number: phone,
            };

      const res = await fetch("/api/payments/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        data?: Contribution;
        instructions?: string;
        requires_confirmation?: boolean;
        error?: string;
      };
      if (!res.ok || !json.data) {
        setError(json.error || "Could not initiate payment.");
        return;
      }
      // Clear transient card input immediately from React memory after tokenization
      setCardNumber("");
      setCvv("");
      setPendingTx(json.data);
      setInstructions(json.instructions ?? "");
      setStep(json.requires_confirmation ? "confirm" : "done");
      onComplete();
    } catch {
      setError("Network error while initiating payment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirm = async (outcome: "completed" | "failed") => {
    if (!pendingTx) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contribution_id: pendingTx.id,
          outcome,
          failure_reason:
            outcome === "failed"
              ? "Subscriber canceled or insufficient sandbox balance."
              : null,
        }),
      });
      const json = (await res.json()) as { data?: Contribution; error?: string };
      if (!res.ok || !json.data) {
        setError(json.error || "Could not confirm transaction.");
        return;
      }
      setPendingTx(json.data);
      setStep("done");
      onComplete();
    } catch {
      setError("Network error confirming transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      title="Make a PSF Contribution"
      subtitle="MTN Mobile Money, Airtel Money & PCI-tokenized ATM Card checkout"
      maxWidth="max-w-xl"
    >
      <div className="mb-4 flex items-center gap-2 rounded-xl bg-sunGold-50 border border-sunGold-100 px-3.5 py-2.5 text-xs text-sunGold-700">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span>
          <strong>Sandbox Simulation Active:</strong> No real funds are charged. Raw card numbers, CVVs, and mobile money PINs are never stored.
        </span>
      </div>

      {error ? (
        <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </div>
      ) : null}

      {step === "form" ? (
        <form onSubmit={handleInitiate} className="space-y-4">
          {/* Payment method selector */}
          <div>
            <p className="label">Select Payment Method</p>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: "MTN_MOMO", label: "MTN MoMo", sub: "*182#", icon: Smartphone, active: "border-sunGold-600 bg-sunGold-50 text-sunGold-700" },
                  { id: "AIRTEL_MONEY", label: "Airtel Money", sub: "*500#", icon: Smartphone, active: "border-rose-500 bg-rose-50 text-rose-700" },
                  { id: "ATM_CARD", label: "ATM Card", sub: "Visa / MC", icon: CreditCard, active: "border-kivu-700 bg-kivu-50 text-kivu-800" },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const selected = method === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMethod(opt.id);
                      if (opt.id === "MTN_MOMO") setPhone("0788000201");
                      if (opt.id === "AIRTEL_MONEY") setPhone("0738000203");
                    }}
                    className={cn(
                      "rounded-xl border-2 p-3 text-left transition",
                      selected
                        ? opt.active
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    )}
                  >
                    <Icon className="h-4 w-4 mb-1.5" />
                    <p className="text-xs font-bold leading-tight">{opt.label}</p>
                    <p className="text-[10.5px] opacity-80">{opt.sub}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="label" htmlFor="pay-member">PSF Member</label>
              <select
                id="pay-member"
                className="input"
                value={memberId || members[0]?.id || ""}
                onChange={(e) => setMemberId(e.target.value)}
                required
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.first_name} {m.last_name} ({m.member_code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="pay-amount">Amount (RWF)</label>
              <input
                id="pay-amount"
                type="number"
                min={500}
                step={500}
                className="input tabular-nums"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="pay-purpose">Contribution Purpose</label>
            <select
              id="pay-purpose"
              className="input"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
            >
              {PURPOSES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          {method === "ATM_CARD" ? (
            <div className="space-y-3 rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Tokenized Card Details (Test Card: 4242 4242 4242 4242)
              </p>
              <div>
                <label className="label" htmlFor="card-name">Cardholder Name</label>
                <input
                  id="card-name"
                  className="input"
                  placeholder="Aline Mukamana"
                  value={cardholder}
                  onChange={(e) => setCardholder(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="card-num">Card Number</label>
                <input
                  id="card-num"
                  inputMode="numeric"
                  className="input tabular-nums"
                  placeholder="4242 4242 4242 4242"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  autoComplete="off"
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="label" htmlFor="card-mm">Exp Month</label>
                  <input
                    id="card-mm"
                    type="number"
                    min={1}
                    max={12}
                    className="input tabular-nums"
                    value={expiryMonth}
                    onChange={(e) => setExpiryMonth(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="label" htmlFor="card-yy">Exp Year</label>
                  <input
                    id="card-yy"
                    type="number"
                    min={2025}
                    max={2045}
                    className="input tabular-nums"
                    value={expiryYear}
                    onChange={(e) => setExpiryYear(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="label" htmlFor="card-cvv">CVV</label>
                  <input
                    id="card-cvv"
                    inputMode="numeric"
                    maxLength={4}
                    className="input tabular-nums"
                    placeholder="123"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    autoComplete="off"
                    required
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
              <label className="label" htmlFor="momo-phone">
                {method === "MTN_MOMO"
                  ? "MTN Mobile Money Phone (078x / 079x)"
                  : "Airtel Money Phone (073x / 072x)"}
              </label>
              <input
                id="momo-phone"
                className="input tabular-nums"
                placeholder={method === "MTN_MOMO" ? "0788 000 201" : "0738 000 203"}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              <p className="text-[11px] text-slate-500">
                No PIN is entered on this portal — authorization happens via handset USSD push prompt.
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button type="button" onClick={resetAndClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-emerald">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Initiate {formatRWF(Number(amount) || 0)}
            </button>
          </div>
        </form>
      ) : null}

      {step === "confirm" && pendingTx ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-kivu-50 border border-kivu-100 p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-kivu-800">
              Awaiting Sandbox Authorization
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">{instructions}</p>
            <div className="pt-2 grid grid-cols-2 gap-2 text-xs text-slate-600 border-t border-kivu-100">
              <span>Receipt Ref: <strong>{pendingTx.receipt_number}</strong></span>
              <span>Amount: <strong>{formatRWF(pendingTx.amount)}</strong></span>
              <span>Instrument: <strong>{pendingTx.instrument_brand} •••• {pendingTx.instrument_last4}</strong></span>
              <span>Token: <strong className="font-mono">{pendingTx.payment_token}</strong></span>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleConfirm("completed")}
              className="btn-emerald w-full"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Simulate Approval (Paid)
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleConfirm("failed")}
              className="btn-danger !py-2.5 !text-sm w-full"
            >
              <XCircle className="h-4 w-4" />
              Simulate Decline
            </button>
          </div>
        </div>
      ) : null}

      {step === "done" && pendingTx ? (
        <div className="space-y-4 text-center py-2">
          {pendingTx.status === "completed" ? (
            <div className="mx-auto h-14 w-14 rounded-full bg-emeraldRwanda-100 text-emeraldRwanda-700 flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8" />
            </div>
          ) : (
            <div className="mx-auto h-14 w-14 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center">
              <XCircle className="h-8 w-8" />
            </div>
          )}
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {pendingTx.status === "completed"
                ? "Contribution Recorded!"
                : "Transaction Declined"}
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Receipt <strong>{pendingTx.receipt_number}</strong> • {formatRWF(pendingTx.amount)} ({pendingTx.instrument_brand})
            </p>
            {pendingTx.failure_reason ? (
              <p className="text-xs text-rose-600 mt-1">{pendingTx.failure_reason}</p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <a
              href={`/api/payments/receipt/${pendingTx.id}`}
              className="btn-primary"
            >
              <FileDown className="h-4 w-4" />
              Download PDF Receipt
            </a>
            <button type="button" onClick={resetAndClose} className="btn-secondary">
              Done
            </button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
