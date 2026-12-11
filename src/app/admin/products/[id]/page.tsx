import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getProduct } from "@/lib/store";
import { AdminBar } from "../../AdminBar";
import { ProductForm } from "../../ProductForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit jewellery", robots: { index: false } };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const product = await getProduct((await params).id);
  if (!product) notFound();
  return (
    <>
      <AdminBar />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <Link href="/admin" className="text-sm text-muted hover:text-ink">← All products</Link>
        <h1 className="mb-6 mt-3 font-display text-3xl font-semibold">Edit {product.name}</h1>
        <ProductForm key={product.id} product={product} />
      </main>
    </>
  );
}
