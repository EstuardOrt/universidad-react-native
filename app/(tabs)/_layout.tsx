import { tabs } from "@/constants/data";
import { components } from "@/constants/theme";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Stack, Tabs } from "expo-router";
import { Dimensions, TouchableOpacity, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

interface TabIconProps {
  focused: boolean;
  icon: any;
  onPress: () => void;
}

// Componente Individual del Ícono
const TabItem = ({ focused, icon, onPress }: TabIconProps) => {
  // Animación del ícono (se eleva y crece un poco al estar activo)
  const iconStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: withSpring(focused ? -8 : 0, {
            damping: 15,
            stiffness: 120,
          }),
        },
        {
          scale: withSpring(focused ? 1.1 : 1, { damping: 15, stiffness: 120 }),
        },
      ],
    };
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
      }}
      activeOpacity={0.7}
    >
      <Animated.Image
        source={icon}
        style={[{ width: 28, height: 28 }, iconStyle]}
        resizeMode="contain"
      />
    </TouchableOpacity>
  );
};

// Barra de Navegación Personalizada
const CustomTabBar = ({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) => {
  const insets = useSafeAreaInsets();
  const tabbar = components.tabbar;

  // Calculamos el ancho de cada pestaña dinámicamente
  const TAB_BAR_WIDTH = width - tabbar.horizontalInset * 2;
  const TAB_WIDTH = TAB_BAR_WIDTH / state.routes.length;

  // Estilo animado para el indicador que se desliza
  const animatedIndicatorStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateX: withSpring(state.index * TAB_WIDTH, {
            damping: 100,
            stiffness: 1000,
          }),
        },
      ],
    };
  });

  return (
    <View
      style={{
        position: "absolute",
        bottom: Math.max(insets.bottom, tabbar.horizontalInset),
        left: tabbar.horizontalInset,
        right: tabbar.horizontalInset,
        height: tabbar.height,
        backgroundColor: "#083e8c",
        borderRadius: tabbar.borderRadius,
        flexDirection: "row",
        alignItems: "center",
        elevation: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
      }}
    >
      {/* Píldora Dorada Deslizante */}
      <Animated.View
        style={[
          {
            position: "absolute",
            width: TAB_WIDTH,
            height: tabbar.height,
            justifyContent: "center",
            alignItems: "center",
          },
          animatedIndicatorStyle,
        ]}
      >
        <View
          className="bg-udvgold rounded-full"
          style={{ width: 56, height: 56 }}
        />
      </Animated.View>

      {/* Botones de las pestañas */}
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const tabData = tabs.find((t) => t.name === route.name);

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <TabItem
            key={route.key}
            focused={isFocused}
            icon={tabData?.icon}
            onPress={onPress}
          />
        );
      })}
    </View>
  );
};

const TabLayout = () => {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Tabs
        tabBar={(props) => <CustomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          animation: "shift",
        }}
      >
        {tabs.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{ title: tab.title }}
          />
        ))}
      </Tabs>
    </>
  );
};

export default TabLayout;
