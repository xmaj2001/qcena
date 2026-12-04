"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  createCategoryRecord,
  createFeaturedRecord,
  createProductRecord,
  deleteCategoryRecord,
  deleteFeaturedRecord,
  deleteProductRecord,
  updateCategoryRecord,
  updateFeaturedRecord,
  updateProductRecord,
} from "./dev-mutations";

function getLang(formData: FormData, fallback = "pt"): string {
  const lang = formData.get("lang") as string | null;
  return lang?.trim() || fallback;
}

function parseProductFormData(formData: FormData) {
  const rawImages = (formData.get("images") as string) || "";
  const images = rawImages
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const specsLabels = formData.getAll("specs_label") as string[];
  const specsValues = formData.getAll("specs_value") as string[];
  const specs = specsLabels
    .map((label, i) => ({
      label: label.trim(),
      value: (specsValues[i] ?? "").trim(),
    }))
    .filter((s) => s.label);

  return {
    slug: (formData.get("slug") as string).trim(),
    name: (formData.get("name") as string).trim(),
    description: (formData.get("description") as string).trim(),
    price: (formData.get("price") as string).trim(),
    categoryId: (formData.get("categoryId") as string).trim(),
    stock: parseInt(formData.get("stock") as string, 10) || 0,
    rating: parseFloat(formData.get("rating") as string) || 0,
    reviewsCount: parseInt(formData.get("reviewsCount") as string, 10) || 0,
    images,
    specs,
  };
}

function parseFeaturedFormData(formData: FormData) {
  const aspectRatioRaw = formData.get("aspectRatio") as string;
  const textColorRaw = (formData.get("textColor") as string).trim();

  return {
    productId: (formData.get("productId") as string).trim(),
    title: (formData.get("title") as string).trim(),
    subtitle: (formData.get("subtitle") as string).trim(),
    description: (formData.get("description") as string).trim(),
    textColor: (textColorRaw === "dark" ? "dark" : "light") as "light" | "dark",
    aspectRatio: aspectRatioRaw ? parseFloat(aspectRatioRaw) : null,
    bannerDesktop: (formData.get("bannerDesktop") as string).trim(),
    bannerMobile: (formData.get("bannerMobile") as string).trim(),
  };
}

// ─── CATEGORIES ───────────────────────────────────────────────────────────────

export async function devCreateCategory(formData: FormData): Promise<void> {
  const lang = getLang(formData);
  const name = (formData.get("name") as string).trim();
  const slug = (formData.get("slug") as string).trim();
  const description =
    (formData.get("description") as string | null)?.trim() || null;

  await createCategoryRecord({ name, slug, description });

  updateTag("categories");
  updateTag("products");
  revalidatePath(`/${lang}/dev/categories`);
  redirect(`/${lang}/dev/categories`);
}

export async function devUpdateCategory(
  id: string,
  formData: FormData,
): Promise<void> {
  const lang = getLang(formData);
  const name = (formData.get("name") as string).trim();
  const slug = (formData.get("slug") as string).trim();
  const description =
    (formData.get("description") as string | null)?.trim() || null;

  await updateCategoryRecord(id, { name, slug, description });

  updateTag("categories");
  updateTag("products");
  revalidatePath(`/${lang}/dev/categories`);
  redirect(`/${lang}/dev/categories`);
}

export async function devDeleteCategory(
  id: string,
  lang = "pt",
): Promise<void> {
  await deleteCategoryRecord(id);

  updateTag("categories");
  updateTag("products");
  revalidatePath(`/${lang}/dev/categories`);
  redirect(`/${lang}/dev/categories`);
}

// ─── PRODUCTS ─────────────────────────────────────────────────────────────────

export async function devCreateProduct(formData: FormData): Promise<void> {
  const lang = getLang(formData);
  await createProductRecord(parseProductFormData(formData));

  updateTag("products");
  updateTag("new-products");
  updateTag("recommended-products");
  revalidatePath(`/${lang}/dev/products`);
  revalidatePath(`/${lang}/products`);
  redirect(`/${lang}/dev/products`);
}

export async function devUpdateProduct(
  id: string,
  formData: FormData,
): Promise<void> {
  const lang = getLang(formData);
  const data = parseProductFormData(formData);
  await updateProductRecord(id, data);

  updateTag("products");
  updateTag("new-products");
  updateTag("recommended-products");
  revalidatePath(`/${lang}/dev/products`);
  revalidatePath(`/${lang}/products`);
  revalidatePath(`/${lang}/products/${data.slug}`);
  redirect(`/${lang}/dev/products`);
}

export async function devDeleteProduct(id: string, lang = "pt"): Promise<void> {
  await deleteProductRecord(id);

  updateTag("products");
  updateTag("featured");
  revalidatePath(`/${lang}/dev/products`);
  revalidatePath(`/${lang}/products`);
  redirect(`/${lang}/dev/products`);
}

// ─── FEATURED PRODUCTS ────────────────────────────────────────────────────────

export async function devCreateFeatured(formData: FormData): Promise<void> {
  const lang = getLang(formData);
  await createFeaturedRecord(parseFeaturedFormData(formData));

  updateTag("featured");
  updateTag("products");
  revalidatePath(`/${lang}/dev/featured`);
  revalidatePath(`/${lang}`);
  redirect(`/${lang}/dev/featured`);
}

export async function devUpdateFeatured(
  id: string,
  formData: FormData,
): Promise<void> {
  const lang = getLang(formData);
  await updateFeaturedRecord(id, parseFeaturedFormData(formData));

  updateTag("featured");
  updateTag("products");
  revalidatePath(`/${lang}/dev/featured`);
  revalidatePath(`/${lang}`);
  redirect(`/${lang}/dev/featured`);
}

export async function devDeleteFeatured(
  id: string,
  lang = "pt",
): Promise<void> {
  await deleteFeaturedRecord(id);

  updateTag("featured");
  updateTag("products");
  revalidatePath(`/${lang}/dev/featured`);
  revalidatePath(`/${lang}`);
  redirect(`/${lang}/dev/featured`);
}
