import { z } from "zod";

export const productsPageParamsSchema = z.object({
  cursor: z.string().optional(),
  cursorPublishedAt: z.string().optional(),
  limit: z.string().optional(),
  categoryId: z.string().optional(),
  storeId: z.string().optional(),
});

export type ProductsPageParams = z.infer<typeof productsPageParamsSchema>;
export type ProductFilters = Omit<
  ProductsPageParams,
  "cursor" | "cursorPublishedAt"
>;

// ─── Dev Catalog API Schemas ──────────────────────────────────────────────────

const nonEmptyTrimmedString = z.string().trim().min(1);

const nullableTrimmedString = z
  .string()
  .nullable()
  .optional()
  .transform((val) => {
    const trimmed = val?.trim();
    return trimmed ? trimmed : null;
  });

const imagesInputSchema = z
  .union([z.array(z.string()), z.string()])
  .transform((val) =>
    (Array.isArray(val) ? val : val.split(","))
      .map((item) => item.trim())
      .filter(Boolean),
  );

export const devProductSpecSchema = z.object({
  label: z.string().trim(),
  value: z.string().trim().default(""),
});

export const devCreateCategorySchema = z.object({
  name: nonEmptyTrimmedString,
  slug: nonEmptyTrimmedString,
  description: nullableTrimmedString,
});

export const devUpdateCategorySchema = devCreateCategorySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const devCreateProductSchema = z.object({
  slug: nonEmptyTrimmedString,
  name: nonEmptyTrimmedString,
  description: nonEmptyTrimmedString,
  price: nonEmptyTrimmedString,
  categoryId: nonEmptyTrimmedString,
  stock: z.coerce.number().int().min(0).default(0),
  rating: z.coerce.number().min(0).default(0),
  reviewsCount: z.coerce.number().int().min(0).default(0),
  images: imagesInputSchema.default([]),
  specs: z
    .array(devProductSpecSchema)
    .default([])
    .transform((specs) => specs.filter((spec) => spec.label.length > 0)),
});

export const devUpdateProductSchema = devCreateProductSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const devCreateFeaturedSchema = z.object({
  productId: nonEmptyTrimmedString,
  title: nonEmptyTrimmedString,
  subtitle: nonEmptyTrimmedString,
  description: nonEmptyTrimmedString,
  textColor: z.enum(["light", "dark"]).default("light"),
  aspectRatio: z
    .union([z.coerce.number().positive(), z.null()])
    .optional()
    .transform((val) => val ?? null),
  bannerDesktop: nonEmptyTrimmedString,
  bannerMobile: nonEmptyTrimmedString,
});

export const devUpdateFeaturedSchema = devCreateFeaturedSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export type DevCreateCategoryInput = z.infer<typeof devCreateCategorySchema>;
export type DevUpdateCategoryInput = z.infer<typeof devUpdateCategorySchema>;
export type DevCreateProductInput = z.infer<typeof devCreateProductSchema>;
export type DevUpdateProductInput = z.infer<typeof devUpdateProductSchema>;
export type DevCreateFeaturedInput = z.infer<typeof devCreateFeaturedSchema>;
export type DevUpdateFeaturedInput = z.infer<typeof devUpdateFeaturedSchema>;
