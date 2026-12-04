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
  ConfirmDeleteModal,
  ProductCard,
  ProductFormModal,
  type ProductListItem,
  deleteProductAction,
  toErrorMessage,
  useCategoriesList,
  useProductsList,
} from "@/features/products";
import { AppIcon } from "@/shared/components/app-icon";

export default function ProductsScreen() {
  const {
    data: products,
    isLoading,
    isRefreshing,
    error,
    reload,
  } = useProductsList();
  const { data: categories, reload: reloadCategories } = useCategoriesList();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const [formVisible, setFormVisible] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const [deletingItem, setDeletingItem] = useState<ProductListItem | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.category.name === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.category.name.toLowerCase().includes(q)
      );
    });
  }, [products, search, selectedCategory]);

  async function handleRefresh() {
    await Promise.all([reload(true), reloadCategories(true)]);
  }

  function openCreate() {
    setEditingProductId(null);
    setFormVisible(true);
  }

  function openEdit(item: ProductListItem) {
    setEditingProductId(item.id);
    setFormVisible(true);
  }

  async function handleConfirmDelete() {
    if (!deletingItem) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteProductAction(deletingItem.id);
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
            onRefresh={() => void handleRefresh()}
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
                Produtos
              </Text>
              <Text className="text-xs text-qcena-muted dark:text-qcena-muted-dark">
                {products.length} no catálogo
              </Text>
            </View>

            <Pressable
              onPress={openCreate}
              className="flex-row items-center gap-1.5 rounded-2xl bg-brand-500 px-4 py-2.5 active:opacity-85"
            >
              <AppIcon name="plus" size={16} color="#FFFFFF" />
              <Text className="text-xs font-bold text-white">Novo Produto</Text>
            </Pressable>
          </View>

          {/* Barra de pesquisa */}
          <View className="flex-row items-center gap-2 rounded-2xl border border-qcena-border bg-white px-3.5 py-2.5 dark:border-qcena-border-dark dark:bg-surface-dark-card">
            <AppIcon name="search" size={17} color="#9A8F85" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Pesquisar produto, slug ou categoria..."
              placeholderTextColor="#94A3B8"
              className="flex-1 text-sm text-qcena-foreground dark:text-qcena-foreground-dark"
            />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch("")} className="p-1">
                <AppIcon name="close" size={15} color="#9A8F85" />
              </Pressable>
            )}
          </View>

          {/* Filtro por categoria */}
          {categories.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2"
            >
              <Pressable
                onPress={() => setSelectedCategory("all")}
                className={`rounded-full border px-3.5 py-1.5 active:opacity-80 ${
                  selectedCategory === "all"
                    ? "border-brand-500 bg-brand-500"
                    : "border-qcena-border bg-white dark:border-qcena-border-dark dark:bg-surface-dark-card"
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    selectedCategory === "all"
                      ? "text-white"
                      : "text-qcena-foreground dark:text-qcena-foreground-dark"
                  }`}
                >
                  Todas
                </Text>
              </Pressable>

              {categories.map((cat) => {
                const active = selectedCategory === cat.name;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => setSelectedCategory(cat.name)}
                    className={`rounded-full border px-3.5 py-1.5 active:opacity-80 ${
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
                      {cat.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          {error && (
            <CatalogErrorBanner
              message={error}
              onRetry={() => void reload(false)}
            />
          )}

          {isLoading ? (
            <CatalogLoadingView label="A carregar produtos..." />
          ) : filteredProducts.length === 0 ? (
            <CatalogEmptyState
              icon="products"
              title="Nenhum produto encontrado"
              description={
                search || selectedCategory !== "all"
                  ? "Ajusta a pesquisa ou o filtro de categoria."
                  : "Adiciona o primeiro produto ao catálogo da Qcena."
              }
              actionLabel={
                search || selectedCategory !== "all"
                  ? undefined
                  : "Criar produto"
              }
              onAction={
                search || selectedCategory !== "all" ? undefined : openCreate
              }
            />
          ) : (
            <View className="gap-3">
              {filteredProducts.map((item) => (
                <ProductCard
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

      <ProductFormModal
        visible={formVisible}
        productId={editingProductId}
        categories={categories}
        onClose={() => setFormVisible(false)}
        onSaved={() => reload(true)}
      />

      <ConfirmDeleteModal
        visible={Boolean(deletingItem)}
        title="Apagar Produto"
        itemLabel={deletingItem?.name ?? ""}
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={() => setDeletingItem(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </View>
  );
}
