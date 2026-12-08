import { useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  CatalogEmptyState,
  CatalogErrorBanner,
  CatalogLoadingView,
  CategoryCard,
  CategoryFormModal,
  type CategoryItem,
  ConfirmDeleteModal,
  deleteCategoryAction,
  toErrorMessage,
  useCategoriesList,
} from "@/features/products";
import { AppIcon } from "@/shared/components/app-icon";

export default function CategoriesScreen() {
  const {
    data: categories,
    isLoading,
    isRefreshing,
    error,
    reload,
  } = useCategoriesList();

  const [search, setSearch] = useState("");

  const [formVisible, setFormVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(
    null,
  );

  const [deletingItem, setDeletingItem] = useState<CategoryItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        (item.description?.toLowerCase().includes(q) ?? false),
    );
  }, [categories, search]);

  function openCreate() {
    setEditingCategory(null);
    setFormVisible(true);
  }

  function openEdit(item: CategoryItem) {
    setEditingCategory(item);
    setFormVisible(true);
  }

  async function handleConfirmDelete() {
    if (!deletingItem) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteCategoryAction(deletingItem.id);
      setDeletingItem(null);
      await reload(true);
    } catch (err) {
      setDeleteError(toErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <View className="flex-1 bg-surface-light dark:bg-surface-dark">
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-4 py-5 pb-8"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void reload(true)}
            tintColor="#F9572A"
            colors={["#F9572A"]}
          />
        }
      >
        <View className="mx-auto w-full max-w-3xl gap-4">
          {/* Header + Botão Novo */}
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1">
              <Text className="text-xl font-extrabold text-qcena-foreground dark:text-qcena-foreground-dark">
                Categorias
              </Text>
              <Text className="text-xs text-qcena-muted dark:text-qcena-muted-dark">
                {categories.length} registadas
              </Text>
            </View>

            <Pressable
              onPress={openCreate}
              className="flex-row items-center gap-1.5 rounded-2xl bg-brand-500 px-4 py-2.5 active:opacity-85"
            >
              <AppIcon name="plus" size={16} color="#FFFFFF" />
              <Text className="text-xs font-bold text-white">
                Nova Categoria
              </Text>
            </Pressable>
          </View>

          {/* Pesquisa */}
          <View className="flex-row items-center gap-2 rounded-2xl border border-qcena-border bg-white px-3.5 py-2.5 dark:border-qcena-border-dark dark:bg-surface-dark-card">
            <AppIcon name="search" size={17} color="#9A8F85" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Pesquisar categoria ou slug..."
              placeholderTextColor="#94A3B8"
              className="flex-1 text-sm text-qcena-foreground dark:text-qcena-foreground-dark"
            />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch("")} className="p-1">
                <AppIcon name="close" size={15} color="#9A8F85" />
              </Pressable>
            )}
          </View>

          {error && (
            <CatalogErrorBanner
              message={error}
              onRetry={() => void reload(false)}
            />
          )}

          {isLoading ? (
            <CatalogLoadingView label="A carregar categorias..." />
          ) : filteredCategories.length === 0 ? (
            <CatalogEmptyState
              icon="categories"
              title="Nenhuma categoria encontrada"
              description={
                search
                  ? "Nenhuma categoria corresponde à pesquisa."
                  : "Cria a primeira categoria para organizar os produtos."
              }
              actionLabel={search ? undefined : "Criar categoria"}
              onAction={search ? undefined : openCreate}
            />
          ) : (
            <View className="gap-3">
              {filteredCategories.map((item) => (
                <CategoryCard
                  key={item.id}
                  item={item}
                  onEdit={() => openEdit(item)}
                  onDelete={() => {
                    setDeleteError(null);
                    setDeletingItem(item);
                  }}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <CategoryFormModal
        visible={formVisible}
        category={editingCategory}
        onClose={() => setFormVisible(false)}
        onSaved={() => reload(true)}
      />

      <ConfirmDeleteModal
        visible={Boolean(deletingItem)}
        title="Apagar Categoria"
        itemLabel={deletingItem?.name ?? ""}
        description="Atenção: produtos associados a esta categoria também podem ser afetados."
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={() => setDeletingItem(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </View>
  );
}
