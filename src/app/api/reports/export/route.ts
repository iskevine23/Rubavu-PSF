import { NextResponse } from "next/server";
import { actorHasPerm, getCurrentActor } from "@/lib/auth/session";
import {
  getDashboardSummary,
  listActionPlans,
  listContributions,
  listImihigo,
  listLinkages,
  listMembers,
  listPartners,
  logAudit,
} from "@/lib/data/repository";
import { buildExcelReport, type ReportType } from "@/lib/reports/excel";
import { buildPdfReport } from "@/lib/reports/pdf";

const VALID_TYPES = new Set<ReportType>([
  "overview",
  "partners",
  "linkage",
  "members",
  "contributions",
]);

export async function GET(req: Request) {
  const actor = await getCurrentActor();
  if (!actor.authenticated) {
    return NextResponse.json({ error: "Please sign in to export reports." }, { status: 401 });
  }
  if (!actorHasPerm(actor, "can_export_reports")) {
    return NextResponse.json(
      { error: "Report export permission is required (Admin or Superadmin)." },
      { status: 403 }
    );
  }

  const url = new URL(req.url);
  const typeParam = (url.searchParams.get("type") || "overview") as ReportType;
  const format = url.searchParams.get("format") === "pdf" ? "pdf" : "xlsx";

  if (!VALID_TYPES.has(typeParam)) {
    return NextResponse.json({ error: "Invalid report type." }, { status: 400 });
  }

  try {
    const [summary, partners, actionPlans, imihigo, linkages, members, contributions] =
      await Promise.all([
        getDashboardSummary(actor),
        listPartners(actor),
        listActionPlans(actor),
        listImihigo(actor),
        listLinkages(actor),
        listMembers(actor),
        listContributions(actor),
      ]);

    const payload = { summary, partners, actionPlans, imihigo, linkages, members, contributions };
    await logAudit(
      actor,
      "REPORT_EXPORTED",
      "report",
      `${typeParam}.${format}`,
      `Exported ${typeParam.toUpperCase()} report in ${format.toUpperCase()} format.`
    );

    const dateTag = new Date().toISOString().slice(0, 10);
    if (format === "xlsx") {
      const buf = await buildExcelReport(typeParam, payload);
      return new NextResponse(new Uint8Array(buf), {
        status: 200,
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": `attachment; filename="rubavu-jadf-psf-${typeParam}-${dateTag}.xlsx"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const pdfBuf = buildPdfReport(typeParam, payload);
    return new NextResponse(new Uint8Array(pdfBuf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="rubavu-jadf-psf-${typeParam}-${dateTag}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Report generation failed." },
      { status: 500 }
    );
  }
}
