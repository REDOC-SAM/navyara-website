import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { hasSupabase } from "@/lib/env";
import { listAllProducts } from "@/lib/store";
import { ProductImage } from "@/components/ProductCard";
import { AdminBar } from "./AdminBar";
import { NotConfigured } from "./NotConfigured";
import { QuickEdit } from "./QuickEdit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  if (!hasSupabase()) return <NotConfigured />;
  await requireAdmin();
  const { saved } = await searchParams;
  const products = await listAllProducts();

  return (
    <>
      <AdminBar />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {saved && (
          <p className="mb-6 rounded-[2px] bg-whatsapp/10 px-4 py-3 text-sm text-whatsapp">
            Saved. The website is updated.
          </p>
        )}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-light">Products</h1>
            <p className="text-sm text-muted">
              {products.length} total · change price or availability and press Save
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            {/* A file download, not a page: a plain link, so Next.js doesn't try to render it. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/admin/products/export"
              title="Save every product as a spreadsheet, as a backup"
              className="rounded-[2px] border border-line bg-pearl px-4 py-2 text-sm hover:bg-sand"
            >
              Download catalogue
            </a>
            <Link
              href="/admin/products/new"
              className="rounded-[2px] bg-silk-deep px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-ivory hover:bg-silk"
            >
              + Add jewellery
            </Link>
          </div>
        </div>

        {products.length === 0 ? (
          <p className="mt-16 text-center text-muted">No products yet. Add your first piece.</p>
        ) : (
          <ul className="mt-8 divide-y divide-line rounded-[4px] border border-line bg-pearl">
            {products.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-4 p-4">
                <ProductImage src={p.images[0]} alt="" className="h-16 w-14 shrink-0 rounded-[2px]" />
                <div className="min-w-0 flex-1 basis-40">
                  <Link href={`/admin/products/${p.id}`} className="font-medium hover:underline">
                    {p.name}
                  </Link>
                  <p className="text-xs text-muted">
                    {p.category}
                    {p.featured && " · Featured"}
                  </p>
                </div>
                <QuickEdit id={p.id} price={p.price} status={p.status} />
                <Link
                  href={`/admin/products/${p.id}`}
                  className="text-sm text-gold-deep hover:underline"
                >
                  Edit
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
