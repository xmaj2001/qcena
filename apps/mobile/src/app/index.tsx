import { useRouter } from "expo-router";
import { Image, Pressable, StatusBar, Text, View } from "react-native";

import { useIsOnline, useNetworkStatus } from "@/shared/hooks/use-is-online";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isOnline = useIsOnline();
  const network = useNetworkStatus();

  return (
    <View className="flex-1 bg-[#FBF5E9]">
      <StatusBar hidden />
      {/* Imagem de fundo: encosta no topo, sem paddingTop */}
      <View className="h-[65%] w-full">
        <Image
          source={require("@/assets/images/banner01.png")}
          className="h-full w-full"
          // contentFit="cover"
        />
      </View>
      {/* Conteúdo: sobe um bocado por cima do fade */}
      <View className="-mt-20 items-center px-8">
        <View className="flex items-center gap-4">
          <Text className="font-display text-4xl text-primary">Qcena</Text>
          <View className="h-[2px] w-[200px] bg-primary opacity-40" />
        </View>
        <Text className="mt-4 text-center text-[13px] leading-6 text-black">
          Uma plataforma angolana para descobrir, divulgar e comprar produtos de
          várias categorias. Encontra o que procuras e combina a compra e a
          entrega directamente com a nossa equipa
        </Text>
      </View>

      <View
        className="absolute left-0 right-0 items-center px-8"
        style={{ bottom: insets.bottom + 64 }}
      >
        <Pressable
          onPress={() => router.push("/shop")}
          className="h-[56px] w-full items-center justify-center rounded-2xl bg-primary active:opacity-80"
        >
          <Text className="font-poppins text-md text-white">Continuar</Text>
        </Pressable>
      </View>
    </View>
  );
}
