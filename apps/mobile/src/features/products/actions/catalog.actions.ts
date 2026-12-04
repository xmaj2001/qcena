import { devApiRequest } from "@/shared/lib/api-client";
import {
  validateCategoryInput,
  validateFeaturedInput,
  validateProductInput,
} from "../schemas/catalog.schemas";
import type {
  CategoryDetail,
  CategoryInput,
  DeleteRecordResponse,
  FeaturedDetail,
  FeaturedInput,
  ProductDetail,
  ProductInput,
} from "../types/catalog.types";

// ─── Categories ───────────────────────────────────────────────────────────────

export async function createCategoryAction(
  input: CategoryInput,
): Promise<CategoryDetail> {
  const parsed = validateCategoryInput(input);
  if (!parsed.success) {
    throw new Error(parsed.error);
  }

  return devApiRequest<CategoryDetail>("/categories", {
    method: "POST",
    body: JSON.stringify(parsed.data),
  });
}

export async function updateCategoryAction(
  id: string,
  input: CategoryInput,
): Promise<CategoryDetail> {
  const parsed = validateCategoryInput(input);
  if (!parsed.success) {
    throw new Error(parsed.error);
  }

  return devApiRequest<CategoryDetail>(`/categories/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(parsed.data),
  });
}

export async function deleteCategoryAction(
  id: string,
): Promise<DeleteRecordResponse> {
  return devApiRequest<DeleteRecordResponse>(
    `/categories/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}

// ─── Products ─────────────────────────────────────────────────────────────────

export async function createProductAction(
  input: ProductInput,
): Promise<ProductDetail> {
  const parsed = validateProductInput(input);
  if (!parsed.success) {
    throw new Error(parsed.error);
  }

  return devApiRequest<ProductDetail>("/products", {
    method: "POST",
    body: JSON.stringify(parsed.data),
  });
}

export async function updateProductAction(
  id: string,
  input: ProductInput,
): Promise<ProductDetail> {
  const parsed = validateProductInput(input);
  if (!parsed.success) {
    throw new Error(parsed.error);
  }

  return devApiRequest<ProductDetail>(`/products/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(parsed.data),
  });
}

export async function deleteProductAction(
  id: string,
): Promise<DeleteRecordResponse> {
  return devApiRequest<DeleteRecordResponse>(
    `/products/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}

// ─── Featured Products ────────────────────────────────────────────────────────

export async function createFeaturedAction(
  input: FeaturedInput,
): Promise<FeaturedDetail> {
  const parsed = validateFeaturedInput(input);
  if (!parsed.success) {
    throw new Error(parsed.error);
  }

  return devApiRequest<FeaturedDetail>("/featured", {
    method: "POST",
    body: JSON.stringify(parsed.data),
  });
}

export async function updateFeaturedAction(
  id: string,
  input: FeaturedInput,
): Promise<FeaturedDetail> {
  const parsed = validateFeaturedInput(input);
  if (!parsed.success) {
    throw new Error(parsed.error);
  }

  return devApiRequest<FeaturedDetail>(`/featured/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(parsed.data),
  });
}

export async function deleteFeaturedAction(
  id: string,
): Promise<DeleteRecordResponse> {
  return devApiRequest<DeleteRecordResponse>(
    `/featured/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}
