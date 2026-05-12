import {
  UDVButton,
  UDVCard,
  UDVContainer,
  UDVHeading,
  UDVInput,
} from "@/components/ui";
import { facultadService } from "@/services/facultadService";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, View } from "react-native";

const RegisterCarrera = () => {
  const { id, nombreFacultad } = useLocalSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    nombre: "",
    duracionAnios: "",
  });

  const handleRegister = async () => {
    if (!form.nombre || !form.duracionAnios) {
      Alert.alert("Error", "Todos los campos son obligatorios.");
      return;
    }

    setLoading(true);
    try {
      await facultadService.createCarrera({
        nombre: form.nombre,
        duracionAnios: Number(form.duracionAnios),
        facultad: { id: Number(id) },
      });
      Alert.alert("Éxito", "Carrera registrada correctamente.");
      router.back();
    } catch (error: any) {
      console.error("Error al registrar carrera:", error);
      const msg =
        error.response?.data?.message || "No se pudo conectar con el servidor.";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Registrar Carrera",
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: "#083e8c",
        }}
      />
      <UDVContainer keyboardAvoiding edges={["bottom", "left", "right"]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <UDVCard>
            <View className="mb-6">
              <UDVHeading>Nueva Carrera</UDVHeading>
              <Text className="text-slate-500 mt-1">
                Para: {nombreFacultad}
              </Text>
            </View>

            <UDVInput
              label="Nombre de la Carrera"
              placeholder="Ej. Ingeniería en Sistemas"
              value={form.nombre}
              onChangeText={(text) => setForm({ ...form, nombre: text })}
              editable={!loading}
            />

            <UDVInput
              label="Duración (años)"
              placeholder="Ej. 5"
              keyboardType="numeric"
              value={form.duracionAnios}
              onChangeText={(text) => setForm({ ...form, duracionAnios: text })}
              editable={!loading}
            />

            <View className="mt-4 gap-4 pb-10">
              {loading ? (
                <ActivityIndicator size="large" color="#083e8c" />
              ) : (
                <>
                  <UDVButton
                    label="Guardar Carrera"
                    variant="primary"
                    onPress={handleRegister}
                  />
                  <UDVButton
                    label="Cancelar"
                    variant="outline"
                    onPress={() => router.back()}
                  />
                </>
              )}
            </View>
          </UDVCard>
        </ScrollView>
      </UDVContainer>
    </>
  );
};

export default RegisterCarrera;
