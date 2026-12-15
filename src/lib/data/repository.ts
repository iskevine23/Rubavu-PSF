import crypto from "crypto";
import type {
  ActionPlanLinkage,
  ActorSession,
  AuditLog,
  Cluster,
  Contribution,
  DashboardSummary,
  DistrictImihigo,
  Member,
  Partner,
  PartnerActionPlan,
  PartnerType,
  PaymentMethod,
  RolePermissions,
  Sector,
  UserProfile,
} from "../types";
import { CLUSTER_LABELS, PARTNER_TYPES, PARTNER_TYPE_LABELS, PAYMENT_METHOD_LABELS, RUBAVU_IMIRENGE } from "../types";
import { isDemoMode, safeNumber } from "../utils";
import { getDemoDb } from "./demo-store";
import { createSupabaseAdminClient, createSupabasePublicClient, createSupabaseServerClient } from "../supabase/server";
import { actorHasPerm } from "../auth/session";

async function dbClient(authenticated: boolean) {
  return authenticated
    ? await createSupabaseServerClient()
    : createSupabasePublicClient();
}

export async function logAudit(
  actor: ActorSession,
  action: string,
  entity_type: string,
  entity_id: string | null,
  summary: string
): Promise<void> {
  if (isDemoMode()) {
    const db = getDemoDb();
    db.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_id: actor.userId,
      actor_email: actor.email ?? "system",
      action,
      entity_type,
      entity_id,
      summary,
      created_at: new Date().toISOString(),
    });
    return;
  }
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.from("audit_logs").insert({
      actor_id: actor.userId,
      actor_email: actor.email ?? "system",
      action,
      entity_type,
      entity_id,
      summary,
    });
  } catch {
    // Non-blocking audit write
  }
}

/* ==================== SECTORS ==================== */
export async function listSectors(): Promise<Sector[]> {
  if (isDemoMode()) return [...getDemoDb().sectors];
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase.from("sectors").select("*").order("name");
  if (error) throw new Error(error.message);
  return (data ?? []) as Sector[];
}

/* ==================== PARTNERS ==================== */
export async function listPartners(actor: ActorSession): Promise<Partner[]> {
  if (isDemoMode()) {
    const list = getDemoDb().partners;
    if (actor.authenticated) return [...list];
    // Strip contact PII for anonymous public visitors
    return list
      .filter((p) => p.status === "Active")
      .map(({ focal_person, email, phone, notes, ...pub }) => pub);
  }
  if (actor.authenticated) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("partners")
      .select("*")
      .order("partner_name");
    if (error) throw new Error(error.message);
    return (data ?? []) as Partner[];
  }
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("public_partners")
    .select("*")
    .order("partner_name");
  if (error) throw new Error(error.message);
  return (data ?? []) as Partner[];
}

