import {
  UDVButton,
  UDVCard,
  UDVContainer,
  UDVDateInput,
  UDVHeading,
  UDVInput,
} from "@/components/ui";
import { facultadService } from "@/services/facultadService";
import { investigacionService } from "@/services/investigacionService";
import { investigadorService } from "@/services/investigadorService";
import { Facultad, Investigador } from "@/types/api";
import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Keyboard,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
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
    <View className="flex-1 justify-end bg-black/60">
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

const RegisterInvestigacion = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [facultades, setFacultades] = useState<Facultad[]>([]);
  const [loadingFacultades, setLoadingFacultades] = useState(true);

  const [investigadores, setInvestigadores] = useState<Investigador[]>([]);
  const [loadingInvestigadores, setLoadingInvestigadores] = useState(false);

  // Modales
  const [facultadModalVisible, setFacultadModalVisible] = useState(false);
  const [investigadorModalVisible, setInvestigadorModalVisible] =
    useState(false);

  const [form, setForm] = useState({
    titulo: "",
    fechaRealizacion: "",
    duracion: "",
    facultadId: "",
    investigadorResponsableId: "",
  });

  const [equipoTrabajo, setEquipoTrabajo] = useState<
    { investigadorAsociadoId: string }[]
  >([]);
  const [equipoModalVisible, setEquipoModalVisible] = useState(false);
  const [currentEquipoIndex, setCurrentEquipoIndex] = useState<number | null>(
    null,
  );

  useEffect(() => {
    const loadFacultades = async () => {
      try {
        const data = await facultadService.getFacultades();
        setFacultades(data);
      } catch (error) {
        Alert.alert("Error", "No se pudieron cargar las facultades.");
      } finally {
        setLoadingFacultades(false);
      }
    };
    loadFacultades();
  }, []);

  useEffect(() => {
    if (!form.facultadId) {
      setInvestigadores([]);
      setForm((prev) => ({ ...prev, investigadorResponsableId: "" }));
      setEquipoTrabajo([]); // Limpiar equipo si cambia la facultad principal
      return;
    }

    const loadInvestigadores = async () => {
      setLoadingInvestigadores(true);
      try {
        const data = await investigadorService.getInvestigadoresByFacultad(
          Number(form.facultadId),
        );
        setInvestigadores(data);

        // Limpiar responsable si ya no pertenece a la facultad
        if (
          form.investigadorResponsableId &&
          !data.find(
            (inv) => inv.id?.toString() === form.investigadorResponsableId,
          )
        ) {
          setForm((prev) => ({ ...prev, investigadorResponsableId: "" }));
        }

        // Limpiar miembros del equipo que ya no pertenezcan a la facultad
        setEquipoTrabajo((prevEquipo) =>
          prevEquipo.filter(
            (m) =>
              !m.investigadorAsociadoId ||
              data.find(
                (inv) => inv.id?.toString() === m.investigadorAsociadoId,
              ),
          ),
        );
      } catch (error) {
        console.error("Error al cargar investigadores por facultad:", error);
      } finally {
        setLoadingInvestigadores(false);
      }
    };
    loadInvestigadores();
  }, [form.facultadId]);

  const convertToApiDate = (dateStr: string) => {
    if (!dateStr || dateStr.length !== 10) return "";
    const [day, month, year] = dateStr.split("/");
    return `${year}-${month}-${day}`;
  };

  const isValidDate = (dateStr: string) => {
    if (!dateStr || dateStr.length !== 10) return false;
    const [day, month, year] = dateStr.split("/").map(Number);
    if (month < 1 || month > 12) return false;
    if (year < 1900 || year > new Date().getFullYear() + 10) return false;
    const daysInMonth = new Date(year, month, 0).getDate();
    return day >= 1 && day <= daysInMonth;
  };

  const getFacultadNombre = () =>
    facultades.find((f) => f.id?.toString() === form.facultadId)?.nombre ||
    "Selecciona una facultad...";

  const getInvestigadorNombre = (id: string) => {
    if (!id) return "Selecciona un investigador...";
    const inv = investigadores.find((i) => i.id?.toString() === id);
    return inv
      ? `${inv.nombres} ${inv.apellidos}`
      : "Selecciona un investigador...";
  };

  const addEquipoMember = () => {
    setEquipoTrabajo([...equipoTrabajo, { investigadorAsociadoId: "" }]);
  };

  const removeEquipoMember = (indexToRemove: number) => {
    setEquipoTrabajo(
      equipoTrabajo.filter((_, index) => index !== indexToRemove),
    );
  };

  const handleRegister = async () => {
    if (
      !form.titulo ||
      !form.fechaRealizacion ||
      !form.duracion ||
      !form.facultadId ||
      !form.investigadorResponsableId
    ) {
      Alert.alert(
        "Error",
        "Por favor completa todos los campos obligatorios (*).",
      );
      return;
    }

    if (!isValidDate(form.fechaRealizacion)) {
      Alert.alert("Error", "La fecha de realización no es válida.");
      return;
    }

    // Filtrar miembros vacíos, validar que no se repitan y convertirlos a formato API
    const idsSeleccionados = new Set<string>();
    idsSeleccionados.add(form.investigadorResponsableId); // Agregar al responsable

    const equipoValido = [];
    for (const miembro of equipoTrabajo) {
      if (miembro.investigadorAsociadoId !== "") {
        if (idsSeleccionados.has(miembro.investigadorAsociadoId)) {
          Alert.alert(
            "Aviso",
            "Un investigador no puede estar dos veces en el equipo (ni como responsable y asociado al mismo tiempo). Se ignorarán los duplicados.",
          );
        } else {
          idsSeleccionados.add(miembro.investigadorAsociadoId);
          equipoValido.push({
            investigadorAsociadoId: Number(miembro.investigadorAsociadoId),
          });
        }
      }
    }

    setLoading(true);
    try {
      const payload = {
        titulo: form.titulo,
        fechaRealizacion: convertToApiDate(form.fechaRealizacion),
        duracion: form.duracion,
        facultadId: Number(form.facultadId),
        investigadorResponsableId: Number(form.investigadorResponsableId),
        equipoTrabajo: equipoValido,
      };

      await investigacionService.createProyecto(payload);
      Alert.alert(
        "Éxito",
        "Proyecto de investigación registrado correctamente.",
      );
      router.back();
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Error al registrar el proyecto.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (loadingFacultades) {
    return (
      <UDVContainer>
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#083e8c" />
          <Text className="mt-4 text-slate-500">Cargando datos...</Text>
        </View>
      </UDVContainer>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Nuevo Proyecto",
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
            <UDVHeading className="mb-6">Datos del Proyecto</UDVHeading>

            <UDVInput
              label="Título del Proyecto *"
              placeholder="Ej. Arquitectura Blockchain"
              value={form.titulo}
              onChangeText={(text) => setForm({ ...form, titulo: text })}
              editable={!loading}
            />

            <UDVDateInput
              label="Fecha de Realización (DD/MM/AAAA) *"
              placeholder="Ej. 16/04/2026"
              value={form.fechaRealizacion}
              onChangeText={(text) =>
                setForm({ ...form, fechaRealizacion: text })
              }
              editable={!loading}
            />

            <UDVInput
              label="Duración *"
              placeholder="Ej. 18 meses"
              value={form.duracion}
              onChangeText={(text) => setForm({ ...form, duracion: text })}
              editable={!loading}
            />

            <View className="mb-4 m-2">
              <Text className="text-udvblue font-semibold mb-2">
                Facultad Vinculada *
              </Text>
              <TouchableOpacity
                onPress={() => {
                  (Keyboard.dismiss(), setFacultadModalVisible(true));
                }}
                className="bg-white border border-slate-200 p-4 rounded-lg"
                disabled={loading}
              >
                <Text
                  className={
                    form.facultadId
                      ? "text-lg text-slate-800"
                      : "text-lg text-slate-400"
                  }
                >
                  {getFacultadNombre()}
                </Text>
              </TouchableOpacity>
            </View>

            <View className="mb-4 m-2">
              <Text className="text-udvblue font-semibold mb-2">
                Investigador Responsable *
              </Text>
              <TouchableOpacity
                onPress={() => {
                  Keyboard.dismiss();
                  if (!form.facultadId) {
                    Alert.alert(
                      "Aviso",
                      "Primero selecciona una facultad para ver a sus investigadores asociados.",
                    );
                    return;
                  }
                  setInvestigadorModalVisible(true);
                }}
                className="bg-white border border-slate-200 p-4 rounded-lg flex-row justify-between items-center"
                disabled={loading || loadingInvestigadores}
              >
                <Text
                  className={
                    form.investigadorResponsableId
                      ? "text-lg text-slate-800"
                      : "text-lg text-slate-400"
                  }
                >
                  {getInvestigadorNombre(form.investigadorResponsableId)}
                </Text>
                {loadingInvestigadores && (
                  <ActivityIndicator size="small" color="#083e8c" />
                )}
              </TouchableOpacity>
            </View>
          </UDVCard>

          <UDVCard className="mt-6">
            <View className="flex-row justify-between items-center mb-6">
              <UDVHeading className="mb-0">Equipo de Trabajo</UDVHeading>
              <TouchableOpacity
                onPress={addEquipoMember}
                disabled={loading || !form.facultadId}
              >
                <Image
                  source={require("@/assets/icons/agregar.png")}
                  className="w-8 h-8"
                  style={{
                    tintColor: !form.facultadId ? "#cbd5e1" : "#083e8c",
                  }}
                />
              </TouchableOpacity>
            </View>

            {equipoTrabajo.length === 0 ? (
              <Text className="text-slate-500 italic mb-2">
                {!form.facultadId
                  ? "Selecciona una facultad primero para agregar miembros."
                  : "No hay miembros adicionales en el equipo."}
              </Text>
            ) : (
              equipoTrabajo.map((miembro, index) => (
                <View
                  key={index}
                  className="mb-4 bg-slate-50 p-4 rounded-lg border border-slate-200"
                >
                  <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-udvblue font-semibold">
                      Investigador Asociado {index + 1}
                    </Text>
                    <TouchableOpacity
                      onPress={() => removeEquipoMember(index)}
                      disabled={loading}
                    >
                      <Text className="text-red-500 text-sm font-bold">
                        Eliminar
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      Keyboard.dismiss();
                      setCurrentEquipoIndex(index);
                      setEquipoModalVisible(true);
                    }}
                    className="bg-white border border-slate-200 p-4 rounded-lg"
                    disabled={loading}
                  >
                    <Text
                      className={
                        miembro.investigadorAsociadoId
                          ? "text-lg text-slate-800"
                          : "text-lg text-slate-400"
                      }
                    >
                      {getInvestigadorNombre(miembro.investigadorAsociadoId)}
                    </Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </UDVCard>

          <View className="mt-8 gap-4 pb-20 px-2">
            {loading ? (
              <ActivityIndicator size="large" color="#083e8c" />
            ) : (
              <>
                <UDVButton
                  label="Registrar Proyecto"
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
        </ScrollView>
      </UDVContainer>

      <SelectionModal
        visible={facultadModalVisible}
        onClose={() => setFacultadModalVisible(false)}
        title="Selecciona Facultad"
        options={facultades.map((f) => ({
          label: f.nombre,
          value: f.id?.toString() || "",
        }))}
        onSelect={(val) => setForm({ ...form, facultadId: val })}
      />

      <SelectionModal
        visible={investigadorModalVisible}
        onClose={() => setInvestigadorModalVisible(false)}
        title="Investigador Responsable"
        options={investigadores.map((i) => ({
          label: `${i.nombres} ${i.apellidos} (CUI: ${i.cui})`,
          value: i.id?.toString() || "",
        }))}
        onSelect={(val) => setForm({ ...form, investigadorResponsableId: val })}
      />

      <SelectionModal
        visible={equipoModalVisible}
        onClose={() => {
          setEquipoModalVisible(false);
          setCurrentEquipoIndex(null);
        }}
        title="Investigador Asociado"
        options={investigadores.map((i) => ({
          label: `${i.nombres} ${i.apellidos} (CUI: ${i.cui})`,
          value: i.id?.toString() || "",
        }))}
        onSelect={(val) => {
          if (currentEquipoIndex !== null) {
            const newEquipo = [...equipoTrabajo];
            newEquipo[currentEquipoIndex].investigadorAsociadoId = val;
            setEquipoTrabajo(newEquipo);
          }
        }}
      />
    </>
  );
};

export default RegisterInvestigacion;
