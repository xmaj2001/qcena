import { createFeaturedRecord } from "@/features/products/dev-mutations";
import { devGetAllFeatured } from "@/features/products/dev-queries";
import { devCreateFeaturedSchema } from "@/features/products/schemas";
import {
  apiSuccess,
  parseJsonBody,
  revalidateDevCache,
  withDevRoute,
} from "@/lib/api/dev-route";

export const GET = withDevRoute(async () => {
  const featured = await devGetAllFeatured();
  return apiSuccess(featured);
});

export const POST = withDevRoute(async (request) => {
  const input = await parseJsonBody(request, devCreateFeaturedSchema);
  const featured = await createFeaturedRecord(input);

  revalidateDevCache(["featured", "products"], ["/dev/featured", ""]);
  return apiSuccess(featured, 201);
});
