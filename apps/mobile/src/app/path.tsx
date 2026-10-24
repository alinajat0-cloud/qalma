import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { journeys, recommendedPath } from "../../../../packages/learning";
import { useLearning } from "../state/learning";
import {
  Screen,
  Title,
  Body,
  Kicker,
  Button,
  Progress,
  styles,
} from "../components/ui";
import { PathMap } from "../components/path-map";
import { WorldLandmark } from "../components/world";
export default function Path() {
  const d = useLearning();
  const [selected, setSelected] = useState<string | null>(null);
  if (!d.profile) return null;
  const p = recommendedPath(d.profile, d.state);
  const chapter = selected ?? p.currentStage?.journeyId ?? p.order[0];
  return (
    <Screen
      back
      footer={
        <Button
          label={
            p.nextStep.kind === "review"
              ? "Review a returning idea"
              : p.nextStep.kind === "lesson"
                ? "Continue my path"
                : "Back to Today"
          }
          onPress={() =>
            p.nextStep.kind === "review"
              ? router.push({
                  pathname: "/review",
                  params: { concept: p.nextStep.conceptId },
                })
              : p.nextStep.kind === "lesson"
                ? router.push(`/lesson/${p.nextStep.lessonId}`)
                : router.replace("/(tabs)")
          }
        />
      }
    >
      <Kicker>YOUR RECOMMENDED PATH</Kicker>
      <Title>Your path.</Title>
      <Body>{p.reason}</Body>
      <Progress done={p.completed} total={p.total} />
      <Text style={styles.note}>
        {p.completed} ideas learned · {p.total - p.completed} lessons ahead
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {p.order.map((id) => (
          <Button
            key={id}
            compact
            secondary={id !== chapter}
            label={journeys.find((j) => j.id === id)!.subject}
            onPress={() => setSelected(id)}
          />
        ))}
      </View>
      <WorldLandmark journey={chapter} compact />
      <PathMap stages={p.stages.filter((s) => s.journeyId === chapter)} />
      <Body>
        Your path is a recommendation. You can revisit completed ideas or
        explore another Journey at any time.
      </Body>
    </Screen>
  );
}
