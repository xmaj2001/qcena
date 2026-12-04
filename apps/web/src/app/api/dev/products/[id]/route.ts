import type { NextRequest } from "next/server";
import {
  deleteProductRecord,
  updateProductRecord,
} from "@/features/products/dev-mutations";
import { devGetProductById } from "@/features/products/dev-queries";
import {
  devCreateProductSchema,
  devUpdateProductSchema,
} from "@/features/products/schemas";
import {
  apiError,
  apiSuccess,
  parseJsonBody,
  revalidateDevCache,
  withDevRoute,
} from "@/lib/api/dev-route";

interface ProductRouteContext {
  params: Promise<{ id: string }>;
}

export const GET = withDevRoute<ProductRouteContext>(
  async (request, context) => {
    const { id } = await context.params;
    const product = await devGetProductById(id);

    if (!product) {
      return apiError(request, 404, "Product not found");
    }

    return apiSuccess(product);
  },
);

async function handleUpdate(
  request: NextRequest,
  context: ProductRouteContext,
  schema: typeof devCreateProductSchema | typeof devUpdateProductSchema,
) {
  const { id } = await context.params;
  const input = await parseJsonBody(request, schema);
  const product = await updateProductRecord(id, input);

  revalidateDevCache(
    ["products", "new-products", "recommended-products"],
    ["/dev/products", "/products", `/products/${product.slug}`],
  );
  return apiSuccess(product);
}

export const PATCH = withDevRoute<ProductRouteContext>((request, context) =>
  handleUpdate(request, context, devUpdateProductSchema),
);

export const PUT = withDevRoute<ProductRouteContext>((request, context) =>
  handleUpdate(request, context, devCreateProductSchema),
);

export const DELETE = withDevRoute<ProductRouteContext>(
  async (_request, context) => {
    const { id } = await context.params;
    const deleted = await deleteProductRecord(id);

    revalidateDevCache(
      ["products", "featured"],
      ["/dev/products", "/products", `/products/${deleted.slug}`],
    );
    return apiSuccess({ deleted: true, id });
  },
);
