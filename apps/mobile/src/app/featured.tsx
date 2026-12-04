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
  FeaturedCard,
  FeaturedFormModal,
  type FeaturedListItem,
  deleteFeaturedAction,
  toErrorMessage,
  useFeaturedList,
  useProductsList,
} from "@/features/products";
import { AppIcon } from "@/shared/components/app-icon";

export default function FeaturedScreen() {
  const {
    data: featured,
    isLoading,
    isRefreshing,
    error,
    reload,
  } = useFeaturedList();
  const { data: products, reload: reloadProducts } = useProductsList();

  const [search, setSearch] = useState("");

  const [formVisible, setFormVisible] = useState(false);
  const [editingFeaturedId, setEditingFeaturedId] = useState<string | null>(
    null,
  );

  const [deletingItem, setDeletingItem] = useState<FeaturedListItem | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filteredFeatured = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return featured;
    return featured.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.product.name.toLowerCase().includes(q) ||
        item.product.slug.toLowerCase().includes(q),
    );
  }, [featured, search]);

  async function handleRefresh() {
    await Promise.all([reload(true), reloadProducts(true)]);
  }

  function openCreate() {
    setEditingFeaturedId(null);
    setFormVisible(true);
  }

  function openEdit(item: FeaturedListItem) {
    setEditingFeaturedId(item.id);
    setFormVisible(true);
  }

  async function handleConfirmDelete() {
    if (!deletingItem) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteFeaturedAction(deletingItem.id);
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
                Destaques
              </Text>
              <Text className="text-xs text-qcena-muted dark:text-qcena-muted-dark">
                {featured.length} banners na homepage
              </Text>
            </View>

            <Pressable
              onPress={openCreate}
              className="flex-row items-center gap-1.5 rounded-2xl bg-brand-500 px-4 py-2.5 active:opacity-85"
            >
              <AppIcon name="plus" size={16} color="#FFFFFF" />
              <Text className="text-xs font-bold text-white">Novo Destaque</Text>
            </Pressable>
          </View>

          {/* Pesquisa */}
          <View className="flex-row items-center gap-2 rounded-2xl border border-qcena-border bg-white px-3.5 py-2.5 dark:border-qcena-border-dark dark:bg-surface-dark-card">
            <AppIcon name="search" size={17} color="#9A8F85" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Pesquisar destaque ou produto..."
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
            <CatalogLoadingView label="A carregar destaques..." />
          ) : filteredFeatured.length === 0 ? (
            <CatalogEmptyState
              icon="featured"
              title="Nenhum destaque encontrado"
              description={
                search
                  ? "Nenhum banner corresponde à pesquisa."
                  : "Cria o primeiro banner de destaque para a homepage."
              }
              actionLabel={search ? undefined : "Criar destaque"}
              onAction={search ? undefined : openCreate}
            />
          ) : (
            <View className="gap-3">
              {filteredFeatured.map((item) => (
                <FeaturedCard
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

      <FeaturedFormModal
        visible={formVisible}
        featuredId={editingFeaturedId}
        products={products}
        onClose={() => setFormVisible(false)}
        onSaved={() => reload(true)}
      />

      <ConfirmDeleteModal
        visible={Boolean(deletingItem)}
        title="Apagar Destaque"
        itemLabel={deletingItem?.title ?? ""}
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={() => setDeletingItem(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </View>
  );
}
