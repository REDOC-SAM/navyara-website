import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { listProducts, usingSupabase } from "@/lib/store";
import { ProductImage } from "@/components/ProductCard";
import { AdminBar } from "./AdminBar";
import { QuickEdit } from "./QuickEdit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const { saved } = await searchParams;
  const products = await listProducts({ includeHidden: true });

  return (
    <>
      <AdminBar />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {!usingSupabase() && (
          <p className="mb-6 rounded-lg border border-gold/50 bg-gold/10 px-4 py-3 text-sm">
            Local mode: products are saved in <code>data/products.json</code>. Connect Supabase before
            putting the site online.
          </p>
        )}
        {saved && (
          <p className="mb-6 rounded-lg bg-whatsapp/10 px-4 py-3 text-sm text-whatsapp">
            Saved. The website is updated.
          </p>
        )}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold">Products</h1>
            <p className="text-sm text-muted">
              {products.length} total · change price or availability and press Save
            </p>
          </div>
          <Link
            href="/admin/products/new"
            className="shrink-0 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream"
          >
            + Add jewellery
          </Link>
        </div>

        {products.length === 0 ? (
          <p className="mt-16 text-center text-muted">No products yet. Add your first piece.</p>
        ) : (
          <ul className="mt-8 divide-y divide-line rounded-2xl border border-line bg-white">
            {products.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-4 p-4">
                <ProductImage src={p.images[0]} alt="" className="h-16 w-14 shrink-0 rounded-lg" />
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
