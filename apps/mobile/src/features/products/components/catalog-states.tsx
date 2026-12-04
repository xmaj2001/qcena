import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { AppIcon, type AppIconName } from "@/shared/components/app-icon";

export function CatalogLoadingView({
  label = "A carregar dados...",
}: {
  label?: string;
}) {
  return (
    <View className="items-center justify-center rounded-3xl border border-qcena-border bg-white px-6 py-12 dark:border-qcena-border-dark dark:bg-surface-dark-card">
      <ActivityIndicator size="large" color="#F9572A" />
      <Text className="mt-3 text-xs font-medium text-qcena-muted dark:text-qcena-muted-dark">
        {label}
      </Text>
    </View>
  );
}

export function CatalogErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View className="rounded-2xl border border-red-300 bg-red-50 p-4 dark:border-red-800/70 dark:bg-red-950/50">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-xs font-bold text-red-800 dark:text-red-200">
            Erro na operação
          </Text>
          <Text className="mt-1 text-xs leading-4 text-red-700 dark:text-red-300">
            {message}
          </Text>
        </View>
        {onRetry && (
          <Pressable
            onPress={onRetry}
            className="rounded-xl bg-red-600 px-3 py-1.5 active:opacity-85"
          >
            <Text className="text-[11px] font-bold text-white">Tentar</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export function CatalogEmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: AppIconName;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View className="items-center rounded-3xl border border-dashed border-qcena-border bg-white px-6 py-10 dark:border-qcena-border-dark dark:bg-surface-dark-card">
      <View className="h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-950">
        <AppIcon name={icon} size={22} color="#F9572A" />
      </View>
      <Text className="mt-3 text-center text-sm font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
        {title}
      </Text>
      <Text className="mt-1 text-center text-xs leading-5 text-qcena-muted dark:text-qcena-muted-dark">
        {description}
      </Text>
      {actionLabel && onAction && (
        <Pressable
          onPress={onAction}
          className="mt-4 flex-row items-center gap-1.5 rounded-2xl bg-brand-500 px-4 py-2.5 active:opacity-85"
        >
          <AppIcon name="plus" size={15} color="#FFFFFF" />
          <Text className="text-xs font-bold text-white">{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}
