import {
  UDVButton,
  UDVCard,
  UDVContainer,
  UDVHeading,
  UDVInput,
} from "@/components/ui";
import { useForm } from "@/hooks/useForm";
import { facultadService } from "@/services/facultadService";
import { Stack, useRouter } from "expo-router";
import { ActivityIndicator, Alert, ScrollView, View } from "react-native";

const RegisterFacultad = () => {
  const router = useRouter();

  const {
    values: form,
    isSubmitting: loading,
    handleChange,
    handleSubmit,
  } = useForm({
    initialValues: {
      nombre: "",
      siglas: "",
      nombreDecano: "",
      telefono: "",
      correo: "",
    },
    onSubmit: async (values) => {
      if (!values.nombre || !values.siglas || !values.nombreDecano) {
        Alert.alert("Error", "Los campos con * son obligatorios.");
        return;
      }

      try {
        await facultadService.createFacultad(values);
        Alert.alert("Éxito", "Facultad registrada correctamente.");
        router.back();
      } catch (error: any) {
        console.error("Error al registrar facultad:", error);
        const msg =
          error.response?.data?.message || "No se pudo conectar con el servidor.";
        Alert.alert("Error", msg);
      }
    },
  });

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Registrar Facultad",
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
            <UDVHeading className="mb-6">Nueva Facultad</UDVHeading>

            <UDVInput
              label="Nombre de la Facultad *"
              placeholder="Ej. Facultad de Ingeniería"
              value={form.nombre}
              onChangeText={(text) => handleChange("nombre", text)}
              editable={!loading}
            />

            <UDVInput
              label="Siglas *"
              placeholder="Ej. FIUDV"
              value={form.siglas}
              onChangeText={(text) => handleChange("siglas", text)}
              editable={!loading}
            />

            <UDVInput
              label="Nombre del Decano *"
              placeholder="Ej. Ing. Mario Pérez"
              value={form.nombreDecano}
              onChangeText={(text) => handleChange("nombreDecano", text)}
              editable={!loading}
            />

            <UDVInput
              label="Teléfono"
              placeholder="Ej. 1234-5678"
              keyboardType="phone-pad"
              value={form.telefono}
              onChangeText={(text) => handleChange("telefono", text)}
              editable={!loading}
            />

            <UDVInput
              label="Correo Electrónico"
              placeholder="Ej. facultad@udv.edu.gt"
              keyboardType="email-address"
              autoCapitalize="none"
              value={form.correo}
              onChangeText={(text) => handleChange("correo", text)}
              editable={!loading}
            />

            <View className="mt-4 gap-4 pb-10">
              {loading ? (
                <ActivityIndicator size="large" color="#083e8c" />
              ) : (
                <>
                  <UDVButton
                    label="Guardar Facultad"
                    variant="primary"
                    onPress={handleSubmit}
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

export default RegisterFacultad;
