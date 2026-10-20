import { Redirect, Tabs } from "expo-router";
import { useLearning } from "../../state/learning";
import { colors, Screen } from "../../components/ui";
export default function Layout() {
  const d = useLearning();
  if (!d.ready || d.blocked) return <Screen>{null}</Screen>;
  if (!d.profile) return <Redirect href="/onboarding" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.emerald,
        tabBarInactiveTintColor: colors.charcoal,
        tabBarStyle: {
          backgroundColor: colors.ivory,
          borderTopColor: "#C9A96B40",
          minHeight: 66,
        },
        tabBarLabelStyle: { fontSize: 13 },
        tabBarIcon: () => null,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Today" }} />
      <Tabs.Screen name="learn" options={{ title: "Learn" }} />
      <Tabs.Screen name="library" options={{ title: "Library" }} />
      <Tabs.Screen name="give" options={{ title: "Give" }} />
    </Tabs>
  );
}
