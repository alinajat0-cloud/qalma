import { learnerDestination } from "../../../../../packages/learning/product/preferences";
import { Image } from "react-native";
import { Redirect, Tabs } from "expo-router";
import { useLearning } from "../../state/learning";
import { colors, Screen } from "../../components/ui";
export default function Layout() {
  const d = useLearning();
  if (!d.ready || d.blocked) return <Screen>{null}</Screen>;
  if (learnerDestination(d.ready, d.profile) !== "today")
    return <Redirect href="/onboarding" />;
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
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Today",
          tabBarIcon: ({ color }) => (
            <Image
              source={require("../../../assets/tab-today.png")}
              style={{ width: 24, height: 24, tintColor: color }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="learn"
        options={{
          title: "Learn",
          tabBarIcon: ({ color }) => (
            <Image
              source={require("../../../assets/tab-learn.png")}
              style={{ width: 24, height: 24, tintColor: color }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: "Library",
          tabBarIcon: ({ color }) => (
            <Image
              source={require("../../../assets/tab-library.png")}
              style={{ width: 24, height: 24, tintColor: color }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="give"
        options={{
          title: "Give",
          tabBarIcon: ({ color }) => (
            <Image
              source={require("../../../assets/tab-give.png")}
              style={{ width: 24, height: 24, tintColor: color }}
            />
          ),
        }}
      />
    </Tabs>
  );
}
