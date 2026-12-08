import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

import {
  createFeaturedAction,
  updateFeaturedAction,
} from "../actions/catalog.actions";
import { toErrorMessage, useProductsList } from "../hooks/use-catalog";
import { getFeaturedById } from "../queries/catalog.queries";
import { validateFeaturedInput } from "../schemas/catalog.schemas";
import type { FeaturedDetail, FeaturedTextColor } from "../types/catalog.types";
import { FormScreenShell } from "./form-screen-shell";

type FeaturedFormProps = {
  featuredId?: string;
  onCancel: () => void;
  onSaved: (saved: FeaturedDetail) => Promise<void> | void;
};

const INPUT_CLASS =
  "rounded-2xl border border-border bg-card px-3.5 py-3 font-sans text-sm text-card-foreground";
const LABEL_CLASS = "font-sans-bold text-xs text-foreground";

export function FeaturedForm({
  featuredId,
  onCancel,
  onSaved,
}: FeaturedFormProps) {
  const isEditing = Boolean(featuredId);
  const { data: products, isLoading: isLoadingProducts } = useProductsList();

  const [isLoadingDetail, setIsLoadingDetail] = useState(Boolean(featuredId));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [productId, setProductId] = useState("");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [textColor, setTextColor] = useState<FeaturedTextColor>("light");
  const [aspectRatio, setAspectRatio] = useState("");
  const [bannerDesktop, setBannerDesktop] = useState("");
  const [bannerMobile, setBannerMobile] = useState("");

  const loadDetail = useCallback(async () => {
    if (!featuredId) {
      setIsLoadingDetail(false);
      setLoadError(null);
      return;
    }

    setIsLoadingDetail(true);
    setLoadError(null);
    try {
      const detail = await getFeaturedById(featuredId);
      setProductId(detail.productId);
      setTitle(detail.title);
      setSubtitle(detail.subtitle);
      setDescription(detail.description);
      setTextColor(detail.textColor === "dark" ? "dark" : "light");
      setAspectRatio(
        detail.aspectRatio !== null ? String(detail.aspectRatio) : "",
      );
      setBannerDesktop(detail.bannerDesktop);
      setBannerMobile(detail.bannerMobile);
    } catch (err) {
      setLoadError(toErrorMessage(err));
    } finally {
      setIsLoadingDetail(false);
    }
  }, [featuredId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  useEffect(() => {
    if (!isEditing && !productId && products.length > 0) {
      setProductId(products[0].id);
    }
  }, [isEditing, productId, products]);

  async function handleSubmit() {
    const validation = validateFeaturedInput({
      productId,
      title,
      subtitle,
      description,
      textColor,
      aspectRatio,
      bannerDesktop,
      bannerMobile,
    });

    if (!validation.success) {
      setError(validation.error);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const saved = featuredId
        ? await updateFeaturedAction(featuredId, validation.data)
        : await createFeaturedAction(validation.data);
      await onSaved(saved);
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <FormScreenShell
      title={isEditing ? "Editar Destaque" : "Novo Destaque"}
      subtitle="Banner da homepage vinculado a um produto"
      submitLabel={isEditing ? "Guardar alterações" : "Criar destaque"}
      isSubmitting={isSubmitting}
      isLoading={isLoadingDetail}
      loadError={loadError}
      error={error}
      onBack={onCancel}
      onRetry={() => void loadDetail()}
      onSubmit={() => void handleSubmit()}
    >
      <View className="gap-1.5">
        <Text className={LABEL_CLASS}>Produto Vinculado *</Text>
        {isLoadingProducts && products.length === 0 ? (
          <View className="rounded-2xl border border-border bg-card px-3.5 py-3">
            <Text className="font-sans text-xs text-muted-foreground">
              A carregar produtos...
            </Text>
          </View>
        ) : products.length === 0 ? (
          <View className="rounded-2xl border border-amber-400/50 bg-amber-500/10 px-3.5 py-3">
            <Text className="font-sans text-xs text-foreground">
              Nenhum produto disponível. Cria um produto primeiro.
            </Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 py-0.5"
          >
            {products.map((prod) => {
              const selected = prod.id === productId;
              return (
                <Pressable
                  key={prod.id}
                  onPress={() => setProductId(prod.id)}
                  className={`rounded-2xl border px-3.5 py-2 active:opacity-80 ${
                    selected
                      ? "border-primary bg-primary"
                      : "border-border bg-card"
                  }`}
                >
                  <Text
                    className={`font-sans-semibold text-xs ${
                      selected
                        ? "text-primary-foreground"
                        : "text-card-foreground"
                    }`}
                  >
                    {prod.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      <View className="gap-1.5">
        <Text className={LABEL_CLASS}>Título do Banner *</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Ex: Nova Coleção Qcena"
          placeholderTextColor="#94A3B8"
          className={INPUT_CLASS}
        />
      </View>

      <View className="gap-1.5">
        <Text className={LABEL_CLASS}>Subtítulo *</Text>
        <TextInput
          value={subtitle}
          onChangeText={setSubtitle}
          placeholder="Ex: Edição limitada"
          placeholderTextColor="#94A3B8"
          className={INPUT_CLASS}
        />
      </View>

      <View className="gap-1.5">
        <Text className={LABEL_CLASS}>Descrição *</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          placeholder="Descrição resumida do destaque..."
          placeholderTextColor="#94A3B8"
          className={`${INPUT_CLASS} min-h-[96px]`}
        />
      </View>

      <View className="flex-row gap-3">
        <View className="flex-1 gap-1.5">
          <Text className={LABEL_CLASS}>Cor do Texto</Text>
          <View className="flex-row gap-2">
            {(["light", "dark"] as const).map((tone) => {
              const active = textColor === tone;
              return (
                <Pressable
                  key={tone}
                  onPress={() => setTextColor(tone)}
                  className={`flex-1 items-center rounded-2xl border py-3 active:opacity-80 ${
                    active
                      ? "border-primary bg-primary"
                      : "border-border bg-card"
                  }`}
                >
                  <Text
                    className={`font-sans-bold text-xs ${
                      active ? "text-primary-foreground" : "text-card-foreground"
                    }`}
                  >
                    {tone === "light" ? "Claro" : "Escuro"}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="w-32 gap-1.5">
          <Text className={LABEL_CLASS}>Aspect Ratio</Text>
          <TextInput
            value={aspectRatio}
            onChangeText={setAspectRatio}
            keyboardType="decimal-pad"
            placeholder="2.13"
            placeholderTextColor="#94A3B8"
            className={INPUT_CLASS}
          />
        </View>
      </View>

      <View className="gap-1.5">
        <Text className={LABEL_CLASS}>Banner Desktop URL *</Text>
        <TextInput
          value={bannerDesktop}
          onChangeText={setBannerDesktop}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="https://exemplo.com/banner-desktop.jpg"
          placeholderTextColor="#94A3B8"
          className="rounded-2xl border border-border bg-card px-3.5 py-3 font-sans text-xs text-card-foreground"
        />
      </View>

      <View className="gap-1.5">
        <Text className={LABEL_CLASS}>Banner Mobile URL *</Text>
        <TextInput
          value={bannerMobile}
          onChangeText={setBannerMobile}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="https://exemplo.com/banner-mobile.jpg"
          placeholderTextColor="#94A3B8"
          className="rounded-2xl border border-border bg-card px-3.5 py-3 font-sans text-xs text-card-foreground"
        />
      </View>
    </FormScreenShell>
  );
}
