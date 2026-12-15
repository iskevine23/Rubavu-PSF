import { maskPhoneNumber } from "../../utils";
import {
  createExternalRef,
  createOpaquePaymentToken,
  detectCardBrand,
  isCardExpired,
  luhnCheck,
  stripCardDigits,
} from "../card-utils";
import type {
  InitiatePaymentInput,
  InitiatePaymentOutput,
  PaymentProviderAdapter,
} from "../types";
import type { PaymentMethod } from "../../types";

export class SimulatedPaymentAdapter implements PaymentProviderAdapter {
  readonly mode = "sandbox" as const;
  readonly method: PaymentMethod;
  readonly name: string;

  constructor(method: PaymentMethod) {
    this.method = method;
    this.name =
      method === "MTN_MOMO"
        ? "Simulated MTN MoMo"
        : method === "AIRTEL_MONEY"
          ? "Simulated Airtel Money"
          : "Simulated Card Gateway";
  }

  async initiate(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    if (this.method === "ATM_CARD") {
      const digits = stripCardDigits(input.card_number ?? "");
      if (!luhnCheck(digits)) {
        throw new Error("Card number failed Luhn validity check.");
      }
      if (
        !input.expiry_month ||
        !input.expiry_year ||
        isCardExpired(input.expiry_month, input.expiry_year)
      ) {
        throw new Error("Card has expired. Please use a valid expiry date.");
      }
      if (!input.cvv || !/^\d{3,4}$/.test(input.cvv)) {
        throw new Error("Invalid security code (CVV).");
      }

      const brand = detectCardBrand(digits);
      const last4 = digits.slice(-4);
      // PAN, CVV, and expiry are deliberately discarded immediately after tokenization.
      return {
        provider_mode: "sandbox",
        provider_name: this.name,
        external_ref: createExternalRef("SIM-CARD"),
        payment_token: createOpaquePaymentToken("sim_card"),
        instrument_brand: brand,
        instrument_last4: last4,
        payer_masked_phone: null,
        status: "processing",
        requires_confirmation: true,
        instructions: `Sandbox tokenization complete for ${brand} ending in ${last4}. Confirm authorization to simulate 3DS settlement.`,
      };
    }

    const phoneRaw = input.phone_number ?? "";
    const digits = phoneRaw.replace(/\D/g, "");
    const last4 = digits.slice(-4) || "0000";
    const masked = maskPhoneNumber(phoneRaw);

    if (this.method === "MTN_MOMO") {
      return {
        provider_mode: "sandbox",
        provider_name: this.name,
        external_ref: createExternalRef("SIM-MOMO"),
        payment_token: createOpaquePaymentToken("sim_momo"),
        instrument_brand: "MTN MoMo",
        instrument_last4: last4,
        payer_masked_phone: masked,
        status: "processing",
        requires_confirmation: true,
        instructions: `Sandbox USSD prompt sent to ${masked}. In live mode, the payer dials *182*7*1# or approves the push prompt on their MTN line.`,
      };
    }

    return {
      provider_mode: "sandbox",
      provider_name: this.name,
      external_ref: createExternalRef("SIM-AIRT"),
      payment_token: createOpaquePaymentToken("sim_airt"),
      instrument_brand: "Airtel Money",
      instrument_last4: last4,
      payer_masked_phone: masked,
      status: "processing",
      requires_confirmation: true,
      instructions: `Sandbox USSD prompt sent to ${masked}. In live mode, the payer approves via *500# Airtel Money push authorization.`,
    };
  }
}
