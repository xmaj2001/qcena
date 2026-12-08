import { useLocalSearchParams, useRouter } from "expo-router";

import { FeaturedForm } from "@/features/products";

export default function EditFeaturedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  return (
    <FeaturedForm
      featuredId={id}
      onCancel={() => router.back()}
      onSaved={() => {
        router.back();
      }}
    />
  );
}
