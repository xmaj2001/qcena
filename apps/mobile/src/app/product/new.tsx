import { useRouter } from "expo-router";

import { ProductForm } from "@/features/products";

export default function NewProductScreen() {
  const router = useRouter();

  return (
    <ProductForm
      onCancel={() => router.back()}
      onSaved={(saved) => {
        router.replace(`/shop/product/${saved.id}`);
      }}
    />
  );
}
