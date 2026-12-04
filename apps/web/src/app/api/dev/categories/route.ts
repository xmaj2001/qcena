import { createCategoryRecord } from "@/features/products/dev-mutations";
import { devGetAllCategories } from "@/features/products/dev-queries";
import { devCreateCategorySchema } from "@/features/products/schemas";
import {
  apiSuccess,
  parseJsonBody,
  revalidateDevCache,
  withDevRoute,
} from "@/lib/api/dev-route";

export const GET = withDevRoute(async () => {
  const categories = await devGetAllCategories();
  return apiSuccess(categories);
});

export const POST = withDevRoute(async (request) => {
  const input = await parseJsonBody(request, devCreateCategorySchema);
  const category = await createCategoryRecord(input);

  revalidateDevCache(["categories", "products"], ["/dev/categories"]);
  return apiSuccess(category, 201);
});
