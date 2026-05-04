import {
  UDVButton,
  UDVCard,
  UDVContainer,
  UDVHeading,
  UDVInput,
} from "@/components/ui";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, View, ActivityIndicator, KeyboardAvoidingView, Platform } from "react-native";
import { facultadService } from "@/services/facultadService";

const RegisterFacultad = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    nombre: "",
    siglas: "",
    nombreDecano: "",
    telefono: "",
    correo: "",
  });

  const handleRegister = async () => {
    if (!form.nombre || !form.siglas) {
      Alert.alert("Error", "El nombre y las siglas son obligatorios.");
      return;
    }

    setLoading(true);
    try {
      await facultadService.createFacultad(form);
      Alert.alert("Éxito", "Facultad registrada correctamente.");
      router.back();
    } catch (error: any) {
      console.error("Error al registrar:", error);
      const msg = error.response?.data?.message || "No se pudo conectar con el servidor.";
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
          title: "Registrar Facultad",
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: "#083e8c", // udvblue
        }}
      />
      <UDVContainer edges={["bottom", "left", "right"]}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
          keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            <UDVCard>
              <View className="mb-6">
                <UDVHeading>Nueva Facultad</UDVHeading>
              </View>

              <UDVInput
                label="Nombre de la Facultad"
                placeholder="Ej. Facultad de Ingeniería"
                value={form.nombre}
                onChangeText={(text) => setForm({ ...form, nombre: text })}
                editable={!loading}
              />

              <UDVInput
                label="Siglas"
                placeholder="Ej. FI"
                value={form.siglas}
                onChangeText={(text) => setForm({ ...form, siglas: text })}
                editable={!loading}
              />

              <UDVInput
                label="Nombre del Decano"
                placeholder="Ej. Ing. Pedro Paredes"
                value={form.nombreDecano}
                onChangeText={(text) => setForm({ ...form, nombreDecano: text })}
                editable={!loading}
              />

              <UDVInput
                label="Teléfono"
                placeholder="Ej. 12345678"
                keyboardType="phone-pad"
                value={form.telefono}
                onChangeText={(text) => setForm({ ...form, telefono: text })}
                editable={!loading}
              />

              <UDVInput
                label="Correo Electrónico"
                placeholder="Ej. ingenieria@universidad.edu"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={form.correo}
                onChangeText={(text) => setForm({ ...form, correo: text })}
                editable={!loading}
              />

              <View className="mt-4 gap-4 pb-10">
                {loading ? (
                  <ActivityIndicator size="large" color="#083e8c" />
                ) : (
                  <>
                    <UDVButton
                      label="Registrar Facultad"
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
        </KeyboardAvoidingView>
      </UDVContainer>
    </>
  );
};

export default RegisterFacultad;
