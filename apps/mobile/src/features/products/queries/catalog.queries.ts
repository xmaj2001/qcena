import { devApiRequest } from "@/shared/lib/api-client";
import type {
  CategoryDetail,
  CategoryItem,
  FeaturedDetail,
  FeaturedListItem,
  ProductDetail,
  ProductListItem,
} from "../types/catalog.types";

// ─── Categories ───────────────────────────────────────────────────────────────

export async function getAllCategories(): Promise<CategoryItem[]> {
  return devApiRequest<CategoryItem[]>("/categories");
}

export async function getCategoryById(id: string): Promise<CategoryDetail> {
  return devApiRequest<CategoryDetail>(`/categories/${encodeURIComponent(id)}`);
}

// ─── Products ─────────────────────────────────────────────────────────────────

export async function getAllProducts(): Promise<ProductListItem[]> {
  return devApiRequest<ProductListItem[]>("/products");
}

export async function getProductById(id: string): Promise<ProductDetail> {
  return devApiRequest<ProductDetail>(`/products/${encodeURIComponent(id)}`);
}

// ─── Featured Products ────────────────────────────────────────────────────────

export async function getAllFeatured(): Promise<FeaturedListItem[]> {
  return devApiRequest<FeaturedListItem[]>("/featured");
}

export async function getFeaturedById(id: string): Promise<FeaturedDetail> {
  return devApiRequest<FeaturedDetail>(`/featured/${encodeURIComponent(id)}`);
}
