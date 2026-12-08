import { useRouter } from "expo-router";

import { FeaturedForm } from "@/features/products";

export default function NewFeaturedScreen() {
  const router = useRouter();

  return (
    <FeaturedForm
      onCancel={() => router.back()}
      onSaved={() => {
        router.back();
      }}
    />
  );
}
