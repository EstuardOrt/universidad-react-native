import {
  UDVButton,
  UDVCard,
  UDVContainer,
  UDVHeading,
  UDVInput,
} from "@/components/ui";
import { useForm } from "@/hooks/useForm";
import { facultadService } from "@/services/facultadService";
import { Carrera, Facultad } from "@/types/api";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const CarrerasByFacultad = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [facultad, setFacultad] = useState<Facultad | null>(null);
  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isEditingFacultad, setIsEditingFacultad] = useState(false);
  const [editingCarreraId, setEditingCarreraId] = useState<number | null>(null);

  const facultyForm = useForm({
    initialValues: {
      nombre: "",
      siglas: "",
      nombreDecano: "",
      telefono: "",
      correo: "",
    },
    onSubmit: async (values) => {
      if (!facultad?.id) return;

      if (!values.nombre || !values.siglas || !values.nombreDecano) {
        Alert.alert("Error", "Por favor completa los campos obligatorios.");
        return;
      }

      try {
        await facultadService.updateFacultad(facultad.id, values);
        Alert.alert("Éxito", "Facultad actualizada correctamente.");
        setIsEditingFacultad(false);
        fetchData();
      } catch (error) {
        Alert.alert("Error", "No se pudo actualizar la facultad.");
      }
    },
  });

  const careerForm = useForm({
    initialValues: {
      nombre: "",
      duracionAnios: "",
    },
    onSubmit: async (values) => {
      if (!editingCarreraId) return;

      if (!values.nombre || !values.duracionAnios) {
        Alert.alert("Error", "Por favor completa los campos.");
        return;
      }

      try {
        await facultadService.updateCarrera(editingCarreraId, {
          nombre: values.nombre,
          duracionAnios: Number(values.duracionAnios),
          facultad: { id: Number(id) },
        });
        Alert.alert("Éxito", "Carrera actualizada correctamente.");
        setEditingCarreraId(null);
        fetchData();
      } catch (error) {
        Alert.alert("Error", "No se pudo actualizar la carrera.");
      }
    },
  });

  const fetchData = async () => {
    try {
      const [facultadData, carrerasData] = await Promise.all([
        facultadService.getFacultadById(Number(id)),
        facultadService.getCarrerasByFacultad(Number(id)),
      ]);
      setFacultad(facultadData);
      setCarreras(carrerasData);

      // Sincronizar formulario de facultad
      facultyForm.setValues({
        nombre: facultadData.nombre,
        siglas: facultadData.siglas,
        nombreDecano: facultadData.nombreDecano,
        telefono: facultadData.telefono,
        correo: facultadData.correo,
      });
    } catch (error) {
      console.error("Error al obtener datos:", error);
      Alert.alert("Error", "No se pudieron cargar los datos de la facultad.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleEditCarrera = (carrera: Carrera) => {
    setEditingCarreraId(carrera.id || null);
    careerForm.setValues({
      nombre: carrera.nombre,
      duracionAnios: carrera.duracionAnios.toString(),
    });
  };

  const isUpdating = facultyForm.isSubmitting || careerForm.isSubmitting;

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: facultad?.siglas || "Carreras",
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: "#083e8c",
        }}
      />
      <UDVContainer keyboardAvoiding edges={["bottom", "left", "right"]}>
        {loading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#083e8c" />
            <Text className="mt-4 text-slate-500">Cargando facultad...</Text>
          </View>
        ) : (
          <FlatList
            data={carreras}
            keyExtractor={(item) => item.id?.toString() || item.nombre}
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={
              <View>
                <UDVCard className="mb-6">
                  <View className="flex-row justify-between items-center mb-6">
                    <UDVHeading className="mb-0 flex-1">
                      Datos de la Facultad
                    </UDVHeading>
                    <TouchableOpacity
                      onPress={() => setIsEditingFacultad(!isEditingFacultad)}
                      disabled={isUpdating}
                    >
                      <Image
                        source={require("@/assets/icons/editar.png")}
                        className="w-8 h-8"
                        style={{
                          tintColor: isEditingFacultad ? "#cca329" : "#083e8c",
                        }}
                      />
                    </TouchableOpacity>
                  </View>

                  <UDVInput
                    label="Nombre de la Facultad *"
                    value={facultyForm.values.nombre}
                    onChangeText={(text) =>
                      facultyForm.handleChange("nombre", text)
                    }
                    editable={isEditingFacultad}
                  />
                  <UDVInput
                    label="Siglas *"
                    value={facultyForm.values.siglas}
                    onChangeText={(text) =>
                      facultyForm.handleChange("siglas", text)
                    }
                    editable={isEditingFacultad}
                  />
                  <UDVInput
                    label="Nombre del Decano *"
                    value={facultyForm.values.nombreDecano}
                    onChangeText={(text) =>
                      facultyForm.handleChange("nombreDecano", text)
                    }
                    editable={isEditingFacultad}
                  />
                  <UDVInput
                    label="Teléfono"
                    value={facultyForm.values.telefono}
                    keyboardType="phone-pad"
                    onChangeText={(text) =>
                      facultyForm.handleChange("telefono", text)
                    }
                    editable={isEditingFacultad}
                  />
                  <UDVInput
                    label="Correo Electrónico"
                    value={facultyForm.values.correo}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    onChangeText={(text) =>
                      facultyForm.handleChange("correo", text)
                    }
                    editable={isEditingFacultad}
                  />

                  {isEditingFacultad && (
                    <View className="mt-4">
                      {facultyForm.isSubmitting ? (
                        <ActivityIndicator color="#083e8c" />
                      ) : (
                        <UDVButton
                          label="Guardar Cambios"
                          onPress={facultyForm.handleSubmit}
                        />
                      )}
                    </View>
                  )}
                </UDVCard>

                <View className="mb-4 ml-2">
                  <UDVHeading className="text-2xl m-0">
                    Programas Académicos
                  </UDVHeading>
                  <Text className="text-slate-500 mt-1 text-lg ml-2">
                    Carreras registradas en esta facultad
                  </Text>
                </View>
              </View>
            }
            renderItem={({ item }) => {
              const isEditing = editingCarreraId === item.id;

              return (
                <UDVCard className="mb-4">
                  <View className="flex-row justify-between items-start mb-2">
                    <View className="flex-1 mr-4">
                      {isEditing ? (
                        <>
                          <UDVInput
                            label="Nombre de la Carrera"
                            value={careerForm.values.nombre}
                            onChangeText={(text) =>
                              careerForm.handleChange("nombre", text)
                            }
                          />
                          <UDVInput
                            label="Duración (años)"
                            value={careerForm.values.duracionAnios}
                            keyboardType="numeric"
                            onChangeText={(text) =>
                              careerForm.handleChange("duracionAnios", text)
                            }
                          />
                          <View className="flex-row gap-2 mt-2">
                            <View className="flex-1">
                              {careerForm.isSubmitting ? (
                                <ActivityIndicator color="#083e8c" />
                              ) : (
                                <UDVButton
                                  label="Guardar"
                                  variant="primary"
                                  onPress={careerForm.handleSubmit}
                                />
                              )}
                            </View>
                            <View className="flex-1">
                              <UDVButton
                                label="Cancelar"
                                variant="outline"
                                onPress={() => setEditingCarreraId(null)}
                                disabled={isUpdating}
                              />
                            </View>
                          </View>
                        </>
                      ) : (
                        <>
                          <Text className="text-udvblue font-bold text-lg">
                            {item.nombre}
                          </Text>
                          <Text className="text-slate-600">
                            Duración: {item.duracionAnios} años
                          </Text>
                        </>
                      )}
                    </View>

                    {!isEditing && (
                      <TouchableOpacity
                        onPress={() => handleEditCarrera(item)}
                        disabled={isUpdating}
                      >
                        <Image
                          source={require("@/assets/icons/editar.png")}
                          className="w-6 h-6"
                          style={{ tintColor: "#083e8c" }}
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                </UDVCard>
              );
            }}
            ListEmptyComponent={
              <Text className="text-center text-slate-400 mt-10">
                No hay carreras registradas.
              </Text>
            }
            contentContainerStyle={{ paddingBottom: 20 }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={["#083e8c"]}
              />
            }
            ListFooterComponent={
              <View className="mt-4 pb-10">
                <UDVButton
                  label="Registrar Nueva Carrera"
                  variant="secondary"
                  onPress={() =>
                    router.push({
                      pathname: "/facultades/[id]/register-carrera",
                      params: {
                        id: id as string,
                        nombreFacultad: facultad?.nombre,
                      },
                    })
                  }
                  disabled={isUpdating}
                />
              </View>
            }
          />
        )}
      </UDVContainer>
    </>
  );
};

export default CarrerasByFacultad;
