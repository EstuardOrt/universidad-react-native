import { UDVButton, UDVCard, UDVContainer, UDVHeading } from "@/components/ui";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";

const Investigaciones = () => {
  const router = useRouter();

  return (
    <UDVContainer>
      <View className="mt-8 mb-6">
        <UDVHeading>Gestión de Investigaciones</UDVHeading>
        <Text className="text-slate-500 text-lg m-2">
          Supervisión del ciclo de vida de los proyectos científicos y equipos
          de trabajo.
        </Text>
      </View>

      <View className="gap-6">
        <UDVCard>
          <Text className="text-udvblue font-bold text-xl mb-2">Búsqueda</Text>
          <Text className="text-slate-600 mb-4">
            Localiza investigaciones vigentes mediante su título o el
            identificador del investigador.
          </Text>
          <UDVButton
            label="Buscar Proyectos"
            variant="primary"
            onPress={() => router.push("/investigaciones/search")}
          />
        </UDVCard>

        <UDVCard>
          <Text className="text-udvblue font-bold text-xl mb-2">Registro</Text>
          <Text className="text-slate-600 mb-4">
            Inicia un nuevo proyecto definiendo detalles, responsable y equipo
            de colaboradores.
          </Text>
          <UDVButton
            label="Registrar Proyecto"
            variant="secondary"
            onPress={() => router.push("/investigaciones/register")}
          />
        </UDVCard>
      </View>
    </UDVContainer>
  );
};

export default Investigaciones;
