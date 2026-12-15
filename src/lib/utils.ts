import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRWF(amount: number | string | null | undefined): string {
  const num = Number(amount ?? 0);
  if (!Number.isFinite(num)) return "RWF 0";
  return `RWF ${Math.round(num).toLocaleString("en-US")}`;
}

export function formatCompactRWF(amount: number | string | null | undefined): string {
  const num = Number(amount ?? 0);
  if (!Number.isFinite(num)) return "RWF 0";
  if (Math.abs(num) >= 1_000_000_000) {
    return `RWF ${(num / 1_000_000_000).toFixed(2)}B`;
  }
  if (Math.abs(num) >= 1_000_000) {
    return `RWF ${(num / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(num) >= 1_000) {
    return `RWF ${(num / 1_000).toFixed(0)}K`;
  }
  return `RWF ${Math.round(num).toLocaleString("en-US")}`;
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function maskPhoneNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 6) return "•••";
  const tail = digits.slice(-3);
  if (digits.startsWith("250") && digits.length >= 12) {
    return `+250 ${digits.slice(3, 5)}• ••• ${tail}`;
  }
  if (digits.startsWith("07") && digits.length === 10) {
    return `+250 ${digits.slice(1, 3)}• ••• ${tail}`;
  }
  return `•••• ${tail}`;
}

export function normalizeRwandaPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("250") && digits.length === 12) return `+${digits}`;
  if (digits.startsWith("07") && digits.length === 10) return `+250${digits.slice(1)}`;
  if (digits.startsWith("7") && digits.length === 9) return `+250${digits}`;
  return raw.trim();
}

export function safeNumber(val: unknown, fallback = 0): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

export function csvEscape(value: unknown): string {
  const s = String(value ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  if (/[",\n]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function isDemoMode(): boolean {
  return process.env.NEXT_PUBLIC_DEMO_MODE === "true";
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function shortReceiptRef(prefix: string): string {
  const stamp = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${stamp}-${rand}`;
}
