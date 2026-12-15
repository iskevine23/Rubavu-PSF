"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, ShieldCheck, UserCheck, Users } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useAuth } from "@/components/AuthProvider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const { actor, refresh, switchDemoRole } = useAuth();
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isDemo = actor?.mode === "demo";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      if (isDemo) {
        await switchDemoRole("admin");
        router.push("/dashboard");
        return;
      }
      const supabase = createSupabaseBrowserClient();
      if (tab === "signin") {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (err) {
          setError(err.message);
          return;
        }
        await refresh();
        router.push("/dashboard");
        router.refresh();
      } else {
        const { error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              app: "rubavu_psf",
              full_name: fullName.trim(),
              phone: phone.trim(),
            },
          },
        });
        if (err) {
          setError(err.message);
          return;
        }
        setMessage(
          "Account created! If email confirmation is required, check your inbox before signing in."
        );
        setTab("signin");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#f4f7f8]">
      {/* Left branding panel */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-kivu-950 via-kivu-900 to-kivu-800 p-12 text-white">
        <div className="flex items-center gap-3">
          <BrandMark className="h-11 w-11" />
          <div>
            <p className="text-lg font-bold tracking-tight">Rubavu JADF &amp; PSF</p>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-sunGold-500">
              Icyerekezo Reporting Portal
            </p>
          </div>
        </div>
        <div className="space-y-4 max-w-md">
          <h1 className="text-3xl font-bold leading-tight">
            One platform for public–private alignment in Rubavu District.
          </h1>
          <p className="text-sm text-slate-200 leading-relaxed">
            Manage JADF partner registries, legal compliance, District Imihigo commitments, action plan linkages, Rubavu-PSF member profiles, contributions, and official Excel/PDF reporting with strict role-based access.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-4 text-xs">
            <div className="rounded-xl bg-white/10 border border-white/10 p-3.5">
              <p className="font-bold text-sunGold-500">12 Imirenge</p>
              <p className="text-slate-200 mt-0.5">Full sector coverage tracking</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/10 p-3.5">
              <p className="font-bold text-emeraldRwanda-100">PCI-Safe Payments</p>
              <p className="text-slate-200 mt-0.5">MTN MoMo, Airtel &amp; Cards</p>
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-400">
          Republic of Rwanda • Western Province • Rubavu District
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-kivu-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Public Overview Portal
          </Link>

          <div className="card p-7 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {tab === "signin" ? "Sign in to your account" : "Create member account"}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {isDemo
                  ? "Local preview mode is active. Choose a role below or submit to enter."
                  : "Sign in with your Supabase-authenticated Rubavu JADF & PSF credentials."}
              </p>
            </div>

            {isDemo ? (
              <div className="space-y-2.5">
                {[
                  { role: "superadmin" as const, title: "Superadmin", desc: "Full access incl. user roles & permissions matrix", icon: ShieldCheck },
                  { role: "admin" as const, title: "Admin (Coordinator)", desc: "Partners, Imihigo, members, payments & exports", icon: UserCheck },
                  { role: "member" as const, title: "PSF Member", desc: "Own profile & contribution checkout (Aline Mukamana)", icon: Users },
                ].map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.role}
                      type="button"
                      onClick={() => void switchDemoRole(opt.role)}
                      className="w-full flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-kivu-50 hover:border-kivu-600/40 p-3.5 text-left transition"
                    >
                      <span className="h-9 w-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-kivu-800 shrink-0">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">{opt.title}</p>
                        <p className="text-xs text-slate-500 truncate">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <>
                <div className="flex rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setTab("signin");
                      setError(null);
                    }}
                    className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                      tab === "signin"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab("signup");
                      setError(null);
                    }}
                    className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                      tab === "signup"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Register Member
                  </button>
                </div>

                {error ? (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                    {error}
                  </div>
                ) : null}
                {message ? (
                  <div className="rounded-xl bg-emeraldRwanda-50 border border-emeraldRwanda-100 px-3.5 py-2.5 text-xs font-medium text-emeraldRwanda-700">
                    {message}
                  </div>
                ) : null}

                <form onSubmit={handleSubmit} className="space-y-3.5">
                  {tab === "signup" ? (
                    <>
                      <div>
                        <label className="label" htmlFor="full-name">Full Name</label>
                        <input
                          id="full-name"
                          className="input"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <label className="label" htmlFor="signup-phone">Phone Number</label>
                        <input
                          id="signup-phone"
                          className="input"
                          placeholder="+250 788 ..."
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                        />
                      </div>
                    </>
                  ) : null}
                  <div>
                    <label className="label" htmlFor="login-email">Email Address</label>
                    <input
                      id="login-email"
                      type="email"
                      className="input"
                      placeholder="name@rubavu-demo.rw"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="login-pass">Password</label>
                    <input
                      id="login-pass"
                      type="password"
                      className="input"
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" disabled={busy} className="btn-primary w-full">
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {tab === "signin" ? "Sign In" : "Create Account"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
