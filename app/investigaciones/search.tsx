import {
  UDVButton,
  UDVCard,
  UDVContainer,
  UDVHeading,
  UDVInput,
} from "@/components/ui";
import { facultadService } from "@/services/facultadService";
import { investigacionService } from "@/services/investigacionService";
import { investigadorService } from "@/services/investigadorService";
import { Facultad, Investigador, Proyecto } from "@/types/api";
import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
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

  // Search state
  const [searchTitulo, setSearchTitulo] = useState("");
  const [searchFacultadId, setSearchFacultadId] = useState("");
  const [searchInvestigadorId, setSearchInvestigadorId] = useState("");

  // Data state
  const [facultades, setFacultades] = useState<Facultad[]>([]);
  const [investigadores, setInvestigadores] = useState<Investigador[]>([]);
  const [allInvestigadores, setAllInvestigadores] = useState<Investigador[]>(
    [],
  );
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);

  // Loading states
  const [loading, setLoading] = useState(false);
  const [loadingFacultades, setLoadingFacultades] = useState(true);
  const [loadingInvestigadores, setLoadingInvestigadores] = useState(false);

  // Modals
  const [facultadModalVisible, setFacultadModalVisible] = useState(false);
  const [investigadorModalVisible, setInvestigadorModalVisible] =
    useState(false);

  // Add Member Modal State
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

  // Initial Load
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [facultadesData, investigadoresData] = await Promise.all([
          facultadService.getFacultades(),
          investigadorService.getAllInvestigadores(),
        ]);
        setFacultades(facultadesData);
        setAllInvestigadores(investigadoresData);
      } catch (error) {
        console.error("Error cargando datos iniciales", error);
      } finally {
        setLoadingFacultades(false);
      }
    };
    loadInitialData();
  }, []);

  // Load Investigators for Search Filter
  useEffect(() => {
    if (!searchFacultadId) {
      setInvestigadores([]);
      setSearchInvestigadorId("");
      return;
    }

    const loadInvestigadores = async () => {
      setLoadingInvestigadores(true);
      try {
        const data = await investigadorService.getInvestigadoresByFacultad(
          Number(searchFacultadId),
        );
        setInvestigadores(data);
        if (
          searchInvestigadorId &&
          !data.find((inv) => inv.id?.toString() === searchInvestigadorId)
        ) {
          setSearchInvestigadorId("");
        }
      } catch (error) {
        console.error("Error al cargar investigadores:", error);
      } finally {
        setLoadingInvestigadores(false);
      }
    };
    loadInvestigadores();
  }, [searchFacultadId]);

  // Load Investigators for Add Member Modal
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
        if (
          memberInvestigadorId &&
          !data.find((inv) => inv.id?.toString() === memberInvestigadorId)
        ) {
          setMemberInvestigadorId("");
        }
      } catch (error) {
        console.error("Error al cargar investigadores para equipo:", error);
      }
    };
    loadMemberInvestigadores();
  }, [memberFacultadId]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (searchTitulo) params.titulo = searchTitulo;
      if (searchFacultadId) params.facultadId = Number(searchFacultadId);
      if (searchInvestigadorId)
        params.investigadorId = Number(searchInvestigadorId);

      const data = await investigacionService.searchProyectos(params);
      setProyectos(data);
      if (data.length === 0) {
        Alert.alert("Info", "No se encontraron proyectos con esos filtros.");
      }
    } catch (error: any) {
      Alert.alert("Error", "Ocurrió un error al buscar proyectos.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setSearchTitulo("");
    setSearchFacultadId("");
    setSearchInvestigadorId("");
    setProyectos([]);
  };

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
      // Recargar la búsqueda para ver reflejado el nuevo miembro en el contador
      handleSearch();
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
        {loadingFacultades ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#083e8c" />
          </View>
        ) : (
          <FlatList
            data={proyectos}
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
                        searchFacultadId
                          ? "text-lg text-slate-800"
                          : "text-lg text-slate-400"
                      }
                    >
                      {getFacultadNombre(searchFacultadId)}
                    </Text>
                  </TouchableOpacity>
                </View>

                {searchFacultadId !== "" && (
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
                          searchInvestigadorId
                            ? "text-lg text-slate-800"
                            : "text-lg text-slate-400"
                        }
                      >
                        {getInvestigadorNombre(
                          searchInvestigadorId,
                          investigadores,
                        )}
                      </Text>
                      {loadingInvestigadores && (
                        <ActivityIndicator size="small" color="#083e8c" />
                      )}
                    </TouchableOpacity>
                  </View>
                )}

                <View className="mt-2 flex-row gap-4 px-2">
                  {loading ? (
                    <View className="flex-1 items-center justify-center py-4">
                      <ActivityIndicator size="large" color="#083e8c" />
                    </View>
                  ) : (
                    <>
                      <View className="flex-1">
                        <UDVButton
                          label="Limpiar"
                          variant="outline"
                          onPress={handleResetFilters}
                        />
                      </View>
                      <View className="flex-1">
                        <UDVButton
                          label="Buscar"
                          variant="primary"
                          onPress={handleSearch}
                        />
                      </View>
                    </>
                  )}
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
              !loading && proyectos.length === 0 ? (
                <Text className="text-center text-slate-400 mt-4">
                  Usa los filtros arriba para buscar proyectos.
                </Text>
              ) : null
            }
            contentContainerStyle={{ paddingBottom: 40 }}
          />
        )}
      </UDVContainer>

      {/* Search Modals */}
      <SelectionModal
        visible={facultadModalVisible}
        onClose={() => setFacultadModalVisible(false)}
        title="Facultad"
        options={[
          { label: "Cualquier Facultad", value: "" },
          ...facultades.map((f) => ({
            label: f.nombre,
            value: f.id?.toString() || "",
          })),
        ]}
        onSelect={(val) => {
          setSearchFacultadId(val);
          setSearchInvestigadorId(""); // Reset investigator when faculty changes
        }}
      />

      <SelectionModal
        visible={investigadorModalVisible}
        onClose={() => setInvestigadorModalVisible(false)}
        title="Investigador"
        options={[
          { label: "Cualquier Investigador", value: "" },
          ...investigadores.map((i) => ({
            label: `${i.nombres} ${i.apellidos}`,
            value: i.id?.toString() || "",
          })),
        ]}
        onSelect={setSearchInvestigadorId}
      />

      {/* Add Member Modal */}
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
        options={facultades.map((f) => ({
          label: f.nombre,
          value: f.id?.toString() || "",
        }))}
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
