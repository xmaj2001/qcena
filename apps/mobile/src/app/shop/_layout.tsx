import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";

export default function TabsLayout() {
  return (
    <View className="flex-1 bg-background">
      <Tabs screenOptions={{ headerShown: false }}>
        <Tabs.Screen name="index" options={{ title: "Home" }} />
      </Tabs>
      <StatusBar style="dark" hidden={false} animated />
    </View>
  );
}
