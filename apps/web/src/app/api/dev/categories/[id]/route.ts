import type { NextRequest } from "next/server";
import {
  deleteCategoryRecord,
  updateCategoryRecord,
} from "@/features/products/dev-mutations";
import { devGetCategoryById } from "@/features/products/dev-queries";
import {
  devCreateCategorySchema,
  devUpdateCategorySchema,
} from "@/features/products/schemas";
import {
  apiError,
  apiSuccess,
  parseJsonBody,
  revalidateDevCache,
  withDevRoute,
} from "@/lib/api/dev-route";

interface CategoryRouteContext {
  params: Promise<{ id: string }>;
}

export const GET = withDevRoute<CategoryRouteContext>(
  async (request, context) => {
    const { id } = await context.params;
    const category = await devGetCategoryById(id);

    if (!category) {
      return apiError(request, 404, "Category not found");
    }

    return apiSuccess(category);
  },
);

async function handleUpdate(
  request: NextRequest,
  context: CategoryRouteContext,
  schema: typeof devCreateCategorySchema | typeof devUpdateCategorySchema,
) {
  const { id } = await context.params;
  const input = await parseJsonBody(request, schema);
  const category = await updateCategoryRecord(id, input);

  revalidateDevCache(["categories", "products"], ["/dev/categories"]);
  return apiSuccess(category);
}

export const PATCH = withDevRoute<CategoryRouteContext>((request, context) =>
  handleUpdate(request, context, devUpdateCategorySchema),
);

export const PUT = withDevRoute<CategoryRouteContext>((request, context) =>
  handleUpdate(request, context, devCreateCategorySchema),
);

export const DELETE = withDevRoute<CategoryRouteContext>(
  async (_request, context) => {
    const { id } = await context.params;
    await deleteCategoryRecord(id);

    revalidateDevCache(["categories", "products"], ["/dev/categories"]);
    return apiSuccess({ deleted: true, id });
  },
);
