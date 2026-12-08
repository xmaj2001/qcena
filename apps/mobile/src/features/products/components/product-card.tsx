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
  const handleEditPress = () => {
    router.push(`/product/${product.id}/edit`);
  };

  return (
    <Pressable
      key={product.id}
      className="rounded-xl border border-border/60 bg-card p-2.5 shadow-sm active:opacity-90"
      onPress={handlePress}
    >
      {/* Container da Imagem */}
      <View className="relative h-40 w-full overflow-hidden rounded-lg bg-muted">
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
          className="font-sans text-[11px] uppercase text-muted-foreground"
        >
          {product.category.name}
        </Text>
        <Text
          numberOfLines={1}
          className="font-sans-semibold text-sm text-card-foreground"
        >
          {product.name}
        </Text>

        <View className="mt-1 flex-row items-center justify-between">
          <Text className="font-sans-bold text-base text-card-foreground">
            {product.price}
          </Text>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              handleEditPress();
            }}
            accessibilityRole="button"
            accessibilityLabel={`Editar ${product.name}`}
            hitSlop={8}
            className="h-7 w-7 items-center justify-center rounded-full bg-primary active:opacity-70"
          >
            <Ionicons name="pencil" size={14} color="#ffffff" />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
};
