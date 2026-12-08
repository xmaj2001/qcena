import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

import {
  createProductAction,
  updateProductAction,
} from "../actions/catalog.actions";
import { toErrorMessage, useCategoriesList } from "../hooks/use-catalog";
import { getProductById } from "../queries/catalog.queries";
import { slugifyText, validateProductInput } from "../schemas/catalog.schemas";
import type { ProductDetail, ProductSpecInput } from "../types/catalog.types";
import { FormScreenShell } from "./form-screen-shell";

type ProductFormProps = {
  productId?: string;
  onCancel: () => void;
  onSaved: (saved: ProductDetail) => Promise<void> | void;
};

const INPUT_CLASS =
  "rounded-2xl border border-border bg-card px-3.5 py-3 font-sans text-sm text-card-foreground";
const LABEL_CLASS = "font-sans-bold text-xs text-foreground";

export function ProductForm({
  productId,
  onCancel,
  onSaved,
}: ProductFormProps) {
  const isEditing = Boolean(productId);
  const { data: categories, isLoading: isLoadingCategories } =
    useCategoriesList();

  const [isLoadingDetail, setIsLoadingDetail] = useState(Boolean(productId));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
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

  const loadDetail = useCallback(async () => {
    if (!productId) {
      setIsLoadingDetail(false);
      setLoadError(null);
      return;
    }

    setIsLoadingDetail(true);
    setLoadError(null);
    try {
      const detail = await getProductById(productId);
      setName(detail.name);
      setSlug(detail.slug || slugifyText(detail.name));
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
    } catch (err) {
      setLoadError(toErrorMessage(err));
    } finally {
      setIsLoadingDetail(false);
    }
  }, [productId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  useEffect(() => {
    if (!isEditing && !categoryId && categories.length > 0) {
      setCategoryId(categories[0].id);
    }
  }, [isEditing, categoryId, categories]);

  function handleNameChange(value: string) {
    setName(value);
    setSlug(slugifyText(value));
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
    const generatedSlug = slug.trim() || slugifyText(name);
    const validation = validateProductInput({
      slug: generatedSlug,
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
      const saved = productId
        ? await updateProductAction(productId, validation.data)
        : await createProductAction(validation.data);
      await onSaved(saved);
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <FormScreenShell
      title={isEditing ? "Editar Produto" : "Novo Produto"}
      subtitle="Preenche os detalhes do produto no catálogo"
      submitLabel={isEditing ? "Guardar alterações" : "Criar produto"}
      isSubmitting={isSubmitting}
      isLoading={isLoadingDetail}
      loadError={loadError}
      error={error}
      onBack={onCancel}
      onRetry={() => void loadDetail()}
      onSubmit={() => void handleSubmit()}
    >
      <View className="gap-1.5">
        <Text className={LABEL_CLASS}>Nome do Produto *</Text>
        <TextInput
          value={name}
          onChangeText={handleNameChange}
          placeholder="Ex: Pulseira de 7 Nós"
          placeholderTextColor="#94A3B8"
          className={INPUT_CLASS}
        />
        <Text className="px-1 font-mono text-[11px] text-muted-foreground">
          Slug automático: /{slug || "gerado-a-partir-do-nome"}
        </Text>
      </View>

      <View className="flex-row gap-3">
        <View className="flex-1 gap-1.5">
          <Text className={LABEL_CLASS}>Preço *</Text>
          <TextInput
            value={price}
            onChangeText={setPrice}
            placeholder="15.000 Kz"
            placeholderTextColor="#94A3B8"
            className={INPUT_CLASS}
          />
        </View>

        <View className="w-28 gap-1.5">
          <Text className={LABEL_CLASS}>Stock</Text>
          <TextInput
            value={stock}
            onChangeText={setStock}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor="#94A3B8"
            className={INPUT_CLASS}
          />
        </View>
      </View>

      <View className="gap-1.5">
        <Text className={LABEL_CLASS}>Categoria *</Text>
        {isLoadingCategories && categories.length === 0 ? (
          <View className="rounded-2xl border border-border bg-card px-3.5 py-3">
            <Text className="font-sans text-xs text-muted-foreground">
              A carregar categorias...
            </Text>
          </View>
        ) : categories.length === 0 ? (
          <View className="rounded-2xl border border-amber-400/50 bg-amber-500/10 px-3.5 py-3">
            <Text className="font-sans text-xs text-foreground">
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
          <Text className={LABEL_CLASS}>Avaliação (Rating)</Text>
          <TextInput
            value={rating}
            onChangeText={setRating}
            keyboardType="decimal-pad"
            placeholder="4.8"
            placeholderTextColor="#94A3B8"
            className={INPUT_CLASS}
          />
        </View>

        <View className="flex-1 gap-1.5">
          <Text className={LABEL_CLASS}>Nº de Avaliações</Text>
          <TextInput
            value={reviewsCount}
            onChangeText={setReviewsCount}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor="#94A3B8"
            className={INPUT_CLASS}
          />
        </View>
      </View>

      <View className="gap-1.5">
        <Text className={LABEL_CLASS}>Descrição *</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          placeholder="Descrição completa do produto..."
          placeholderTextColor="#94A3B8"
          className={`${INPUT_CLASS} min-h-[104px]`}
        />
      </View>

      <View className="gap-1.5">
        <Text className={LABEL_CLASS}>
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
          className="min-h-[76px] rounded-2xl border border-border bg-card px-3.5 py-3 font-sans text-xs text-card-foreground"
        />
      </View>

      <View className="gap-2">
        <View className="flex-row items-center justify-between">
          <Text className={LABEL_CLASS}>Especificações Técnicas</Text>
          <Pressable
            onPress={addSpecRow}
            className="flex-row items-center gap-1 rounded-xl bg-primary/15 px-3 py-1.5 active:opacity-80"
          >
            <Ionicons name="add" size={14} color="#F97015" />
            <Text className="font-sans-bold text-[11px] text-primary">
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
                className="flex-1 rounded-xl border border-border bg-card px-3 py-2.5 font-sans text-xs text-card-foreground"
              />
              <TextInput
                value={spec.value}
                onChangeText={(val) => updateSpec(index, "value", val)}
                placeholder="Ex: Fio encerado"
                placeholderTextColor="#94A3B8"
                className="flex-1 rounded-xl border border-border bg-card px-3 py-2.5 font-sans text-xs text-card-foreground"
              />
              <Pressable
                onPress={() => removeSpecRow(index)}
                accessibilityLabel="Remover especificação"
                className="h-9 w-9 items-center justify-center rounded-xl bg-destructive/15 active:opacity-75"
              >
                <Ionicons name="trash-outline" size={16} color="#E5483F" />
              </Pressable>
            </View>
          ))}
        </View>
      </View>
    </FormScreenShell>
  );
}
