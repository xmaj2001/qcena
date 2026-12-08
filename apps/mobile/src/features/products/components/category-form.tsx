import { useCallback, useEffect, useState } from "react";
import { Text, TextInput, View } from "react-native";

import {
  createCategoryAction,
  updateCategoryAction,
} from "../actions/catalog.actions";
import { toErrorMessage } from "../hooks/use-catalog";
import { getCategoryById } from "../queries/catalog.queries";
import { slugifyText, validateCategoryInput } from "../schemas/catalog.schemas";
import type { CategoryDetail } from "../types/catalog.types";
import { FormScreenShell } from "./form-screen-shell";

type CategoryFormProps = {
  categoryId?: string;
  onCancel: () => void;
  onSaved: (saved: CategoryDetail) => Promise<void> | void;
};

const INPUT_CLASS =
  "rounded-2xl border border-border bg-card px-3.5 py-3 font-sans text-sm text-card-foreground";
const LABEL_CLASS = "font-sans-bold text-xs text-foreground";

export function CategoryForm({
  categoryId,
  onCancel,
  onSaved,
}: CategoryFormProps) {
  const isEditing = Boolean(categoryId);

  const [isLoadingDetail, setIsLoadingDetail] = useState(Boolean(categoryId));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");

  const loadDetail = useCallback(async () => {
    if (!categoryId) {
      setIsLoadingDetail(false);
      setLoadError(null);
      return;
    }

    setIsLoadingDetail(true);
    setLoadError(null);
    try {
      const detail = await getCategoryById(categoryId);
      setName(detail.name);
      setSlug(detail.slug || slugifyText(detail.name));
      setDescription(detail.description ?? "");
    } catch (err) {
      setLoadError(toErrorMessage(err));
    } finally {
      setIsLoadingDetail(false);
    }
  }, [categoryId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  function handleNameChange(value: string) {
    setName(value);
    setSlug(slugifyText(value));
  }

  async function handleSubmit() {
    const generatedSlug = slug.trim() || slugifyText(name);
    const validation = validateCategoryInput({
      name,
      slug: generatedSlug,
      description,
    });

    if (!validation.success) {
      setError(validation.error);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const saved = categoryId
        ? await updateCategoryAction(categoryId, validation.data)
        : await createCategoryAction(validation.data);
      await onSaved(saved);
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <FormScreenShell
      title={isEditing ? "Editar Categoria" : "Nova Categoria"}
      subtitle="Organiza os produtos do catálogo Qcena"
      submitLabel={isEditing ? "Guardar alterações" : "Criar categoria"}
      isSubmitting={isSubmitting}
      isLoading={isLoadingDetail}
      loadError={loadError}
      error={error}
      onBack={onCancel}
      onRetry={() => void loadDetail()}
      onSubmit={() => void handleSubmit()}
    >
      <View className="gap-1.5">
        <Text className={LABEL_CLASS}>Nome *</Text>
        <TextInput
          value={name}
          onChangeText={handleNameChange}
          placeholder="Ex: Pulseiras Artesanais"
          placeholderTextColor="#94A3B8"
          className={INPUT_CLASS}
        />
        <Text className="px-1 font-mono text-[11px] text-muted-foreground">
          Slug automático: /{slug || "gerado-a-partir-do-nome"}
        </Text>
      </View>

      <View className="gap-1.5">
        <Text className={LABEL_CLASS}>Descrição (opcional)</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          placeholder="Descrição breve da categoria..."
          placeholderTextColor="#94A3B8"
          className={`${INPUT_CLASS} min-h-[104px]`}
        />
      </View>
    </FormScreenShell>
  );
}
