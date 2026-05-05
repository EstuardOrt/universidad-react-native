import { UDVButton, UDVCard, UDVContainer, UDVHeading } from "@/components/ui";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";

const Investigadores = () => {
  const router = useRouter();

  return (
    <UDVContainer>
      <View className="mt-8 mb-6">
        <UDVHeading>Gestión de Investigadores</UDVHeading>
        <Text className="text-slate-500 text-lg m-2">
          Administración del personal científico y acreditaciones académicas.
        </Text>
      </View>

      <View className="gap-6">
        <UDVCard>
          <Text className="text-udvblue font-bold text-xl mb-2">Búsqueda</Text>
          <Text className="text-slate-600 mb-4">
            Localiza información detallada de investigadores mediante su Código
            Único de Identificación (CUI).
          </Text>
          <UDVButton
            label="Buscar por CUI"
            variant="primary"
            onPress={() => router.push("/investigadores/search")}
          />
        </UDVCard>

        <UDVCard>
          <Text className="text-udvblue font-bold text-xl mb-2">Registro</Text>
          <Text className="text-slate-600 mb-4">
            Crea nuevos perfiles profesionales e incorpora sus títulos
            académicos iniciales.
          </Text>
          <UDVButton
            label="Registrar Investigador"
            variant="secondary"
            onPress={() => router.push("/investigadores/register")}
          />
        </UDVCard>
      </View>
    </UDVContainer>
  );
};

export default Investigadores;
