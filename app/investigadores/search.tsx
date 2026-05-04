import {
  UDVButton,
  UDVCard,
  UDVContainer,
  UDVHeading,
  UDVInput,
} from "@/components/ui";
import { GUATEMALA_DATA } from "@/constants/guatemala";
import { NIVELES_ACADEMICOS } from "@/constants/titulos";
import { facultadService } from "@/services/facultadService";
import { investigadorService } from "@/services/investigadorService";
import { Facultad, Investigador, Titulo } from "@/types/api";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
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
  const [searchCui, setSearchCui] = useState("");
  const [loading, setLoading] = useState(false);
  const [investigador, setInvestigador] = useState<Investigador | null>(null);
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [facultades, setFacultades] = useState<Facultad[]>([]);

  // Modales
  const [facultadModalVisible, setFacultadModalVisible] = useState(false);
  const [deptoModalVisible, setDeptoModalVisible] = useState(false);
  const [muniModalVisible, setMuniModalVisible] = useState(false);
  const [nivelModalVisible, setNivelModalVisible] = useState(false);
  const [addTitleModalVisible, setAddTitleModalVisible] = useState(false);

  const [form, setForm] = useState<Investigador | null>(null);
  const [dateError, setDateError] = useState("");

  const [nuevoTitulo, setNuevoTitulo] = useState<Titulo>({
    nivelAcademico: "",
    nombreTitulo: "",
  });

  useEffect(() => {
    const loadFacultades = async () => {
      try {
        const data = await facultadService.getFacultades();
        setFacultades(data);
      } catch (error) {
        console.error("Error cargando facultades", error);
      }
    };
    loadFacultades();
  }, []);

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
      setForm({ ...data, fechaNacimiento: visualDate });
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

  const formatDatePicker = (text: string) => {
    if (!form) return "";
    if (text.length < form.fechaNacimiento.length) {
      if (form.fechaNacimiento.endsWith("/")) return text.slice(0, -1);
      return text;
    }
    const cleaned = text.replace(/\D/g, "");
    let formatted = "";
    if (cleaned.length > 0) {
      formatted = cleaned.slice(0, 2);
      if (cleaned.length > 2) {
        formatted += "/" + cleaned.slice(2, 4);
        if (cleaned.length > 4) formatted += "/" + cleaned.slice(4, 8);
      } else if (cleaned.length === 2) formatted += "/";
    }

    if (cleaned.length >= 2) {
      const day = parseInt(cleaned.slice(0, 2));
      if (day > 31 || day === 0) setDateError("Día inválido (01-31)");
      else setDateError("");
    }
    if (cleaned.length >= 4) {
      const month = parseInt(cleaned.slice(2, 4));
      if (month > 12 || month === 0) setDateError("Mes inválido (01-12)");
      else {
        const day = parseInt(cleaned.slice(0, 2));
        const daysInMonth = new Date(2000, month, 0).getDate();
        if (day > daysInMonth)
          setDateError(`Este mes solo tiene ${daysInMonth} días`);
        else setDateError("");
      }
    }
    return formatted.slice(0, 10);
  };

  const handleUpdate = async (section: 'personal' | 'contact') => {
    if (!form || !investigador?.id) return;

    if (!form.nombres || !form.apellidos || !form.fechaNacimiento) {
      Alert.alert("Error", "Completa los campos obligatorios.");
      return;
    }

    setLoading(true);
    try {
      // Convertir fecha visual DD/MM/AAAA a API YYYY-MM-DD
      const [day, month, year] = form.fechaNacimiento.split("/");
      const apiDate = `${year}-${month}-${day}`;

      const payload = {
        ...form,
        fechaNacimiento: apiDate,
        titulos: investigador.titulos,
      };

      await investigadorService.updateInvestigador(investigador.id, payload);
      Alert.alert("Éxito", "Datos actualizados correctamente.");
      
      if (section === 'personal') setIsEditingPersonal(false);
      if (section === 'contact') setIsEditingContact(false);
      
      handleSearch(); // Recargar datos
    } catch (error: any) {
      Alert.alert("Error", error.response?.data?.message || "No se pudo actualizar el investigador.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddTitulo = async () => {
    if (!nuevoTitulo.nivelAcademico || !nuevoTitulo.nombreTitulo) {
      Alert.alert("Error", "Completa los datos del título.");
      return;
    }

    setLoading(true);
    try {
      await investigadorService.addTitulo(searchCui, nuevoTitulo);
      Alert.alert("Éxito", "Título agregado correctamente.");
      setAddTitleModalVisible(false);
      setNuevoTitulo({ nivelAcademico: "", nombreTitulo: "" });
      handleSearch();
    } catch (error) {
      Alert.alert("Error", "No se pudo agregar el título.");
    } finally {
      setLoading(false);
    }
  };

  const getFacultadNombre = () =>
    facultades.find((f) => f.id === form?.facultadId)?.nombre ||
    "Selecciona una facultad...";
  const municipiosDisponibles =
    GUATEMALA_DATA.find((d) => d.nombre === form?.departamentoNacimiento)
      ?.municipios || [];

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
      <UDVContainer edges={["bottom", "left", "right"]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
          keyboardVerticalOffset={100}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            <UDVCard className="mb-6">
              <UDVHeading className="mb-4">Búsqueda por CUI</UDVHeading>
              <View className="flex-row items-end">
                <View className="flex-1">
                  <UDVInput
                    placeholder="Ingresa CUI..."
                    keyboardType="numeric"
                    value={searchCui}
                    onChangeText={setSearchCui}
                    className="m-0"
                  />
                </View>
                <TouchableOpacity
                  onPress={handleSearch}
                  className="bg-udvblue p-4 rounded-lg ml-2 mb-4 h-[58px] justify-center"
                >
                  <Text className="text-white font-bold">Buscar</Text>
                </TouchableOpacity>
              </View>
            </UDVCard>

            {loading && !investigador && (
              <ActivityIndicator size="large" color="#083e8c" />
            )}

            {investigador && form && (
              <>
                <UDVCard>
                  <View className="flex-row justify-between items-center mb-6">
                    <UDVHeading className="mb-0 flex-1">Datos del Investigador</UDVHeading>
                    <TouchableOpacity onPress={() => setIsEditingPersonal(!isEditingPersonal)} className="ml-4">
                      <Image
                        source={require("@/assets/icons/editar.png")}
                        className="w-8 h-8"
                        style={{ tintColor: isEditingPersonal ? "#cca329" : "#083e8c" }}
                      />
                    </TouchableOpacity>
                  </View>

                  <UDVInput
                    label="Nombres"
                    value={form.nombres}
                    onChangeText={(text) => setForm({ ...form, nombres: text })}
                    editable={isEditingPersonal}
                  />
                  <UDVInput
                    label="Apellidos"
                    value={form.apellidos}
                    onChangeText={(text) =>
                      setForm({ ...form, apellidos: text })
                    }
                    editable={isEditingPersonal}
                  />

                  <UDVInput label="CUI" value={form.cui} editable={false} />

                  <UDVInput
                    label="Fecha de Nacimiento"
                    value={form.fechaNacimiento}
                    onChangeText={(text) =>
                      setForm({
                        ...form,
                        fechaNacimiento: formatDatePicker(text),
                      })
                    }
                    error={dateError}
                    editable={isEditingPersonal}
                  />

                  <View className="mb-4 m-2">
                    <Text className="text-udvblue font-semibold mb-2">
                      Departamento
                    </Text>
                    <TouchableOpacity
                      onPress={() => setDeptoModalVisible(true)}
                      className={`bg-white border border-slate-200 p-4 rounded-lg ${!isEditingPersonal ? "opacity-50 bg-slate-50" : ""}`}
                      disabled={!isEditingPersonal}
                    >
                      <Text className="text-lg text-slate-800">
                        {form.departamentoNacimiento || "No especificado"}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View className="mb-4 m-2">
                    <Text className="text-udvblue font-semibold mb-2">
                      Municipio
                    </Text>
                    <TouchableOpacity
                      onPress={() => setMuniModalVisible(true)}
                      className={`bg-white border border-slate-200 p-4 rounded-lg ${!isEditingPersonal ? "opacity-50 bg-slate-50" : ""}`}
                      disabled={!isEditingPersonal}
                    >
                      <Text className="text-lg text-slate-800">
                        {form.municipioNacimiento || "No especificado"}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View className="mb-4 m-2">
                    <Text className="text-udvblue font-semibold mb-2">
                      Facultad
                    </Text>
                    <TouchableOpacity
                      onPress={() => setFacultadModalVisible(true)}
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
                    value={form.areaCientifica}
                    onChangeText={(text) =>
                      setForm({ ...form, areaCientifica: text })
                    }
                    editable={isEditingPersonal}
                  />

                  {isEditingPersonal && (
                    <View className="mt-4">
                      <UDVButton
                        label="Guardar Datos Personales"
                        variant="primary"
                        onPress={() => handleUpdate('personal')}
                      />
                    </View>
                  )}
                </UDVCard>

                <UDVCard className="mt-6">
                  <View className="flex-row justify-between items-center mb-6">
                    <UDVHeading className="mb-0">Contacto</UDVHeading>
                    <TouchableOpacity onPress={() => setIsEditingContact(!isEditingContact)}>
                      <Image
                        source={require("@/assets/icons/editar.png")}
                        className="w-8 h-8"
                        style={{ tintColor: isEditingContact ? "#cca329" : "#083e8c" }}
                      />
                    </TouchableOpacity>
                  </View>
                  
                  <UDVInput
                    label="Correo"
                    value={form.correo}
                    onChangeText={(text) => setForm({ ...form, correo: text })}
                    editable={isEditingContact}
                  />
                  <UDVInput
                    label="Teléfono"
                    value={form.telefono}
                    onChangeText={(text) =>
                      setForm({ ...form, telefono: text })
                    }
                    editable={isEditingContact}
                  />
                  <UDVInput
                    label="Celular"
                    value={form.celular}
                    onChangeText={(text) => setForm({ ...form, celular: text })}
                    editable={isEditingContact}
                  />
                  <UDVInput
                    label="Dirección"
                    value={form.direccion}
                    onChangeText={(text) =>
                      setForm({ ...form, direccion: text })
                    }
                    editable={isEditingContact}
                    multiline
                    numberOfLines={3}
                  />

                  {isEditingContact && (
                    <View className="mt-4">
                      <UDVButton
                        label="Guardar Contacto"
                        variant="primary"
                        onPress={() => handleUpdate('contact')}
                      />
                    </View>
                  )}
                </UDVCard>

                <UDVCard className="mt-6">
                  <View className="flex-row justify-between items-center mb-6">
                    <UDVHeading className="mb-0">Títulos Académicos</UDVHeading>
                    <TouchableOpacity
                      onPress={() => setAddTitleModalVisible(true)}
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
        </KeyboardAvoidingView>
      </UDVContainer>

      {/* Modales de Selección */}
      <SelectionModal
        visible={facultadModalVisible}
        onClose={() => setFacultadModalVisible(false)}
        title="Facultad"
        options={facultades.map((f) => ({
          label: f.nombre,
          value: f.id?.toString() || "",
        }))}
        onSelect={(val) =>
          form && setForm({ ...form, facultadId: Number(val) })
        }
      />

      <SelectionModal
        visible={deptoModalVisible}
        onClose={() => setDeptoModalVisible(false)}
        title="Departamento"
        options={GUATEMALA_DATA.map((d) => ({
          label: d.nombre,
          value: d.nombre,
        }))}
        onSelect={(val) =>
          form &&
          setForm({
            ...form,
            departamentoNacimiento: val,
            municipioNacimiento: "",
          })
        }
      />

      <SelectionModal
        visible={muniModalVisible}
        onClose={() => setMuniModalVisible(false)}
        title="Municipio"
        options={municipiosDisponibles.map((m) => ({ label: m, value: m }))}
        onSelect={(val) =>
          form && setForm({ ...form, municipioNacimiento: val })
        }
      />

      {/* Modal para agregar título */}
      <Modal visible={addTitleModalVisible} transparent animationType="fade">
        <View className="flex-1 justify-center bg-black/70 px-6">
          <View className="bg-white rounded-2xl p-6 shadow-2xl">
            <UDVHeading>Nuevo Título</UDVHeading>

            <View className="mb-4">
              <Text className="text-udvblue font-semibold mb-2">
                Nivel Académico
              </Text>
              <TouchableOpacity
                onPress={() => {
                  // Truco para evitar conflictos de modales en iOS:
                  // Cerramos el actual y abrimos el selector.
                  setAddTitleModalVisible(false);
                  setTimeout(() => setNivelModalVisible(true), 100);
                }}
                className="border border-slate-200 p-4 rounded-lg bg-slate-50"
              >
                <Text
                  className={
                    nuevoTitulo.nivelAcademico
                      ? "text-slate-800"
                      : "text-slate-400"
                  }
                >
                  {nuevoTitulo.nivelAcademico || "Selecciona nivel..."}
                </Text>
              </TouchableOpacity>
            </View>

            <UDVInput
              label="Nombre del Título"
              placeholder="Ej. Magíster en IA"
              value={nuevoTitulo.nombreTitulo}
              onChangeText={(text) =>
                setNuevoTitulo({ ...nuevoTitulo, nombreTitulo: text })
              }
            />

            <View className="flex-row gap-4 mt-4">
              <View className="flex-1">
                <UDVButton
                  label="Cancelar"
                  variant="outline"
                  onPress={() => setAddTitleModalVisible(false)}
                />
              </View>
              <View className="flex-1">
                <UDVButton
                  label="Guardar"
                  variant="primary"
                  onPress={handleAddTitulo}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <SelectionModal
        visible={nivelModalVisible}
        onClose={() => {
          setNivelModalVisible(false);
          // Regresamos al modal de agregar título
          setTimeout(() => setAddTitleModalVisible(true), 100);
        }}
        title="Nivel Académico"
        options={NIVELES_ACADEMICOS}
        onSelect={(val) => {
          setNuevoTitulo({ ...nuevoTitulo, nivelAcademico: val });
          setNivelModalVisible(false);
          setTimeout(() => setAddTitleModalVisible(true), 100);
        }}
      />
    </>
  );
};

export default SearchInvestigador;
