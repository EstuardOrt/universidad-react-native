import {
  UDVButton,
  UDVCard,
  UDVContainer,
  UDVHeading,
  UDVInput,
} from "@/components/ui";
import { useFacultades } from "@/hooks/useFacultades";
import { useSearch } from "@/hooks/useSearch";
import { investigacionService } from "@/services/investigacionService";
import { investigadorService } from "@/services/investigadorService";
import { Investigador, Proyecto } from "@/types/api";
import { Stack, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  Modal,
  Text,
  TouchableOpacity,
  View
} from "react-native";

interface SelectionModalProps {
  visible: boolean;
  onClose: () => void;
  options: { label: string; value: string }[];
  onSelect: (value: string) => void;
  title: string;
}

const SelectionModal = ({
  visible,
  onClose,
  options,
  onSelect,
  title,
}: SelectionModalProps) => (
  <Modal visible={visible} transparent animationType="slide">
    <View className="flex-1 justify-end bg-black/70">
      <View className="bg-white rounded-t-3xl p-6 h-1/2">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-udvblue font-bold text-xl">{title}</Text>
          <TouchableOpacity onPress={onClose}>
            <Text className="text-udvgold font-bold">Cerrar</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={options}
          keyExtractor={(item) => item.value}
          renderItem={({ item }) => (
            <TouchableOpacity
              className="py-4 border-b border-slate-100"
              onPress={() => {
                onSelect(item.value);
                onClose();
              }}
            >
              <Text className="text-lg text-slate-800">{item.label}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text className="text-center text-slate-400 mt-10">
              No hay opciones disponibles.
            </Text>
          }
        />
      </View>
    </View>
  </Modal>
);

const SearchInvestigacion = () => {
  const router = useRouter();

  const {
    facultades,
    loading: loadingFacultades,
    formattedForSelection: facultadOptions,
  } = useFacultades();
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [allInvestigadores, setAllInvestigadores] = useState<Investigador[]>(
    [],
  );
  const [investigadoresFiltrados, setInvestigadoresFiltrados] = useState<
    Investigador[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [loadingInvestigadores, setLoadingInvestigadores] = useState(false);

  const filterConfig = useCallback(
    (item: Proyecto, query: string, filters: any) => {
      const matchesTitle = item.titulo
        .toLowerCase()
        .includes(query.toLowerCase());

      const matchesFacultad =
        !filters.facultadId ||
        Number(item.facultadId) === Number(filters.facultadId);

      const matchesInvestigador =
        !filters.investigadorId ||
        Number(item.investigadorResponsableId) ===
          Number(filters.investigadorId) ||
        (item.equipoTrabajo &&
          item.equipoTrabajo.some(
            (miembro) =>
              Number(miembro.investigadorAsociadoId) ===
              Number(filters.investigadorId),
          ));

      return matchesTitle && matchesFacultad && matchesInvestigador;
    },
    [],
  );

  const {
    query: searchTitulo,
    setQuery: setSearchTitulo,
    filters,
    updateFilter,
    resetFilters,
    filteredData: filteredProyectos,
  } = useSearch<Proyecto>(proyectos, filterConfig);

  const [facultadModalVisible, setFacultadModalVisible] = useState(false);
  const [investigadorModalVisible, setInvestigadorModalVisible] =
    useState(false);

  const [addMemberModalVisible, setAddMemberModalVisible] = useState(false);
  const [selectedProyectoId, setSelectedProyectoId] = useState<number | null>(
    null,
  );
  const [memberFacultadId, setMemberFacultadId] = useState("");
  const [memberInvestigadorId, setMemberInvestigadorId] = useState("");
  const [memberInvestigadores, setMemberInvestigadores] = useState<
    Investigador[]
  >([]);
  const [addingMember, setAddingMember] = useState(false);

  const [memberFacultadModalVisible, setMemberFacultadModalVisible] =
    useState(false);
  const [memberInvestigadorModalVisible, setMemberInvestigadorModalVisible] =
    useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [proyectosData, investigadoresData] = await Promise.all([
        investigacionService.searchProyectos({}),
        investigadorService.getAllInvestigadores(),
      ]);
      setProyectos(proyectosData);
      setAllInvestigadores(investigadoresData);
    } catch (error) {
      console.error("Error cargando datos", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const facultadId = filters.facultadId;
    if (!facultadId) {
      setInvestigadoresFiltrados([]);
      updateFilter("investigadorId", "");
      return;
    }

    const loadInvestigadores = async () => {
      setLoadingInvestigadores(true);
      try {
        const data = await investigadorService.getInvestigadoresByFacultad(
          Number(facultadId),
        );
        setInvestigadoresFiltrados(data);
        if (
          filters.investigadorId &&
          !data.find((inv) => inv.id?.toString() === filters.investigadorId)
        ) {
          updateFilter("investigadorId", "");
        }
      } catch (error) {
        console.error("Error al cargar investigadores:", error);
      } finally {
        setLoadingInvestigadores(false);
      }
    };
    loadInvestigadores();
  }, [filters.facultadId]);

  useEffect(() => {
    if (!memberFacultadId) {
      setMemberInvestigadores([]);
      setMemberInvestigadorId("");
      return;
    }

    const loadMemberInvestigadores = async () => {
      try {
        const data = await investigadorService.getInvestigadoresByFacultad(
          Number(memberFacultadId),
        );
        setMemberInvestigadores(data);
      } catch (error) {
        console.error("Error al cargar investigadores para equipo:", error);
      }
    };
    loadMemberInvestigadores();
  }, [memberFacultadId]);

  const handleAddMember = async () => {
    if (!selectedProyectoId || !memberInvestigadorId) {
      Alert.alert(
        "Error",
        "Selecciona un investigador para agregarlo al equipo.",
      );
      return;
    }

    setAddingMember(true);
    try {
      await investigacionService.addMiembroEquipo(
        selectedProyectoId,
        Number(memberInvestigadorId),
      );
      Alert.alert("Éxito", "Investigador agregado al equipo de trabajo.");
      setAddMemberModalVisible(false);
      setMemberFacultadId("");
      setMemberInvestigadorId("");

      loadData();
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "No se pudo agregar al miembro.",
      );
    } finally {
      setAddingMember(false);
    }
  };

  const openAddMemberModal = (proyectoId: number) => {
    Keyboard.dismiss();
    setSelectedProyectoId(proyectoId);
    setMemberFacultadId("");
    setMemberInvestigadorId("");
    setAddMemberModalVisible(true);
  };

  const getFacultadNombre = (id: string) =>
    facultades.find((f) => f.id?.toString() === id)?.nombre ||
    "Cualquier Facultad";

  const getInvestigadorNombre = (id: string, list: Investigador[]) => {
    if (!id) return "Cualquier Investigador";
    const inv = list.find((i) => i.id?.toString() === id);
    return inv ? `${inv.nombres} ${inv.apellidos}` : "Cualquier Investigador";
  };

  const getInvestigadorNombreCompleto = (id: number) => {
    const inv = allInvestigadores.find((i) => i.id === id);
    return inv ? `${inv.nombres} ${inv.apellidos}` : `Investigador (ID: ${id})`;
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Buscar Proyectos",
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: "#083e8c",
        }}
      />
      <UDVContainer keyboardAvoiding edges={["bottom", "left", "right"]}>
        {loadingFacultades && proyectos.length === 0 ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#083e8c" />
          </View>
        ) : (
          <FlatList
            data={filteredProyectos}
            keyExtractor={(item) => item.id?.toString() || item.titulo}
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={
              <UDVCard className="mb-6">
                <UDVHeading className="mb-4">Filtros de Búsqueda</UDVHeading>

                <UDVInput
                  label="Título del Proyecto"
                  placeholder="Ej. Inteligencia Artificial"
                  value={searchTitulo}
                  onChangeText={setSearchTitulo}
                />

                <View className="mb-4 m-2">
                  <Text className="text-udvblue font-semibold mb-2">
                    Filtrar por Facultad
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      Keyboard.dismiss();
                      setFacultadModalVisible(true);
                    }}
                    className="bg-white border border-slate-200 p-4 rounded-lg"
                  >
                    <Text
                      className={
                        filters.facultadId
                          ? "text-lg text-slate-800"
                          : "text-lg text-slate-400"
                      }
                    >
                      {getFacultadNombre(filters.facultadId)}
                    </Text>
                  </TouchableOpacity>
                </View>

                {filters.facultadId !== "" &&
                  filters.facultadId !== undefined && (
                    <View className="mb-4 m-2">
                      <Text className="text-udvblue font-semibold mb-2">
                        Filtrar por Investigador
                      </Text>
                      <TouchableOpacity
                        onPress={() => {
                          Keyboard.dismiss();
                          setInvestigadorModalVisible(true);
                        }}
                        className="bg-white border border-slate-200 p-4 rounded-lg flex-row justify-between items-center"
                      >
                        <Text
                          className={
                            filters.investigadorId
                              ? "text-lg text-slate-800"
                              : "text-lg text-slate-400"
                          }
                        >
                          {getInvestigadorNombre(
                            filters.investigadorId,
                            investigadoresFiltrados,
                          )}
                        </Text>
                        {loadingInvestigadores && (
                          <ActivityIndicator size="small" color="#083e8c" />
                        )}
                      </TouchableOpacity>
                    </View>
                  )}

                <View className="mt-2 px-2">
                  <UDVButton
                    label="Limpiar Filtros"
                    variant="outline"
                    onPress={resetFilters}
                  />
                </View>
              </UDVCard>
            }
            renderItem={({ item }) => (
              <UDVCard className="mb-4">
                <View className="mb-2">
                  <Text className="text-udvblue font-bold text-xl leading-tight">
                    {item.titulo}
                  </Text>
                  <Text className="text-slate-500 mt-1">
                    Inicia: {item.fechaRealizacion}
                  </Text>
                  <Text className="text-slate-500">
                    Duración: {item.duracion}
                  </Text>
                </View>

                <View className="bg-slate-50 p-3 rounded-lg mt-2 mb-4 border border-slate-100">
                  <Text className="text-sm font-semibold text-slate-600 mb-1">
                    Equipo de Trabajo
                  </Text>
                  <Text className="text-slate-700 font-medium">
                    Responsable:{" "}
                    <Text className="font-normal">
                      {getInvestigadorNombreCompleto(
                        item.investigadorResponsableId,
                      )}
                    </Text>
                  </Text>

                  {item.equipoTrabajo && item.equipoTrabajo.length > 0 ? (
                    <View className="mt-2">
                      <Text className="text-slate-600 text-sm mb-1">
                        Colaboradores ({item.equipoTrabajo.length}):
                      </Text>
                      {item.equipoTrabajo.map((miembro, idx) => (
                        <Text key={idx} className="text-slate-700 ml-2">
                          •{" "}
                          {getInvestigadorNombreCompleto(
                            miembro.investigadorAsociadoId,
                          )}
                        </Text>
                      ))}
                    </View>
                  ) : (
                    <Text className="text-slate-500 text-sm mt-2 italic">
                      Sin colaboradores asociados.
                    </Text>
                  )}
                </View>

                <UDVButton
                  label="+ Agregar Miembro"
                  variant="outline"
                  onPress={() => openAddMemberModal(item.id!)}
                />
              </UDVCard>
            )}
            ListEmptyComponent={
              !loading && filteredProyectos.length === 0 ? (
                <Text className="text-center text-slate-400 mt-4">
                  No se encontraron proyectos con los filtros seleccionados.
                </Text>
              ) : null
            }
            contentContainerStyle={{ paddingBottom: 40 }}
          />
        )}
      </UDVContainer>

      <SelectionModal
        visible={facultadModalVisible}
        onClose={() => setFacultadModalVisible(false)}
        title="Facultad"
        options={[
          { label: "Cualquier Facultad", value: "" },
          ...facultadOptions,
        ]}
        onSelect={(val) => {
          updateFilter("facultadId", val);
        }}
      />

      <SelectionModal
        visible={investigadorModalVisible}
        onClose={() => setInvestigadorModalVisible(false)}
        title="Investigador"
        options={[
          { label: "Cualquier Investigador", value: "" },
          ...investigadoresFiltrados.map((i) => ({
            label: `${i.nombres} ${i.apellidos}`,
            value: i.id?.toString() || "",
          })),
        ]}
        onSelect={(val) => updateFilter("investigadorId", val)}
      />

      <Modal visible={addMemberModalVisible} transparent animationType="fade">
        <View className="flex-1 justify-center bg-black/70 px-6">
          <View className="bg-white rounded-2xl p-6 shadow-2xl">
            <UDVHeading className="mb-4">Agregar al Equipo</UDVHeading>

            <View className="mb-4">
              <Text className="text-udvblue font-semibold mb-2">
                Facultad del Miembro
              </Text>
              <TouchableOpacity
                onPress={() => {
                  Keyboard.dismiss();
                  setAddMemberModalVisible(false);
                  setTimeout(() => setMemberFacultadModalVisible(true), 100);
                }}
                className="border border-slate-200 p-4 rounded-lg bg-slate-50"
              >
                <Text
                  className={
                    memberFacultadId ? "text-slate-800" : "text-slate-400"
                  }
                >
                  {getFacultadNombre(memberFacultadId) ||
                    "Selecciona facultad..."}
                </Text>
              </TouchableOpacity>
            </View>

            {memberFacultadId !== "" && (
              <View className="mb-4">
                <Text className="text-udvblue font-semibold mb-2">
                  Investigador
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    Keyboard.dismiss();
                    setAddMemberModalVisible(false);
                    setTimeout(
                      () => setMemberInvestigadorModalVisible(true),
                      100,
                    );
                  }}
                  className="border border-slate-200 p-4 rounded-lg bg-slate-50"
                >
                  <Text
                    className={
                      memberInvestigadorId ? "text-slate-800" : "text-slate-400"
                    }
                  >
                    {getInvestigadorNombre(
                      memberInvestigadorId,
                      memberInvestigadores,
                    ) || "Selecciona investigador..."}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            <View className="flex-row gap-4 mt-6">
              <View className="flex-1">
                <UDVButton
                  label="Cancelar"
                  variant="outline"
                  onPress={() => setAddMemberModalVisible(false)}
                />
              </View>
              <View className="flex-1">
                <UDVButton
                  label={addingMember ? "..." : "Agregar"}
                  variant="primary"
                  onPress={handleAddMember}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <SelectionModal
        visible={memberFacultadModalVisible}
        onClose={() => {
          setMemberFacultadModalVisible(false);
          setTimeout(() => setAddMemberModalVisible(true), 100);
        }}
        title="Facultad del Miembro"
        options={facultadOptions}
        onSelect={(val) => {
          setMemberFacultadId(val);
          setMemberFacultadModalVisible(false);
          setTimeout(() => setAddMemberModalVisible(true), 100);
        }}
      />

      <SelectionModal
        visible={memberInvestigadorModalVisible}
        onClose={() => {
          setMemberInvestigadorModalVisible(false);
          setTimeout(() => setAddMemberModalVisible(true), 100);
        }}
        title="Seleccionar Investigador"
        options={memberInvestigadores.map((i) => ({
          label: `${i.nombres} ${i.apellidos} (CUI: ${i.cui})`,
          value: i.id?.toString() || "",
        }))}
        onSelect={(val) => {
          setMemberInvestigadorId(val);
          setMemberInvestigadorModalVisible(false);
          setTimeout(() => setAddMemberModalVisible(true), 100);
        }}
      />
    </>
  );
};

export default SearchInvestigacion;
