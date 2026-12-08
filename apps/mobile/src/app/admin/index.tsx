import { useRouter } from "expo-router";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";

import { CatalogErrorBanner, useCatalogOverview } from "@/features/products";
import { AppIcon, type AppIconName } from "@/shared/components/app-icon";
import { useIsOnline, useNetworkStatus } from "@/shared/hooks/use-is-online";
import { StatusBar } from "expo-status-bar";

type StatCardConfig = {
  href: "/products" | "/featured" | "/categories";
  label: string;
  count: number;
  icon: AppIconName;
  description: string;
};

export default function HomeScreen() {
  const router = useRouter();
  const isOnline = useIsOnline();
  const network = useNetworkStatus();
  const { data, isLoading, isRefreshing, error, reload } = useCatalogOverview();

  const cards: StatCardConfig[] = [
    {
      href: "/products",
      label: "Produtos",
      count: data.products.length,
      icon: "products",
      description: "Gerir produtos, preços, stock e especificações técnicas",
    },
    {
      href: "/featured",
      label: "Destaques",
      count: data.featured.length,
      icon: "featured",
      description: "Banners da homepage e produtos em destaque",
    },
    {
      href: "/categories",
      label: "Categorias",
      count: data.categories.length,
      icon: "categories",
      description: "Categorias para organizar o catálogo Qcena",
    },
  ];

  return (
    <ScrollView
      className="flex-1 bg-surface-light dark:bg-surface-dark"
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
      <View className="mx-auto w-full max-w-3xl gap-5">
        {/* Hero Qcena */}
        <StatusBar style="inverted" />
        <View className="overflow-hidden rounded-3xl bg-brand-500 p-6 shadow-sm dark:bg-brand-600">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2 rounded-full bg-white/20 px-3 py-1">
              <AppIcon name="shield" size={14} color="#FFFFFF" />
              <Text className="text-[11px] font-bold text-white">
                QCENA · Gestão de Catálogo
              </Text>
            </View>

            <Pressable
              onPress={() => void reload(true)}
              accessibilityLabel="Atualizar painel"
              className="h-10 w-10 items-center justify-center rounded-2xl bg-white/20 active:opacity-80"
            >
              <AppIcon name="refresh" size={18} color="#FFFFFF" />
            </Pressable>
          </View>

          <Text className="mt-4 text-2xl font-extrabold tracking-tight text-white">
            Painel Qcena Mobile
          </Text>
          <Text className="mt-1.5 text-sm leading-5 text-brand-50">
            Cria, edita e organiza produtos, destaques e categorias diretamente
            ligado à API da Qcena.
          </Text>

          <View className="mt-5 flex-row flex-wrap gap-2.5">
            <Pressable
              onPress={() => router.navigate("/products")}
              className="flex-row items-center gap-2 rounded-2xl bg-white px-4 py-2.5 active:opacity-85"
            >
              <AppIcon name="products" size={15} color="#B3320F" />
              <Text className="text-xs font-extrabold text-brand-700">
                Gerir Produtos
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.navigate("/featured")}
              className="flex-row items-center gap-2 rounded-2xl bg-qcena-night/25 px-4 py-2.5 active:opacity-80"
            >
              <AppIcon name="featured" size={15} color="#FFFFFF" />
              <Text className="text-xs font-bold text-white">Destaques</Text>
            </Pressable>
          </View>
        </View>

        {error && (
          <CatalogErrorBanner
            message={error}
            onRetry={() => void reload(false)}
          />
        )}

        {/* Resumo do Catálogo */}
        <View className="gap-3">
          <View className="flex-row items-center justify-between px-1">
            <Text className="text-sm font-extrabold text-qcena-foreground dark:text-qcena-foreground-dark">
              Resumo do Catálogo
            </Text>
            <Text className="text-xs font-medium text-qcena-muted dark:text-qcena-muted-dark">
              {isLoading ? "A sincronizar..." : "Atualizado"}
            </Text>
          </View>

          <View className="gap-3">
            {cards.map((card) => (
              <Pressable
                key={card.href}
                onPress={() => router.navigate(card.href)}
                className="flex-row items-center justify-between rounded-2xl border border-qcena-border bg-white p-4 active:opacity-85 dark:border-qcena-border-dark dark:bg-surface-dark-card"
              >
                <View className="flex-1 flex-row items-center gap-3.5 pr-3">
                  <View className="h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-950">
                    <AppIcon name={card.icon} size={22} color="#F9572A" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-extrabold text-qcena-foreground dark:text-qcena-foreground-dark">
                      {card.label}
                    </Text>
                    <Text className="mt-0.5 text-xs leading-4 text-qcena-muted dark:text-qcena-muted-dark">
                      {card.description}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center gap-2.5">
                  <View className="min-w-[42px] items-center rounded-2xl bg-surface-light-muted px-3 py-1.5 dark:bg-surface-dark-muted">
                    <Text className="text-base font-extrabold text-brand-600 dark:text-brand-400">
                      {isLoading ? "—" : card.count}
                    </Text>
                  </View>
                  <AppIcon name="chevronRight" size={16} color="#9A8F85" />
                </View>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Estado da ligação */}
        <Pressable
          onPress={() => router.navigate("/explore")}
          className="rounded-2xl border border-qcena-border bg-white p-4 active:opacity-85 dark:border-qcena-border-dark dark:bg-surface-dark-card"
        >
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 flex-row items-center gap-3">
              <View
                className={`h-10 w-10 items-center justify-center rounded-2xl ${
                  isOnline
                    ? "bg-emerald-50 dark:bg-emerald-950"
                    : "bg-amber-50 dark:bg-amber-950"
                }`}
              >
                <AppIcon
                  name={isOnline ? "wifi" : "wifiOff"}
                  size={19}
                  color={isOnline ? "#059669" : "#D97706"}
                />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
                  Ligação à API ({network.label})
                </Text>
                <Text className="mt-0.5 text-[11px] text-qcena-muted dark:text-qcena-muted-dark">
                  {isOnline
                    ? "Pronto para consultar e guardar alterações"
                    : "Sem ligação à internet neste momento"}
                </Text>
              </View>
            </View>

            <View
              className={`rounded-full px-3 py-1 ${
                isOnline
                  ? "bg-emerald-100 dark:bg-emerald-950"
                  : "bg-amber-100 dark:bg-amber-950"
              }`}
            >
              <Text
                className={`text-[10px] font-extrabold ${
                  isOnline
                    ? "text-emerald-700 dark:text-emerald-300"
                    : "text-amber-700 dark:text-amber-300"
                }`}
              >
                {isOnline ? "ONLINE" : "OFFLINE"}
              </Text>
            </View>
          </View>
        </Pressable>
      </View>
    </ScrollView>
  );
}
