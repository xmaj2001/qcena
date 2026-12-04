import type {
  CategoryInput,
  FeaturedInput,
  ProductInput,
  ProductSpecInput,
} from "../types/catalog.types";

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors: Record<string, string> };

export function slugifyText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function validateCategoryInput(raw: {
  name: string;
  slug: string;
  description?: string | null;
}): ValidationResult<CategoryInput> {
  const fieldErrors: Record<string, string> = {};
  const name = raw.name.trim();
  const slug = raw.slug.trim();
  const description = raw.description?.trim() || null;

  if (!name) {
    fieldErrors.name = "O nome da categoria é obrigatório.";
  }
  if (!slug) {
    fieldErrors.slug = "O slug é obrigatório.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    const firstError = Object.values(fieldErrors)[0];
    return { success: false, error: firstError, fieldErrors };
  }

  return {
    success: true,
    data: { name, slug, description },
  };
}

export function validateProductInput(raw: {
  slug: string;
  name: string;
  description: string;
  price: string;
  categoryId: string;
  stock: string | number;
  rating: string | number;
  reviewsCount: string | number;
  images: string | string[];
  specs: ProductSpecInput[];
}): ValidationResult<ProductInput> {
  const fieldErrors: Record<string, string> = {};

  const slug = raw.slug.trim();
  const name = raw.name.trim();
  const description = raw.description.trim();
  const price = raw.price.trim();
  const categoryId = raw.categoryId.trim();

  if (!name) fieldErrors.name = "O nome do produto é obrigatório.";
  if (!slug) fieldErrors.slug = "O slug é obrigatório.";
  if (!description) fieldErrors.description = "A descrição é obrigatória.";
  if (!price) fieldErrors.price = "O preço é obrigatório.";
  if (!categoryId) fieldErrors.categoryId = "Seleciona uma categoria.";

  const stockNum = Number(raw.stock);
  const stock = Number.isFinite(stockNum) && stockNum >= 0 ? Math.floor(stockNum) : 0;

  const ratingNum = Number(raw.rating);
  const rating = Number.isFinite(ratingNum) && ratingNum >= 0 ? ratingNum : 0;

  const reviewsNum = Number(raw.reviewsCount);
  const reviewsCount =
    Number.isFinite(reviewsNum) && reviewsNum >= 0 ? Math.floor(reviewsNum) : 0;

  const images = (Array.isArray(raw.images) ? raw.images : raw.images.split(","))
    .map((item) => item.trim())
    .filter(Boolean);

  const specs = raw.specs
    .map((spec) => ({
      label: spec.label.trim(),
      value: spec.value.trim(),
    }))
    .filter((spec) => spec.label.length > 0);

  if (Object.keys(fieldErrors).length > 0) {
    const firstError = Object.values(fieldErrors)[0];
    return { success: false, error: firstError, fieldErrors };
  }

  return {
    success: true,
    data: {
      slug,
      name,
      description,
      price,
      categoryId,
      stock,
      rating,
      reviewsCount,
      images,
      specs,
    },
  };
}

export function validateFeaturedInput(raw: {
  productId: string;
  title: string;
  subtitle: string;
  description: string;
  textColor: string;
  aspectRatio?: string | number | null;
  bannerDesktop: string;
  bannerMobile: string;
}): ValidationResult<FeaturedInput> {
  const fieldErrors: Record<string, string> = {};

  const productId = raw.productId.trim();
  const title = raw.title.trim();
  const subtitle = raw.subtitle.trim();
  const description = raw.description.trim();
  const bannerDesktop = raw.bannerDesktop.trim();
  const bannerMobile = raw.bannerMobile.trim();
  const textColor = raw.textColor === "dark" ? "dark" : "light";

  let aspectRatio: number | null = null;
  if (
    raw.aspectRatio !== undefined &&
    raw.aspectRatio !== null &&
    String(raw.aspectRatio).trim() !== ""
  ) {
    const parsed = Number(raw.aspectRatio);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      fieldErrors.aspectRatio = "Aspect ratio deve ser um número positivo.";
    } else {
      aspectRatio = parsed;
    }
  }

  if (!productId) fieldErrors.productId = "Seleciona um produto vinculado.";
  if (!title) fieldErrors.title = "O título do banner é obrigatório.";
  if (!subtitle) fieldErrors.subtitle = "O subtítulo é obrigatório.";
  if (!description) fieldErrors.description = "A descrição é obrigatória.";
  if (!bannerDesktop) {
    fieldErrors.bannerDesktop = "A URL do banner desktop é obrigatória.";
  }
  if (!bannerMobile) {
    fieldErrors.bannerMobile = "A URL do banner mobile é obrigatória.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    const firstError = Object.values(fieldErrors)[0];
    return { success: false, error: firstError, fieldErrors };
  }

  return {
    success: true,
    data: {
      productId,
      title,
      subtitle,
      description,
      textColor,
      aspectRatio,
      bannerDesktop,
      bannerMobile,
    },
  };
}
