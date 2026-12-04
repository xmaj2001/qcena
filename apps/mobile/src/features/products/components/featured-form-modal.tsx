import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

import {
  createFeaturedAction,
  updateFeaturedAction,
} from "../actions/catalog.actions";
import { toErrorMessage } from "../hooks/use-catalog";
import { getFeaturedById } from "../queries/catalog.queries";
import { validateFeaturedInput } from "../schemas/catalog.schemas";
import type {
  FeaturedTextColor,
  ProductListItem,
} from "../types/catalog.types";
import { FormModalShell } from "./form-modal-shell";

type FeaturedFormModalProps = {
  visible: boolean;
  featuredId?: string | null;
  products: ProductListItem[];
  onClose: () => void;
  onSaved: () => Promise<void> | void;
};

export function FeaturedFormModal({
  visible,
  featuredId,
  products,
  onClose,
  onSaved,
}: FeaturedFormModalProps) {
  const isEditing = Boolean(featuredId);

  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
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

  useEffect(() => {
    if (!visible) return;
    setError(null);

    if (!featuredId) {
      setProductId(products[0]?.id ?? "");
      setTitle("");
      setSubtitle("");
      setDescription("");
      setTextColor("light");
      setAspectRatio("");
      setBannerDesktop("");
      setBannerMobile("");
      setIsLoadingDetail(false);
      return;
    }

    let cancelled = false;
    setIsLoadingDetail(true);

    getFeaturedById(featuredId)
      .then((detail) => {
        if (cancelled) return;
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
      })
      .catch((err) => {
        if (!cancelled) {
          setError(toErrorMessage(err));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingDetail(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [visible, featuredId, products]);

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
      if (featuredId) {
        await updateFeaturedAction(featuredId, validation.data);
      } else {
        await createFeaturedAction(validation.data);
      }
      await onSaved();
      onClose();
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <FormModalShell
      visible={visible}
      title={isEditing ? "Editar Destaque" : "Novo Destaque"}
      subtitle="Banner da homepage vinculado a um produto"
      submitLabel={isEditing ? "Guardar alterações" : "Criar destaque"}
      isSubmitting={isSubmitting}
      isLoading={isLoadingDetail}
      error={error}
      onClose={onClose}
      onSubmit={() => void handleSubmit()}
    >
      <View className="gap-1.5">
        <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
          Produto Vinculado *
        </Text>
        {products.length === 0 ? (
          <View className="rounded-2xl border border-amber-300 bg-amber-50 px-3.5 py-3 dark:border-amber-800/70 dark:bg-amber-950/60">
            <Text className="text-xs text-amber-800 dark:text-amber-200">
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
                      ? "border-brand-500 bg-brand-500"
                      : "border-qcena-border bg-white dark:border-qcena-border-dark dark:bg-surface-dark-card"
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      selected
                        ? "text-white"
                        : "text-qcena-foreground dark:text-qcena-foreground-dark"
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
        <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
          Título do Banner *
        </Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Ex: Nova Coleção Qcena"
          placeholderTextColor="#94A3B8"
          className="rounded-2xl border border-qcena-border bg-white px-3.5 py-3 text-sm text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
        />
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
          Subtítulo *
        </Text>
        <TextInput
          value={subtitle}
          onChangeText={setSubtitle}
          placeholder="Ex: Edição limitada"
          placeholderTextColor="#94A3B8"
          className="rounded-2xl border border-qcena-border bg-white px-3.5 py-3 text-sm text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
        />
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
          Descrição *
        </Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          placeholder="Descrição resumida do destaque..."
          placeholderTextColor="#94A3B8"
          className="min-h-[92px] rounded-2xl border border-qcena-border bg-white px-3.5 py-3 text-sm text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
        />
      </View>

      <View className="flex-row gap-3">
        <View className="flex-1 gap-1.5">
          <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
            Cor do Texto
          </Text>
          <View className="flex-row gap-2">
            {(["light", "dark"] as const).map((tone) => {
              const active = textColor === tone;
              return (
                <Pressable
                  key={tone}
                  onPress={() => setTextColor(tone)}
                  className={`flex-1 items-center rounded-2xl border py-3 active:opacity-80 ${
                    active
                      ? "border-brand-500 bg-brand-500"
                      : "border-qcena-border bg-white dark:border-qcena-border-dark dark:bg-surface-dark-card"
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      active
                        ? "text-white"
                        : "text-qcena-foreground dark:text-qcena-foreground-dark"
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
          <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
            Aspect Ratio
          </Text>
          <TextInput
            value={aspectRatio}
            onChangeText={setAspectRatio}
            keyboardType="decimal-pad"
            placeholder="2.13"
            placeholderTextColor="#94A3B8"
            className="rounded-2xl border border-qcena-border bg-white px-3.5 py-3 text-sm text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
          />
        </View>
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
          Banner Desktop URL *
        </Text>
        <TextInput
          value={bannerDesktop}
          onChangeText={setBannerDesktop}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="https://exemplo.com/banner-desktop.jpg"
          placeholderTextColor="#94A3B8"
          className="rounded-2xl border border-qcena-border bg-white px-3.5 py-3 text-xs text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
        />
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
          Banner Mobile URL *
        </Text>
        <TextInput
          value={bannerMobile}
          onChangeText={setBannerMobile}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="https://exemplo.com/banner-mobile.jpg"
          placeholderTextColor="#94A3B8"
          className="rounded-2xl border border-qcena-border bg-white px-3.5 py-3 text-xs text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
        />
      </View>
    </FormModalShell>
  );
}