export async function createPartner(
  actor: ActorSession,
  payload: Omit<Partner, "id" | "created_at" | "updated_at">
): Promise<Partner> {
  if (isDemoMode()) {
    const row: Partner = {
      ...payload,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    getDemoDb().partners.unshift(row);
    await logAudit(actor, "PARTNER_CREATED", "partner", row.id, `Registered partner ${row.partner_name} (${row.partner_type}).`);
    return row;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("partners")
    .insert({ ...payload, created_by: actor.userId })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(actor, "PARTNER_CREATED", "partner", data.id, `Registered partner ${data.partner_name} (${data.partner_type}).`);
  return data as Partner;
}

export async function updatePartner(
  actor: ActorSession,
  id: string,
  payload: Partial<Omit<Partner, "id">>
): Promise<Partner> {
  if (isDemoMode()) {
    const db = getDemoDb();
    const idx = db.partners.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error("Partner not found");
    db.partners[idx] = { ...db.partners[idx], ...payload, updated_at: new Date().toISOString() };
    await logAudit(actor, "PARTNER_UPDATED", "partner", id, `Updated partner ${db.partners[idx].partner_name}.`);
    return db.partners[idx];
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("partners")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(actor, "PARTNER_UPDATED", "partner", id, `Updated partner ${data.partner_name}.`);
  return data as Partner;
}

export async function deletePartner(actor: ActorSession, id: string): Promise<void> {
  if (isDemoMode()) {
    const db = getDemoDb();
    const existing = db.partners.find((p) => p.id === id);
    db.partners = db.partners.filter((p) => p.id !== id);
    db.partner_action_plans = db.partner_action_plans.filter((ap) => ap.partner_id !== id);
    await logAudit(actor, "PARTNER_DELETED", "partner", id, `Removed partner ${existing?.partner_name ?? id}.`);
    return;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("partners").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit(actor, "PARTNER_DELETED", "partner", id, `Removed partner ${id}.`);
}

/* ==================== DISTRICT IMIHIGO ==================== */
export async function listImihigo(actor: ActorSession): Promise<DistrictImihigo[]> {
  if (isDemoMode()) return [...getDemoDb().district_imihigo];
  const supabase = await dbClient(actor.authenticated);
  const { data, error } = await supabase
    .from("district_imihigo")
    .select("*")
    .order("code");
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({
    ...r,
    baseline_value: safeNumber(r.baseline_value),
    target_value: safeNumber(r.target_value),
    achieved_value: safeNumber(r.achieved_value),
    progress_pct: safeNumber(r.progress_pct),
    planned_budget: safeNumber(r.planned_budget),
  })) as DistrictImihigo[];
}

export async function createImihigo(
  actor: ActorSession,
  payload: Omit<DistrictImihigo, "id" | "created_at" | "updated_at">
): Promise<DistrictImihigo> {
  if (isDemoMode()) {
    const row: DistrictImihigo = {
      ...payload,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    getDemoDb().district_imihigo.push(row);
    await logAudit(actor, "IMIHIGO_CREATED", "imihigo", row.id, `Created Imihigo ${row.code}: ${row.title}.`);
    return row;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("district_imihigo")
    .insert({ ...payload, created_by: actor.userId })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(actor, "IMIHIGO_CREATED", "imihigo", data.id, `Created Imihigo ${data.code}: ${data.title}.`);
  return data as DistrictImihigo;
}

export async function updateImihigo(
  actor: ActorSession,
  id: string,
  payload: Partial<Omit<DistrictImihigo, "id">>
): Promise<DistrictImihigo> {
  if (isDemoMode()) {
    const db = getDemoDb();
    const idx = db.district_imihigo.findIndex((i) => i.id === id);
    if (idx === -1) throw new Error("Imihigo item not found");
    db.district_imihigo[idx] = { ...db.district_imihigo[idx], ...payload, updated_at: new Date().toISOString() };
    await logAudit(actor, "IMIHIGO_UPDATED", "imihigo", id, `Updated Imihigo ${db.district_imihigo[idx].code}.`);
    return db.district_imihigo[idx];
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("district_imihigo")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(actor, "IMIHIGO_UPDATED", "imihigo", id, `Updated Imihigo ${data.code}.`);
  return data as DistrictImihigo;
}

export async function deleteImihigo(actor: ActorSession, id: string): Promise<void> {
  if (isDemoMode()) {
    const db = getDemoDb();
    db.district_imihigo = db.district_imihigo.filter((i) => i.id !== id);
    db.action_plan_linkages = db.action_plan_linkages.filter((l) => l.district_imihigo_id !== id);
    await logAudit(actor, "IMIHIGO_DELETED", "imihigo", id, `Deleted Imihigo ${id}.`);
    return;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("district_imihigo").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit(actor, "IMIHIGO_DELETED", "imihigo", id, `Deleted Imihigo ${id}.`);
}

/* ==================== PARTNER ACTION PLANS ==================== */
export async function listActionPlans(actor: ActorSession): Promise<PartnerActionPlan[]> {
  if (isDemoMode()) {
    const db = getDemoDb();
    const pMap = new Map(db.partners.map((p) => [p.id, p]));
    return db.partner_action_plans.map((ap) => ({
      ...ap,
      partner_name: pMap.get(ap.partner_id)?.partner_name ?? "Unknown Partner",
      partner_acronym: pMap.get(ap.partner_id)?.acronym ?? null,
    }));
  }
  const supabase = await dbClient(actor.authenticated);
  const [{ data: plans, error }, { data: partners }] = await Promise.all([
    supabase.from("partner_action_plans").select("*").order("created_at", { ascending: false }),
    supabase.from(actor.authenticated ? "partners" : "public_partners").select("id, partner_name, acronym"),
  ]);
  if (error) throw new Error(error.message);
  const pMap = new Map((partners ?? []).map((p: { id: string; partner_name: string; acronym: string | null }) => [p.id, p]));
  return (plans ?? []).map((ap) => ({
    ...ap,
    target_value: safeNumber(ap.target_value),
    achieved_value: safeNumber(ap.achieved_value),
    progress_pct: safeNumber(ap.progress_pct),
    planned_budget: safeNumber(ap.planned_budget),
    spent_budget: safeNumber(ap.spent_budget),
    partner_name: pMap.get(ap.partner_id)?.partner_name ?? "Partner",
    partner_acronym: pMap.get(ap.partner_id)?.acronym ?? null,
  })) as PartnerActionPlan[];
}

export async function createActionPlan(
  actor: ActorSession,
  payload: Omit<PartnerActionPlan, "id" | "partner_name" | "partner_acronym" | "created_at" | "updated_at">
): Promise<PartnerActionPlan> {
  if (isDemoMode()) {
    const db = getDemoDb();
    const row: PartnerActionPlan = {
      ...payload,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    db.partner_action_plans.unshift(row);
    const partner = db.partners.find((p) => p.id === row.partner_id);
    await logAudit(actor, "ACTION_PLAN_CREATED", "action_plan", row.id, `Added action plan "${row.title}".`);
    return { ...row, partner_name: partner?.partner_name, partner_acronym: partner?.acronym };
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("partner_action_plans")
    .insert({ ...payload, created_by: actor.userId })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(actor, "ACTION_PLAN_CREATED", "action_plan", data.id, `Added action plan "${data.title}".`);
  return data as PartnerActionPlan;
}

export async function updateActionPlan(
  actor: ActorSession,
  id: string,
  payload: Partial<Omit<PartnerActionPlan, "id" | "partner_name" | "partner_acronym">>
): Promise<PartnerActionPlan> {
  if (isDemoMode()) {
    const db = getDemoDb();
    const idx = db.partner_action_plans.findIndex((ap) => ap.id === id);
    if (idx === -1) throw new Error("Action plan not found");
    db.partner_action_plans[idx] = { ...db.partner_action_plans[idx], ...payload, updated_at: new Date().toISOString() };
    await logAudit(actor, "ACTION_PLAN_UPDATED", "action_plan", id, `Updated action plan "${db.partner_action_plans[idx].title}".`);
    return db.partner_action_plans[idx];
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("partner_action_plans")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(actor, "ACTION_PLAN_UPDATED", "action_plan", id, `Updated action plan "${data.title}".`);
  return data as PartnerActionPlan;
}

export async function deleteActionPlan(actor: ActorSession, id: string): Promise<void> {
  if (isDemoMode()) {
    const db = getDemoDb();
    db.partner_action_plans = db.partner_action_plans.filter((ap) => ap.id !== id);
    db.action_plan_linkages = db.action_plan_linkages.filter((l) => l.partner_action_plan_id !== id);
    await logAudit(actor, "ACTION_PLAN_DELETED", "action_plan", id, `Deleted action plan ${id}.`);
    return;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("partner_action_plans").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit(actor, "ACTION_PLAN_DELETED", "action_plan", id, `Deleted action plan ${id}.`);
}

/* ==================== LINKAGES ==================== */
export async function listLinkages(actor: ActorSession): Promise<ActionPlanLinkage[]> {
  if (isDemoMode()) {
    const db = getDemoDb();
    const pMap = new Map(db.partners.map((p) => [p.id, p]));
    const apMap = new Map(db.partner_action_plans.map((ap) => [ap.id, ap]));
    const imMap = new Map(db.district_imihigo.map((i) => [i.id, i]));
    return db.action_plan_linkages.map((l) => {
      const ap = apMap.get(l.partner_action_plan_id);
      const im = imMap.get(l.district_imihigo_id);
      return {
        ...l,
        partner_name: ap ? pMap.get(ap.partner_id)?.partner_name : undefined,
        action_plan_title: ap?.title,
        imihigo_code: im?.code,
        imihigo_title: im?.title,
        pillar: im?.pillar,
      };
    });
  }
  const supabase = await dbClient(actor.authenticated);
  const [{ data: links, error }, { data: plans }, { data: partners }, { data: imihigo }] =
    await Promise.all([
      supabase.from("action_plan_linkages").select("*").order("created_at", { ascending: false }),
      supabase.from("partner_action_plans").select("id, partner_id, title"),
      supabase.from(actor.authenticated ? "partners" : "public_partners").select("id, partner_name"),
      supabase.from("district_imihigo").select("id, code, title, pillar"),
    ]);
  if (error) throw new Error(error.message);
  const pMap = new Map((partners ?? []).map((p: { id: string; partner_name: string }) => [p.id, p.partner_name]));
  const apMap = new Map((plans ?? []).map((ap: { id: string; partner_id: string; title: string }) => [ap.id, ap]));
  const imMap = new Map((imihigo ?? []).map((i: { id: string; code: string; title: string; pillar: Cluster }) => [i.id, i]));
  return (links ?? []).map((l) => {
    const ap = apMap.get(l.partner_action_plan_id);
    const im = imMap.get(l.district_imihigo_id);
    return {
      ...l,
      contribution_amount: safeNumber(l.contribution_amount),
      partner_name: ap ? pMap.get(ap.partner_id) : undefined,
      action_plan_title: ap?.title,
      imihigo_code: im?.code,
      imihigo_title: im?.title,
      pillar: im?.pillar,
    };
  }) as ActionPlanLinkage[];
}

export async function createLinkage(
  actor: ActorSession,
  payload: Omit<ActionPlanLinkage, "id" | "created_at" | "partner_name" | "action_plan_title" | "imihigo_code" | "imihigo_title" | "pillar">
): Promise<ActionPlanLinkage> {
  if (isDemoMode()) {
    const db = getDemoDb();
    const dup = db.action_plan_linkages.find(
      (l) =>
        l.partner_action_plan_id === payload.partner_action_plan_id &&
        l.district_imihigo_id === payload.district_imihigo_id
    );
    if (dup) throw new Error("This action plan is already linked to the selected Imihigo target.");
    const row: ActionPlanLinkage = {
      ...payload,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    db.action_plan_linkages.unshift(row);
    await logAudit(actor, "LINKAGE_CREATED", "linkage", row.id, `Linked action plan to Imihigo (${row.alignment_type}).`);
    return row;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("action_plan_linkages")
    .insert({ ...payload, created_by: actor.userId })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(actor, "LINKAGE_CREATED", "linkage", data.id, `Linked action plan to Imihigo (${data.alignment_type}).`);
  return data as ActionPlanLinkage;
}

export async function updateLinkage(
  actor: ActorSession,
  id: string,
  payload: Partial<Pick<ActionPlanLinkage, "alignment_type" | "contribution_amount" | "target_contribution" | "status" | "notes">>
): Promise<ActionPlanLinkage> {
  if (isDemoMode()) {
    const db = getDemoDb();
    const idx = db.action_plan_linkages.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error("Linkage not found");
    db.action_plan_linkages[idx] = { ...db.action_plan_linkages[idx], ...payload };
    await logAudit(actor, "LINKAGE_UPDATED", "linkage", id, `Updated linkage status/contribution.`);
    return db.action_plan_linkages[idx];
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("action_plan_linkages")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(actor, "LINKAGE_UPDATED", "linkage", id, `Updated linkage ${id}.`);
  return data as ActionPlanLinkage;
}

export async function deleteLinkage(actor: ActorSession, id: string): Promise<void> {
  if (isDemoMode()) {
    const db = getDemoDb();
    db.action_plan_linkages = db.action_plan_linkages.filter((l) => l.id !== id);
    await logAudit(actor, "LINKAGE_DELETED", "linkage", id, `Removed linkage ${id}.`);
    return;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("action_plan_linkages").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit(actor, "LINKAGE_DELETED", "linkage", id, `Removed linkage ${id}.`);
}

/* ==================== PSF MEMBERS ==================== */
export async function listMembers(actor: ActorSession): Promise<Member[]> {
  if (!actor.authenticated) return [];
  const canViewAll = actorHasPerm(actor, "can_view_members");

  if (isDemoMode()) {
    const db = getDemoDb();
    const pMap = new Map(db.partners.map((p) => [p.id, p.partner_name]));
    const rows = canViewAll
      ? db.members
      : db.members.filter((m) => m.user_id === actor.userId || m.email === actor.email);
    return rows.map((m) => ({
      ...m,
      partner_name: m.partner_id ? pMap.get(m.partner_id) ?? null : null,
    }));
  }

  const supabase = await createSupabaseServerClient();
  const [{ data, error }, { data: partners }] = await Promise.all([
    supabase.from("members").select("*").order("created_at", { ascending: false }),
    supabase.from("partners").select("id, partner_name"),
  ]);
  if (error) throw new Error(error.message);
  const pMap = new Map((partners ?? []).map((p: { id: string; partner_name: string }) => [p.id, p.partner_name]));
  return (data ?? []).map((m) => ({
    ...m,
    annual_dues: safeNumber(m.annual_dues),
    partner_name: m.partner_id ? pMap.get(m.partner_id) ?? null : null,
  })) as Member[];
}

export async function getMemberById(actor: ActorSession, id: string): Promise<Member | null> {
  const members = await listMembers(actor);
  return members.find((m) => m.id === id) ?? null;
}

export async function createMember(
  actor: ActorSession,
  payload: Omit<Member, "id" | "member_code" | "partner_name" | "user_id" | "joined_at" | "created_at" | "updated_at">
): Promise<Member> {
  const member_code = `PSF-RBV-${String(Math.floor(100 + Math.random() * 8999)).padStart(4, "0")}`;
  const cleanPayload = {
    ...payload,
    partner_id: payload.partner_id || null,
    member_code,
    joined_at: new Date().toISOString().slice(0, 10),
  };

  if (isDemoMode()) {
    const db = getDemoDb();
    if (db.members.some((m) => m.email.toLowerCase() === cleanPayload.email.toLowerCase())) {
      throw new Error("A PSF member with this email already exists.");
    }
    const row: Member = {
      ...cleanPayload,
      id: crypto.randomUUID(),
      user_id: null,
      created_at: new Date().toISOString(),
    };
    db.members.unshift(row);
    await logAudit(actor, "MEMBER_REGISTERED", "member", row.id, `Registered PSF member ${row.first_name} ${row.last_name} (${row.member_code}).`);
    return row;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("members")
    .insert({ ...cleanPayload, created_by: actor.userId })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(actor, "MEMBER_REGISTERED", "member", data.id, `Registered PSF member ${data.first_name} ${data.last_name} (${data.member_code}).`);
  return data as Member;
}

export async function updateMember(
  actor: ActorSession,
  id: string,
  payload: Partial<Omit<Member, "id" | "member_code" | "partner_name">>
): Promise<Member> {
  const clean = { ...payload };
  if (clean.partner_id === "") clean.partner_id = null;

  if (isDemoMode()) {
    const db = getDemoDb();
    const idx = db.members.findIndex((m) => m.id === id);
    if (idx === -1) throw new Error("Member not found");
    db.members[idx] = { ...db.members[idx], ...clean, updated_at: new Date().toISOString() };
    await logAudit(actor, "MEMBER_UPDATED", "member", id, `Updated profile for ${db.members[idx].first_name} ${db.members[idx].last_name}.`);
    return db.members[idx];
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("members")
    .update(clean)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(actor, "MEMBER_UPDATED", "member", id, `Updated profile for ${data.first_name} ${data.last_name}.`);
  return data as Member;
}

export async function deleteMember(actor: ActorSession, id: string): Promise<void> {
  if (isDemoMode()) {
    const db = getDemoDb();
    const hasContrib = db.contributions.some((c) => c.member_id === id);
    if (hasContrib) {
      throw new Error("Cannot delete member with existing financial contributions. Mark as Suspended instead.");
    }
    db.members = db.members.filter((m) => m.id !== id);
    await logAudit(actor, "MEMBER_DELETED", "member", id, `Deleted member ${id}.`);
    return;
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("members").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logAudit(actor, "MEMBER_DELETED", "member", id, `Deleted member ${id}.`);
}

/* ==================== CONTRIBUTIONS ==================== */
export async function listContributions(actor: ActorSession): Promise<Contribution[]> {
  if (!actor.authenticated) return [];
  const canViewAll =
    actorHasPerm(actor, "can_view_members") ||
    actorHasPerm(actor, "can_verify_payments");

  if (isDemoMode()) {
    const db = getDemoDb();
    const mMap = new Map(db.members.map((m) => [m.id, m]));
    const rows = canViewAll
      ? db.contributions
      : db.contributions.filter((c) => {
          const m = mMap.get(c.member_id);
          return m?.user_id === actor.userId || m?.email === actor.email;
        });
    return [...rows]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .map((c) => {
        const m = mMap.get(c.member_id);
        return {
          ...c,
          member_name: m ? `${m.first_name} ${m.last_name}` : "PSF Member",
          member_code: m?.member_code,
        };
      });
  }

  const supabase = await createSupabaseServerClient();
  const [{ data, error }, { data: members }] = await Promise.all([
    supabase.from("contributions").select("*").order("created_at", { ascending: false }),
    supabase.from("members").select("id, first_name, last_name, member_code"),
  ]);
  if (error) throw new Error(error.message);
  const mMap = new Map(
    (members ?? []).map((m: { id: string; first_name: string; last_name: string; member_code: string }) => [m.id, m])
  );
  return (data ?? []).map((c) => {
    const m = mMap.get(c.member_id);
    return {
      ...c,
      amount: safeNumber(c.amount),
      member_name: m ? `${m.first_name} ${m.last_name}` : "PSF Member",
      member_code: m?.member_code,
    };
  }) as Contribution[];
}

export async function getContributionById(actor: ActorSession, id: string): Promise<Contribution | null> {
  const list = await listContributions(actor);
  return list.find((c) => c.id === id) ?? null;
}

export async function createContributionRecord(
  actor: ActorSession,
  payload: Omit<Contribution, "id" | "member_name" | "member_code" | "created_at">
): Promise<Contribution> {
  if (isDemoMode()) {
    const db = getDemoDb();
    const m = db.members.find((x) => x.id === payload.member_id);
    const row: Contribution = {
      ...payload,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      member_name: m ? `${m.first_name} ${m.last_name}` : "PSF Member",
      member_code: m?.member_code,
    };
    db.contributions.unshift(row);
    await logAudit(
      actor,
      "PAYMENT_INITIATED",
      "contribution",
      row.receipt_number,
      `Initiated ${row.payment_method} (${row.provider_mode}) payment ${row.receipt_number} for RWF ${row.amount.toLocaleString()}.`
    );
    return row;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("contributions")
    .insert({ ...payload, recorded_by: actor.userId })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(
    actor,
    "PAYMENT_INITIATED",
    "contribution",
    data.receipt_number,
    `Initiated ${data.payment_method} (${data.provider_mode}) payment ${data.receipt_number} for RWF ${data.amount}.`
  );
  return data as Contribution;
}

export async function finalizeContributionStatus(
  actor: ActorSession | null,
  contributionId: string,
  outcome: "completed" | "failed",
  failureReason?: string | null,
  useAdminClient = false
): Promise<Contribution> {
  const paid_at = outcome === "completed" ? new Date().toISOString() : null;

  if (isDemoMode()) {
    const db = getDemoDb();
    const idx = db.contributions.findIndex((c) => c.id === contributionId);
    if (idx === -1) throw new Error("Contribution not found");
    db.contributions[idx] = {
      ...db.contributions[idx],
      status: outcome,
      paid_at,
      failure_reason: outcome === "failed" ? failureReason || "Payment declined or timed out." : null,
    };
    if (actor) {
      await logAudit(
        actor,
        outcome === "completed" ? "PAYMENT_CONFIRMED" : "PAYMENT_FAILED",
        "contribution",
        db.contributions[idx].receipt_number,
        `Payment ${db.contributions[idx].receipt_number} marked ${outcome}.`
      );
    }
    return db.contributions[idx];
  }

  const supabase = useAdminClient
    ? createSupabaseAdminClient()
    : await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("contributions")
    .update({
      status: outcome,
      paid_at,
      failure_reason: outcome === "failed" ? failureReason || "Payment declined or timed out." : null,
    })
    .eq("id", contributionId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  if (actor) {
    await logAudit(
      actor,
      outcome === "completed" ? "PAYMENT_CONFIRMED" : "PAYMENT_FAILED",
      "contribution",
      data.receipt_number,
      `Payment ${data.receipt_number} marked ${outcome}.`
    );
  }
  return data as Contribution;
}

/* ==================== ADMIN: USERS, PERMISSIONS, AUDIT ==================== */
export async function listUserProfiles(): Promise<UserProfile[]> {
  if (isDemoMode()) return [...getDemoDb().user_profiles];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("user_profiles")
    .select("*")
    .order("created_at");
  if (error) throw new Error(error.message);
  return (data ?? []) as UserProfile[];
}

export async function updateUserProfile(
  actor: ActorSession,
  userId: string,
  payload: Partial<Pick<UserProfile, "role" | "is_active" | "department">>
): Promise<UserProfile> {
  if (isDemoMode()) {
    const db = getDemoDb();
    const idx = db.user_profiles.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error("User not found");
    db.user_profiles[idx] = { ...db.user_profiles[idx], ...payload, updated_at: new Date().toISOString() };
    await logAudit(actor, "USER_ROLE_UPDATED", "user", userId, `Updated ${db.user_profiles[idx].email} role/status.`);
    return db.user_profiles[idx];
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("user_profiles")
    .update(payload)
    .eq("id", userId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(actor, "USER_ROLE_UPDATED", "user", userId, `Updated ${data.email} role/status.`);
  return data as UserProfile;
}

export async function listRolePermissions(): Promise<RolePermissions[]> {
  if (isDemoMode()) return [...getDemoDb().role_permissions];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("role_permissions").select("*").order("role");
  if (error) throw new Error(error.message);
  return (data ?? []) as RolePermissions[];
}

export async function updateRolePermissions(
  actor: ActorSession,
  role: "admin" | "member",
  payload: Partial<Omit<RolePermissions, "role" | "description" | "updated_at">>
): Promise<RolePermissions> {
  if (isDemoMode()) {
    const db = getDemoDb();
    const idx = db.role_permissions.findIndex((p) => p.role === role);
    if (idx === -1) throw new Error("Role not found");
    db.role_permissions[idx] = { ...db.role_permissions[idx], ...payload, updated_at: new Date().toISOString() };
    await logAudit(actor, "PERMISSIONS_UPDATED", "role_permissions", role, `Updated permissions matrix for role "${role}".`);
    return db.role_permissions[idx];
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("role_permissions")
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq("role", role)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  await logAudit(actor, "PERMISSIONS_UPDATED", "role_permissions", role, `Updated permissions matrix for role "${role}".`);
  return data as RolePermissions;
}

export async function listAuditLogs(): Promise<AuditLog[]> {
  if (isDemoMode()) return getDemoDb().audit_logs.slice(0, 60);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(60);
  if (error) throw new Error(error.message);
  return (data ?? []) as AuditLog[];
}

/* ==================== DASHBOARD SUMMARY (AGGREGATE) ==================== */
export async function getDashboardSummary(actor: ActorSession): Promise<DashboardSummary> {
  const [partners, imihigo, plans, linkages] = await Promise.all([
    listPartners(actor),
    listImihigo(actor),
    listActionPlans(actor),
    listLinkages(actor),
  ]);

  let activePsfMembers = 0;
  let totalContributionsCollected = 0;
  let pendingContributionsCount = 0;
  let contributions: Contribution[] = [];

  if (actor.authenticated && (actorHasPerm(actor, "can_view_members") || actorHasPerm(actor, "can_verify_payments"))) {
    const [members, contribs] = await Promise.all([
      listMembers(actor),
      listContributions(actor),
    ]);
    activePsfMembers = members.filter((m) => m.membership_status === "Active").length;
    contributions = contribs;
    totalContributionsCollected = contribs
      .filter((c) => c.status === "completed")
      .reduce((acc, c) => acc + safeNumber(c.amount), 0);
    pendingContributionsCount = contribs.filter(
      (c) => c.status === "pending" || c.status === "processing"
    ).length;
  } else if (isDemoMode()) {
    const db = getDemoDb();
    activePsfMembers = db.members.filter((m) => m.membership_status === "Active").length;
    contributions = db.contributions;
    totalContributionsCollected = db.contributions
      .filter((c) => c.status === "completed")
      .reduce((acc, c) => acc + safeNumber(c.amount), 0);
    pendingContributionsCount = db.contributions.filter(
      (c) => c.status === "pending" || c.status === "processing"
    ).length;
  } else {
    // Public aggregate non-PII totals from view
    const pub = createSupabasePublicClient();
    const { data: pubStats } = await pub.from("public_stats").select("*").maybeSingle();
    if (pubStats) {
      activePsfMembers = safeNumber(pubStats.active_psf_members);
      totalContributionsCollected = safeNumber(pubStats.total_contributions_collected);
    }
  }

  const activePartners = partners.filter((p) => p.status === "Active");
  const totalPartnerBudget = activePartners.reduce((s, p) => s + safeNumber(p.annual_budget), 0);
  const avgActionPlanProgress = plans.length
    ? Number((plans.reduce((s, ap) => s + safeNumber(ap.progress_pct), 0) / plans.length).toFixed(1))
    : 0;
  const avgImihigoProgress = imihigo.length
    ? Number((imihigo.reduce((s, i) => s + safeNumber(i.progress_pct), 0) / imihigo.length).toFixed(1))
    : 0;
  const totalLinkedBudget = linkages.reduce((s, l) => s + safeNumber(l.contribution_amount), 0);

  const linkedImihigoIds = new Set(linkages.map((l) => l.district_imihigo_id));
  const unlinkedImihigo = imihigo
    .filter((i) => !linkedImihigoIds.has(i.id))
    .map((i) => ({ id: i.id, code: i.code, title: i.title, pillar: i.pillar, planned_budget: safeNumber(i.planned_budget) }));

  const compliantCount = partners.filter(
    (p) =>
      (p.legal_personality_status === "Verified" || p.legal_personality_status === "Not Required") &&
      p.collaboration_letter_status === "Signed"
  ).length;
  const complianceRate = partners.length ? Math.round((compliantCount / partners.length) * 100) : 0;

  const byPartnerType = PARTNER_TYPES.map((type: PartnerType) => {
    const subset = partners.filter((p) => p.partner_type === type);
    return {
      type,
      label: PARTNER_TYPE_LABELS[type],
      count: subset.length,
      budget: subset.reduce((s, p) => s + safeNumber(p.annual_budget), 0),
    };
  });

  const byCluster = (["ECONOMIC", "SOCIAL", "GOVERNANCE"] as Cluster[]).map((cluster) => {
    const cp = partners.filter((p) => p.cluster === cluster);
    const ci = imihigo.filter((i) => i.pillar === cluster);
    const cl = linkages.filter((l) => l.pillar === cluster);
    return {
      cluster,
      label: CLUSTER_LABELS[cluster],
      partnerCount: cp.length,
      partnerBudget: cp.reduce((s, p) => s + safeNumber(p.annual_budget), 0),
      imihigoBudget: ci.reduce((s, i) => s + safeNumber(i.planned_budget), 0),
      linkedBudget: cl.reduce((s, l) => s + safeNumber(l.contribution_amount), 0),
      avgImihigoProgress: ci.length
        ? Number((ci.reduce((s, i) => s + safeNumber(i.progress_pct), 0) / ci.length).toFixed(1))
        : 0,
    };
  });

  const bySector = RUBAVU_IMIRENGE.map((sector) => {
    const sp = partners.filter((p) => p.imirenge?.includes(sector));
    const sap = plans.filter((ap) => ap.imirenge?.includes(sector));
    const sim = imihigo.filter((i) => i.target_imirenge?.includes(sector));
    return {
      sector,
      partnerCount: sp.length,
      actionPlanCount: sap.length,
      imihigoCount: sim.length,
      totalBudget: sap.reduce((s, ap) => s + safeNumber(ap.planned_budget), 0),
    };
  });

  const methods: PaymentMethod[] = ["MTN_MOMO", "AIRTEL_MONEY", "ATM_CARD"];
  const completedContribs = contributions.filter((c) => c.status === "completed");
  const contributionsByMethod = methods.map((method) => {
    const rows = completedContribs.filter((c) => c.payment_method === method);
    return {
      method,
      label: PAYMENT_METHOD_LABELS[method],
      amount: rows.reduce((s, c) => s + safeNumber(c.amount), 0),
      count: rows.length,
    };
  });

  // Group completed contributions by month (Jul-Dec 2026)
  const monthBuckets = new Map<string, { month: string; mtn: number; airtel: number; card: number; total: number }>();
  const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  for (const m of months) {
    monthBuckets.set(m, { month: m, mtn: 0, airtel: 0, card: 0, total: 0 });
  }
  for (const c of completedContribs) {
    const dt = new Date(c.paid_at || c.created_at);
    const label = dt.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    const bucket = monthBuckets.get(label);
    if (!bucket) continue;
    const amt = safeNumber(c.amount);
    if (c.payment_method === "MTN_MOMO") bucket.mtn += amt;
    if (c.payment_method === "AIRTEL_MONEY") bucket.airtel += amt;
    if (c.payment_method === "ATM_CARD") bucket.card += amt;
    bucket.total += amt;
  }

  const pendingCompliancePartners = partners
    .filter(
      (p) =>
        p.legal_personality_status !== "Verified" ||
        p.collaboration_letter_status !== "Signed"
    )
    .map((p) => ({
      id: p.id,
      partner_name: p.partner_name,
      partner_type: p.partner_type,
      legal_personality_status: p.legal_personality_status,
      collaboration_letter_status: p.collaboration_letter_status,
    }));

  return {
    stats: {
      activePartners: activePartners.length,
      totalPartners: partners.length,
      totalPartnerBudget,
      totalActionPlans: plans.length,
      avgActionPlanProgress,
      totalImihigo: imihigo.length,
      avgImihigoProgress,
      totalLinkages: linkages.length,
      totalLinkedBudget,
      unlinkedImihigoCount: unlinkedImihigo.length,
      activePsfMembers,
      totalContributionsCollected,
      pendingContributionsCount,
      complianceRate,
    },
    byPartnerType,
    byCluster,
    bySector,
    contributionsByMethod,
    contributionsTrend: Array.from(monthBuckets.values()),
    imihigoHighlight: imihigo,
    pendingCompliancePartners,
    unlinkedImihigo,
  };
}
