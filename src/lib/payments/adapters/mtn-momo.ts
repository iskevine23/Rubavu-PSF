import { maskPhoneNumber } from "../../utils";
import { createExternalRef, createOpaquePaymentToken } from "../card-utils";
import type {
  InitiatePaymentInput,
  InitiatePaymentOutput,
  PaymentProviderAdapter,
} from "../types";

export const MTN_MOMO_ENV_VARS = [
  "MTN_MOMO_BASE_URL",
  "MTN_MOMO_SUBSCRIPTION_KEY",
  "MTN_MOMO_API_USER",
  "MTN_MOMO_API_KEY",
] as const;

export function isMtnMomoLiveConfigured(): boolean {
  return MTN_MOMO_ENV_VARS.every((k) => Boolean(process.env[k]));
}

/**
 * MTN Mobile Money Collection API Adapter (Rwanda).
 * Wired to activate automatically when PAYMENT_MODE=live and all MTN_MOMO_* env vars are set.
 * Docs: https://momodeveloper.mtn.com/ (RequestToPay collection endpoint)
 */
export class MtnMomoAdapter implements PaymentProviderAdapter {
  readonly mode = "live" as const;
  readonly method = "MTN_MOMO" as const;
  readonly name = "MTN MoMo Collection API";

  async initiate(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    if (!isMtnMomoLiveConfigured()) {
      throw new Error("MTN MoMo live credentials are not configured.");
    }

    const baseUrl = process.env.MTN_MOMO_BASE_URL!.replace(/\/$/, "");
    const subscriptionKey = process.env.MTN_MOMO_SUBSCRIPTION_KEY!;
    const apiUser = process.env.MTN_MOMO_API_USER!;
    const apiKey = process.env.MTN_MOMO_API_KEY!;
    const targetEnv = process.env.MTN_MOMO_TARGET_ENV || "mtnrwanda";

    const authToken = Buffer.from(`${apiUser}:${apiKey}`).toString("base64");
    const tokenRes = await fetch(`${baseUrl}/collection/token/`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${authToken}`,
        "Ocp-Apim-Subscription-Key": subscriptionKey,
      },
    });
    if (!tokenRes.ok) {
      throw new Error(`MTN MoMo token request failed (${tokenRes.status}).`);
    }
    const tokenData = (await tokenRes.json()) as { access_token: string };

    const refId = crypto.randomUUID();
    const digits = (input.phone_number ?? "").replace(/\D/g, "");
    const msisdn = digits.startsWith("250")
      ? digits
      : digits.startsWith("0")
        ? `250${digits.slice(1)}`
        : `250${digits}`;

    const payRes = await fetch(`${baseUrl}/collection/v1_0/requesttopay`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        "X-Reference-Id": refId,
        "X-Target-Environment": targetEnv,
        "Ocp-Apim-Subscription-Key": subscriptionKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: String(Math.round(input.amount)),
        currency: input.currency,
        externalId: input.receipt_number,
        payer: { partyIdType: "MSISDN", partyId: msisdn },
        payerMessage: `Rubavu-PSF: ${input.payment_purpose}`,
        payeeNote: `Receipt ${input.receipt_number}`,
      }),
    });

    if (!payRes.ok && payRes.status !== 202) {
      throw new Error(`MTN MoMo RequestToPay failed (${payRes.status}).`);
    }

    return {
      provider_mode: "live",
      provider_name: this.name,
      external_ref: refId || createExternalRef("MTN"),
      payment_token: createOpaquePaymentToken("momo"),
      instrument_brand: "MTN MoMo",
      instrument_last4: msisdn.slice(-4),
      payer_masked_phone: maskPhoneNumber(msisdn),
      status: "pending",
      requires_confirmation: false,
      instructions: `MoMo payment request sent to ${maskPhoneNumber(msisdn)}. Approve on your phone via *182#. Status updates automatically via webhook.`,
    };
  }
}
