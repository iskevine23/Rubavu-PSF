import { NextResponse } from "next/server";
import { getCurrentActor } from "@/lib/auth/session";
import { getContributionById } from "@/lib/data/repository";
import { buildReceiptPdf } from "@/lib/reports/pdf";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getCurrentActor();
  if (!actor.authenticated) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const { id } = await context.params;
  const contrib = await getContributionById(actor, id);
  if (!contrib) {
    return NextResponse.json({ error: "Receipt not found or access denied." }, { status: 404 });
  }
  const pdfBuffer = buildReceiptPdf(contrib);
  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="receipt-${contrib.receipt_number}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
