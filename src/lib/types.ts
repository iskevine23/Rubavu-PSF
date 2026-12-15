export type UserRole = "superadmin" | "admin" | "member";

export type PartnerType =
  | "LNNGO"
  | "INGO"
  | "FBO"
  | "COMPANY"
  | "COOPERATIVE"
  | "PSF"
  | "OTHERS";

export type Cluster = "ECONOMIC" | "SOCIAL" | "GOVERNANCE";

export type LegalStatus = "Verified" | "Pending" | "Expired" | "Not Required";
export type CollabLetterStatus = "Signed" | "Pending" | "Expired" | "None";
export type PartnerStatus = "Active" | "Pending Review" | "Inactive";

export type ImihigoStatus =
  | "Achieved"
  | "On Track"
  | "At Risk"
  | "Behind"
  | "Not Started";

export type ActionPlanStatus =
  | "Not Started"
  | "On Track"
  | "At Risk"
  | "Delayed"
  | "Completed";

export type Quarter = "Q1" | "Q2" | "Q3" | "Q4" | "Annual";

export type AlignmentType =
  | "Direct Contribution"
  | "Co-Funded"
  | "Complementary"
  | "Technical Support";

export type LinkageStatus = "Active" | "Verified" | "Completed";

export type MembershipStatus = "Active" | "Pending" | "Suspended";

export type PaymentMethod = "MTN_MOMO" | "AIRTEL_MONEY" | "ATM_CARD";

export type PaymentStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "refunded";

export const RUBAVU_IMIRENGE = [
  "Bugeshi",
  "Busasamana",
  "Cyanzarwe",
  "Gisenyi",
  "Kanama",
  "Kanzenze",
  "Mudende",
  "Nyakiriba",
  "Nyamyumba",
  "Nyundo",
  "Rubavu",
  "Rugerero",
] as const;

export const PARTNER_TYPES: PartnerType[] = [
  "LNNGO",
  "INGO",
  "FBO",
  "COMPANY",
  "COOPERATIVE",
  "PSF",
  "OTHERS",
];

export const PARTNER_TYPE_LABELS: Record<PartnerType, string> = {
  LNNGO: "Local NGO",
  INGO: "International NGO",
  FBO: "Faith-Based Org",
  COMPANY: "Private Company",
  COOPERATIVE: "Cooperative",
  PSF: "PSF Chapter/Assoc",
  OTHERS: "Other Partner",
};

export const CLUSTERS: Cluster[] = ["ECONOMIC", "SOCIAL", "GOVERNANCE"];

export const CLUSTER_LABELS: Record<Cluster, string> = {
  ECONOMIC: "Economic",
  SOCIAL: "Social",
  GOVERNANCE: "Governance",
};

export const LEGAL_STATUSES: LegalStatus[] = [
  "Verified",
  "Pending",
  "Expired",
  "Not Required",
];

export const COLLAB_LETTER_STATUSES: CollabLetterStatus[] = [
  "Signed",
  "Pending",
  "Expired",
  "None",
];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  MTN_MOMO: "MTN Mobile Money",
  AIRTEL_MONEY: "Airtel Money",
  ATM_CARD: "ATM / Bank Card",
};

export const BUSINESS_CATEGORIES = [
  "Agribusiness",
  "Hospitality & Tourism",
  "Cross-Border Trade",
  "Construction & Hardware",
  "Manufacturing & Processing",
  "Healthcare & Retail",
  "Creative & ICT Services",
  "Transport & Automotive",
  "Services & Trade",
] as const;

export const CURRENT_FISCAL_YEAR = "2026/2027";

export interface RolePermissions {
  role: UserRole;
  description: string;
  can_manage_users: boolean;
  can_manage_partners: boolean;
  can_manage_action_plans: boolean;
  can_manage_imihigo: boolean;
  can_manage_linkages: boolean;
  can_register_members: boolean;
  can_view_members: boolean;
  can_record_contributions: boolean;
  can_verify_payments: boolean;
  can_export_reports: boolean;
  updated_at?: string;
}

export type PermissionKey = keyof Pick<
  RolePermissions,
  | "can_manage_users"
  | "can_manage_partners"
  | "can_manage_action_plans"
  | "can_manage_imihigo"
  | "can_manage_linkages"
  | "can_register_members"
  | "can_view_members"
  | "can_record_contributions"
  | "can_verify_payments"
  | "can_export_reports"
>;

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  department: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface ActorSession {
  authenticated: boolean;
  mode: "supabase" | "demo";
  userId: string | null;
  email: string | null;
  profile: UserProfile | null;
  permissions: RolePermissions | null;
}

