import { useLocalSearchParams, useRouter } from "expo-router";

import { ProductForm } from "@/features/products";

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  return (
    <ProductForm
      productId={id}
      onCancel={() => router.back()}
      onSaved={() => {
        router.back();
      }}
    />
  );
}
