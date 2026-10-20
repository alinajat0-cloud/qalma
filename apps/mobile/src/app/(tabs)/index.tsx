import { View, Text } from "react-native";
import { router } from "expo-router";
import {
  dailyRitual,
  journeyStages,
  resumeLesson,
} from "../../../../../packages/learning";
import { useLearning } from "../../state/learning";
import {
  Screen,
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
  const plan = dailyRitual(d.profile, d.state),
    stages = journeyStages(plan.journey, d.state);
  const stage = stages.findIndex((s) => !s.complete);
  return (
    <Screen>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Kicker>YOUR DAILY QALMA</Kicker>
        <Button
          compact
          secondary
          label="Profile"
          onPress={() => router.push("/profile")}
        />
      </View>
      <Title>
        {plan.done
          ? "A little wiser.\nDone for today."
          : "One idea.\nMake it yours."}
      </Title>
      <Body>
        {plan.done
          ? "Let today’s learning settle. Your place is saved."
          : "A few quiet minutes to understand something meaningful."}
      </Body>
      <View style={styles.hero}>
        <Kicker>
          {plan.done ? "TODAY, YOU LEARNED" : plan.journey.subject}
        </Kicker>
        <Text style={styles.heading}>
          {plan.done
            ? plan.learned.map((l) => l.title).join(" · ") ||
              "Your Journey is complete"
            : (plan.next?.title ?? "This Journey is complete.")}
        </Text>
        <Text style={styles.note}>
          {plan.journey.title} ·{" "}
          {stage < 0
            ? "Journey complete"
            : `Stage ${stage + 1} of ${stages.length}`}
        </Text>
        <Progress
          done={d.state.journeyProgress[plan.journey.id] ?? 0}
          total={5}
        />
        {!plan.done && !plan.learned.length && plan.next && (
          <Text style={styles.note}>
            About {plan.next.minutes} min · recall included
          </Text>
        )}
        {!plan.done &&
          (plan.learned.length && !resumeLesson(d.state) ? (
            <Button
              label={`A short review · ${plan.due.length} concepts`}
              onPress={() =>
                router.push({
                  pathname: "/review",
                  params: { concept: plan.due[0]?.conceptId },
                })
              }
            />
          ) : (
            <Button
              label={
                resumeLesson(d.state)
                  ? "Continue where you left off"
                  : plan.next
                    ? "Start with one question"
                    : "Explore Journeys"
              }
              onPress={() =>
                plan.next
                  ? router.push(`/lesson/${plan.next.id}`)
                  : router.push("/(tabs)/learn")
              }
            />
          ))}
        {plan.done && (
          <>
            <Body>{plan.reviewed} concepts reviewed today.</Body>
            <Text style={styles.note}>
              {plan.nextReview
                ? `Next review: ${new Date(plan.nextReview).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}.`
                : "A new lesson will be here tomorrow."}
            </Text>
          </>
        )}
      </View>
      {!plan.done && !plan.learned.length && plan.due.length > 0 && (
        <Button
          secondary
          label={`Also today · review ${plan.due.length} concepts`}
          onPress={() =>
            router.push({
              pathname: "/review",
              params: { concept: plan.due[0].conceptId },
            })
          }
        />
      )}
      <View style={styles.row}>
        <Kicker>KNOWLEDGE THAT GROWS</Kicker>
        <Body>
          {d.state.learningDays.length} learning days · {plan.remembered}{" "}
          concepts marked comfortable
        </Body>
      </View>
      <Button
        secondary
        compact
        label={
          plan.done ? "Explore more, if you’d like" : "See your Journey map"
        }
        onPress={() => router.push(`/journey/${plan.journey.id}`)}
      />
      <Text style={styles.note}>
        No catching up required. Continue at your own pace.
      </Text>
    </Screen>
  );
}
