import { WorldLandmark } from "../../components/world";
import { recommendedPath } from "../../../../../packages/learning/path";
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
  NativeBrand,
} from "../../components/ui";
export default function Today() {
  const d = useLearning();
  if (!d.profile) return null;
  const path = recommendedPath(d.profile, d.state);
  const plan = dailyRitual(d.profile, d.state),
    stages = journeyStages(plan.journey, d.state);
  const reviewOnly =
    plan.learned.length > 0 && !resumeLesson(d.state) && !plan.done;
  const stage = stages.findIndex((s) => !s.complete);
  return (
    <Screen
      footer={
        !plan.done ? (
          <Button
            label={
              resumeLesson(d.state)
                ? "Continue where you left off"
                : reviewOnly
                  ? `Review ${plan.due.length} ideas`
                  : "Continue my path"
            }
            onPress={() =>
              reviewOnly
                ? router.push({
                    pathname: "/review",
                    params: { concept: plan.due[0]?.conceptId },
                  })
                : plan.next
                  ? router.push(`/lesson/${plan.next.id}`)
                  : router.push("/path")
            }
          />
        ) : undefined
      }
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <NativeBrand />
        <Button
          compact
          secondary
          label="Profile"
          onPress={() => router.push("/profile")}
        />
      </View>
      <Kicker>YOUR PATH · ONE DAY AT A TIME</Kicker>
      <Title>
        {plan.done
          ? "A little wiser.\nDone for today."
          : reviewOnly
            ? "One short review.\nThen you’re done."
            : "One idea.\nMake it yours."}
      </Title>
      <Body>
        {plan.done
          ? "Let today’s learning settle. Your place is saved."
          : reviewOnly
            ? "You’ve learned your idea today. Bring a couple of familiar ideas back to mind."
            : d.state.learningDays.length
              ? "Welcome back. Your next idea is waiting; there’s no catching up to do."
              : "A few quiet minutes to understand something meaningful."}
      </Body>
      <WorldLandmark
        journey={path.nextLesson?.journey ?? plan.journey.id}
        compact
      />
      <View
        style={[
          styles.hero,
          { borderTopWidth: 3, borderTopColor: "#C9A96B", paddingVertical: 28 },
        ]}
      >
        {!plan.done && (
          <Text style={styles.note}>
            {reviewOnly
              ? `Review · ${plan.due.length} ideas`
              : `Learn · about ${plan.next?.minutes ?? 5} min / Check · included${plan.due.length ? ` / Review · ${plan.due.length} ideas` : ""}`}
          </Text>
        )}
        <Kicker>
          {plan.done ? "TODAY, YOU LEARNED" : plan.journey.subject}
        </Kicker>
        <Text style={styles.heading}>
          {plan.done
            ? plan.learned.map((l) => l.title).join(" · ") ||
              "Your Journey is complete"
            : reviewOnly
              ? "Let’s see what you remember."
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
          total={plan.journey.terms.length}
        />
        {!plan.done && !plan.learned.length && plan.next && (
          <Text style={styles.note}>
            About {plan.next.minutes} min · short check included
          </Text>
        )}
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
      <Text style={styles.note}>
        {path.completed} / {path.total} lessons along your path ·{" "}
        {path.currentStage?.title}
      </Text>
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
        label={plan.done ? "Explore more, if you’d like" : "See my path"}
        onPress={() => router.push("/path")}
      />
      <Text style={styles.note}>
        No catching up required. Continue at your own pace.
      </Text>
    </Screen>
  );
}
