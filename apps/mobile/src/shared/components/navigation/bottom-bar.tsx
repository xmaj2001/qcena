import {
  TabList,
  TabTrigger,
  type TabTriggerSlotProps,
} from "expo-router/ui";
import { useColorScheme } from "nativewind";
import { Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppIcon, type AppIconName } from "@/shared/components/app-icon";

type TabButtonProps = TabTriggerSlotProps & {
  icon: AppIconName;
  label: string;
};

function BottomTabButton({
  icon,
  label,
  isFocused,
  ref: _ref,
  ...pressableProps
}: TabButtonProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const activeColor = isDark ? "#FF9B77" : "#F9572A";
  const inactiveColor = isDark ? "#B0A79A" : "#635B53";

  return (
    <Pressable
      {...pressableProps}
      accessibilityRole="tab"
      accessibilityState={{ selected: Boolean(isFocused) }}
      className={`relative flex-1 items-center justify-center gap-1 rounded-2xl px-2 py-2 active:opacity-80 ${
        isFocused
          ? "bg-brand-50 dark:bg-brand-950/90"
          : "bg-transparent"
      }`}
    >
      <AppIcon
        name={icon}
        size={19}
        color={isFocused ? activeColor : inactiveColor}
      />

      <Text
        numberOfLines={1}
        className={`text-[11px] font-bold ${
          isFocused
            ? "text-brand-600 dark:text-brand-300"
            : "text-qcena-muted dark:text-qcena-muted-dark"
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * BottomBar personalizada com `expo-router/ui` e NativeWind.
 * Respeita automaticamente o recorte inferior (SafeArea).
 */
export function BottomBar() {
  const insets = useSafeAreaInsets();

  const bottomPadding = Math.max(
    insets.bottom,
    Platform.OS === "web" ? 14 : 10,
  );

  return (
    <View
      style={{ paddingBottom: bottomPadding }}
      className="bg-surface-light px-4 pt-2 dark:bg-surface-dark"
    >
      <TabList asChild>
        <View className="mx-auto w-full max-w-xl flex-row items-center gap-1 rounded-3xl border border-qcena-border bg-white p-1.5 shadow-sm dark:border-qcena-border-dark dark:bg-surface-dark-card">
          <TabTrigger name="index" href="/" asChild>
            <BottomTabButton icon="home" label="Início" />
          </TabTrigger>

          <TabTrigger name="products" href="/products" asChild>
            <BottomTabButton icon="products" label="Produtos" />
          </TabTrigger>

          <TabTrigger name="featured" href="/featured" asChild>
            <BottomTabButton icon="featured" label="Destaques" />
          </TabTrigger>

          <TabTrigger name="categories" href="/categories" asChild>
            <BottomTabButton icon="categories" label="Categorias" />
          </TabTrigger>
        </View>
      </TabList>
    </View>
  );
}
