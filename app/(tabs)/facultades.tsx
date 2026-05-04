import { UDVButton, UDVCard, UDVContainer, UDVHeading } from "@/components/ui";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";

const Facultades = () => {
  const router = useRouter();

  return (
    <UDVContainer>
      <View className="mt-8 mb-6">
        <UDVHeading>Gestión de Facultades</UDVHeading>
        <Text className="text-slate-500 text-lg m-2">
          Administración de unidades académicas y programas.
        </Text>
      </View>

      <View className="gap-6">
        <UDVCard>
          <Text className="text-udvblue font-bold text-xl mb-2">Búsqueda</Text>
          <Text className="text-slate-600 mb-4">
            Consulta el catálogo completo de facultades y sus carreras
            asociadas.
          </Text>
          <UDVButton
            label="Buscar Facultades"
            variant="primary"
            onPress={() => router.push("/facultades/search")}
          />
        </UDVCard>

        <UDVCard>
          <Text className="text-udvblue font-bold text-xl mb-2">Registro</Text>
          <Text className="text-slate-600 mb-4">
            Incorpora una nueva entidad académica al sistema universitario.
          </Text>
          <UDVButton
            label="Registrar Facultad"
            variant="secondary"
            onPress={() => router.push("/facultades/register")}
          />
        </UDVCard>
      </View>
    </UDVContainer>
  );
};

export default Facultades;
