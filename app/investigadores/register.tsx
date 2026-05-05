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
import { facultadService } from "@/services/facultadService";
import { investigadorService } from "@/services/investigadorService";
import { Facultad, Titulo } from "@/types/api";
import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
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
        />
      </View>
    </View>
  </Modal>
);

const RegisterInvestigador = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [facultades, setFacultades] = useState<Facultad[]>([]);
  const [loadingFacultades, setLoadingFacultades] = useState(true);

  // Modales
  const [facultadModalVisible, setFacultadModalVisible] = useState(false);
  const [nivelModalVisible, setNivelModalVisible] = useState(false);
  const [deptoModalVisible, setDeptoModalVisible] = useState(false);
  const [muniModalVisible, setMuniModalVisible] = useState(false);

  const [form, setForm] = useState({
    nombres: "",
    apellidos: "",
    cui: "",
    correo: "",
    facultadId: "",
    areaCientifica: "",
    telefono: "",
    celular: "",
    direccion: "",
    municipioNacimiento: "",
    departamentoNacimiento: "",
    fechaNacimiento: "",
  });

  const [titulo, setTitulo] = useState<Titulo>({
    nivelAcademico: "",
    nombreTitulo: "",
  });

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

  const convertToApiDate = (dateStr: string) => {
    if (!dateStr || dateStr.length !== 10) return "";
    const [day, month, year] = dateStr.split("/");
    return `${year}-${month}-${day}`;
  };

  const isValidDate = (dateStr: string) => {
    if (!dateStr || dateStr.length !== 10) return false;
    const [day, month, year] = dateStr.split("/").map(Number);
    if (month < 1 || month > 12) return false;
    if (year < 1900 || year > new Date().getFullYear()) return false;
    const daysInMonth = new Date(year, month, 0).getDate();
    return day >= 1 && day <= daysInMonth;
  };

  const getFacultadNombre = () =>
    facultades.find((f) => f.id?.toString() === form.facultadId)?.nombre ||
    "Selecciona una facultad...";

  const handleRegister = async () => {
    if (
      !form.nombres ||
      !form.apellidos ||
      !form.cui ||
      !form.facultadId ||
      !form.fechaNacimiento
    ) {
      Alert.alert("Error", "Por favor completa los campos obligatorios (*).");
      return;
    }
    if (form.cui.length !== 13) {
      Alert.alert("Error", "El CUI debe tener 13 dígitos.");
      return;
    }
    if (!isValidDate(form.fechaNacimiento)) {
      Alert.alert("Error", "La fecha de nacimiento no es válida.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        fechaNacimiento: convertToApiDate(form.fechaNacimiento),
        facultadId: Number(form.facultadId),
        titulos: titulo.nivelAcademico && titulo.nombreTitulo ? [titulo] : [],
      };
      await investigadorService.createInvestigador(payload);
      Alert.alert("Éxito", "Investigador registrado correctamente.");
      router.back();
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Error en el registro.",
      );
    } finally {
      setLoading(false);
    }
  };

  const municipiosDisponibles =
    GUATEMALA_DATA.find((d) => d.nombre === form.departamentoNacimiento)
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
          title: "Registrar Investigador",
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
            <UDVHeading className="mb-6">Datos Personales</UDVHeading>
            <UDVInput
              label="Nombres *"
              placeholder="Ej. Pedro"
              value={form.nombres}
              onChangeText={(text) => setForm({ ...form, nombres: text })}
              editable={!loading}
            />
            <UDVInput
              label="Apellidos *"
              placeholder="Ej. Paredes"
              value={form.apellidos}
              onChangeText={(text) => setForm({ ...form, apellidos: text })}
              editable={!loading}
            />
            <UDVCuiInput
              label="CUI (DPI) *"
              placeholder="Ej. 1000200030101"
              value={form.cui}
              onChangeText={(text) => setForm({ ...form, cui: text })}
              editable={!loading}
            />

            <UDVDateInput
              label="Fecha de Nacimiento (DD/MM/AAAA) *"
              placeholder="Ej. 15/05/1990"
              value={form.fechaNacimiento}
              onChangeText={(text) =>
                setForm({ ...form, fechaNacimiento: text })
              }
              editable={!loading}
            />

            <View className="mb-4 m-2">
              <Text className="text-udvblue font-semibold mb-2">
                Departamento de Nacimiento
              </Text>
              <TouchableOpacity
                onPress={() => {
                  (Keyboard.dismiss(), setDeptoModalVisible(true));
                }}
                className="bg-white border border-slate-200 p-4 rounded-lg"
                disabled={loading}
              >
                <Text
                  className={
                    form.departamentoNacimiento
                      ? "text-lg text-slate-800"
                      : "text-lg text-slate-400"
                  }
                >
                  {form.departamentoNacimiento || "Selecciona departamento..."}
                </Text>
              </TouchableOpacity>
            </View>

            <View className="mb-4 m-2">
              <Text className="text-udvblue font-semibold mb-2">
                Municipio de Nacimiento
              </Text>
              <TouchableOpacity
                onPress={() => {
                  (form.departamentoNacimiento
                    ? setMuniModalVisible(true)
                    : Alert.alert(
                        "Aviso",
                        "Primero selecciona un departamento",
                      ),
                    Keyboard.dismiss());
                }}
                className="bg-white border border-slate-200 p-4 rounded-lg"
                disabled={loading}
              >
                <Text
                  className={
                    form.municipioNacimiento
                      ? "text-lg text-slate-800"
                      : "text-lg text-slate-400"
                  }
                >
                  {form.municipioNacimiento || "Selecciona municipio..."}
                </Text>
              </TouchableOpacity>
            </View>

            <View className="mb-4 m-2">
              <Text className="text-udvblue font-semibold mb-2">
                Facultad de Adscripción *
              </Text>
              <TouchableOpacity
                onPress={() => {
                  {
                    (Keyboard.dismiss(), setFacultadModalVisible(true));
                  }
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

            <UDVInput
              label="Área Científica"
              placeholder="Ej. Blockchain"
              value={form.areaCientifica}
              onChangeText={(text) =>
                setForm({ ...form, areaCientifica: text })
              }
              editable={!loading}
            />
          </UDVCard>

          <UDVCard className="mt-6">
            <UDVHeading className="mb-6">Contacto y Dirección</UDVHeading>
            <UDVInput
              label="Correo Electrónico"
              placeholder="ejemplo@investigacion.edu"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={form.correo}
              onChangeText={(text) => setForm({ ...form, correo: text })}
              editable={!loading}
            />
            <UDVInput
              label="Teléfono Fijo"
              placeholder="Ej. 22223333"
              keyboardType="phone-pad"
              value={form.telefono}
              onChangeText={(text) => setForm({ ...form, telefono: text })}
              editable={!loading}
            />
            <UDVInput
              label="Celular"
              placeholder="Ej. 44445555"
              keyboardType="phone-pad"
              value={form.celular}
              onChangeText={(text) => setForm({ ...form, celular: text })}
              editable={!loading}
            />
            <UDVInput
              label="Dirección"
              placeholder="Ej. San José Pinula"
              value={form.direccion}
              onChangeText={(text) => setForm({ ...form, direccion: text })}
              editable={!loading}
              multiline
              numberOfLines={3}
            />
          </UDVCard>

          <UDVCard className="mt-6">
            <UDVHeading className="mb-6">Título Inicial (Opcional)</UDVHeading>
            <View className="mb-4 m-2">
              <Text className="text-udvblue font-semibold mb-2">
                Nivel Académico
              </Text>
              <TouchableOpacity
                onPress={() => {
                  Keyboard.dismiss();
                  setNivelModalVisible(true);
                }}
                className="bg-white border border-slate-200 p-4 rounded-lg"
                disabled={loading}
              >
                <Text
                  className={
                    titulo.nivelAcademico
                      ? "text-lg text-slate-800"
                      : "text-lg text-slate-400"
                  }
                >
                  {titulo.nivelAcademico || "Selecciona un nivel..."}
                </Text>
              </TouchableOpacity>
            </View>
            <UDVInput
              label="Nombre del Título"
              placeholder="Ej. Ingeniero en Sistemas"
              value={titulo.nombreTitulo}
              onChangeText={(text) =>
                setTitulo({ ...titulo, nombreTitulo: text })
              }
              editable={!loading}
            />
          </UDVCard>

          <View className="mt-8 gap-4 pb-20 px-2">
            {loading ? (
              <ActivityIndicator size="large" color="#083e8c" />
            ) : (
              <>
                <UDVButton
                  label="Registrar Investigador"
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
        visible={nivelModalVisible}
        onClose={() => setNivelModalVisible(false)}
        title="Nivel Académico"
        options={NIVELES_ACADEMICOS}
        onSelect={(val) => setTitulo({ ...titulo, nivelAcademico: val })}
      />

      <SelectionModal
        visible={deptoModalVisible}
        onClose={() => setDeptoModalVisible(false)}
        title="Selecciona Departamento"
        options={GUATEMALA_DATA.map((d) => ({
          label: d.nombre,
          value: d.nombre,
        }))}
        onSelect={(val) =>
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
        title="Selecciona Municipio"
        options={municipiosDisponibles.map((m) => ({ label: m, value: m }))}
        onSelect={(val) => setForm({ ...form, municipioNacimiento: val })}
      />
    </>
  );
};

export default RegisterInvestigador;
