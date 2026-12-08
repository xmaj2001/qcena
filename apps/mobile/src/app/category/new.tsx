import { useRouter } from "expo-router";

import { CategoryForm } from "@/features/products";

export default function NewCategoryScreen() {
  const router = useRouter();

  return (
    <CategoryForm
      onCancel={() => router.back()}
      onSaved={() => {
        router.back();
      }}
    />
  );
}
