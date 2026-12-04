import { createProductRecord } from "@/features/products/dev-mutations";
import { devGetAllProducts } from "@/features/products/dev-queries";
import { devCreateProductSchema } from "@/features/products/schemas";
import {
  apiSuccess,
  parseJsonBody,
  revalidateDevCache,
  withDevRoute,
} from "@/lib/api/dev-route";

export const GET = withDevRoute(async () => {
  const products = await devGetAllProducts();
  return apiSuccess(products);
});

export const POST = withDevRoute(async (request) => {
  const input = await parseJsonBody(request, devCreateProductSchema);
  const product = await createProductRecord(input);

  revalidateDevCache(
    ["products", "new-products", "recommended-products"],
    ["/dev/products", "/products"],
  );
  return apiSuccess(product, 201);
});
