import crypto from "crypto";

export function stripCardDigits(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function luhnCheck(raw: string): boolean {
  const digits = stripCardDigits(raw);
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function detectCardBrand(raw: string): string {
  const d = stripCardDigits(raw);
  if (/^4/.test(d)) return "Visa";
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(d)) {
    return "Mastercard";
  }
  if (/^3[47]/.test(d)) return "American Express";
  if (/^6(?:011|5)/.test(d)) return "Discover";
  return "Bank Card";
}

export function isCardExpired(month: number, year: number): boolean {
  const now = new Date();
  const curYear = now.getUTCFullYear();
  const curMonth = now.getUTCMonth() + 1;
  return year < curYear || (year === curYear && month < curMonth);
}

/**
 * Generates an opaque non-reversible token for storage.
 * Raw card PAN, CVV, and Mobile Money PIN are never stored or echoed back.
 */
export function createOpaquePaymentToken(prefix: string): string {
  const rand = crypto.randomBytes(6).toString("hex");
  return `tok_${prefix}_${rand}`;
}

export function createExternalRef(prefix: string): string {
  const rand = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${rand}`;
}
