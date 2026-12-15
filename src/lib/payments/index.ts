import type { PaymentMethod } from "../types";
import { AirtelMoneyAdapter, AIRTEL_ENV_VARS, isAirtelLiveConfigured } from "./adapters/airtel-money";
import { CardGatewayAdapter, CARD_GATEWAY_ENV_VARS, isCardGatewayLiveConfigured } from "./adapters/card-gateway";
import { MtnMomoAdapter, isMtnMomoLiveConfigured, MTN_MOMO_ENV_VARS } from "./adapters/mtn-momo";
import { SimulatedPaymentAdapter } from "./adapters/simulated";
import type { GatewayReadiness, PaymentProviderAdapter } from "./types";

export function isPaymentLiveModeRequested(): boolean {
  return process.env.PAYMENT_MODE === "live";
}

export function getPaymentAdapter(method: PaymentMethod): PaymentProviderAdapter {
  if (isPaymentLiveModeRequested()) {
    if (method === "MTN_MOMO" && isMtnMomoLiveConfigured()) {
      return new MtnMomoAdapter();
    }
    if (method === "AIRTEL_MONEY" && isAirtelLiveConfigured()) {
      return new AirtelMoneyAdapter();
    }
    if (method === "ATM_CARD" && isCardGatewayLiveConfigured()) {
      return new CardGatewayAdapter();
    }
  }
  return new SimulatedPaymentAdapter(method);
}

export function getGatewayReadiness(): GatewayReadiness[] {
  const liveRequested = isPaymentLiveModeRequested();

  const missingOf = (vars: readonly string[]) =>
    vars.filter((v) => !process.env[v]);

  const mtnOk = isMtnMomoLiveConfigured();
  const airtelOk = isAirtelLiveConfigured();
  const cardOk = isCardGatewayLiveConfigured();

  return [
    {
      method: "MTN_MOMO",
      label: "MTN Mobile Money",
      provider_name: liveRequested && mtnOk ? "MTN MoMo Collection API" : "Simulated MTN MoMo",
      mode: liveRequested && mtnOk ? "live" : "sandbox",
      configured: mtnOk,
      required_env_vars: [...MTN_MOMO_ENV_VARS],
      missing_env_vars: missingOf(MTN_MOMO_ENV_VARS),
      protocol_note: "Uses Collection v1_0 RequestToPay + webhook confirmation. Never stores Mobile Money PINs.",
    },
    {
      method: "AIRTEL_MONEY",
      label: "Airtel Money",
      provider_name: liveRequested && airtelOk ? "Airtel Money OpenAPI" : "Simulated Airtel Money",
      mode: liveRequested && airtelOk ? "live" : "sandbox",
      configured: airtelOk,
      required_env_vars: [...AIRTEL_ENV_VARS],
      missing_env_vars: missingOf(AIRTEL_ENV_VARS),
      protocol_note: "Uses Airtel Africa OAuth2 merchant collection API (X-Country: RW, X-Currency: RWF).",
    },
    {
      method: "ATM_CARD",
      label: "ATM / Bank Card (Visa & Mastercard)",
      provider_name: liveRequested && cardOk ? `${process.env.PAYMENT_CARD_PROVIDER} Gateway` : "Simulated Card Gateway",
      mode: liveRequested && cardOk ? "live" : "sandbox",
      configured: cardOk,
      required_env_vars: [...CARD_GATEWAY_ENV_VARS],
      missing_env_vars: missingOf(CARD_GATEWAY_ENV_VARS),
      protocol_note: "PCI-DSS pattern: stores only opaque token, card brand, and last 4 digits. Never persists PAN or CVV.",
    },
  ];
}
