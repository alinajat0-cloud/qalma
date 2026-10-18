import { router } from "expo-router";
import { Text } from "react-native";
import { useLearning } from "../state/learning";
import { Screen, Title, Body, Button, styles } from "../components/ui";
export default function Profile() {
  const d = useLearning();
  return (
    <Screen back>
      <Title>Your learning preferences</Title>
      <Body>
        {d.profile?.contentDepth === "deeper"
          ? "Deeper explanations"
          : "Foundation explanations"}{" "}
        ·{" "}
        {d.profile?.newToTerminology
          ? "Introduce terminology gradually"
          : "Familiar terminology"}
      </Body>
      <Body>{d.profile?.interests.join(" · ")}</Body>
      <Button
        label="Edit preferences"
        onPress={() => router.push("/onboarding")}
      />
      <Text style={styles.note}>
        Your learning is stored on this device. Preferences do not infer beliefs
        or religious worth. Self-review helps you decide what to practise next.
      </Text>
    </Screen>
  );
}
