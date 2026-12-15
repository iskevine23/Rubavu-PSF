import { NextResponse } from "next/server";
import { actorHasPerm, getCurrentActor } from "@/lib/auth/session";
import { finalizeContributionStatus, getContributionById } from "@/lib/data/repository";
import { paymentConfirmSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const actor = await getCurrentActor();
  if (!actor.authenticated) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = paymentConfirmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid confirmation payload." }, { status: 400 });
  }

  const existing = await getContributionById(actor, parsed.data.contribution_id);
  if (!existing) {
    return NextResponse.json({ error: "Contribution not found." }, { status: 404 });
  }

  if (existing.provider_mode === "live" && !actorHasPerm(actor, "can_verify_payments")) {
    return NextResponse.json(
      { error: "Live transactions can only be settled by payment webhooks or authorized finance admins." },
      { status: 403 }
    );
  }

  try {
    const updated = await finalizeContributionStatus(
      actor,
      existing.id,
      parsed.data.outcome,
      parsed.data.failure_reason,
      existing.provider_mode === "sandbox" && !actorHasPerm(actor, "can_verify_payments")
    );
    return NextResponse.json({ data: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Confirmation failed." },
      { status: 500 }
    );
  }
}
