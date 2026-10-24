import { MotionProvider } from "../components/motion";
import { SensoryProvider } from "../components/sensory";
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
        contentStyle: { backgroundColor: "#F7F3E9" },
      }}
    />
  );
}
export default function Layout() {
  return (
    <LearningProvider>
      <StatusBar style="dark" />
      <MotionProvider>
        <SensoryProvider>
          <ReadyRoutes />
        </SensoryProvider>
      </MotionProvider>
    </LearningProvider>
  );
}
