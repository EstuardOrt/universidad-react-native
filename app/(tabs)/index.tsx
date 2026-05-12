import { UDVButton, UDVCard, UDVContainer, UDVHeading, UDVInput } from "@/components/ui";
import { getServerIP, setServerIP } from "@/services/api";
import React, { useEffect, useState } from "react";
import { Alert, Image, ScrollView, Text, View } from "react-native";

export default function WelcomeScreen() {
  const [ip, setIp] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadIP = async () => {
      const savedIP = await getServerIP();
      setIp(savedIP);
    };
    loadIP();
  }, []);

  const handleSaveIP = async () => {
    if (!ip) {
      Alert.alert("Error", "Por favor ingresa una IP o URL válida.");
      return;
    }
    setLoading(true);
    try {
      await setServerIP(ip);
      Alert.alert("Éxito", "Configuración de servidor actualizada.");
    } catch (error) {
      Alert.alert("Error", "No se pudo guardar la configuración.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <UDVContainer className="bg-white" keyboardAvoiding>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 16 }}>
        <Image
          source={require("@/assets/images/logo_universidad.png")}
          className="w-48 h-48 mb-8"
          resizeMode="contain"
        />
        <UDVHeading className="text-center">Bienvenido</UDVHeading>
        <Text className="text-slate-600 text-center mt-4 text-lg px-6 mb-8">
          Explora las facultades, investigaciones e investigadores de la
          institución.
        </Text>

        <UDVCard className="w-full max-w-md">
          <Text className="text-udvblue font-bold text-xl mb-4 text-center">Configuración de Servidor</Text>
          <UDVInput
            label="IP / URL del Servidor"
            placeholder="Ej: 192.168.1.10"
            value={ip}
            onChangeText={setIp}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <UDVButton
            label={loading ? "Guardando..." : "Guardar IP"}
            onPress={handleSaveIP}
            disabled={loading}
          />
        </UDVCard>
      </ScrollView>
    </UDVContainer>
  );
}
