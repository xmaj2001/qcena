import { useFeaturedList, useProductsList } from "@/features/products";
import { FeaturedCarousel } from "@/features/products/components/featured-carousel";
import { ProductGrid } from "@/features/products/components/product-grid";
import TopBar from "@/shared/components/top-bar";
import { Ionicons } from "@expo/vector-icons";
import { TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const products = useProductsList();
  const featured = useFeaturedList();

  function refresh(silent: boolean) {
    void products.reload(silent);
    void featured.reload(silent);
  }

  return (
    <View className="flex-1" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <TopBar />

      {/* Pesquisa */}
      <View className="mx-4 mt-4 h-11 flex-row items-center rounded-2xl bg-neutral-200/70 px-3">
        <Ionicons name="search-outline" size={18} color="#9ca3af" />
        <TextInput
          placeholder="Search for sneakers, brands..."
          placeholderTextColor="#9ca3af"
          className="ml-2 flex-1 text-sm"
        />
        <Ionicons name="scan-outline" size={18} color="#9ca3af" />
      </View>

      {/* FeaturedCarousel */}
      <FeaturedCarousel data={featured.data} />

      {/* Categorias */}
      {/* <CategoriesSession /> */}
      <View className="my-2" />
      {/* Products */}
      <ProductGrid
        data={products.data}
        isLoading={products.isLoading}
        isRefreshing={products.isRefreshing || featured.isRefreshing}
        error={products.error ?? featured.error}
        onRefresh={() => refresh(true)}
        onRetry={() => refresh(false)}
      />
    </View>
  );
}
