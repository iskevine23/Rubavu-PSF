import ExcelJS from "exceljs";
import type {
  ActionPlanLinkage,
  Contribution,
  DashboardSummary,
  DistrictImihigo,
  Member,
  Partner,
  PartnerActionPlan,
} from "../types";
import { PAYMENT_METHOD_LABELS } from "../types";

export type ReportType =
  | "overview"
  | "partners"
  | "linkage"
  | "members"
  | "contributions";

const KIVU_TEAL = "FF0F4C5C";
const KIVU_DARK = "FF0B2F3A";
const ZEBRA = "FFF4F8F9";
const BORDER_COLOR = "FFD5E0E4";

function safeCell(val: unknown): string | number {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  const s = String(val ?? "");
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
}

function styleHeaderRow(row: ExcelJS.Row) {
  row.height = 24;
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10, name: "Calibri" };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: KIVU_TEAL } };
    cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true };
    cell.border = {
      top: { style: "thin", color: { argb: KIVU_DARK } },
      bottom: { style: "medium", color: { argb: KIVU_DARK } },
      left: { style: "thin", color: { argb: BORDER_COLOR } },
      right: { style: "thin", color: { argb: BORDER_COLOR } },
    };
  });
}

function addSheetTitle(ws: ExcelJS.Worksheet, title: string, subtitle: string, span: number) {
  ws.mergeCells(1, 1, 1, span);
  const tCell = ws.getCell(1, 1);
  tCell.value = title;
  tCell.font = { bold: true, size: 14, color: { argb: "FFFFFFFF" }, name: "Calibri" };
  tCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: KIVU_DARK } };
  tCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws.getRow(1).height = 30;

  ws.mergeCells(2, 1, 2, span);
  const sCell = ws.getCell(2, 1);
  sCell.value = subtitle;
  sCell.font = { italic: true, size: 9, color: { argb: "FF334155" }, name: "Calibri" };
  sCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE6F2F4" } };
  sCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws.getRow(2).height = 20;
}

function styleDataRows(ws: ExcelJS.Worksheet, startRow: number, currencyCols: number[] = []) {
  for (let r = startRow; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    row.eachCell((cell, colNumber) => {
      if (r % 2 === 1) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
      }
      cell.font = { size: 9.5, color: { argb: "FF1E293B" }, name: "Calibri" };
      cell.alignment = { vertical: "middle", wrapText: true };
      cell.border = {
        bottom: { style: "thin", color: { argb: BORDER_COLOR } },
        left: { style: "thin", color: { argb: "FFEEF3F5" } },
        right: { style: "thin", color: { argb: "FFEEF3F5" } },
      };
      if (currencyCols.includes(colNumber)) {
        cell.numFmt = '#,##0 "RWF"';
      }
    });
  }
}

