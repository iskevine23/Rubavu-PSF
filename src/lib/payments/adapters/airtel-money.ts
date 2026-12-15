import { maskPhoneNumber } from "../../utils";
import { createOpaquePaymentToken } from "../card-utils";
import type {
  InitiatePaymentInput,
  InitiatePaymentOutput,
  PaymentProviderAdapter,
} from "../types";

export const AIRTEL_ENV_VARS = [
  "AIRTEL_BASE_URL",
  "AIRTEL_CLIENT_ID",
  "AIRTEL_CLIENT_SECRET",
] as const;

export function isAirtelLiveConfigured(): boolean {
  return AIRTEL_ENV_VARS.every((k) => Boolean(process.env[k]));
}

/**
 * Airtel Money Africa OpenAPI Adapter (Rwanda).
 * Wired to activate automatically when PAYMENT_MODE=live and AIRTEL_* env vars are set.
 */
export class AirtelMoneyAdapter implements PaymentProviderAdapter {
  readonly mode = "live" as const;
  readonly method = "AIRTEL_MONEY" as const;
  readonly name = "Airtel Money OpenAPI";

  async initiate(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    if (!isAirtelLiveConfigured()) {
      throw new Error("Airtel Money live credentials are not configured.");
    }

    const baseUrl = process.env.AIRTEL_BASE_URL!.replace(/\/$/, "");
    const tokenRes = await fetch(`${baseUrl}/auth/oauth2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: process.env.AIRTEL_CLIENT_ID,
        client_secret: process.env.AIRTEL_CLIENT_SECRET,
        grant_type: "client_credentials",
      }),
    });
    if (!tokenRes.ok) {
      throw new Error(`Airtel Money auth failed (${tokenRes.status}).`);
    }
    const tokenData = (await tokenRes.json()) as { access_token: string };

    const digits = (input.phone_number ?? "").replace(/\D/g, "");
    const localMsisdn = digits.startsWith("250")
      ? digits.slice(3)
      : digits.startsWith("0")
        ? digits.slice(1)
        : digits;

    const txId = crypto.randomUUID().replace(/-/g, "").slice(0, 20);
    const payRes = await fetch(`${baseUrl}/merchant/v1/payments/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        "Content-Type": "application/json",
        "X-Country": "RW",
        "X-Currency": "RWF",
      },
      body: JSON.stringify({
        reference: input.receipt_number,
        subscriber: { country: "RW", currency: "RWF", msisdn: localMsisdn },
        transaction: {
          amount: Math.round(input.amount),
          country: "RW",
          currency: "RWF",
          id: txId,
        },
      }),
    });

    if (!payRes.ok) {
      throw new Error(`Airtel Money payment initiation failed (${payRes.status}).`);
    }

    return {
      provider_mode: "live",
      provider_name: this.name,
      external_ref: txId,
      payment_token: createOpaquePaymentToken("airt"),
      instrument_brand: "Airtel Money",
      instrument_last4: localMsisdn.slice(-4),
      payer_masked_phone: maskPhoneNumber(`250${localMsisdn}`),
      status: "pending",
      requires_confirmation: false,
      instructions: `Airtel Money prompt sent to ${maskPhoneNumber(`250${localMsisdn}`)}. Approve via *500# on your handset.`,
    };
  }
}
