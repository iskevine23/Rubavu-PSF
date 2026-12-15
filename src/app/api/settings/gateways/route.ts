import { NextResponse } from "next/server";
import { getGatewayReadiness, isPaymentLiveModeRequested } from "@/lib/payments";
import { isDemoMode, isSupabaseConfigured } from "@/lib/utils";

export async function GET() {
  return NextResponse.json({
    data_mode: isDemoMode() ? "demo" : "supabase",
    supabase_configured: isSupabaseConfigured(),
    supabase_schema: process.env.NEXT_PUBLIC_SUPABASE_SCHEMA || "rubavu_psf",
    payment_mode_requested: isPaymentLiveModeRequested() ? "live" : "sandbox",
    gateways: getGatewayReadiness(),
  });
}
