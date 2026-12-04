import { useEffect, useState } from "react";
import { Text, TextInput, View } from "react-native";

import {
  createCategoryAction,
  updateCategoryAction,
} from "../actions/catalog.actions";
import { toErrorMessage } from "../hooks/use-catalog";
import { slugifyText, validateCategoryInput } from "../schemas/catalog.schemas";
import type { CategoryItem } from "../types/catalog.types";
import { FormModalShell } from "./form-modal-shell";

type CategoryFormModalProps = {
  visible: boolean;
  category?: CategoryItem | null;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
};

export function CategoryFormModal({
  visible,
  category,
  onClose,
  onSaved,
}: CategoryFormModalProps) {
  const isEditing = Boolean(category);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setName(category?.name ?? "");
    setSlug(category?.slug ?? "");
    setSlugTouched(Boolean(category));
    setDescription(category?.description ?? "");
    setError(null);
  }, [visible, category]);

  function handleNameChange(value: string) {
    setName(value);
    if (!isEditing && !slugTouched) {
      setSlug(slugifyText(value));
    }
  }

  async function handleSubmit() {
    const validation = validateCategoryInput({ name, slug, description });
    if (!validation.success) {
      setError(validation.error);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      if (category) {
        await updateCategoryAction(category.id, validation.data);
      } else {
        await createCategoryAction(validation.data);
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
      title={isEditing ? "Editar Categoria" : "Nova Categoria"}
      subtitle="Organiza os produtos do catálogo Qcena"
      submitLabel={isEditing ? "Guardar alterações" : "Criar categoria"}
      isSubmitting={isSubmitting}
      error={error}
      onClose={onClose}
      onSubmit={() => void handleSubmit()}
    >
      <View className="gap-1.5">
        <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
          Nome *
        </Text>
        <TextInput
          value={name}
          onChangeText={handleNameChange}
          placeholder="Ex: Pulseiras Artesanais"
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
          placeholder="pulseiras-artesanais"
          placeholderTextColor="#94A3B8"
          className="rounded-2xl border border-qcena-border bg-white px-3.5 py-3 font-mono text-sm text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
        />
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
          Descrição (opcional)
        </Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          placeholder="Descrição breve da categoria..."
          placeholderTextColor="#94A3B8"
          className="min-h-[96px] rounded-2xl border border-qcena-border bg-white px-3.5 py-3 text-sm text-qcena-foreground dark:border-qcena-border-dark dark:bg-surface-dark-card dark:text-qcena-foreground-dark"
        />
      </View>
    </FormModalShell>
  );
}
