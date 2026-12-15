import type { PaymentMethod, PaymentStatus } from "../types";

export interface InitiatePaymentInput {
  payment_method: PaymentMethod;
  amount: number;
  currency: "RWF";
  receipt_number: string;
  member_name: string;
  payment_purpose: string;
  // Sensitive transient fields — NEVER persisted or logged!
  phone_number?: string;
  cardholder_name?: string;
  card_number?: string;
  expiry_month?: number;
  expiry_year?: number;
  cvv?: string;
}

export interface InitiatePaymentOutput {
  provider_mode: "sandbox" | "live";
  provider_name: string;
  external_ref: string;
  payment_token: string;
  instrument_brand: string;
  instrument_last4: string;
  payer_masked_phone: string | null;
  status: PaymentStatus;
  instructions: string;
  requires_confirmation: boolean;
}

export interface GatewayReadiness {
  method: PaymentMethod;
  label: string;
  provider_name: string;
  mode: "sandbox" | "live";
  configured: boolean;
  required_env_vars: string[];
  missing_env_vars: string[];
  protocol_note: string;
}

export interface PaymentProviderAdapter {
  readonly name: string;
  readonly method: PaymentMethod;
  readonly mode: "sandbox" | "live";
  initiate(input: InitiatePaymentInput): Promise<InitiatePaymentOutput>;
}
