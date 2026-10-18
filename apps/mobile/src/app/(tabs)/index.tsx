import { View, Text } from "react-native";
import { router } from "expo-router";
import {
  today,
  discovery,
  resumeLesson,
  learningReason,
  journeyStages,
  memoryConcepts,
} from "../../../../../packages/learning";
import { useLearning } from "../../state/learning";
import {
  Screen,
  NativeBrand,
  Title,
  Body,
  Kicker,
  Button,
  Progress,
  styles,
} from "../../components/ui";
export default function Today() {
  const d = useLearning();
  if (!d.profile) return null;
  const plan = today(d.profile, d.state),
    stages = journeyStages(plan.journey, d.state);
  const discover = discovery(d.profile, d.state);
  const current = stages.findIndex((s) => !s.complete);
  const hour = new Date().getHours();
  return (
    <Screen>
      <NativeBrand />
      <Button
        label="Your profile"
        secondary
        onPress={() => router.push("/profile")}
      />
      <Kicker>
        {hour < 12
          ? "GOOD MORNING"
          : hour < 18
            ? "GOOD AFTERNOON"
            : "GOOD EVENING"}
      </Kicker>
      <Title>Continue your Journey</Title>
      <Body>{plan.journey.title}</Body>
      <Text style={styles.note}>
        {current < 0
          ? "Journey complete"
          : `Stage ${current + 1} of ${stages.length} · ${stages[current].title}`}
      </Text>
      <Progress
        done={d.state.journeyProgress[plan.journey.id] ?? 0}
        total={5}
      />
      <View style={styles.hero}>
        <Kicker>YOUR NEXT LESSON</Kicker>
        <Text style={styles.heading}>
          {plan.nextLesson?.title ?? "You’ve completed this path."}
        </Text>
        <Body>{learningReason(d.profile, d.state)}</Body>
        {plan.nextLesson && (
          <Text style={styles.note}>About {plan.nextLesson.minutes} min</Text>
        )}
        <Button
          label={
            plan.nextLesson
              ? resumeLesson(d.state)
                ? "Continue where you left off"
                : "Start with one question"
              : "Choose another Journey"
          }
          onPress={() =>
            plan.nextLesson
              ? router.push(`/lesson/${plan.nextLesson.id}`)
              : router.push("/(tabs)/learn")
          }
        />
      </View>
      <Button
        label={`${plan.due.length} concepts ready to review`}
        secondary
        onPress={() => router.push("/review")}
      />
      {d.state.weakConcepts.length > 0 && (
        <Text style={styles.note}>
          You marked {d.state.weakConcepts.length} concepts for another look.
          Find them in your Library.
        </Text>
      )}
      <View style={styles.row}>
        <Kicker>A SMALL DISCOVERY</Kicker>
        <Body>{discover.term.meaning}</Body>
        <Button
          label="Explore this distinction"
          secondary
          onPress={() => router.push(`/lesson/${discover.id}`)}
        />
      </View>
      <Body>
        {memoryConcepts(d.state).length} concepts encountered ·{" "}
        {d.state.learningDays.length} learning{" "}
        {d.state.learningDays.length === 1 ? "day" : "days"}
      </Body>
      <Text style={styles.note}>
        Every day you return counts. No penalty for taking a break.
      </Text>
    </Screen>
  );
}
