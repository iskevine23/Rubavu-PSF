import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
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
import { formatDate, formatDateTime, formatRWF } from "../utils";
import type { ReportType } from "./excel";

const KIVU_DARK: [number, number, number] = [11, 47, 58];
const KIVU_TEAL: [number, number, number] = [15, 76, 92];
const GOLD: [number, number, number] = [201, 151, 26];

function addDocumentHeader(doc: jsPDF, title: string, subtitle: string) {
  const width = doc.internal.pageSize.getWidth();
  doc.setFillColor(...KIVU_DARK);
  doc.rect(0, 0, width, 28, "F");
  doc.setFillColor(...GOLD);
  doc.rect(0, 28, width, 1.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("REPUBLIC OF RWANDA  •  WESTERN PROVINCE  •  RUBAVU DISTRICT", 14, 9.5);

  doc.setFontSize(14);
  doc.text(title, 14, 17.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(215, 232, 236);
  doc.text(subtitle, 14, 24);
  doc.text(`FY 2026/2027  |  ${formatDate(new Date().toISOString())}`, width - 14, 24, {
    align: "right",
  });
}

function addDocumentFooter(doc: jsPDF) {
  const pages = doc.getNumberOfPages();
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setDrawColor(210, 220, 225);
    doc.line(14, height - 11, width - 14, height - 11);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      "JADF Icyerekezo & Rubavu-PSF Unified Reporting Portal — Official System Export",
      14,
      height - 6
    );
    doc.text(`Page ${i} of ${pages}`, width - 14, height - 6, { align: "right" });
  }
}

export function buildPdfReport(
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
): Buffer {
  const isLandscape = type === "partners" || type === "linkage" || type === "members" || type === "contributions";
  const doc = new jsPDF({ orientation: isLandscape ? "landscape" : "portrait", unit: "mm", format: "a4" });

  if (type === "overview") {
    addDocumentHeader(
      doc,
      "Executive Coordination Report",
      "JADF Icyerekezo Overview, Imihigo Alignment & Private Sector Federation Summary"
    );
    const s = data.summary.stats;
    autoTable(doc, {
      startY: 36,
      head: [["Key Performance Indicator", "Value", "Context"]],
      body: [
        ["Active JADF Partners", String(s.activePartners), `${s.totalPartners} total registered`],
        ["Legal & MoU Compliance Rate", `${s.complianceRate}%`, "Verified status + signed collaboration letter"],
        ["Partner Annual Budget", formatRWF(s.totalPartnerBudget), "Combined active partner commitments"],
        ["District Imihigo Targets", String(s.totalImihigo), `Average progress: ${s.avgImihigoProgress}%`],
        ["Partner Action Plans", String(s.totalActionPlans), `Average progress: ${s.avgActionPlanProgress}%`],
        ["Aligned Linkages", String(s.totalLinkages), `${formatRWF(s.totalLinkedBudget)} aligned`],
        ["Active Rubavu-PSF Members", String(s.activePsfMembers), "Registered member businesses"],
        ["PSF Contributions Collected", formatRWF(s.totalContributionsCollected), `${s.pendingContributionsCount} pending payment(s)`],
      ],
      headStyles: { fillColor: KIVU_TEAL, fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      alternateRowStyles: { fillColor: [244, 248, 249] },
    });

    const lastY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 110;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...KIVU_DARK);
    doc.text("Cluster Breakdown (Economic, Social, Governance)", 14, lastY + 11);

    autoTable(doc, {
      startY: lastY + 15,
      head: [["Cluster", "Partners", "Partner Budget", "Imihigo Budget", "Linked Budget", "Avg Progress"]],
      body: data.summary.byCluster.map((c) => [
        c.label,
        String(c.partnerCount),
        formatRWF(c.partnerBudget),
        formatRWF(c.imihigoBudget),
        formatRWF(c.linkedBudget),
        `${c.avgImihigoProgress}%`,
      ]),
      headStyles: { fillColor: KIVU_TEAL, fontSize: 8.5 },
      bodyStyles: { fontSize: 8.5 },
    });
  } else if (type === "partners") {
    addDocumentHeader(
      doc,
      "JADF Partner Registry Report",
      "Registered LNNGO, INGO, FBO, Company, Cooperative, PSF & Other Partners in Rubavu District"
    );
    autoTable(doc, {
      startY: 36,
      head: [["Partner Name", "Type", "Cluster", "Legal Status", "Collab. Letter", "Imirenge", "Focal Person", "Annual Budget"]],
      body: data.partners.map((p) => [
        p.partner_name,
        p.partner_type,
        p.cluster,
        p.legal_personality_status,
        p.collaboration_letter_status,
        (p.imirenge ?? []).join(", "),
        p.focal_person ?? "—",
        formatRWF(p.annual_budget),
      ]),
      headStyles: { fillColor: KIVU_TEAL, fontSize: 8 },
      bodyStyles: { fontSize: 7.5 },
      alternateRowStyles: { fillColor: [244, 248, 249] },
    });
  } else if (type === "linkage") {
    addDocumentHeader(
      doc,
      "Action Plans & Imihigo Linkage Report",
      "Alignment of Partner Action Plans with Rubavu District Performance Contracts (Imihigo)"
    );
    autoTable(doc, {
      startY: 36,
      head: [["Imihigo", "District Target", "Partner", "Partner Action Plan", "Alignment", "Contribution", "Status"]],
      body: data.linkages.map((l) => [
        l.imihigo_code ?? "—",
        l.imihigo_title ?? "—",
        l.partner_name ?? "—",
        l.action_plan_title ?? "—",
        l.alignment_type,
        formatRWF(l.contribution_amount),
        l.status,
      ]),
      headStyles: { fillColor: KIVU_TEAL, fontSize: 8 },
      bodyStyles: { fontSize: 7.5 },
      alternateRowStyles: { fillColor: [244, 248, 249] },
    });
  } else if (type === "members") {
    addDocumentHeader(
      doc,
      "Rubavu-PSF Member Directory Report",
      "Summarized Profiles of Registered Private Sector Federation Members"
    );
    autoTable(doc, {
      startY: 36,
      head: [["Code", "Full Name", "Email", "Phone", "Place of Working", "Occupation", "Sector", "Status", "Annual Dues"]],
      body: data.members.map((m) => [
        m.member_code,
        `${m.first_name} ${m.last_name}`,
        m.email,
        m.phone,
        m.place_of_working,
        m.occupation,
        m.sector,
        m.membership_status,
        formatRWF(m.annual_dues),
      ]),
      headStyles: { fillColor: KIVU_TEAL, fontSize: 8 },
      bodyStyles: { fontSize: 7.5 },
      alternateRowStyles: { fillColor: [244, 248, 249] },
    });
  } else if (type === "contributions") {
    addDocumentHeader(
      doc,
      "PSF Member Contributions & Payments Ledger",
      "Tokenized Payment Summary — MTN Mobile Money, Airtel Money & ATM Card"
    );
    autoTable(doc, {
      startY: 36,
      head: [["Receipt #", "Member", "Purpose", "Method", "Instrument", "Mode", "Status", "Amount", "Date"]],
      body: data.contributions.map((c) => [
        c.receipt_number,
        c.member_name ?? "Member",
        c.payment_purpose,
        PAYMENT_METHOD_LABELS[c.payment_method] ?? c.payment_method,
        c.instrument_last4 ? `${c.instrument_brand ?? ""} •••• ${c.instrument_last4}` : "—",
        c.provider_mode.toUpperCase(),
        c.status.toUpperCase(),
        formatRWF(c.amount),
        formatDate(c.paid_at || c.created_at),
      ]),
      headStyles: { fillColor: KIVU_TEAL, fontSize: 8 },
      bodyStyles: { fontSize: 7.5 },
      alternateRowStyles: { fillColor: [244, 248, 249] },
    });
  }

  addDocumentFooter(doc);
  return Buffer.from(doc.output("arraybuffer"));
}

