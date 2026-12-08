import { useLocalSearchParams, useRouter } from "expo-router";

import { CategoryForm } from "@/features/products";

export default function EditCategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  return (
    <CategoryForm
      categoryId={id}
      onCancel={() => router.back()}
      onSaved={() => {
        router.back();
      }}
    />
  );
}
