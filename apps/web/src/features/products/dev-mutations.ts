import "server-only";

import { prisma } from "@/lib/prisma";
import type {
  DevCreateCategoryInput,
  DevCreateFeaturedInput,
  DevCreateProductInput,
  DevUpdateCategoryInput,
  DevUpdateFeaturedInput,
  DevUpdateProductInput,
} from "./schemas";

// ─── Categories ───────────────────────────────────────────────────────────────

export async function createCategoryRecord(data: DevCreateCategoryInput) {
  return prisma.category.create({
    data: {
      name: data.name,
      slug: data.slug,
      description: data.description ?? null,
    },
  });
}

export async function updateCategoryRecord(
  id: string,
  data: DevUpdateCategoryInput,
) {
  return prisma.category.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.slug !== undefined && { slug: data.slug }),
      ...(data.description !== undefined && {
        description: data.description ?? null,
      }),
    },
  });
}

export async function deleteCategoryRecord(id: string) {
  return prisma.category.delete({
    where: { id },
  });
}

// ─── Products ─────────────────────────────────────────────────────────────────

const productDetailSelect = {
  id: true,
  slug: true,
  name: true,
  description: true,
  price: true,
  rating: true,
  reviewsCount: true,
  stock: true,
  images: true,
  categoryId: true,
  createdAt: true,
  updatedAt: true,
  specs: { select: { id: true, label: true, value: true } },
} as const;

export async function createProductRecord(data: DevCreateProductInput) {
  return prisma.product.create({
    data: {
      slug: data.slug,
      name: data.name,
      description: data.description,
      price: data.price,
      categoryId: data.categoryId,
      stock: data.stock,
      rating: data.rating,
      reviewsCount: data.reviewsCount,
      images: data.images,
      specs: {
        createMany: {
          data: data.specs,
        },
      },
    },
    select: productDetailSelect,
  });
}

export async function updateProductRecord(
  id: string,
  data: DevUpdateProductInput,
) {
  return prisma.product.update({
    where: { id },
    data: {
      ...(data.slug !== undefined && { slug: data.slug }),
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.price !== undefined && { price: data.price }),
      ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
      ...(data.stock !== undefined && { stock: data.stock }),
      ...(data.rating !== undefined && { rating: data.rating }),
      ...(data.reviewsCount !== undefined && {
        reviewsCount: data.reviewsCount,
      }),
      ...(data.images !== undefined && { images: data.images }),
      ...(data.specs !== undefined && {
        specs: {
          deleteMany: {},
          createMany: { data: data.specs },
        },
      }),
    },
    select: productDetailSelect,
  });
}

export async function deleteProductRecord(id: string) {
  return prisma.product.delete({
    where: { id },
  });
}

// ─── Featured Products ────────────────────────────────────────────────────────

export async function createFeaturedRecord(data: DevCreateFeaturedInput) {
  return prisma.featuredProduct.create({
    data: {
      productId: data.productId,
      title: data.title,
      subtitle: data.subtitle,
      description: data.description,
      textColor: data.textColor,
      aspectRatio: data.aspectRatio ?? null,
      bannerDesktop: data.bannerDesktop,
      bannerMobile: data.bannerMobile,
    },
  });
}

export async function updateFeaturedRecord(
  id: string,
  data: DevUpdateFeaturedInput,
) {
  return prisma.featuredProduct.update({
    where: { id },
    data: {
      ...(data.productId !== undefined && { productId: data.productId }),
      ...(data.title !== undefined && { title: data.title }),
      ...(data.subtitle !== undefined && { subtitle: data.subtitle }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.textColor !== undefined && { textColor: data.textColor }),
      ...(data.aspectRatio !== undefined && {
        aspectRatio: data.aspectRatio ?? null,
      }),
      ...(data.bannerDesktop !== undefined && {
        bannerDesktop: data.bannerDesktop,
      }),
      ...(data.bannerMobile !== undefined && {
        bannerMobile: data.bannerMobile,
      }),
    },
  });
}

export async function deleteFeaturedRecord(id: string) {
  return prisma.featuredProduct.delete({
    where: { id },
  });
}
