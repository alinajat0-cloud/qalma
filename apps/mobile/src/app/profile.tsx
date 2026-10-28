import { curriculumIndex } from "../../../../packages/learning/graph";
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
          : d.profile?.contentDepth === "comfortable"
            ? "Comfortable explanations"
            : "Foundation explanations"}{" "}
        ·{" "}
        {d.profile?.newToTerminology
          ? "Introduce terminology gradually"
          : "Familiar terminology"}
      </Body>
      <Body>
        {d.profile?.interestedSubjectIds
          ?.map((id) => curriculumIndex.getSubject(id)?.title)
          .filter(Boolean)
          .join(" · ") ||
          d.profile?.interests.join(" · ") ||
          "No interests selected"}
      </Body>
      <Button
        label="Edit preferences"
        onPress={() => router.push("/onboarding")}
      />
      <Button
        label={`Learning sounds: ${d.state.sensory.sound ? "on" : "off"}`}
        secondary
        disabled={d.busy}
        onPress={() => {
          void d.update((old) => ({
            ...old,
            state: {
              ...old.state,
              sensory: {
                ...old.state.sensory,
                sound: !old.state.sensory.sound,
              },
            },
          }));
        }}
      />
      <Button
        label={`Gentle haptics: ${d.state.sensory.haptics ? "on" : "off"}`}
        secondary
        disabled={d.busy}
        onPress={() => {
          void d.update((old) => ({
            ...old,
            state: {
              ...old.state,
              sensory: {
                ...old.state.sensory,
                haptics: !old.state.sensory.haptics,
              },
            },
          }));
        }}
      />
      <Body>
        Sounds are off by default. Progress always has a visible explanation.
        Motion follows your device’s Reduce Motion setting.
      </Body>
      <Text style={styles.note}>
        Your learning is stored on this device. Preferences do not infer beliefs
        or religious worth. Self-review helps you decide what to practise next.
      </Text>
    </Screen>
  );
}
