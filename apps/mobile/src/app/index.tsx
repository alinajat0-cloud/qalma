import { Welcome } from "../components/welcome";
import { learnerDestination } from "../../../../packages/learning/product/preferences";
import { Redirect } from "expo-router";
import { useLearning } from "../state/learning";
import { Screen } from "../components/ui";
export default function Entry() {
  const d = useLearning();
  if (!d.ready || d.blocked) return <Screen>{null}</Screen>;
  if (!d.profile && !Object.keys(d.state.completedLessons).length)
    return <Welcome />;
  return (
    <Redirect
      href={
        learnerDestination(d.ready, d.profile) === "today"
          ? "/(tabs)"
          : "/onboarding"
      }
    />
  );
}
