"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Link2,
  LogIn,
  Target,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const PUBLIC_LINKS = [
  {
    title: "Partner Registry",
    description: "Browse active development partners and their areas of operation.",
    href: "/partners",
    icon: Building2,
  },
  {
    title: "District Imihigo",
    description: "Review Rubavu District’s public performance commitments.",
    href: "/imihigo",
    icon: Target,
  },
  {
    title: "Linkage Matrix",
    description: "See how partner activities align with district priorities.",
    href: "/linkage",
    icon: Link2,
  },
];

export default function HomePage() {
  const { actor } = useAuth();
  const isAuthenticated = Boolean(actor?.authenticated);

  return (
    <div className="space-y-6">
      <section className="card overflow-hidden">
        <div className="bg-gradient-to-br from-kivu-950 via-kivu-900 to-kivu-800 px-6 py-10 text-white sm:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sunGold-500">
            Rubavu District • Public Portal
          </p>
          <h1 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            Rubavu JADF &amp; Private Sector Federation
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200">
            A simple starting point for public district information and secure access to the JADF &amp; PSF workspace.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={isAuthenticated ? "/dashboard" : "/login"}
              className="btn-emerald"
            >
              {isAuthenticated ? "Open Command Dashboard" : "Sign In to Portal"}
              {isAuthenticated ? (
                <ArrowRight className="h-4 w-4" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
            </Link>
            <Link
              href="/partners"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <Building2 className="h-4 w-4" />
              Public Registry
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3">
          <h2 className="text-sm font-bold text-slate-900">Explore public information</h2>
          <p className="mt-0.5 text-xs text-slate-500">No sign-in required for these pages.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PUBLIC_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="card group p-5 transition hover:border-kivu-600/40 hover:shadow-elevated"
              >
                <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-kivu-50 text-kivu-800 transition group-hover:bg-kivu-800 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {item.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
