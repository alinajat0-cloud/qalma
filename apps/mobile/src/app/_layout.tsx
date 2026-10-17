import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { LearningProvider, useLearning } from "../state/learning";
import { Screen } from "../components/ui";
function ReadyRoutes() {
  const d = useLearning();
  if (!d.ready || d.blocked) return <Screen>{null}</Screen>;
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#1F1F1D" },
      }}
    />
  );
}
export default function Layout() {
  return (
    <LearningProvider>
      <StatusBar style="light" />
      <ReadyRoutes />
    </LearningProvider>
  );
}
