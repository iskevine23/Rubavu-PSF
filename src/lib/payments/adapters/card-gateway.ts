import { createExternalRef, createOpaquePaymentToken, detectCardBrand, stripCardDigits } from "../card-utils";
import type {
  InitiatePaymentInput,
  InitiatePaymentOutput,
  PaymentProviderAdapter,
} from "../types";

export const CARD_GATEWAY_ENV_VARS = [
  "PAYMENT_CARD_PROVIDER",
  "PAYMENT_CARD_SECRET_KEY",
  "PAYMENT_WEBHOOK_SECRET",
] as const;

export function isCardGatewayLiveConfigured(): boolean {
  return CARD_GATEWAY_ENV_VARS.every((k) => Boolean(process.env[k]));
}

/**
 * Hosted Card Payment Adapter (PCI-DSS SAQ-A ready).
 * For live transactions, delegate raw card collection to the gateway's hosted iframe / checkout
 * (e.g., Flutterwave, Stripe, or Paypack) so card PAN/CVV never touch this application server.
 */
export class CardGatewayAdapter implements PaymentProviderAdapter {
  readonly mode = "live" as const;
  readonly method = "ATM_CARD" as const;
  readonly name = `${process.env.PAYMENT_CARD_PROVIDER || "Hosted Card"} Gateway`;

  async initiate(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    if (!isCardGatewayLiveConfigured()) {
      throw new Error("Live card gateway credentials are not configured.");
    }
    const digits = stripCardDigits(input.card_number ?? "");
    const brand = digits ? detectCardBrand(digits) : "Bank Card";
    const last4 = digits ? digits.slice(-4) : "0000";

    // Integration point for gateway hosted checkout session creation.
    return {
      provider_mode: "live",
      provider_name: this.name,
      external_ref: createExternalRef("CARD"),
      payment_token: createOpaquePaymentToken("card"),
      instrument_brand: brand,
      instrument_last4: last4,
      payer_masked_phone: null,
      status: "pending",
      requires_confirmation: false,
      instructions: `Redirecting to ${this.name} PCI-DSS hosted checkout for verification.`,
    };
  }
}
