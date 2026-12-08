import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { ProductListItem } from "../types/catalog.types";

export const ProductCard = ({ product }: { product: ProductListItem }) => {
  const router = useRouter();
  const handlePress = () => {
    router.push(`/shop/product/${product.id}`);
  };

  return (
    <Pressable
      key={product.id}
      className="rounded-xl bg-white p-2.5 shadow-sm active:opacity-90"
      onPress={handlePress}
    >
      {/* Container da Imagem */}
      <View className="relative h-40 w-full overflow-hidden rounded-lg bg-neutral-100">
        <Image
          source={{ uri: product.images?.[0] }}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
          transition={200}
          onError={(e) =>
            console.log("Pau na imagem:", product.images?.[0], e.error)
          }
        />
      </View>

      {/* Informações do Produto */}
      <View className="mt-2.5 gap-0.5">
        <Text
          numberOfLines={1}
          className="text-[11px] font-medium text-neutral-400 uppercase"
        >
          {product.category.name}
        </Text>
        <Text
          numberOfLines={1}
          className="text-sm font-semibold text-neutral-800"
        >
          {product.name}
        </Text>

        <View className="mt-1 flex-row items-center justify-between">
          <Text className="text-base font-bold text-neutral-900">
            {product.price}
          </Text>
          <Pressable className="h-7 w-7 items-center justify-center rounded-full bg-primary active:opacity-70">
            <Ionicons name="pencil" size={16} color="#ffffff" />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
};
