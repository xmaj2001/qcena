import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// tipo tirado do próprio Tabs, assim acompanha a versão do SDK
type TabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>["tabBar"]>
>[0];

type BottomNavProps = TabBarProps & {
  onCenterPress?: () => void;
  notificationCount?: number;
};

type IconName = ComponentProps<typeof Ionicons>["name"];

type NavItemConfig = {
  name: string;
  defaultLabel: string;
  active: IconName;
  inactive: IconName;
};

const LEFT_ITEMS: NavItemConfig[] = [
  {
    name: "index",
    defaultLabel: "Home",
    active: "home",
    inactive: "home-outline",
  },
  {
    name: "explore",
    defaultLabel: "Explore",
    active: "compass",
    inactive: "compass-outline",
  },
];

const RIGHT_ITEMS: NavItemConfig[] = [
  {
    name: "notifications",
    defaultLabel: "Notifications",
    active: "notifications",
    inactive: "notifications-outline",
  },
  {
    name: "account",
    defaultLabel: "Account",
    active: "radio-button-on",
    inactive: "radio-button-on",
  },
];

export function BottomNav({
  state,
  descriptors,
  emitter,
  navigateToTab,
  onCenterPress,
  notificationCount,
}: BottomNavProps) {
  const insets = useSafeAreaInsets();
  const activeRoute = state.routes[state.index];
  const activeOptions = activeRoute
    ? descriptors[activeRoute.key]?.options
    : undefined;

  if (
    activeOptions &&
    "tabBarStyle" in activeOptions &&
    (activeOptions.tabBarStyle as { display?: string } | undefined)?.display ===
      "none"
  ) {
    return null;
  }

  const renderTabItem = (item: NavItemConfig) => {
    const routeIndex = state.routes.findIndex((r) => r.name === item.name);
    const route = routeIndex >= 0 ? state.routes[routeIndex] : undefined;
    const descriptor = route ? descriptors[route.key] : undefined;
    const options = descriptor?.options;
    const isFocused = route ? state.index === routeIndex : false;

    const label =
      typeof options?.tabBarLabel === "string"
        ? options.tabBarLabel
        : (options?.title ?? item.defaultLabel);

    const rawBadge =
      options?.tabBarBadge ??
      (item.name === "notifications" ? notificationCount : undefined);
    const hasBadge =
      rawBadge !== undefined &&
      rawBadge !== null &&
      rawBadge !== "" &&
      rawBadge !== 0;

    const handlePress = () => {
      if (!route) return;

      const event = emitter.emit({
        type: "tabPress",
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigateToTab(route.key);
      }
    };

    const handleLongPress = () => {
      if (!route) return;

      emitter.emit({
        type: "tabLongPress",
        target: route.key,
      });
    };

    return (
      <Pressable
        key={item.name}
        onPress={handlePress}
        onLongPress={handleLongPress}
        accessibilityRole="tab"
        accessibilityState={{ selected: isFocused }}
        accessibilityLabel={options?.tabBarAccessibilityLabel ?? label}
        className="h-full flex-1 items-center justify-center active:opacity-75"
      >
        <View className="relative items-center justify-center">
          <Ionicons
            name={isFocused ? item.active : item.inactive}
            size={20}
            color={isFocused ? "#FFFFFF" : "#FFFFFF"}
          />

          {hasBadge ? (
            <View
              className="absolute -right-2.5 -top-1.5 min-w-[16px] items-center justify-center rounded-full border border-white bg-[#F43F5E] px-1"
              style={{ height: 16 }}
            >
              <Text className="font-sans-bold text-[9px] leading-[11px] text-white">
                {String(rawBadge)}
              </Text>
            </View>
          ) : null}
        </View>

        <Text
          numberOfLines={1}
          className={`mt-1 text-[10px] ${
            isFocused
              ? "font-sans-semibold text-white"
              : "font-sans text-white/90"
          }`}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      className="absolute bottom-0 left-0 right-0 px-3 pt-3"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
    >
      <View className="relative mx-auto w-full max-w-[440px]">
        {/* Barra flutuante principal */}
        <View
          className="h-[60px] flex-row items-center rounded-[30px] border border-white/60 bg-primary px-2"
          style={{
            shadowColor: "#151A2A",
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.16,
            shadowRadius: 16,
            elevation: 8,
          }}
        >
          <View className="h-full flex-1 flex-row items-center">
            {LEFT_ITEMS.map(renderTabItem)}
          </View>

          {/* Espaço reservado para o botão concêntrico central */}
          <View className="w-[62px]" />

          <View className="h-full flex-1 flex-row items-center">
            {RIGHT_ITEMS.map(renderTabItem)}
          </View>
        </View>

        {/* Botão concêntrico central elevado */}
        <View
          pointerEvents="box-none"
          className="absolute left-0 right-0 items-center"
          style={{ top: -8 }}
        >
          <Pressable
            onPress={onCenterPress}
            accessibilityRole="button"
            accessibilityLabel="Ação central"
            className="active:scale-95 active:opacity-90"
            style={{
              shadowColor: "#000000",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.15,
              shadowRadius: 10,
              elevation: 10,
            }}
          >
            <LinearGradient
              colors={["rgba(255, 255, 255, 0.9)", "rgba(226, 232, 240, 0.8)"]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                padding: 4,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View className="h-[44px] w-[44px] items-center justify-center rounded-full bg-primary">
                <View className="h-[38px] w-[38px] items-center justify-center rounded-full border border-[#C7D2FE] bg-[#FBF9F5]">
                  <View className="h-[14px] w-[14px] rounded-full border-2 border-primary" />
                </View>
              </View>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
