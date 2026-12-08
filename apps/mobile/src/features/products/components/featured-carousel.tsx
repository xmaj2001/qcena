import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import type { FeaturedListItem } from "../types/catalog.types";

export function FeaturedCarousel({ data }: { data: FeaturedListItem[] }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);

  if (data.length === 0) return null;

  return (
    <View className="mt-4">
      <FlatList
        data={data}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={(e) =>
          setActiveIndex(Math.round(e.nativeEvent.contentOffset.x / width))
        }
        renderItem={({ item }) => (
          // cada página tem a largura do ecrã; px-4 cria as margens
          <View style={{ width }} className="px-4">
            <View className="h-[190px] overflow-hidden rounded-[20px] bg-neutral-300">
              <Image
                source={{ uri: item.bannerDesktop }}
                style={{ position: "absolute", width: "100%", height: "100%" }}
                contentFit="cover"
                transition={200}
              />
              {/* película escura para o texto se ler em qualquer imagem */}
              <View className="flex-1 justify-center bg-black/40 p-5">
                <Text className="text-[11px] uppercase tracking-widest text-white/80">
                  {item.product.category.name}
                </Text>
                <Text
                  numberOfLines={2}
                  className="mt-1 text-[22px] font-bold leading-7 text-white"
                >
                  {item.title}
                </Text>
                <Text
                  numberOfLines={2}
                  className="mt-1 w-[70%] text-xs text-white/90"
                >
                  {item.subtitle}
                </Text>
                <Pressable
                  onPress={() =>
                    router.push(`/shop/product/${item.product.slug}`)
                  }
                  className="mt-3 flex-row items-center self-start rounded-full bg-white px-4 py-2 active:opacity-80"
                >
                  <Text className="mr-1 text-sm font-semibold">
                    Comprar Agora
                  </Text>
                  <Ionicons name="arrow-forward" size={14} />
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />

      <View className="mt-2 flex-row justify-center gap-1.5">
        {data.map((item, index) => (
          <View
            key={item.id}
            className={`h-1.5 rounded-full ${
              index === activeIndex ? "w-4 bg-primary" : "w-1.5 bg-neutral-300"
            }`}
          />
        ))}
      </View>
    </View>
  );
}
