import { NextResponse, type NextRequest } from "next/server";
import { getAdminStage } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { hasSupabase } from "@/lib/env";
import { loadSummary, parseRange } from "../data";

/** Product stats as CSV, for spreadsheets and reports. Admins only. */
export async function GET(request: NextRequest) {
  if (!hasSupabase() || (await getAdminStage()).stage !== "ok") {
    return new NextResponse("Not found", { status: 404 });
  }
  const days = parseRange(request.nextUrl.searchParams.get("days") ?? undefined);
  const { summary } = await loadSummary(days);

  const rows = [
    ["Product", "Category", "Status", "Views", "Unique viewers", "Avg view (s)", "Order clicks", "Order rate %"],
    ...summary.products.map((p) => [
      p.name,
      p.category,
      p.status,
      p.views,
      p.uniqueViewers,
      Math.round(p.avgViewMs / 1000),
      p.orderStarts,
      Math.round(p.orderRate * 1000) / 10,
    ]),
  ];
  const date = new Date().toISOString().slice(0, 10);

  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="navyara-products-${days}d-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
