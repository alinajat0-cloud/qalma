import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  lessons,
  journeys,
  journeyStages,
} from "../../../../packages/learning";
import { glossary } from "../../../../packages/learning/glossary";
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
export default function Completion() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    d = useLearning(),
    l = lessons.find((l) => l.id === id);
  if (!l || !d.state.completedLessons[l.id])
    return (
      <Screen back>
        <Title>Complete a lesson to see your progress.</Title>
      </Screen>
    );
  const j = journeys.find((j) => j.id === l.journey)!,
    stage = journeyStages(j, d.state).find((s) =>
      s.lessons.some((row) => row.id === id),
    )!;
  const dates = d.state.reviewQueue.filter((q) =>
    l.conceptIds.includes(q.conceptId),
  );
  return (
    <Screen>
      <Kicker>LESSON COMPLETE ✓</Kicker>
      <Title>{l.title}</Title>
      <Body>You connected these ideas:</Body>
      {l.conceptIds.map((id) => (
        <Text key={id} style={styles.heading}>
          {glossary.find((t) => t.id === id)?.title ?? id}
        </Text>
      ))}
      <View style={styles.hero}>
        <Body>{l.conceptIds.length} concepts in your memory queue</Body>
        <Text style={styles.note}>
          {dates.length
            ? `Next review: ${new Date(Math.min(...dates.map((q) => Date.parse(q.due)))).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
            : "Review at your own pace"}
        </Text>
        <Progress done={d.state.journeyProgress[j.id] ?? 0} total={5} />
        <Body>
          {d.state.journeyProgress[j.id] ?? 0} / 5 lessons · {j.title}
        </Body>
      </View>
      <Kicker>{stage.complete ? "STAGE COMPLETE" : "STAGE PROGRESS"}</Kicker>
      <Body>
        {stage.title} · {stage.done} / {stage.total}
      </Body>
      <Button label="Back to Today" onPress={() => router.replace("/(tabs)")} />
      <Text style={styles.note}>
        Come back for a short review when it’s due. Your progress will be here.
      </Text>
    </Screen>
  );
}