export async function buildExcelReport(
  type: ReportType,
  data: {
    summary: DashboardSummary;
    partners: Partner[];
    actionPlans: PartnerActionPlan[];
    imihigo: DistrictImihigo[];
    linkages: ActionPlanLinkage[];
    members: Member[];
    contributions: Contribution[];
  }
): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Rubavu District JADF Icyerekezo & PSF Portal";
  wb.created = new Date();
  const generatedLabel = `Generated: ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC  |  Rubavu District, Western Province, Rwanda  |  FY 2026/2027`;

  const addPartnersSheet = () => {
    const ws = wb.addWorksheet("Partner Registry");
    ws.columns = [
      { key: "name", width: 32 },
      { key: "acronym", width: 12 },
      { key: "type", width: 14 },
      { key: "cluster", width: 14 },
      { key: "legal", width: 15 },
      { key: "collab", width: 15 },
      { key: "imirenge", width: 30 },
      { key: "focal", width: 22 },
      { key: "email", width: 28 },
      { key: "budget", width: 20 },
      { key: "status", width: 14 },
    ];
    addSheetTitle(ws, "JADF Partner Registry", generatedLabel, 11);
    const header = ws.addRow([
      "Partner Name", "Acronym", "Type", "Cluster", "Legal Personality",
      "Collab. Letter", "Area of Operation (Imirenge)", "Focal Person", "Email",
      "Annual Budget (RWF)", "Status",
    ]);
    styleHeaderRow(header);
    data.partners.forEach((p) => {
      ws.addRow([
        safeCell(p.partner_name),
        safeCell(p.acronym ?? ""),
        safeCell(p.partner_type),
        safeCell(p.cluster),
        safeCell(p.legal_personality_status),
        safeCell(p.collaboration_letter_status),
        safeCell((p.imirenge ?? []).join(", ")),
        safeCell(p.focal_person ?? ""),
        safeCell(p.email ?? ""),
        Number(p.annual_budget ?? 0),
        safeCell(p.status),
      ]);
    });
    styleDataRows(ws, 4, [10]);
  };

  const addLinkageSheets = () => {
    const wsIm = wb.addWorksheet("District Imihigo");
    wsIm.columns = [
      { width: 13 }, { width: 34 }, { width: 14 }, { width: 26 },
      { width: 28 }, { width: 12 }, { width: 12 }, { width: 12 },
      { width: 20 }, { width: 14 },
    ];
    addSheetTitle(wsIm, "Rubavu District Action Plan & Imihigo", generatedLabel, 10);
    styleHeaderRow(wsIm.addRow([
      "Code", "Imihigo Title", "Pillar", "Lead Unit", "Indicator",
      "Target", "Achieved", "Progress %", "Planned Budget (RWF)", "Status",
    ]));
    data.imihigo.forEach((i) => {
      wsIm.addRow([
        safeCell(i.code), safeCell(i.title), safeCell(i.pillar), safeCell(i.lead_unit),
        safeCell(i.indicator), Number(i.target_value), Number(i.achieved_value),
        Number(i.progress_pct), Number(i.planned_budget), safeCell(i.status),
      ]);
    });
    styleDataRows(wsIm, 4, [9]);

    const wsAp = wb.addWorksheet("Partner Action Plans");
    wsAp.columns = [
      { width: 28 }, { width: 34 }, { width: 14 }, { width: 10 },
      { width: 26 }, { width: 12 }, { width: 12 }, { width: 19 }, { width: 19 }, { width: 14 },
    ];
    addSheetTitle(wsAp, "Partner Action Plans", generatedLabel, 10);
    styleHeaderRow(wsAp.addRow([
      "Partner", "Activity Title", "Cluster", "Quarter", "Imirenge",
      "Target", "Achieved", "Planned Budget", "Spent Budget", "Status",
    ]));
    data.actionPlans.forEach((ap) => {
      wsAp.addRow([
        safeCell(ap.partner_name ?? ""), safeCell(ap.title), safeCell(ap.cluster),
        safeCell(ap.quarter), safeCell((ap.imirenge ?? []).join(", ")),
        Number(ap.target_value), Number(ap.achieved_value),
        Number(ap.planned_budget), Number(ap.spent_budget), safeCell(ap.status),
      ]);
    });
    styleDataRows(wsAp, 4, [8, 9]);

    const wsLk = wb.addWorksheet("Linkage Matrix");
    wsLk.columns = [
      { width: 13 }, { width: 30 }, { width: 28 }, { width: 30 },
      { width: 20 }, { width: 20 }, { width: 14 }, { width: 30 },
    ];
    addSheetTitle(wsLk, "Partner-to-District Imihigo Linkage Matrix", generatedLabel, 8);
    styleHeaderRow(wsLk.addRow([
      "Imihigo Code", "Imihigo Title", "Partner", "Partner Action Plan",
      "Alignment Type", "Contribution (RWF)", "Status", "Target Contribution",
    ]));
    data.linkages.forEach((l) => {
      wsLk.addRow([
        safeCell(l.imihigo_code ?? ""), safeCell(l.imihigo_title ?? ""),
        safeCell(l.partner_name ?? ""), safeCell(l.action_plan_title ?? ""),
        safeCell(l.alignment_type), Number(l.contribution_amount),
        safeCell(l.status), safeCell(l.target_contribution ?? ""),
      ]);
    });
    styleDataRows(wsLk, 4, [6]);
  };

  const addMembersSheet = () => {
    const ws = wb.addWorksheet("PSF Members");
    ws.columns = [
      { width: 15 }, { width: 16 }, { width: 16 }, { width: 28 },
      { width: 18 }, { width: 28 }, { width: 22 }, { width: 14 },
      { width: 22 }, { width: 14 }, { width: 18 }, { width: 14 },
    ];
    addSheetTitle(ws, "Rubavu-PSF Registered Member Profiles", generatedLabel, 12);
    styleHeaderRow(ws.addRow([
      "Member Code", "First Name", "Last Name", "Email", "Phone Number",
      "Place of Working", "Occupation", "Sector", "Business Category",
      "Status", "Annual Dues (RWF)", "Joined",
    ]));
    data.members.forEach((m) => {
      ws.addRow([
        safeCell(m.member_code), safeCell(m.first_name), safeCell(m.last_name),
        safeCell(m.email), safeCell(m.phone), safeCell(m.place_of_working),
        safeCell(m.occupation), safeCell(m.sector), safeCell(m.business_category),
        safeCell(m.membership_status), Number(m.annual_dues), safeCell(m.joined_at),
      ]);
    });
    styleDataRows(ws, 4, [11]);
  };

  const addContributionsSheet = () => {
    const ws = wb.addWorksheet("Contributions Ledger");
    ws.columns = [
      { width: 20 }, { width: 15 }, { width: 24 }, { width: 18 },
      { width: 20 }, { width: 24 }, { width: 14 }, { width: 16 },
      { width: 12 }, { width: 14 }, { width: 20 },
    ];
    addSheetTitle(ws, "Rubavu-PSF Contributions & Payments Ledger", generatedLabel, 11);
    styleHeaderRow(ws.addRow([
      "Receipt Number", "Member Code", "Member Name", "Amount (RWF)",
      "Payment Method", "Purpose", "Mode", "Brand", "Last 4", "Status", "Paid At",
    ]));
    data.contributions.forEach((c) => {
      ws.addRow([
        safeCell(c.receipt_number), safeCell(c.member_code ?? ""),
        safeCell(c.member_name ?? ""), Number(c.amount),
        safeCell(PAYMENT_METHOD_LABELS[c.payment_method] ?? c.payment_method),
        safeCell(c.payment_purpose), safeCell(c.provider_mode.toUpperCase()),
        safeCell(c.instrument_brand ?? ""), safeCell(c.instrument_last4 ?? ""),
        safeCell(c.status.toUpperCase()),
        safeCell(c.paid_at ? c.paid_at.slice(0, 16).replace("T", " ") : "Pending"),
      ]);
    });
    styleDataRows(ws, 4, [4]);
  };

  if (type === "overview") {
    const ws = wb.addWorksheet("Executive Summary");
    ws.columns = [{ width: 38 }, { width: 24 }, { width: 34 }];
    addSheetTitle(ws, "Rubavu District JADF Icyerekezo & PSF — Executive Overview", generatedLabel, 3);
    styleHeaderRow(ws.addRow(["Key Indicator", "Current Value", "Notes"]));
    const s = data.summary.stats;
    const rows: [string, string | number, string][] = [
      ["Active JADF Partners", s.activePartners, `${s.totalPartners} total registered`],
      ["Partner Compliance Rate", `${s.complianceRate}%`, "Verified legal personality + signed MoU"],
      ["Total Partner Annual Budget (RWF)", s.totalPartnerBudget, "Across active partners"],
      ["Partner Action Plans", s.totalActionPlans, `Avg progress: ${s.avgActionPlanProgress}%`],
      ["District Imihigo Targets", s.totalImihigo, `Avg progress: ${s.avgImihigoProgress}%`],
      ["Verified Linkages", s.totalLinkages, `${s.unlinkedImihigoCount} unlinked Imihigo gap(s)`],
      ["Total Linked Partner Budget (RWF)", s.totalLinkedBudget, "Aligned to District Imihigo"],
      ["Active Rubavu-PSF Members", s.activePsfMembers, "Registered private sector profiles"],
      ["Total Member Contributions (RWF)", s.totalContributionsCollected, `${s.pendingContributionsCount} pending transaction(s)`],
    ];
    rows.forEach((r) => ws.addRow(r));
    styleDataRows(ws, 4);
    addPartnersSheet();
    addLinkageSheets();
    addMembersSheet();
    addContributionsSheet();
  } else if (type === "partners") {
    addPartnersSheet();
  } else if (type === "linkage") {
    addLinkageSheets();
  } else if (type === "members") {
    addMembersSheet();
  } else if (type === "contributions") {
    addContributionsSheet();
  }

  const out = await wb.xlsx.writeBuffer();
  return Buffer.from(out);
}
