"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  ClipboardList,
  Target,
  Link2,
  Users,
  Wallet,
  FileSpreadsheet,
  ShieldCheck,
  Settings,
  LogIn,
  LogOut,
  Menu,
  X,
  Globe,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { useAuth } from "./AuthProvider";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  requireAuth?: boolean;
  requireSuperadmin?: boolean;
  public?: boolean;
  group: string;
}

const NAV_ITEMS: NavItem[] = [
  { group: "Overview", label: "Public Dashboard", href: "/", icon: Globe, public: true },
  { group: "Overview", label: "Command Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { group: "JADF Forum", label: "Partner Registry", href: "/partners", icon: Building2, public: true },
  { group: "JADF Forum", label: "Partner Action Plans", href: "/action-plans", icon: ClipboardList },
  { group: "JADF Forum", label: "District Imihigo", href: "/imihigo", icon: Target, public: true },
  { group: "JADF Forum", label: "Linkage Matrix", href: "/linkage", icon: Link2, public: true },
  { group: "Rubavu-PSF", label: "PSF Members", href: "/members", icon: Users, requireAuth: true },
  { group: "Rubavu-PSF", label: "Contributions & Pay", href: "/contributions", icon: Wallet, requireAuth: true },
  { group: "Outputs", label: "Reports Center", href: "/reports", icon: FileSpreadsheet },
  { group: "Governance", label: "Users & Roles", href: "/admin/users", icon: ShieldCheck, requireSuperadmin: true },
  { group: "Governance", label: "Gateway Settings", href: "/settings", icon: Settings },
];

const GROUPS = ["Overview", "JADF Forum", "Rubavu-PSF", "Outputs", "Governance"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { actor, isSuperadmin, signOut, switchDemoRole } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === "/login") {
    return <>{children}</>;
  }

  const visibleItems = NAV_ITEMS.filter((item) => {
    // Anonymous visitors get a consistent public dashboard, not the internal workspace.
    if (!actor?.authenticated && !item.public) return false;
    if (item.requireSuperadmin && !isSuperadmin) return false;
    return true;
  });

  const activeItem =
    visibleItems.find((i) =>
      i.href === "/" ? pathname === "/" : pathname.startsWith(i.href)
    ) ?? visibleItems[0] ?? NAV_ITEMS[0];

  const SidebarContent = (
    <div className="flex flex-col h-full bg-kivu-900 text-slate-100">
      <div className="flex items-center justify-between gap-3 px-5 py-5 border-b border-white/10">
        <Link href="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
          <BrandMark className="h-9 w-9 shrink-0" />
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight text-white">
              Rubavu JADF
            </p>
            <p className="text-[10.5px] font-medium text-sunGold-500 uppercase tracking-wider">
              Icyerekezo &amp; PSF
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1 text-slate-300 hover:bg-white/10"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {GROUPS.map((group) => {
          const items = visibleItems.filter((i) => i.group === group);
          if (!items.length) return null;
          return (
            <div key={group}>
              <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {group}
              </p>
              <div className="space-y-0.5">
                {items.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-medium transition",
                        isActive
                          ? "bg-white/14 text-white shadow-sm ring-1 ring-white/15"
                          : "text-slate-300 hover:bg-white/8 hover:text-white"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isActive ? "text-sunGold-500" : "text-slate-400"
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                      {item.requireAuth && !actor?.authenticated ? (
                        <span className="ml-auto text-[9px] uppercase font-semibold px-1.5 py-0.5 rounded bg-white/10 text-slate-300">
                          Auth
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="p-3.5 border-t border-white/10 space-y-3 bg-kivu-950/60">
        {actor?.mode === "demo" ? (
          <div className="rounded-xl bg-sunGold-600/15 border border-sunGold-500/30 p-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-sunGold-500 mb-1.5">
              Local Preview Role Switcher
            </p>
            <select
              aria-label="Switch preview role"
              value={actor.authenticated ? actor.profile?.role ?? "anon" : "anon"}
              onChange={(e) =>
                void switchDemoRole(
                  e.target.value as "superadmin" | "admin" | "member" | "anon"
                )
              }
              className="w-full rounded-lg bg-kivu-900 border border-white/15 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sunGold-500"
            >
              <option value="superadmin">Superadmin (Full Access)</option>
              <option value="admin">Admin (Coordinator)</option>
              <option value="member">Member (Aline Mukamana)</option>
              <option value="anon">Public Visitor (Read-Only)</option>
            </select>
          </div>
        ) : null}

        {actor?.authenticated && actor.profile ? (
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {actor.profile.full_name}
              </p>
              <p className="text-[11px] text-slate-400 uppercase tracking-wide font-medium">
                {actor.profile.role}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signOut()}
              className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white transition"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="flex items-center justify-center gap-2 w-full rounded-xl bg-emeraldRwanda-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emeraldRwanda-500 transition"
          >
            <LogIn className="h-3.5 w-3.5" />
            Sign In to Portal
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4f7f8]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 z-30 border-r border-kivu-950/10">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 -ml-2 text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">
                {activeItem.label}
              </p>
              <p className="text-[11px] text-slate-500 truncate hidden sm:block">
                Rubavu District • Western Province, Rwanda
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden md:inline-flex items-center rounded-full bg-kivu-50 border border-kivu-100 px-3 py-1 text-[11px] font-semibold text-kivu-800">
              FY 2026/2027
            </span>
            {actor?.mode === "demo" ? (
              <span className="inline-flex items-center rounded-full bg-sunGold-50 border border-sunGold-100 px-2.5 py-1 text-[11px] font-semibold text-sunGold-700">
                Demo Mode
              </span>
            ) : null}
            {actor?.authenticated && actor.profile ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emeraldRwanda-50 border border-emeraldRwanda-100 px-3 py-1 text-[11px] font-semibold text-emeraldRwanda-700 uppercase">
                {actor.profile.role}
              </span>
            ) : (
              <Link href="/login" className="btn-primary !py-1.5 !px-3 !text-xs">
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>

        <footer className="border-t border-slate-200/70 bg-white/60 px-4 sm:px-6 lg:px-8 py-4 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>
            Rubavu District JADF Icyerekezo &amp; Private Sector Federation (PSF) Unified Portal
          </span>
          <span>
            {actor?.authenticated
              ? "PCI-safe tokenized sandbox payments • Sample records are illustrative"
              : "Public overview • Sign in to access workspace tools and reports"}
          </span>
        </footer>
      </div>
    </div>
  );
}
