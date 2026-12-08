import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "nativewind";

import { AppShell } from "@/shared/components/navigation/app-shell";

export default function RootLayout() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} animated />
      <AppShell />
    </>
  );
}
