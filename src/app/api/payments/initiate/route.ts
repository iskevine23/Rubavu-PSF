import { NextResponse } from "next/server";
import { actorHasPerm, getCurrentActor } from "@/lib/auth/session";
import { createContributionRecord, getMemberById } from "@/lib/data/repository";
import { getPaymentAdapter } from "@/lib/payments";
import { shortReceiptRef } from "@/lib/utils";
import { paymentInitiateSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const actor = await getCurrentActor();
  if (!actor.authenticated) {
    return NextResponse.json({ error: "Please sign in to make a contribution." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = paymentInitiateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payment details." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const member = await getMemberById(actor, data.member_id);
  if (!member) {
    return NextResponse.json({ error: "Selected PSF member was not found." }, { status: 404 });
  }

  const canRecordForOthers = actorHasPerm(actor, "can_record_contributions");
  const isOwnMember = member.user_id === actor.userId || member.email === actor.email;
  if (!canRecordForOthers && !isOwnMember) {
    return NextResponse.json(
      { error: "You can only submit contributions for your own PSF member profile." },
      { status: 403 }
    );
  }

  const receipt_number = shortReceiptRef("RBV-PSF");
  const adapter = getPaymentAdapter(data.payment_method);

  try {
    // Raw PAN / CVV / phone are passed transiently into adapter tokenization and NEVER persisted or logged.
    const result = await adapter.initiate({
      payment_method: data.payment_method,
      amount: data.amount,
      currency: "RWF",
      receipt_number,
      member_name: `${member.first_name} ${member.last_name}`,
      payment_purpose: data.payment_purpose,
      phone_number: data.payment_method !== "ATM_CARD" ? data.phone_number : undefined,
      cardholder_name: data.payment_method === "ATM_CARD" ? data.cardholder_name : undefined,
      card_number: data.payment_method === "ATM_CARD" ? data.card_number : undefined,
      expiry_month: data.payment_method === "ATM_CARD" ? data.expiry_month : undefined,
      expiry_year: data.payment_method === "ATM_CARD" ? data.expiry_year : undefined,
      cvv: data.payment_method === "ATM_CARD" ? data.cvv : undefined,
    });

    const record = await createContributionRecord(actor, {
      receipt_number,
      member_id: member.id,
      amount: data.amount,
      currency: "RWF",
      payment_method: data.payment_method,
      payment_purpose: data.payment_purpose,
      fiscal_year: data.fiscal_year,
      provider_mode: result.provider_mode,
      provider_name: result.provider_name,
      external_ref: result.external_ref,
      payment_token: result.payment_token,
      instrument_brand: result.instrument_brand,
      instrument_last4: result.instrument_last4,
      payer_masked_phone: result.payer_masked_phone,
      status: result.status,
      failure_reason: null,
      paid_at: result.status === "completed" ? new Date().toISOString() : null,
    });

    return NextResponse.json(
      {
        data: record,
        instructions: result.instructions,
        requires_confirmation: result.requires_confirmation,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Payment initiation failed." },
      { status: 400 }
    );
  }
}
