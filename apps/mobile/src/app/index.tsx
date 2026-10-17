import { Redirect } from "expo-router";
import { useLearning } from "../state/learning";
import { Screen } from "../components/ui";
export default function Entry() {
  const d = useLearning();
  if (!d.ready || d.blocked) return <Screen>{null}</Screen>;
  return <Redirect href={d.profile ? "/(tabs)" : "/onboarding"} />;
}
