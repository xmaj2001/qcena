import type { NextRequest } from "next/server";
import {
  deleteFeaturedRecord,
  updateFeaturedRecord,
} from "@/features/products/dev-mutations";
import { devGetFeaturedById } from "@/features/products/dev-queries";
import {
  devCreateFeaturedSchema,
  devUpdateFeaturedSchema,
} from "@/features/products/schemas";
import {
  apiError,
  apiSuccess,
  parseJsonBody,
  revalidateDevCache,
  withDevRoute,
} from "@/lib/api/dev-route";

interface FeaturedRouteContext {
  params: Promise<{ id: string }>;
}

export const GET = withDevRoute<FeaturedRouteContext>(
  async (request, context) => {
    const { id } = await context.params;
    const featured = await devGetFeaturedById(id);

    if (!featured) {
      return apiError(request, 404, "Featured product not found");
    }

    return apiSuccess(featured);
  },
);

async function handleUpdate(
  request: NextRequest,
  context: FeaturedRouteContext,
  schema: typeof devCreateFeaturedSchema | typeof devUpdateFeaturedSchema,
) {
  const { id } = await context.params;
  const input = await parseJsonBody(request, schema);
  const featured = await updateFeaturedRecord(id, input);

  revalidateDevCache(["featured", "products"], ["/dev/featured", ""]);
  return apiSuccess(featured);
}

export const PATCH = withDevRoute<FeaturedRouteContext>((request, context) =>
  handleUpdate(request, context, devUpdateFeaturedSchema),
);

export const PUT = withDevRoute<FeaturedRouteContext>((request, context) =>
  handleUpdate(request, context, devCreateFeaturedSchema),
);

export const DELETE = withDevRoute<FeaturedRouteContext>(
  async (_request, context) => {
    const { id } = await context.params;
    await deleteFeaturedRecord(id);

    revalidateDevCache(["featured", "products"], ["/dev/featured", ""]);
    return apiSuccess({ deleted: true, id });
  },
);