export interface Sector {
  code: string;
  name: string;
  urban_rural: "Urban" | "Peri-Urban" | "Rural";
  population_est: number;
}

export interface Partner {
  id: string;
  partner_name: string;
  acronym: string | null;
  partner_type: PartnerType;
  legal_personality_status: LegalStatus;
  legal_personality_ref: string | null;
  collaboration_letter_status: CollabLetterStatus;
  collaboration_letter_ref: string | null;
  cluster: Cluster;
  imirenge: string[];
  focal_person?: string;
  email?: string;
  phone?: string | null;
  annual_budget: number;
  fiscal_year: string;
  status: PartnerStatus;
  website?: string | null;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface DistrictImihigo {
  id: string;
  code: string;
  title: string;
  description: string | null;
  pillar: Cluster;
  fiscal_year: string;
  lead_unit: string;
  target_imirenge: string[];
  indicator: string;
  unit: string;
  baseline_value: number;
  target_value: number;
  achieved_value: number;
  progress_pct: number;
  planned_budget: number;
  status: ImihigoStatus;
  q1_target: string | null;
  q2_target: string | null;
  q3_target: string | null;
  q4_target: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface PartnerActionPlan {
  id: string;
  partner_id: string;
  partner_name?: string;
  partner_acronym?: string | null;
  title: string;
  objective: string | null;
  cluster: Cluster;
  imirenge: string[];
  fiscal_year: string;
  quarter: Quarter;
  indicator: string;
  unit: string;
  target_value: number;
  achieved_value: number;
  progress_pct: number;
  planned_budget: number;
  spent_budget: number;
  status: ActionPlanStatus;
  remarks: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ActionPlanLinkage {
  id: string;
  partner_action_plan_id: string;
  district_imihigo_id: string;
  alignment_type: AlignmentType;
  contribution_amount: number;
  target_contribution: string | null;
  status: LinkageStatus;
  notes: string | null;
  created_at?: string;
  partner_name?: string;
  action_plan_title?: string;
  imihigo_code?: string;
  imihigo_title?: string;
  pillar?: Cluster;
}

export interface Member {
  id: string;
  member_code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  place_of_working: string;
  occupation: string;
  sector: string;
  business_category: string;
  partner_id: string | null;
  partner_name?: string | null;
  user_id: string | null;
  membership_status: MembershipStatus;
  annual_dues: number;
  joined_at: string;
  created_at?: string;
  updated_at?: string;
}

export interface Contribution {
  id: string;
  receipt_number: string;
  member_id: string;
  member_name?: string;
  member_code?: string;
  amount: number;
  currency: string;
  payment_method: PaymentMethod;
  payment_purpose: string;
  fiscal_year: string;
  provider_mode: "sandbox" | "live";
  provider_name: string;
  external_ref: string;
  payment_token: string | null;
  instrument_brand: string | null;
  instrument_last4: string | null;
  payer_masked_phone: string | null;
  status: PaymentStatus;
  failure_reason: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  summary: string;
  created_at: string;
}

export interface DashboardSummary {
  stats: {
    activePartners: number;
    totalPartners: number;
    totalPartnerBudget: number;
    totalActionPlans: number;
    avgActionPlanProgress: number;
    totalImihigo: number;
    avgImihigoProgress: number;
    totalLinkages: number;
    totalLinkedBudget: number;
    unlinkedImihigoCount: number;
    activePsfMembers: number;
    totalContributionsCollected: number;
    pendingContributionsCount: number;
    complianceRate: number;
  };
  byPartnerType: { type: PartnerType; label: string; count: number; budget: number }[];
  byCluster: {
    cluster: Cluster;
    label: string;
    partnerCount: number;
    partnerBudget: number;
    imihigoBudget: number;
    linkedBudget: number;
    avgImihigoProgress: number;
  }[];
  bySector: {
    sector: string;
    partnerCount: number;
    actionPlanCount: number;
    imihigoCount: number;
    totalBudget: number;
  }[];
  contributionsByMethod: {
    method: PaymentMethod;
    label: string;
    amount: number;
    count: number;
  }[];
  contributionsTrend: { month: string; mtn: number; airtel: number; card: number; total: number }[];
  imihigoHighlight: DistrictImihigo[];
  pendingCompliancePartners: {
    id: string;
    partner_name: string;
    partner_type: PartnerType;
    legal_personality_status: LegalStatus;
    collaboration_letter_status: CollabLetterStatus;
  }[];
  unlinkedImihigo: { id: string; code: string; title: string; pillar: Cluster; planned_budget: number }[];
}
