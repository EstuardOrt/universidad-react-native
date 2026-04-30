import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Cambia "investigaciones" por el nombre de tu archivo/pantalla (ej. Subscriptions)
const Investigaciones = () => {
  return (
    <SafeAreaView className="flex-1 bg-background p-5">
      <View className="justify-center items-center">
        <Text className="text-2xl font-bold text-primary">
          Pantalla investigaciones
        </Text>
      </View>
    </SafeAreaView>
  );
};

export default Investigaciones;
