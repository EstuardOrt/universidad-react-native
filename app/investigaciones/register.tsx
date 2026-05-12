import {
  UDVButton,
  UDVCard,
  UDVContainer,
  UDVDateInput,
  UDVHeading,
  UDVInput,
} from "@/components/ui";
import { useFacultades } from "@/hooks/useFacultades";
import { useForm } from "@/hooks/useForm";
import { useSelectionModal } from "@/hooks/useSelectionModal";
import { investigacionService } from "@/services/investigacionService";
import { investigadorService } from "@/services/investigadorService";
import { Investigador } from "@/types/api";
import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  ScrollView,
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
  const {
    facultades,
    loading: loadingFacultades,
    formattedForSelection: facultadOptions,
  } = useFacultades();

  const [investigadores, setInvestigadores] = useState<Investigador[]>([]);
  const [loadingInvestigadores, setLoadingInvestigadores] = useState(false);

  const facultadModal = useSelectionModal();
  const responsableModal = useSelectionModal();
  const equipoModal = useSelectionModal();

  const {
    values: form,
    isSubmitting: loading,
    handleChange,
    setFieldValue,
    handleSubmit,
    isValidDate,
    convertToApiDate,
  } = useForm({
    initialValues: {
      titulo: "",
      fechaRealizacion: "",
      duracion: "",
      facultadId: "",
      investigadorResponsableId: "",
      equipoTrabajo: [] as { investigadorAsociadoId: string }[],
    },
    onSubmit: async (values) => {
      if (
        !values.titulo ||
        !values.fechaRealizacion ||
        !values.duracion ||
        !values.facultadId ||
        !values.investigadorResponsableId
      ) {
        Alert.alert(
          "Error",
          "Por favor completa todos los campos obligatorios (*).",
        );
        return;
      }

      if (!isValidDate(values.fechaRealizacion)) {
        Alert.alert("Error", "La fecha de realización no es válida.");
        return;
      }

      const idsSeleccionados = new Set<string>();
      idsSeleccionados.add(values.investigadorResponsableId);

      const equipoValido = [];
      for (const miembro of values.equipoTrabajo) {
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

      try {
        const payload = {
          titulo: values.titulo,
          fechaRealizacion: convertToApiDate(values.fechaRealizacion),
          duracion: values.duracion,
          facultadId: Number(values.facultadId),
          investigadorResponsableId: Number(values.investigadorResponsableId),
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
      }
    },
  });

  const [currentEquipoIndex, setCurrentEquipoIndex] = useState<number | null>(
    null,
  );

  useEffect(() => {
    if (!form.facultadId) {
      setInvestigadores([]);
      setFieldValue("investigadorResponsableId", "");
      setFieldValue("equipoTrabajo", []);
      return;
    }

    const loadInvestigadores = async () => {
      setLoadingInvestigadores(true);
      try {
        const data = await investigadorService.getInvestigadoresByFacultad(
          Number(form.facultadId),
        );
        setInvestigadores(data);

        if (
          form.investigadorResponsableId &&
          !data.find(
            (inv) => inv.id?.toString() === form.investigadorResponsableId,
          )
        ) {
          setFieldValue("investigadorResponsableId", "");
        }

        const updatedEquipo = form.equipoTrabajo.filter(
          (m) =>
            !m.investigadorAsociadoId ||
            data.find((inv) => inv.id?.toString() === m.investigadorAsociadoId),
        );
        setFieldValue("equipoTrabajo", updatedEquipo);
      } catch (error) {
        console.error("Error al cargar investigadores por facultad:", error);
      } finally {
        setLoadingInvestigadores(false);
      }
    };
    loadInvestigadores();
  }, [form.facultadId]);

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
    setFieldValue("equipoTrabajo", [
      ...form.equipoTrabajo,
      { investigadorAsociadoId: "" },
    ]);
  };

  const removeEquipoMember = (indexToRemove: number) => {
    setFieldValue(
      "equipoTrabajo",
      form.equipoTrabajo.filter((_, index) => index !== indexToRemove),
    );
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
              onChangeText={(text) => handleChange("titulo", text)}
              editable={!loading}
            />

            <UDVDateInput
              label="Fecha de Realización (DD/MM/AAAA) *"
              placeholder="Ej. 16/04/2026"
              value={form.fechaRealizacion}
              onChangeText={(text) => handleChange("fechaRealizacion", text)}
              editable={!loading}
            />

            <UDVInput
              label="Duración *"
              placeholder="Ej. 18 meses"
              value={form.duracion}
              onChangeText={(text) => handleChange("duracion", text)}
              editable={!loading}
            />

            <View className="mb-4 m-2">
              <Text className="text-udvblue font-semibold mb-2">
                Facultad Vinculada *
              </Text>
              <TouchableOpacity
                onPress={() => facultadModal.open(form.facultadId)}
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
                  if (!form.facultadId) {
                    Alert.alert(
                      "Aviso",
                      "Primero selecciona una facultad para ver a sus investigadores asociados.",
                    );
                    return;
                  }
                  responsableModal.open(form.investigadorResponsableId);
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

            {form.equipoTrabajo.length === 0 ? (
              <Text className="text-slate-500 italic mb-2">
                {!form.facultadId
                  ? "Selecciona una facultad primero para agregar miembros."
                  : "No hay miembros adicionales en el equipo."}
              </Text>
            ) : (
              form.equipoTrabajo.map((miembro, index) => (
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
                      setCurrentEquipoIndex(index);
                      equipoModal.open(miembro.investigadorAsociadoId);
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
        </ScrollView>
      </UDVContainer>

      <SelectionModal
        visible={facultadModal.isVisible}
        onClose={facultadModal.close}
        title="Selecciona Facultad"
        options={facultadOptions}
        onSelect={(val) =>
          facultadModal.handleSelect(val, (v) => setFieldValue("facultadId", v))
        }
      />

      <SelectionModal
        visible={responsableModal.isVisible}
        onClose={responsableModal.close}
        title="Investigador Responsable"
        options={investigadores.map((i) => ({
          label: `${i.nombres} ${i.apellidos} (CUI: ${i.cui})`,
          value: i.id?.toString() || "",
        }))}
        onSelect={(val) =>
          responsableModal.handleSelect(val, (v) =>
            setFieldValue("investigadorResponsableId", v),
          )
        }
      />

      <SelectionModal
        visible={equipoModal.isVisible}
        onClose={() => {
          equipoModal.close();
          setCurrentEquipoIndex(null);
        }}
        title="Investigador Asociado"
        options={investigadores.map((i) => ({
          label: `${i.nombres} ${i.apellidos} (CUI: ${i.cui})`,
          value: i.id?.toString() || "",
        }))}
        onSelect={(val) => {
          equipoModal.handleSelect(val, (v) => {
            if (currentEquipoIndex !== null) {
              const newEquipo = [...form.equipoTrabajo];
              newEquipo[currentEquipoIndex].investigadorAsociadoId = v;
              setFieldValue("equipoTrabajo", newEquipo);
            }
          });
        }}
      />
    </>
  );
};

export default RegisterInvestigacion;
