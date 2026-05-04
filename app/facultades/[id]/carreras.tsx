import { UDVButton, UDVCard, UDVContainer, UDVHeading } from "@/components/ui";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { FlatList, Text, View, ActivityIndicator, RefreshControl } from "react-native";
import { facultadService } from "@/services/facultadService";
import { Carrera } from "@/types/api";

const CarrerasByFacultad = () => {
  const { id, nombre } = useLocalSearchParams();
  const router = useRouter();
  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCarreras = async () => {
    try {
      const data = await facultadService.getCarrerasByFacultad(Number(id));
      setCarreras(data);
    } catch (error) {
      console.error("Error al obtener carreras:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCarreras();
  }, [id]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCarreras();
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Carreras",
          headerBackTitleVisible: false,
          headerTintColor: "#083e8c",
        }}
      />
      <UDVContainer edges={["bottom", "left", "right"]}>
        <View className="mb-6">
          <UDVHeading className="text-2xl">{nombre}</UDVHeading>
          <Text className="text-slate-500 mt-1 text-lg">Programas Académicos</Text>
        </View>

        {loading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#083e8c" />
          </View>
        ) : (
          <FlatList
            data={carreras}
            keyExtractor={(item) => item.id?.toString() || item.nombre}
            renderItem={({ item }) => (
              <UDVCard className="mb-4">
                <Text className="text-udvblue font-bold text-lg">{item.nombre}</Text>
                <Text className="text-slate-600">Duración: {item.duracionAnios} años</Text>
              </UDVCard>
            )}
            ListEmptyComponent={
              <Text className="text-center text-slate-400 mt-10">No hay carreras registradas.</Text>
            }
            contentContainerStyle={{ paddingBottom: 20 }}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#083e8c"]} />
            }
            ListFooterComponent={
              <View className="mt-4 pb-10">
                <UDVButton
                  label="Registrar Nueva Carrera"
                  variant="secondary"
                  onPress={() =>
                    router.push({
                      pathname: "/facultades/[id]/register-carrera",
                      params: { id, nombreFacultad: nombre },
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
