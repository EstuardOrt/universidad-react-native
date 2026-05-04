import { tabs } from "@/constants/data";
// Ya no necesitamos importar 'colors' si usamos el hexadecimal directamente
import { components } from "@/constants/theme";
import clsx from "clsx";
import { Tabs, Stack } from "expo-router";
import { Image, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Interfaz para las propiedades del icono (opcional si usas TypeScript estricto)
interface TabIconProps {
  focused: boolean;
  icon: any;
}

const TabIcon = ({ focused, icon }: TabIconProps) => {
  return (
    <View className="tabs-icon">
      {/* Reemplazamos 'tabs-active' por tu clase personalizada 'bg-udvgold' */}
      <View className={clsx("tabs-pill", focused && "bg-udvgold")}>
        <Image source={icon} className="tabs-glyph" />
      </View>
    </View>
  );
};

const TabLayout = () => {
  const insets = useSafeAreaInsets();
  const tabbar = components.tabbar;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle: {
            position: "absolute",
            bottom: Math.max(insets.bottom, tabbar.horizontalInset),
            height: tabbar.height,
            marginHorizontal: tabbar.horizontalInset,
            borderRadius: tabbar.borderRadius,
            // Asignamos el valor exacto de tu variable --color-udvblue
            backgroundColor: "#083e8c",
            borderTopWidth: 0,
            elevation: 0,
          },
          tabBarItemStyle: {
            paddingVertical: tabbar.height / 2 - tabbar.iconFrame / 1.8,
          },
        }}
      >
        {/* Mapeo dinámico de las pestañas principales */}
        {tabs.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              tabBarIcon: ({ focused }) => (
                <TabIcon focused={focused} icon={tab.icon} />
              ),
            }}
          />
        ))}
      </Tabs>
    </>
  );
};

export default TabLayout;

