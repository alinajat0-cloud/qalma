import { CompletionArt } from "../visuals/completion-art";
import { recommendedPath } from "../../../../packages/learning/path";
import { ReminderPreference } from "../components/reminder-preference";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  dailyRitual,
  lessons,
  journeys,
  journeyStages,
} from "../../../../packages/learning";
import { glossary } from "../../../../packages/learning/glossary";
import { useLearning } from "../state/learning";
import {
  Immersive,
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
    <Screen
      footer={
        <Button
          label="Back to Today"
          onPress={() => router.replace("/(tabs)")}
        />
      }
    >
      <Immersive
        eyebrow="LESSON COMPLETE ✓"
        title={stage.complete ? "A chapter connected." : "One idea, now yours."}
      >
        <Text style={{ color: "#F7F3E9", fontSize: 17, lineHeight: 27 }}>
          {l.title}
        </Text>
      </Immersive>
      <CompletionArt state={d.state} lessonId={id} />
      <Body>You connected these ideas:</Body>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {l.conceptIds.map((id) => (
          <Text key={id} style={[styles.heading, { fontSize: 21 }]}>
            {glossary.find((t) => t.id === id)?.title ?? id}
          </Text>
        ))}
      </View>
      <View style={styles.hero}>
        <Body>{l.conceptIds.length} concepts in your review plan</Body>
        <Text style={styles.note}>
          {dates.length
            ? `Next review: ${new Date(Math.min(...dates.map((q) => Date.parse(q.due)))).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
            : "Review at your own pace"}
        </Text>
        <Progress
          done={d.state.journeyProgress[j.id] ?? 0}
          total={j.terms.length}
        />
        <Body>
          {d.state.journeyProgress[j.id] ?? 0} / {j.terms.length} lessons ·{" "}
          {j.title}
        </Body>
      </View>
      {d.profile && (
        <View style={styles.hero}>
          <Kicker>YOUR NEXT STEP IS PREPARED</Kicker>
          <Body>
            {recommendedPath(d.profile, d.state).nextLesson?.title ??
              "Your path is complete. Keep your ideas alive with review."}
          </Body>
          <Button
            label="See my path"
            secondary
            onPress={() => router.replace("/path")}
          />
        </View>
      )}
      <Kicker>{stage.complete ? "STAGE COMPLETE" : "STAGE PROGRESS"}</Kicker>
      <Body>
        {stage.title} · {stage.done} / {stage.total}
      </Body>
      <Title>
        {d.profile && dailyRitual(d.profile, d.state).done
          ? "You’re done for today."
          : "One short review to finish."}
      </Title>
      {Object.keys(d.state.completedLessons).length === 1 && (
        <ReminderPreference />
      )}
      <Text style={styles.note}>
        Come back for a short review when it’s due. Your progress will be here.
      </Text>
    </Screen>
  );
}
