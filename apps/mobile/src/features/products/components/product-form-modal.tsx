import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { AppIcon } from "@/shared/components/app-icon";
import {
  createProductAction,
  updateProductAction,
} from "../actions/catalog.actions";
import { toErrorMessage } from "../hooks/use-catalog";
import { getProductById } from "../queries/catalog.queries";
import { slugifyText, validateProductInput } from "../schemas/catalog.schemas";
import type { CategoryItem, ProductSpecInput } from "../types/catalog.types";
import { FormModalShell } from "./form-modal-shell";

type ProductFormModalProps = {
  visible: boolean;
  productId?: string | null;
  categories: CategoryItem[];
  onClose: () => void;
  onSaved: () => Promise<void> | void;
};

export function ProductFormModal({
  visible,
  productId,
  categories,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const isEditing = Boolean(productId);

  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [stock, setStock] = useState("0");
  const [rating, setRating] = useState("0");
  const [reviewsCount, setReviewsCount] = useState("0");
  const [imagesText, setImagesText] = useState("");
  const [specs, setSpecs] = useState<ProductSpecInput[]>([
    { label: "", value: "" },
  ]);

  useEffect(() => {
    if (!visible) return;
    setError(null);

    if (!productId) {
      setName("");
      setSlug("");
      setSlugTouched(false);
      setDescription("");
      setPrice("");
      setCategoryId(categories[0]?.id ?? "");
      setStock("0");
      setRating("0");
      setReviewsCount("0");
      setImagesText("");
      setSpecs([{ label: "", value: "" }]);
      setIsLoadingDetail(false);
      return;
    }

    let cancelled = false;
    setIsLoadingDetail(true);

    getProductById(productId)
      .then((detail) => {
        if (cancelled) return;
        setName(detail.name);
        setSlug(detail.slug);
        setSlugTouched(true);
        setDescription(detail.description);
        setPrice(detail.price);
        setCategoryId(detail.categoryId);
        setStock(String(detail.stock));
        setRating(String(detail.rating));
        setReviewsCount(String(detail.reviewsCount));
        setImagesText(detail.images.join(", "));
        setSpecs(
          detail.specs.length > 0
            ? detail.specs.map((s) => ({ label: s.label, value: s.value }))
            : [{ label: "", value: "" }],
        );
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
  }, [visible, productId, categories]);

  function handleNameChange(value: string) {
    setName(value);
    if (!isEditing && !slugTouched) {
      setSlug(slugifyText(value));
    }
  }

  function updateSpec(index: number, field: "label" | "value", value: string) {
    setSpecs((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item,
      ),
    );
  }

  function addSpecRow() {
    setSpecs((prev) => [...prev, { label: "", value: "" }]);
  }

  function removeSpecRow(index: number) {
    setSpecs((prev) =>
      prev.length <= 1
        ? [{ label: "", value: "" }]
        : prev.filter((_, idx) => idx !== index),
    );
  }

  async function handleSubmit() {
    const validation = validateProductInput({
      slug,
      name,
      description,
      price,
      categoryId,
      stock,
      rating,
      reviewsCount,
      images: imagesText,
      specs,
    });

    if (!validation.success) {
      setError(validation.error);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      if (productId) {
        await updateProductAction(productId, validation.data);
      } else {
        await createProductAction(validation.data);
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
      title={isEditing ? "Editar Produto" : "Novo Produto"}
      subtitle="Preenche os detalhes do catálogo"
      submitLabel={isEditing ? "Guardar alterações" : "Criar produto"}
      isSubmitting={isSubmitting}
      isLoading={isLoadingDetail}
      error={error}
      onClose={onClose}
      onSubmit={() => void handleSubmit()}
    >
      <View className="gap-1.5">
        <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
          Nome do Produto *
        </Text>
        <TextInput
          value={name}
          onChangeText={handleNameChange}
          placeholder="Ex: Pulseira de 7 Nós"
          placeholderTextColor="#94A3B8"
          className="rounded-2xl border border-qcena-border bg-white px-3.5 py-3 text-sm text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
        />
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
          Slug *
        </Text>
        <TextInput
          value={slug}
          onChangeText={(text) => {
            setSlugTouched(true);
            setSlug(text);
          }}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="pulseira-de-7-nos"
          placeholderTextColor="#94A3B8"
          className="rounded-2xl border border-qcena-border bg-white px-3.5 py-3 font-mono text-sm text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
        />
      </View>

      <View className="flex-row gap-3">
        <View className="flex-1 gap-1.5">
          <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
            Preço *
          </Text>
          <TextInput
            value={price}
            onChangeText={setPrice}
            placeholder="15.000 Kz"
            placeholderTextColor="#94A3B8"
            className="rounded-2xl border border-qcena-border bg-white px-3.5 py-3 text-sm text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
          />
        </View>

        <View className="w-28 gap-1.5">
          <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
            Stock
          </Text>
          <TextInput
            value={stock}
            onChangeText={setStock}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor="#94A3B8"
            className="rounded-2xl border border-qcena-border bg-white px-3.5 py-3 text-sm text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
          />
        </View>
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
          Categoria *
        </Text>
        {categories.length === 0 ? (
          <View className="rounded-2xl border border-amber-300 bg-amber-50 px-3.5 py-3 dark:border-amber-800/70 dark:bg-amber-950/60">
            <Text className="text-xs text-amber-800 dark:text-amber-200">
              Nenhuma categoria disponível. Cria uma categoria primeiro.
            </Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 py-0.5"
          >
            {categories.map((cat) => {
              const selected = cat.id === categoryId;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setCategoryId(cat.id)}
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
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      <View className="flex-row gap-3">
        <View className="flex-1 gap-1.5">
          <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
            Avaliação (Rating)
          </Text>
          <TextInput
            value={rating}
            onChangeText={setRating}
            keyboardType="decimal-pad"
            placeholder="4.8"
            placeholderTextColor="#94A3B8"
            className="rounded-2xl border border-qcena-border bg-white px-3.5 py-3 text-sm text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
          />
        </View>

        <View className="flex-1 gap-1.5">
          <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
            Nº de Avaliações
          </Text>
          <TextInput
            value={reviewsCount}
            onChangeText={setReviewsCount}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor="#94A3B8"
            className="rounded-2xl border border-qcena-border bg-white px-3.5 py-3 text-sm text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
          />
        </View>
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
          placeholder="Descrição completa do produto..."
          placeholderTextColor="#94A3B8"
          className="min-h-[96px] rounded-2xl border border-qcena-border bg-white px-3.5 py-3 text-sm text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
        />
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
          Imagens (URLs separadas por vírgula)
        </Text>
        <TextInput
          value={imagesText}
          onChangeText={setImagesText}
          multiline
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="https://..., https://..."
          placeholderTextColor="#94A3B8"
          className="min-h-[72px] rounded-2xl border border-qcena-border bg-white px-3.5 py-3 text-xs text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
        />
      </View>

      <View className="gap-2">
        <View className="flex-row items-center justify-between">
          <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
            Especificações Técnicas
          </Text>
          <Pressable
            onPress={addSpecRow}
            className="flex-row items-center gap-1 rounded-xl bg-brand-50 px-2.5 py-1.5 active:opacity-80 dark:bg-brand-950"
          >
            <AppIcon name="plus" size={14} color="#F9572A" />
            <Text className="text-[11px] font-bold text-brand-600 dark:text-brand-300">
              Adicionar
            </Text>
          </Pressable>
        </View>

        <View className="gap-2">
          {specs.map((spec, index) => (
            <View key={index} className="flex-row items-center gap-2">
              <TextInput
                value={spec.label}
                onChangeText={(val) => updateSpec(index, "label", val)}
                placeholder="Ex: Material"
                placeholderTextColor="#94A3B8"
                className="flex-1 rounded-xl border border-qcena-border bg-white px-3 py-2.5 text-xs text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
              />
              <TextInput
                value={spec.value}
                onChangeText={(val) => updateSpec(index, "value", val)}
                placeholder="Ex: Fio encerado"
                placeholderTextColor="#94A3B8"
                className="flex-1 rounded-xl border border-qcena-border bg-white px-3 py-2.5 text-xs text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
              />
              <Pressable
                onPress={() => removeSpecRow(index)}
                className="h-9 w-9 items-center justify-center rounded-xl bg-red-50 active:opacity-75 dark:bg-red-950/60"
              >
                <AppIcon name="trash" size={15} color="#DC2626" />
              </Pressable>
            </View>
          ))}
        </View>
      </View>
    </FormModalShell>
  );
}
