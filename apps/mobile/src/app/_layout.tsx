import "@/global.css";

import { JuliusSansOne_400Regular } from "@expo-google-fonts/julius-sans-one/400Regular";
import { Poppins_400Regular } from "@expo-google-fonts/poppins/400Regular";
import { Poppins_500Medium } from "@expo-google-fonts/poppins/500Medium";
import { Poppins_600SemiBold } from "@expo-google-fonts/poppins/600SemiBold";
import { Poppins_700Bold } from "@expo-google-fonts/poppins/700Bold";
import { Poppins_800ExtraBold } from "@expo-google-fonts/poppins/800ExtraBold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { cssInterop, useColorScheme } from "nativewind";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { SplashOverlay } from "@/shared/components/splash-overlay";
import { UpdatesProvider } from "@/shared/updates";
import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";

cssInterop(Image, { className: "style" });
// cssInterop(Tabs, { className: "style" });

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const [fontsLoaded, fontError] = useFonts({
    JuliusSansOne_400Regular,
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      {/* <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
       
      </ThemeProvider> */}

      <UpdatesProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="admin" options={{ gestureEnabled: false }} />
        </Stack>
        <SplashOverlay ready={fontsLoaded || Boolean(fontError)} />
      </UpdatesProvider>
    </SafeAreaProvider>
  );
}
