import { Ionicons } from "@expo/vector-icons";
import { Image, ImageBackground } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useCategoriesList, useProductDetail } from "@/features/products";

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const {
    data: product,
    isLoading,
    isRefreshing,
    error,
    reload,
  } = useProductDetail(id);
  const { data: categories } = useCategoriesList();

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);

  const isFirstFocus = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      void reload(true);
    }, [reload]),
  );

  useEffect(() => {
    setSelectedImage(0);
    setQuantity(1);
  }, [id]);

  const categoryName = useMemo(() => {
    if (!product) return null;
    return (
      categories.find((cat) => cat.id === product.categoryId)?.name ?? null
    );
  }, [categories, product]);

  const images = product?.images ?? [];
  const activeImage = images[selectedImage] ?? images[0];
  const inStock = (product?.stock ?? 0) > 0;
  const maxQuantity = product && product.stock > 0 ? product.stock : 99;

  if (isLoading && !product) {
    return (
      <View
        className="flex-1 bg-background"
        style={{ paddingTop: insets.top }}
      >
        <View className="px-4 py-3">
          <Pressable
            onPress={() => router.back()}
            accessibilityLabel="Voltar"
            className="h-10 w-10 items-center justify-center rounded-full border border-border bg-card active:opacity-80"
          >
            <Ionicons name="arrow-back" size={20} color="#F97015" />
          </Pressable>
        </View>
        <View className="flex-1 items-center justify-center gap-3 px-6">
          <ActivityIndicator size="large" color="#F97015" />
          <Text className="font-sans text-xs text-muted-foreground">
            A carregar detalhes do produto...
          </Text>
        </View>
      </View>
    );
  }

  if (error || !product) {
    return (
      <View
        className="flex-1 bg-background"
        style={{ paddingTop: insets.top }}
      >
        <View className="px-4 py-3">
          <Pressable
            onPress={() => router.back()}
            accessibilityLabel="Voltar"
            className="h-10 w-10 items-center justify-center rounded-full border border-border bg-card active:opacity-80"
          >
            <Ionicons name="arrow-back" size={20} color="#F97015" />
          </Pressable>
        </View>
        <View className="flex-1 items-center justify-center px-6">
          <View className="w-full max-w-md items-center gap-3 rounded-3xl border border-border bg-card p-6">
            <Ionicons name="alert-circle-outline" size={32} color="#E5483F" />
            <Text className="text-center font-sans-semibold text-sm text-foreground">
              {error ?? "Produto não encontrado."}
            </Text>
            <Pressable
              onPress={() => void reload(false)}
              className="mt-1 rounded-2xl bg-primary px-5 py-3 active:opacity-85"
            >
              <Text className="font-sans-bold text-xs text-primary-foreground">
                Tentar novamente
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void reload(true)}
            tintColor="#F97015"
            colors={["#F97015"]}
          />
        }
      >
        {/* Galeria Superior */}
        {activeImage ? (
          <ImageBackground
            source={{ uri: activeImage }}
            contentFit="cover"
            imageStyle={{ borderRadius: 24 }}
            className="relative mx-4 mt-2 h-[380px] overflow-hidden rounded-3xl bg-muted p-4"
          >
            <LinearGradient
              colors={[
                "rgba(0, 0, 0, 0.35)",
                "rgba(0, 0, 0, 0.12)",
                "transparent",
              ]}
              locations={[0, 0.45, 1]}
              className="absolute left-0 right-0 top-0 h-32"
            />
            <View className="flex-row items-center justify-between">
              <Pressable
                onPress={() => router.back()}
                accessibilityLabel="Voltar"
                className="h-10 w-10 items-center justify-center rounded-full bg-card/90 active:opacity-80"
              >
                <Ionicons name="arrow-back" size={20} color="#1C1917" />
              </Pressable>

              <Text className="font-display text-sm tracking-widest text-white">
                DETALHES
              </Text>

              <View className="flex-row items-center gap-2">
                <Pressable
                  onPress={() => router.push(`/product/${product.id}/edit`)}
                  accessibilityRole="button"
                  accessibilityLabel="Editar produto"
                  className="h-10 w-10 items-center justify-center rounded-full bg-primary active:opacity-80"
                >
                  <Ionicons name="pencil" size={18} color="#FFFFFF" />
                </Pressable>

                <Pressable
                  onPress={() => setIsFavorite((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel="Favorito"
                  className="h-10 w-10 items-center justify-center rounded-full bg-card/90 active:opacity-80"
                >
                  <Ionicons
                    name={isFavorite ? "heart" : "heart-outline"}
                    size={20}
                    color={isFavorite ? "#F97015" : "#1C1917"}
                  />
                </Pressable>
              </View>
            </View>

            {images.length > 1 ? (
              <View className="mt-4 flex-1 flex-row items-end justify-end">
                <View className="gap-2.5">
                  {images.map((img, index) => (
                    <Pressable
                      key={`${img}-${index}`}
                      onPress={() => setSelectedImage(index)}
                      className={`h-12 w-12 overflow-hidden rounded-xl border-2 bg-card/40 ${
                        selectedImage === index
                          ? "border-primary"
                          : "border-white/70"
                      }`}
                    >
                      <Image
                        source={{ uri: img }}
                        style={{ width: "100%", height: "100%" }}
                        contentFit="cover"
                      />
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}
          </ImageBackground>
        ) : (
          <View className="relative mx-4 mt-2 h-[280px] justify-between overflow-hidden rounded-3xl border border-border bg-card p-4">
            <View className="flex-row items-center justify-between">
              <Pressable
                onPress={() => router.back()}
                accessibilityLabel="Voltar"
                className="h-10 w-10 items-center justify-center rounded-full bg-muted active:opacity-80"
              >
                <Ionicons name="arrow-back" size={20} color="#F97015" />
              </Pressable>

              <Text className="font-display text-sm tracking-widest text-foreground">
                DETALHES
              </Text>

              <View className="flex-row items-center gap-2">
                <Pressable
                  onPress={() => router.push(`/product/${product.id}/edit`)}
                  accessibilityRole="button"
                  accessibilityLabel="Editar produto"
                  className="h-10 w-10 items-center justify-center rounded-full bg-primary active:opacity-80"
                >
                  <Ionicons name="pencil" size={18} color="#FFFFFF" />
                </Pressable>

                <Pressable
                  onPress={() => setIsFavorite((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel="Favorito"
                  className="h-10 w-10 items-center justify-center rounded-full bg-muted active:opacity-80"
                >
                  <Ionicons
                    name={isFavorite ? "heart" : "heart-outline"}
                    size={20}
                    color={isFavorite ? "#F97015" : "#78706A"}
                  />
                </Pressable>
              </View>
            </View>

            <View className="flex-1 items-center justify-center gap-2">
              <Ionicons name="image-outline" size={40} color="#94A3B8" />
              <Text className="font-sans text-xs text-muted-foreground">
                Sem imagens disponíveis
              </Text>
            </View>
          </View>
        )}

        {/* Informações Principais do Produto */}
        <View className="mt-5 px-5">
          {/* Categoria & Stock */}
          <View className="mb-2.5 flex-row flex-wrap items-center gap-2">
            {categoryName ? (
              <View className="rounded-full bg-primary/15 px-3 py-1">
                <Text className="font-sans-bold text-[11px] uppercase text-primary">
                  {categoryName}
                </Text>
              </View>
            ) : null}

            <View
              className={`rounded-full px-3 py-1 ${
                inStock ? "bg-emerald-500/15" : "bg-destructive/15"
              }`}
            >
              <Text
                className={`font-sans-bold text-[11px] ${
                  inStock ? "text-emerald-600" : "text-destructive"
                }`}
              >
                {inStock ? `${product.stock} em stock` : "Sem stock"}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center justify-between gap-3">
            <Text className="flex-1 font-sans-bold text-2xl text-foreground">
              {product.name}
            </Text>

            <View className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-1.5">
              <Pressable
                onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                className="h-7 w-7 items-center justify-center rounded-xl bg-muted active:opacity-70"
              >
                <Ionicons name="remove" size={16} color="#78706A" />
              </Pressable>

              <Text className="min-w-[18px] text-center font-sans-semibold text-sm text-foreground">
                {quantity}
              </Text>

              <Pressable
                onPress={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
                className="h-7 w-7 items-center justify-center rounded-xl bg-primary active:opacity-70"
              >
                <Ionicons name="add" size={16} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>

          <View className="mt-3 flex-row items-center justify-between">
            <Text className="font-sans-extrabold text-2xl text-foreground">
              {product.price}
            </Text>

            <View className="flex-row items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5">
              <Ionicons name="star" size={14} color="#F0A21F" />
              <Text className="ml-0.5 font-sans-bold text-xs text-foreground">
                {product.rating.toFixed(1)}
              </Text>
              <Text className="font-sans text-xs text-muted-foreground">
                ({product.reviewsCount})
              </Text>
            </View>
          </View>

          <Text className="mt-4 font-sans text-sm leading-6 text-muted-foreground">
            {product.description}
          </Text>

          {/* Especificações Técnicas */}
          {product.specs.length > 0 ? (
            <View className="mt-6 gap-2.5">
              <Text className="font-display text-sm uppercase tracking-wider text-foreground">
                Especificações
              </Text>
              <View className="overflow-hidden rounded-2xl border border-border bg-card">
                {product.specs.map((spec, index) => (
                  <View
                    key={spec.id || `${spec.label}-${index}`}
                    className={`flex-row items-center justify-between px-4 py-3 ${
                      index < product.specs.length - 1
                        ? "border-b border-border"
                        : ""
                    }`}
                  >
                    <Text className="font-sans-medium text-xs text-muted-foreground">
                      {spec.label}
                    </Text>
                    <Text className="font-sans-semibold text-xs text-card-foreground">
                      {spec.value}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Barra Fixa Inferior */}
      <View
        className="absolute bottom-0 left-0 right-0 flex-row items-center gap-3 border-t border-border bg-card/95 px-5 pt-3.5"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <Pressable
          onPress={() => router.push(`/product/${product.id}/edit`)}
          accessibilityRole="button"
          accessibilityLabel="Editar produto"
          className="h-[52px] w-[52px] items-center justify-center rounded-2xl border border-border bg-background active:opacity-80"
        >
          <Ionicons name="pencil" size={20} color="#F97015" />
        </Pressable>

        <Pressable
          disabled={!inStock}
          className={`h-[52px] flex-1 flex-row items-center justify-center gap-2 rounded-2xl active:opacity-90 ${
            inStock ? "bg-primary" : "bg-muted"
          }`}
        >
          <Ionicons
            name="bag-handle-outline"
            size={20}
            color={inStock ? "#FFFFFF" : "#78706A"}
          />
          <Text
            className={`font-sans-bold text-sm tracking-wider ${
              inStock ? "text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            {inStock ? "ENCOMENDAR" : "SEM STOCK"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
