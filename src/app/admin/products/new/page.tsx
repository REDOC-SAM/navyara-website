import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { AdminBar } from "../../AdminBar";
import { ProductForm } from "../../ProductForm";

export const metadata = { title: "Add jewellery", robots: { index: false } };

export default async function NewProductPage() {
  await requireAdmin();
  return (
    <>
      <AdminBar />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <Link href="/admin" className="text-sm text-muted hover:text-ink">← All products</Link>
        <h1 className="mb-6 mt-3 font-display text-3xl font-semibold">Add jewellery</h1>
        <ProductForm />
      </main>
    </>
  );
}
