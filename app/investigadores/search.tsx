import {
  UDVButton,
  UDVCard,
  UDVContainer,
  UDVCuiInput,
  UDVDateInput,
  UDVHeading,
  UDVInput,
} from "@/components/ui";
import { GUATEMALA_DATA } from "@/constants/guatemala";
import { NIVELES_ACADEMICOS } from "@/constants/titulos";
import { useFacultades } from "@/hooks/useFacultades";
import { useForm } from "@/hooks/useForm";
import { useSelectionModal } from "@/hooks/useSelectionModal";
import { investigadorService } from "@/services/investigadorService";
import { Investigador, Titulo } from "@/types/api";
import { Stack } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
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
        />
      </View>
    </View>
  </Modal>
);

const SearchInvestigador = () => {
  const {
    facultades,
    loading: loadingFacultades,
    formattedForSelection: facultadOptions,
  } = useFacultades();

  const [searchCui, setSearchCui] = useState("");
  const [loading, setLoading] = useState(false);
  const [investigador, setInvestigador] = useState<Investigador | null>(null);
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [isEditingContact, setIsEditingContact] = useState(false);

  // Modales
  const facultadModal = useSelectionModal();
  const deptoModal = useSelectionModal();
  const muniModal = useSelectionModal();
  const nivelModal = useSelectionModal();
  const addTitleModal = useSelectionModal();

  const profileForm = useForm({
    initialValues: {
      nombres: "",
      apellidos: "",
      cui: "",
      correo: "",
      facultadId: 0,
      areaCientifica: "",
      telefono: "",
      celular: "",
      direccion: "",
      municipioNacimiento: "",
      departamentoNacimiento: "",
      fechaNacimiento: "",
    },
    onSubmit: async (values) => {
      if (!investigador?.id) return;

      if (!values.nombres || !values.apellidos || !values.fechaNacimiento) {
        Alert.alert("Error", "Completa los campos obligatorios.");
        return;
      }

      if (!profileForm.isValidDate(values.fechaNacimiento)) {
        Alert.alert("Error", "La fecha de nacimiento no es válida.");
        return;
      }

      setLoading(true);
      try {
        const payload = {
          ...values,
          fechaNacimiento: profileForm.convertToApiDate(values.fechaNacimiento),
          titulos: investigador.titulos,
        };

        await investigadorService.updateInvestigador(investigador.id, payload as any);
        Alert.alert("Éxito", "Datos actualizados correctamente.");

        setIsEditingPersonal(false);
        setIsEditingContact(false);

        handleSearch();
      } catch (error: any) {
        Alert.alert(
          "Error",
          error.response?.data?.message ||
            "No se pudo actualizar el investigador.",
        );
      } finally {
        setLoading(false);
      }
    },
  });

  const titleForm = useForm({
    initialValues: {
      nivelAcademico: "",
      nombreTitulo: "",
    },
    onSubmit: async (values) => {
      if (!values.nivelAcademico || !values.nombreTitulo) {
        Alert.alert("Error", "Completa los datos del título.");
        return;
      }

      setLoading(true);
      try {
        await investigadorService.addTitulo(searchCui, values);
        Alert.alert("Éxito", "Título agregado correctamente.");
        addTitleModal.close();
        titleForm.setValues({ nivelAcademico: "", nombreTitulo: "" });
        handleSearch();
      } catch (error) {
        Alert.alert("Error", "No se pudo agregar el título.");
      } finally {
        setLoading(false);
      }
    },
  });

  const handleSearch = async () => {
    if (!searchCui) {
      Alert.alert("Error", "Por favor ingresa un CUI.");
      return;
    }

    setLoading(true);
    try {
      const data = await investigadorService.getInvestigadorByCUI(searchCui);
      const visualDate = data.fechaNacimiento.split("-").reverse().join("/");
      setInvestigador(data);
      profileForm.setValues({
        nombres: data.nombres,
        apellidos: data.apellidos,
        cui: data.cui,
        correo: data.correo,
        facultadId: data.facultadId,
        areaCientifica: data.areaCientifica,
        telefono: data.telefono,
        celular: data.celular,
        direccion: data.direccion,
        municipioNacimiento: data.municipioNacimiento || "",
        departamentoNacimiento: data.departamentoNacimiento || "",
        fechaNacimiento: visualDate,
      });
      setIsEditingPersonal(false);
      setIsEditingContact(false);
    } catch (error: any) {
      Alert.alert(
        "No encontrado",
        "No se encontró ningún investigador con ese CUI.",
      );
      setInvestigador(null);
    } finally {
      setLoading(false);
    }
  };

  const getFacultadNombre = () =>
    facultades.find((f) => f.id === profileForm.values.facultadId)?.nombre ||
    "Selecciona una facultad...";

  const municipiosDisponibles =
    GUATEMALA_DATA.find((d) => d.nombre === profileForm.values.departamentoNacimiento)
      ?.municipios || [];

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
          title: "Buscar Investigador",
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: "#083e8c",
        }}
      />
      <UDVContainer keyboardAvoiding edges={["bottom", "left", "right"]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <UDVCard className="mb-6">
            <UDVHeading className="mb-4">Búsqueda por CUI</UDVHeading>
            <View className="flex-row items-end">
              <View className="flex-1">
                <UDVCuiInput
                  placeholder="Ingresa CUI..."
                  value={searchCui}
                  onChangeText={setSearchCui}
                  className="m-0"
                />
              </View>
              <View className="ml-2 mb-4 h-[58px] justify-center">
                <UDVButton
                  label="Buscar"
                  variant="primary"
                  onPress={handleSearch}
                  className="h-full py-0 px-6"
                />
              </View>
            </View>
          </UDVCard>

          {loading && !investigador && (
            <ActivityIndicator size="large" color="#083e8c" />
          )}

          {investigador && (
            <>
              <UDVCard>
                <View className="flex-row justify-between items-center mb-6">
                  <UDVHeading className="mb-0 flex-1">
                    Datos del Investigador
                  </UDVHeading>
                  <TouchableOpacity
                    onPress={() => setIsEditingPersonal(!isEditingPersonal)}
                    className="ml-4"
                  >
                    <Image
                      source={require("@/assets/icons/editar.png")}
                      className="w-8 h-8"
                      style={{
                        tintColor: isEditingPersonal ? "#cca329" : "#083e8c",
                      }}
                    />
                  </TouchableOpacity>
                </View>

                <UDVInput
                  label="Nombres"
                  value={profileForm.values.nombres}
                  onChangeText={(text) => profileForm.handleChange("nombres", text)}
                  editable={isEditingPersonal}
                />
                <UDVInput
                  label="Apellidos"
                  value={profileForm.values.apellidos}
                  onChangeText={(text) => profileForm.handleChange("apellidos", text)}
                  editable={isEditingPersonal}
                />

                <UDVInput label="CUI" value={profileForm.values.cui} editable={false} />

                <UDVDateInput
                  label="Fecha de Nacimiento"
                  value={profileForm.values.fechaNacimiento}
                  onChangeText={(text) => profileForm.handleChange("fechaNacimiento", text)}
                  editable={isEditingPersonal}
                />

                <View className="mb-4 m-2">
                  <Text className="text-udvblue font-semibold mb-2">
                    Departamento
                  </Text>
                  <TouchableOpacity
                    onPress={() => deptoModal.open(profileForm.values.departamentoNacimiento)}
                    className={`bg-white border border-slate-200 p-4 rounded-lg ${!isEditingPersonal ? "opacity-50 bg-slate-50" : ""}`}
                    disabled={!isEditingPersonal}
                  >
                    <Text className="text-lg text-slate-800">
                      {profileForm.values.departamentoNacimiento || "No especificado"}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View className="mb-4 m-2">
                  <Text className="text-udvblue font-semibold mb-2">
                    Municipio
                  </Text>
                  <TouchableOpacity
                    onPress={() => muniModal.open(profileForm.values.municipioNacimiento)}
                    className={`bg-white border border-slate-200 p-4 rounded-lg ${!isEditingPersonal ? "opacity-50 bg-slate-50" : ""}`}
                    disabled={!isEditingPersonal}
                  >
                    <Text className="text-lg text-slate-800">
                      {profileForm.values.municipioNacimiento || "No especificado"}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View className="mb-4 m-2">
                  <Text className="text-udvblue font-semibold mb-2">
                    Facultad
                  </Text>
                  <TouchableOpacity
                    onPress={() => facultadModal.open(profileForm.values.facultadId?.toString())}
                    className={`bg-white border border-slate-200 p-4 rounded-lg ${!isEditingPersonal ? "opacity-50 bg-slate-50" : ""}`}
                    disabled={!isEditingPersonal}
                  >
                    <Text className="text-lg text-slate-800">
                      {getFacultadNombre()}
                    </Text>
                  </TouchableOpacity>
                </View>

                <UDVInput
                  label="Área Científica"
                  value={profileForm.values.areaCientifica}
                  onChangeText={(text) =>
                    profileForm.handleChange("areaCientifica", text)
                  }
                  editable={isEditingPersonal}
                />

                {isEditingPersonal && (
                  <View className="mt-4">
                    <UDVButton
                      label="Guardar Datos Personales"
                      variant="primary"
                      onPress={profileForm.handleSubmit}
                    />
                  </View>
                )}
              </UDVCard>

              <UDVCard className="mt-6">
                <View className="flex-row justify-between items-center mb-6">
                  <UDVHeading className="mb-0">Contacto</UDVHeading>
                  <TouchableOpacity
                    onPress={() => setIsEditingContact(!isEditingContact)}
                  >
                    <Image
                      source={require("@/assets/icons/editar.png")}
                      className="w-8 h-8"
                      style={{
                        tintColor: isEditingContact ? "#cca329" : "#083e8c",
                      }}
                    />
                  </TouchableOpacity>
                </View>

                <UDVInput
                  label="Correo"
                  value={profileForm.values.correo}
                  onChangeText={(text) => profileForm.handleChange("correo", text)}
                  editable={isEditingContact}
                />
                <UDVInput
                  label="Teléfono"
                  value={profileForm.values.telefono}
                  onChangeText={(text) => profileForm.handleChange("telefono", text)}
                  editable={isEditingContact}
                />
                <UDVInput
                  label="Celular"
                  value={profileForm.values.celular}
                  onChangeText={(text) => profileForm.handleChange("celular", text)}
                  editable={isEditingContact}
                />
                <UDVInput
                  label="Dirección"
                  value={profileForm.values.direccion}
                  onChangeText={(text) => profileForm.handleChange("direccion", text)}
                  editable={isEditingContact}
                  multiline
                  numberOfLines={3}
                />

                {isEditingContact && (
                  <View className="mt-4">
                    <UDVButton
                      label="Guardar Contacto"
                      variant="primary"
                      onPress={profileForm.handleSubmit}
                    />
                  </View>
                )}
              </UDVCard>

              <UDVCard className="mt-6">
                <View className="flex-row justify-between items-center mb-6">
                  <UDVHeading className="mb-0">Títulos Académicos</UDVHeading>
                  <TouchableOpacity
                    onPress={() => addTitleModal.open()}
                  >
                    <Image
                      source={require("@/assets/icons/agregar.png")}
                      className="w-8 h-8"
                      style={{ tintColor: "#083e8c" }}
                    />
                  </TouchableOpacity>
                </View>

                {(investigador.titulos || []).length === 0 ? (
                  <Text className="text-slate-400 italic">
                    No hay títulos registrados.
                  </Text>
                ) : (
                  investigador.titulos.map((t, index) => (
                    <View
                      key={index}
                      className="mb-4 p-3 bg-slate-50 rounded-lg border border-slate-100"
                    >
                      <Text className="font-bold text-udvblue">
                        {t.nivelAcademico}
                      </Text>
                      <Text className="text-slate-700">{t.nombreTitulo}</Text>
                    </View>
                  ))
                )}
              </UDVCard>
              <View className="h-20" />
            </>
          )}
        </ScrollView>
      </UDVContainer>

      <SelectionModal
        visible={facultadModal.isVisible}
        onClose={facultadModal.close}
        title="Facultad"
        options={facultadOptions}
        onSelect={(val) => profileForm.setFieldValue("facultadId", Number(val))}
      />

      <SelectionModal
        visible={deptoModal.isVisible}
        onClose={deptoModal.close}
        title="Departamento"
        options={GUATEMALA_DATA.map((d) => ({
          label: d.nombre,
          value: d.nombre,
        }))}
        onSelect={(val) => {
          profileForm.setFieldValue("departamentoNacimiento", val);
          profileForm.setFieldValue("municipioNacimiento", "");
        }}
      />

      <SelectionModal
        visible={muniModal.isVisible}
        onClose={muniModal.close}
        title="Municipio"
        options={municipiosDisponibles.map((m) => ({ label: m, value: m }))}
        onSelect={(val) => profileForm.setFieldValue("municipioNacimiento", val)}
      />

      <Modal visible={addTitleModal.isVisible} transparent animationType="fade">
        <View className="flex-1 justify-center bg-black/70 px-6">
          <View className="bg-white rounded-2xl p-6 shadow-2xl">
            <UDVHeading>Nuevo Título</UDVHeading>

            <View className="mb-4">
              <Text className="text-udvblue font-semibold mb-2">
                Nivel Académico
              </Text>
              <TouchableOpacity
                onPress={() => {
                  addTitleModal.close();
                  setTimeout(() => nivelModal.open(titleForm.values.nivelAcademico), 100);
                }}
                className="border border-slate-200 p-4 rounded-lg bg-slate-50"
              >
                <Text
                  className={
                    titleForm.values.nivelAcademico
                      ? "text-slate-800"
                      : "text-slate-400"
                  }
                >
                  {titleForm.values.nivelAcademico || "Selecciona nivel..."}
                </Text>
              </TouchableOpacity>
            </View>

            <UDVInput
              label="Nombre del Título"
              placeholder="Ej. Magíster en IA"
              value={titleForm.values.nombreTitulo}
              onChangeText={(text) =>
                titleForm.handleChange("nombreTitulo", text)
              }
            />

            <View className="flex-row gap-4 mt-4">
              <View className="flex-1">
                <UDVButton
                  label="Cancelar"
                  variant="outline"
                  onPress={addTitleModal.close}
                />
              </View>
              <View className="flex-1">
                <UDVButton
                  label="Guardar"
                  variant="primary"
                  onPress={titleForm.handleSubmit}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <SelectionModal
        visible={nivelModal.isVisible}
        onClose={() => {
          nivelModal.close();
          setTimeout(addTitleModal.open, 100);
        }}
        title="Nivel Académico"
        options={NIVELES_ACADEMICOS}
        onSelect={(val) => {
          titleForm.setFieldValue("nivelAcademico", val);
          nivelModal.close();
          setTimeout(addTitleModal.open, 100);
        }}
      />
    </>
  );
};

export default SearchInvestigador;
