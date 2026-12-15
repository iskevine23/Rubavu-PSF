import { z } from "zod";
import { RUBAVU_IMIRENGE } from "./types";

const sectorEnum = z.enum(RUBAVU_IMIRENGE);

export const partnerSchema = z.object({
  partner_name: z.string().trim().min(2, "Partner name is required").max(160),
  acronym: z.string().trim().max(24).optional().nullable(),
  partner_type: z.enum([
    "LNNGO",
    "INGO",
    "FBO",
    "COMPANY",
    "COOPERATIVE",
    "PSF",
    "OTHERS",
  ]),
  legal_personality_status: z.enum([
    "Verified",
    "Pending",
    "Expired",
    "Not Required",
  ]),
  legal_personality_ref: z.string().trim().max(80).optional().nullable(),
  collaboration_letter_status: z.enum([
    "Signed",
    "Pending",
    "Expired",
    "None",
  ]),
  collaboration_letter_ref: z.string().trim().max(80).optional().nullable(),
  cluster: z.enum(["ECONOMIC", "SOCIAL", "GOVERNANCE"]),
  imirenge: z.array(sectorEnum).min(1, "Select at least one Umurenge sector"),
  focal_person: z.string().trim().min(2, "Focal person is required").max(120),
  email: z.string().trim().email("Valid email address required"),
  phone: z.string().trim().max(32).optional().nullable(),
  annual_budget: z.coerce.number().min(0, "Budget cannot be negative").max(100_000_000_000),
  fiscal_year: z.string().trim().min(4).max(20).default("2026/2027"),
  status: z.enum(["Active", "Pending Review", "Inactive"]).default("Active"),
  website: z.string().trim().max(200).optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const partnerActionPlanSchema = z.object({
  partner_id: z.string().uuid("Select a valid partner"),
  title: z.string().trim().min(3, "Activity title is required").max(180),
  objective: z.string().trim().max(1000).optional().nullable(),
  cluster: z.enum(["ECONOMIC", "SOCIAL", "GOVERNANCE"]),
  imirenge: z.array(sectorEnum).min(1, "Select at least one Umurenge sector"),
  fiscal_year: z.string().trim().min(4).max(20).default("2026/2027"),
  quarter: z.enum(["Q1", "Q2", "Q3", "Q4", "Annual"]),
  indicator: z.string().trim().min(2).max(200),
  unit: z.string().trim().min(1).max(60),
  target_value: z.coerce.number().min(0),
  achieved_value: z.coerce.number().min(0).default(0),
  progress_pct: z.coerce.number().min(0).max(100).default(0),
  planned_budget: z.coerce.number().min(0),
  spent_budget: z.coerce.number().min(0).default(0),
  status: z
    .enum(["Not Started", "On Track", "At Risk", "Delayed", "Completed"])
    .default("On Track"),
  remarks: z.string().trim().max(1000).optional().nullable(),
});

export const imihigoSchema = z.object({
  code: z.string().trim().min(2).max(32),
  title: z.string().trim().min(3).max(180),
  description: z.string().trim().max(1000).optional().nullable(),
  pillar: z.enum(["ECONOMIC", "SOCIAL", "GOVERNANCE"]),
  fiscal_year: z.string().trim().min(4).max(20).default("2026/2027"),
  lead_unit: z.string().trim().min(2).max(140),
  target_imirenge: z.array(sectorEnum).min(1, "Select at least one target sector"),
  indicator: z.string().trim().min(2).max(200),
  unit: z.string().trim().min(1).max(60),
  baseline_value: z.coerce.number().min(0).default(0),
  target_value: z.coerce.number().min(0),
  achieved_value: z.coerce.number().min(0).default(0),
  progress_pct: z.coerce.number().min(0).max(100).default(0),
  planned_budget: z.coerce.number().min(0),
  status: z
    .enum(["Achieved", "On Track", "At Risk", "Behind", "Not Started"])
    .default("On Track"),
  q1_target: z.string().trim().max(60).optional().nullable(),
  q2_target: z.string().trim().max(60).optional().nullable(),
  q3_target: z.string().trim().max(60).optional().nullable(),
  q4_target: z.string().trim().max(60).optional().nullable(),
});

export const linkageSchema = z.object({
  partner_action_plan_id: z.string().uuid("Select a valid partner action plan"),
  district_imihigo_id: z.string().uuid("Select a valid District Imihigo"),
  alignment_type: z.enum([
    "Direct Contribution",
    "Co-Funded",
    "Complementary",
    "Technical Support",
  ]),
  contribution_amount: z.coerce.number().min(0),
  target_contribution: z.string().trim().max(240).optional().nullable(),
  status: z.enum(["Active", "Verified", "Completed"]).default("Active"),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const memberSchema = z.object({
  first_name: z.string().trim().min(2, "First name is required").max(80),
  last_name: z.string().trim().min(2, "Last name is required").max(80),
  email: z.string().trim().email("Valid email address required"),
  phone: z.string().trim().min(9, "Valid phone number required").max(25),
  place_of_working: z.string().trim().min(2, "Place of working is required").max(160),
  occupation: z.string().trim().min(2, "Occupation is required").max(120),
  sector: sectorEnum.default("Gisenyi"),
  business_category: z.string().trim().min(2).max(100).default("Services & Trade"),
  partner_id: z.string().uuid().optional().nullable().or(z.literal("")),
  membership_status: z.enum(["Active", "Pending", "Suspended"]).default("Active"),
  annual_dues: z.coerce.number().min(0).max(50_000_000).default(120000),
});

export const memberSelfUpdateSchema = z.object({
  first_name: z.string().trim().min(2).max(80).optional(),
  last_name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().min(9).max(25).optional(),
  place_of_working: z.string().trim().min(2).max(160).optional(),
  occupation: z.string().trim().min(2).max(120).optional(),
  sector: sectorEnum.optional(),
  business_category: z.string().trim().min(2).max(100).optional(),
});

export const paymentInitiateSchema = z.discriminatedUnion("payment_method", [
  z.object({
    payment_method: z.literal("MTN_MOMO"),
    member_id: z.string().uuid("Select a valid PSF member"),
    amount: z.coerce.number().min(500, "Minimum contribution is RWF 500").max(20_000_000),
    payment_purpose: z.string().trim().min(2).max(120).default("Annual Membership Dues"),
    fiscal_year: z.string().trim().min(4).max(20).default("2026/2027"),
    phone_number: z
      .string()
      .trim()
      .refine((v) => {
        const d = v.replace(/\D/g, "");
        return /^(2507[89]\d{7}|07[89]\d{7}|7[89]\d{7})$/.test(d);
      }, "Enter a valid Rwanda MTN MoMo number (078x / 079x)"),
  }),
  z.object({
    payment_method: z.literal("AIRTEL_MONEY"),
    member_id: z.string().uuid("Select a valid PSF member"),
    amount: z.coerce.number().min(500, "Minimum contribution is RWF 500").max(20_000_000),
    payment_purpose: z.string().trim().min(2).max(120).default("Annual Membership Dues"),
    fiscal_year: z.string().trim().min(4).max(20).default("2026/2027"),
    phone_number: z
      .string()
      .trim()
      .refine((v) => {
        const d = v.replace(/\D/g, "");
        return /^(2507[23]\d{7}|07[23]\d{7}|7[23]\d{7})$/.test(d);
      }, "Enter a valid Rwanda Airtel Money number (073x / 072x)"),
  }),
  z.object({
    payment_method: z.literal("ATM_CARD"),
    member_id: z.string().uuid("Select a valid PSF member"),
    amount: z.coerce.number().min(500, "Minimum contribution is RWF 500").max(20_000_000),
    payment_purpose: z.string().trim().min(2).max(120).default("Annual Membership Dues"),
    fiscal_year: z.string().trim().min(4).max(20).default("2026/2027"),
    cardholder_name: z.string().trim().min(3, "Cardholder name required").max(120),
    card_number: z.string().trim().min(13).max(23),
    expiry_month: z.coerce.number().int().min(1).max(12),
    expiry_year: z.coerce.number().int().min(2025).max(2045),
    cvv: z.string().trim().regex(/^\d{3,4}$/, "CVV must be 3 or 4 digits"),
  }),
]);

export const paymentConfirmSchema = z.object({
  contribution_id: z.string().uuid(),
  outcome: z.enum(["completed", "failed"]),
  failure_reason: z.string().trim().max(240).optional().nullable(),
});

export const userRoleUpdateSchema = z.object({
  user_id: z.string().uuid(),
  role: z.enum(["superadmin", "admin", "member"]).optional(),
  is_active: z.boolean().optional(),
  department: z.string().trim().min(2).max(120).optional(),
});

export const permissionsUpdateSchema = z.object({
  role: z.enum(["admin", "member"]),
  can_manage_users: z.boolean().optional(),
  can_manage_partners: z.boolean().optional(),
  can_manage_action_plans: z.boolean().optional(),
  can_manage_imihigo: z.boolean().optional(),
  can_manage_linkages: z.boolean().optional(),
  can_register_members: z.boolean().optional(),
  can_view_members: z.boolean().optional(),
  can_record_contributions: z.boolean().optional(),
  can_verify_payments: z.boolean().optional(),
  can_export_reports: z.boolean().optional(),
});
