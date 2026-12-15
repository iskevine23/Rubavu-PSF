import crypto from "crypto";
import { NextResponse } from "next/server";
import { finalizeContributionStatus } from "@/lib/data/repository";

/**
 * Webhook callback endpoint for live payment gateways:
 *  - POST /api/payments/webhook/mtn-momo
 *  - POST /api/payments/webhook/airtel-money
 *  - POST /api/payments/webhook/card
 *
 * Verifies HMAC-SHA256 signature against PAYMENT_WEBHOOK_SECRET before settling any record.
 */
export async function POST(
  req: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: `Webhook secret not configured for ${provider}.` },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-webhook-signature") || req.headers.get("verif-hash") || "";
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      contribution_id?: string;
      status?: string;
      failure_reason?: string;
    };
    if (!event.contribution_id || !event.status) {
      return NextResponse.json({ error: "Missing contribution_id or status." }, { status: 400 });
    }
    const outcome = event.status.toLowerCase() === "successful" || event.status.toLowerCase() === "completed"
      ? "completed"
      : "failed";
    const updated = await finalizeContributionStatus(
      null,
      event.contribution_id,
      outcome,
      event.failure_reason,
      true
    );
    return NextResponse.json({ ok: true, id: updated.id, status: updated.status });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook processing failed." },
      { status: 500 }
    );
  }
}
