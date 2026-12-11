export type ProductStatus = "available" | "sold_out" | "hidden";

export type Product = {
  id: string;
  name: string;
  category: string;
  /** Price in whole rupees. */
  price: number;
  /** Optional original price, shown struck through when higher than price. */
  compare_at_price: number | null;
  description: string;
  images: string[];
  status: ProductStatus;
  featured: boolean;
  created_at: string;
};

export type ProductInput = Omit<Product, "id" | "created_at">;