export function buildReceiptPdf(contribution: Contribution): Buffer {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a5" });
  const width = doc.internal.pageSize.getWidth();

  doc.setFillColor(...KIVU_DARK);
  doc.rect(0, 0, width, 30, "F");
  doc.setFillColor(...GOLD);
  doc.rect(0, 30, width, 1.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("RUBAVU DISTRICT • PRIVATE SECTOR FEDERATION (PSF)", 12, 10);
  doc.setFontSize(14);
  doc.text("Official Contribution Receipt", 12, 18.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(215, 232, 236);
  doc.text(`Receipt No: ${contribution.receipt_number}`, 12, 25.5);

  if (contribution.provider_mode === "sandbox") {
    doc.setFillColor(252, 243, 217);
    doc.setDrawColor(201, 151, 26);
    doc.roundedRect(12, 36, width - 24, 10, 2, 2, "FD");
    doc.setTextColor(120, 82, 8);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("SANDBOX SIMULATION RECEIPT — NO REAL FUNDS WERE CHARGED", width / 2, 42.3, {
      align: "center",
    });
  }

  autoTable(doc, {
    startY: contribution.provider_mode === "sandbox" ? 52 : 38,
    margin: { left: 12, right: 12 },
    theme: "plain",
    styles: { fontSize: 9, cellPadding: 3 },
    columnStyles: {
      0: { fontStyle: "bold", textColor: [71, 85, 105], cellWidth: 46 },
      1: { textColor: [15, 23, 42] },
    },
    body: [
      ["Member Name", contribution.member_name ?? "Registered PSF Member"],
      ["Member Code", contribution.member_code ?? "—"],
      ["Payment Purpose", contribution.payment_purpose],
      ["Fiscal Year", contribution.fiscal_year],
      ["Amount Paid", formatRWF(contribution.amount)],
      ["Payment Method", PAYMENT_METHOD_LABELS[contribution.payment_method]],
      [
        "Instrument",
        contribution.payer_masked_phone
          ? `${contribution.instrument_brand ?? ""} (${contribution.payer_masked_phone})`
          : `${contribution.instrument_brand ?? "Card"} ending in •••• ${contribution.instrument_last4 ?? "0000"}`,
      ],
      ["Gateway Provider", contribution.provider_name],
      ["Transaction Ref", contribution.external_ref],
      ["Token Reference", contribution.payment_token ?? "—"],
      ["Status", contribution.status.toUpperCase()],
      ["Date / Time", formatDateTime(contribution.paid_at || contribution.created_at)],
    ],
  });

  const endY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 145;
  doc.setDrawColor(220, 228, 232);
  doc.line(12, endY + 8, width - 12, endY + 8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "PCI-DSS Notice: Raw card numbers, CVV codes, and Mobile Money PINs are never stored by this system.",
    width / 2,
    endY + 14,
    { align: "center", maxWidth: width - 24 }
  );

  return Buffer.from(doc.output("arraybuffer"));
}
