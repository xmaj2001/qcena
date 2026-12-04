import { Pressable, Text, View } from "react-native";

import { AppIcon } from "@/shared/components/app-icon";
import type {
  CategoryItem,
  FeaturedListItem,
  ProductListItem,
} from "../types/catalog.types";

type ActionButtonsProps = {
  onEdit: () => void;
  onDelete: () => void;
};

function CardActionButtons({ onEdit, onDelete }: ActionButtonsProps) {
  return (
    <View className="flex-row items-center gap-2">
      <Pressable
        onPress={onEdit}
        accessibilityLabel="Editar"
        className="h-9 w-9 items-center justify-center rounded-xl bg-brand-50 active:opacity-75 dark:bg-brand-950"
      >
        <AppIcon name="edit" size={16} color="#F9572A" />
      </Pressable>

      <Pressable
        onPress={onDelete}
        accessibilityLabel="Apagar"
        className="h-9 w-9 items-center justify-center rounded-xl bg-red-50 active:opacity-75 dark:bg-red-950/60"
      >
        <AppIcon name="trash" size={16} color="#DC2626" />
      </Pressable>
    </View>
  );
}

export function ProductCard({
  item,
  onEdit,
  onDelete,
}: {
  item: ProductListItem;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const inStock = item.stock > 0;

  return (
    <Pressable
      onPress={onEdit}
      className="rounded-2xl border border-qcena-border bg-white p-4 active:opacity-90 dark:border-qcena-border-dark dark:bg-surface-dark-card"
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <View className="flex-row flex-wrap items-center gap-2">
            <View className="rounded-full bg-brand-50 px-2.5 py-0.5 dark:bg-brand-950">
              <Text className="text-[11px] font-bold text-brand-600 dark:text-brand-300">
                {item.category.name}
              </Text>
            </View>
            <View
              className={`rounded-full px-2.5 py-0.5 ${
                inStock
                  ? "bg-emerald-50 dark:bg-emerald-950/60"
                  : "bg-red-50 dark:bg-red-950/60"
              }`}
            >
              <Text
                className={`text-[11px] font-bold ${
                  inStock
                    ? "text-emerald-700 dark:text-emerald-300"
                    : "text-red-700 dark:text-red-300"
                }`}
              >
                {inStock ? `${item.stock} un.` : "Sem stock"}
              </Text>
            </View>
          </View>

          <Text className="mt-2 text-base font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
            {item.name}
          </Text>
          <Text className="mt-0.5 font-mono text-[11px] text-qcena-muted dark:text-qcena-muted-dark">
            /{item.slug}
          </Text>
        </View>

        <CardActionButtons onEdit={onEdit} onDelete={onDelete} />
      </View>

      <View className="mt-3 flex-row items-center justify-between border-t border-qcena-border pt-3 dark:border-qcena-border-dark">
        <Text className="text-sm font-extrabold text-brand-600 dark:text-brand-400">
          {item.price}
        </Text>
        <View className="flex-row items-center gap-1">
          <AppIcon name="featured" size={13} color="#F59E0B" />
          <Text className="text-xs font-semibold text-qcena-muted dark:text-qcena-muted-dark">
            {item.rating.toFixed(1)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export function CategoryCard({
  item,
  onEdit,
  onDelete,
}: {
  item: CategoryItem;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Pressable
      onPress={onEdit}
      className="rounded-2xl border border-qcena-border bg-white p-4 active:opacity-90 dark:border-qcena-border-dark dark:bg-surface-dark-card"
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 flex-row items-start gap-3">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-950">
            <AppIcon name="categories" size={18} color="#F9572A" />
          </View>
          <View className="flex-1">
            <Text className="text-base font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
              {item.name}
            </Text>
            <Text className="mt-0.5 font-mono text-[11px] text-brand-600 dark:text-brand-400">
              /{item.slug}
            </Text>
            {item.description && (
              <Text
                numberOfLines={2}
                className="mt-1.5 text-xs leading-4 text-qcena-muted dark:text-qcena-muted-dark"
              >
                {item.description}
              </Text>
            )}
          </View>
        </View>

        <CardActionButtons onEdit={onEdit} onDelete={onDelete} />
      </View>
    </Pressable>
  );
}

export function FeaturedCard({
  item,
  onEdit,
  onDelete,
}: {
  item: FeaturedListItem;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const isLightText = item.textColor !== "dark";

  return (
    <Pressable
      onPress={onEdit}
      className="rounded-2xl border border-qcena-border bg-white p-4 active:opacity-90 dark:border-qcena-border-dark dark:bg-surface-dark-card"
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <View className="flex-row flex-wrap items-center gap-2">
            <View className="rounded-full bg-brand-50 px-2.5 py-0.5 dark:bg-brand-950">
              <Text className="text-[11px] font-bold text-brand-600 dark:text-brand-300">
                {item.product.name}
              </Text>
            </View>
            <View
              className={`rounded-full px-2.5 py-0.5 ${
                isLightText
                  ? "bg-qcena-night dark:bg-surface-dark-muted"
                  : "bg-surface-light-muted dark:bg-qcena-paper"
              }`}
            >
              <Text
                className={`text-[10px] font-bold ${
                  isLightText ? "text-white" : "text-qcena-foreground"
                }`}
              >
                {isLightText ? "Texto Claro" : "Texto Escuro"}
              </Text>
            </View>
          </View>

          <Text className="mt-2 text-base font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
            {item.title}
          </Text>
          <Text className="mt-0.5 font-mono text-[11px] text-qcena-muted dark:text-qcena-muted-dark">
            /{item.product.slug}
          </Text>
        </View>

        <CardActionButtons onEdit={onEdit} onDelete={onDelete} />
      </View>
    </Pressable>
  );
}
