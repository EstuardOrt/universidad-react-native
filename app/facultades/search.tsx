import { UDVCard, UDVContainer, UDVHeading, UDVInput } from "@/components/ui";
import { useFacultades } from "@/hooks/useFacultades";
import { useSearch } from "@/hooks/useSearch";
import { Facultad } from "@/types/api";
import { Stack, useRouter } from "expo-router";
import { useCallback } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const SearchFacultades = () => {
  const router = useRouter();
  const { facultades, loading, refreshing, refresh } = useFacultades();

  const filterConfig = useCallback((item: Facultad, query: string) => {
    return (
      item.nombre.toLowerCase().includes(query.toLowerCase()) ||
      item.siglas.toLowerCase().includes(query.toLowerCase())
    );
  }, []);

  const {
    query: search,
    setQuery: setSearch,
    filteredData: filteredFacultades,
  } = useSearch<Facultad>(facultades, filterConfig);

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Buscar Facultades",
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: "#083e8c",
        }}
      />
      <UDVContainer edges={["bottom", "left", "right"]}>
        <View className="mb-6">
          <UDVHeading>Buscar Facultades</UDVHeading>
        </View>

        <UDVInput
          placeholder="Buscar por nombre o siglas..."
          value={search}
          onChangeText={setSearch}
        />

        {loading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#083e8c" />
            <Text className="mt-4 text-slate-500">Cargando catálogo...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredFacultades}
            keyExtractor={(item) => item.id?.toString() || item.siglas}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname: "/facultades/[id]/carreras",
                    params: { id: item.id!, nombre: item.nombre },
                  })
                }
              >
                <UDVCard className="mb-4">
                  <Text className="text-udvblue font-bold text-lg">
                    {item.nombre} ({item.siglas})
                  </Text>
                  <Text className="text-slate-600">
                    Decano: {item.nombreDecano}
                  </Text>
                  <Text className="text-slate-500 text-sm mt-1">
                    {item.correo}
                  </Text>
                </UDVCard>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text className="text-center text-slate-400 mt-10">
                {search
                  ? "No hay resultados para tu búsqueda."
                  : "No se encontraron facultades."}
              </Text>
            }
            contentContainerStyle={{ paddingBottom: 100 }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={refresh}
                colors={["#083e8c"]}
              />
            }
          />
        )}
      </UDVContainer>
    </>
  );
};

export default SearchFacultades;
