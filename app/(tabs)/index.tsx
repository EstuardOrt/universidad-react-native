import { UDVContainer, UDVHeading } from "@/components/ui";
import React from "react";
import { Image, Text, View } from "react-native";

export default function WelcomeScreen() {
  return (
    <UDVContainer className="items-center justify-center flex-1 bg-white">
      <View className="items-center justify-center p-4">
        <Image
          source={require("@/assets/images/logo_universidad.png")}
          className="w-48 h-48 mb-8"
          resizeMode="contain"
        />
        <UDVHeading className="text-center">Bienvenido</UDVHeading>
        <Text className="text-slate-600 text-center mt-4 text-lg px-6">
          Explora las facultades, investigaciones e investigadores de la
          institución.
        </Text>
      </View>
    </UDVContainer>
  );
}
