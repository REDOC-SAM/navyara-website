import { NextResponse } from "next/server";
import { getAdminStage } from "@/lib/auth";
import { catalogueRows, toCsv } from "@/lib/csv";
import { hasSupabase } from "@/lib/env";
import { listAllProducts } from "@/lib/store";

/**
 * The whole catalogue as a spreadsheet, as a backup the owner keeps. Admins with
 * two-factor only; anyone else gets a plain 404.
 */
export async function GET() {
  if (!hasSupabase() || (await getAdminStage()).stage !== "ok") {
    return new NextResponse("Not found", { status: 404 });
  }
  const products = await listAllProducts();
  const date = new Date().toISOString().slice(0, 10);

  return new NextResponse(toCsv(catalogueRows(products)), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="navyara-catalogue-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
