import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Text, View } from "react-native";

export default function TopBar() {
  return (
    <View className="flex-row items-center justify-between px-4">
      <View className="flex-row items-center gap-2">
        <Image
          source={require("@/assets/images/expo-logo.png")}
          className="h-9 w-9"
          contentFit="contain"
        />
        <Text className="text-xs font-display font-bold tracking-widest text-primary">
          QCENA
        </Text>
      </View>
      <View className="flex-row items-center gap-4">
        <View>
          <Ionicons name="notifications-outline" size={24} />
          <View className="absolute right-0 top-0 h-2 w-2 rounded-full bg-primary" />
        </View>
        <Image
          source={{ uri: "https://i.pravatar.cc/100?img=47" }}
          style={{ width: 36, height: 36, borderRadius: 18 }}
        />
      </View>
    </View>
  );
}
