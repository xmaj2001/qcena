import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { ProductListItem } from "../types/catalog.types";
import { ProductCard } from "./product-card";

interface ProductGridProps {
  data: ProductListItem[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  onRefresh: () => void;
  onRetry: () => void;
}

export const ProductGrid = ({
  data,
  isLoading,
  isRefreshing,
  error,
  onRefresh,
  onRetry,
}: ProductGridProps) => {
  const insets = useSafeAreaInsets();

  const errorView = error ? (
    <View className="mb-3 items-center px-4">
      <Text className="text-center text-neutral-500">{error}</Text>
      <Pressable onPress={onRetry} className="mt-2 active:opacity-50">
        <Text className="font-semibold text-primary">Tentar de novo</Text>
      </Pressable>
    </View>
  ) : null;

  return (
    <FlatList
      data={data}
      numColumns={2}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <View className="w-1/2 px-2">
          <ProductCard product={item} />
        </View>
      )}
      columnWrapperStyle={{ paddingHorizontal: 8, marginBottom: 16 }}
      contentContainerStyle={{
        paddingTop: 8,
        paddingBottom: insets.bottom + 140,
      }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshing={isRefreshing}
      onRefresh={onRefresh}
      ListHeaderComponent={
        <>
          <View className="mb-3 mt-6 flex-row items-center justify-between px-4">
            <Text className="font-poppins text-lg text-neutral-900">
              Produtos
            </Text>
            {/* <Pressable className="active:opacity-50">
              <Text className="text-sm font-medium text-neutral-500">
                Ver Todos
              </Text>
            </Pressable> */}
          </View>
          {errorView}
        </>
      }
      ListEmptyComponent={
        <>
          isLoading ? (
          <ActivityIndicator className="mt-8" />) : error ? null : (
          <Text className="px-4 text-center text-neutral-500">
            Nenhum produto encontrado.
          </Text>
          )
        </>
      }
    />
  );
};
