import {
  UDVButton,
  UDVCard,
  UDVContainer,
  UDVHeading,
  UDVInput,
} from "@/components/ui";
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
  const [formFacultad, setFormFacultad] = useState<Facultad | null>(null);
  const [isEditingFacultad, setIsEditingFacultad] = useState(false);

  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [editingCarreraId, setEditingCarreraId] = useState<number | null>(null);
  const [formCarrera, setFormCarrera] = useState<Carrera | null>(null);

  const fetchData = async () => {
    try {
      const [facultadData, carrerasData] = await Promise.all([
        facultadService.getFacultadById(Number(id)),
        facultadService.getCarrerasByFacultad(Number(id)),
      ]);
      setFacultad(facultadData);
      setFormFacultad(facultadData);
      setCarreras(carrerasData);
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

  const handleUpdateFacultad = async () => {
    if (!formFacultad || !facultad?.id) return;

    if (
      !formFacultad.nombre ||
      !formFacultad.siglas ||
      !formFacultad.nombreDecano
    ) {
      Alert.alert("Error", "Por favor completa los campos obligatorios.");
      return;
    }

    setUpdating(true);
    try {
      await facultadService.updateFacultad(facultad.id, formFacultad);
      Alert.alert("Éxito", "Facultad actualizada correctamente.");
      setIsEditingFacultad(false);
      fetchData();
    } catch (error) {
      Alert.alert("Error", "No se pudo actualizar la facultad.");
    } finally {
      setUpdating(false);
    }
  };

  const handleEditCarrera = (carrera: Carrera) => {
    setEditingCarreraId(carrera.id || null);
    setFormCarrera({ ...carrera });
  };

  const handleUpdateCarrera = async () => {
    if (!formCarrera || !editingCarreraId) return;

    if (!formCarrera.nombre || !formCarrera.duracionAnios) {
      Alert.alert("Error", "Por favor completa los campos.");
      return;
    }

    setUpdating(true);
    try {
      await facultadService.updateCarrera(editingCarreraId, formCarrera);
      Alert.alert("Éxito", "Carrera actualizada correctamente.");
      setEditingCarreraId(null);
      setFormCarrera(null);
      fetchData();
    } catch (error) {
      Alert.alert("Error", "No se pudo actualizar la carrera.");
    } finally {
      setUpdating(false);
    }
  };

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
                      disabled={updating}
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

                  {formFacultad && (
                    <>
                      <UDVInput
                        label="Nombre de la Facultad *"
                        value={formFacultad.nombre}
                        onChangeText={(text) =>
                          setFormFacultad({ ...formFacultad, nombre: text })
                        }
                        editable={isEditingFacultad}
                      />
                      <UDVInput
                        label="Siglas *"
                        value={formFacultad.siglas}
                        onChangeText={(text) =>
                          setFormFacultad({ ...formFacultad, siglas: text })
                        }
                        editable={isEditingFacultad}
                      />
                      <UDVInput
                        label="Nombre del Decano *"
                        value={formFacultad.nombreDecano}
                        onChangeText={(text) =>
                          setFormFacultad({
                            ...formFacultad,
                            nombreDecano: text,
                          })
                        }
                        editable={isEditingFacultad}
                      />
                      <UDVInput
                        label="Teléfono"
                        value={formFacultad.telefono}
                        keyboardType="phone-pad"
                        onChangeText={(text) =>
                          setFormFacultad({ ...formFacultad, telefono: text })
                        }
                        editable={isEditingFacultad}
                      />
                      <UDVInput
                        label="Correo Electrónico"
                        value={formFacultad.correo}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        onChangeText={(text) =>
                          setFormFacultad({ ...formFacultad, correo: text })
                        }
                        editable={isEditingFacultad}
                      />

                      {isEditingFacultad && (
                        <View className="mt-4">
                          {updating ? (
                            <ActivityIndicator color="#083e8c" />
                          ) : (
                            <UDVButton
                              label="Guardar Cambios"
                              onPress={handleUpdateFacultad}
                            />
                          )}
                        </View>
                      )}
                    </>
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
                      {isEditing && formCarrera ? (
                        <>
                          <UDVInput
                            label="Nombre de la Carrera"
                            value={formCarrera.nombre}
                            onChangeText={(text) =>
                              setFormCarrera({ ...formCarrera, nombre: text })
                            }
                          />
                          <UDVInput
                            label="Duración (años)"
                            value={formCarrera.duracionAnios.toString()}
                            keyboardType="numeric"
                            onChangeText={(text) =>
                              setFormCarrera({
                                ...formCarrera,
                                duracionAnios: Number(text),
                              })
                            }
                          />
                          <View className="flex-row gap-2 mt-2">
                            <View className="flex-1">
                              <UDVButton
                                label="Guardar"
                                variant="primary"
                                onPress={handleUpdateCarrera}
                                disabled={updating}
                              />
                            </View>
                            <View className="flex-1">
                              <UDVButton
                                label="Cancelar"
                                variant="outline"
                                onPress={() => setEditingCarreraId(null)}
                                disabled={updating}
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
                        disabled={updating}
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
