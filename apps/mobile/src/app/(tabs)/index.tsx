import { View, Text } from "react-native";
import { router } from "expo-router";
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
import {
  getTodayModel,
  type TodayAction,
} from "../../../../../packages/learning/product/today";
import { trackLearningEvent } from "../../../../../packages/learning/analytics";
export default function Today() {
  const d = useLearning(),
    model = getTodayModel({
      profile: d.profile,
      state: d.state,
      ready: d.ready,
      now: new Date(),
    });
  function open(action: TodayAction) {
    trackLearningEvent({ name: "today_primary_action" });
    if (action.kind === "lesson") router.push(`/lesson/${action.lessonId}`);
    else router.push("/review");
  }
  return (
    <Screen
      footer={
        model.primaryAction ? (
          <Button
            label={model.primaryAction.label}
            onPress={() => open(model.primaryAction!)}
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
          label="Profile"
          secondary
          compact
          onPress={() => router.push("/profile")}
        />
      </View>
      <Kicker>TODAY · A FEW MINUTES FOR LEARNING</Kicker>
      <Title>{model.heading}</Title>
      <Body>{model.detail}</Body>
      {model.completedToday && (
        <Body>
          You’re done for today. {model.learnedCount} lesson learned ·{" "}
          {model.reviewedCount} ideas reviewed.
        </Body>
      )}
      {model.currentJourney && (
        <View style={styles.row}>
          <Kicker>{model.currentJourney.title}</Kicker>
          <Text style={styles.heading}>{model.currentStage?.title}</Text>
          {model.stageProgress && (
            <Progress
              done={model.stageProgress.lessonsCompleted}
              total={model.stageProgress.lessonsRequired}
            />
          )}
        </View>
      )}
      {model.reviewAction && (
        <Button
          label={model.reviewAction.label}
          secondary
          onPress={() => open(model.reviewAction!)}
        />
      )}
      {model.suggestedReviewConceptIds?.length &&
      model.primaryAction?.kind === "lesson" ? (
        <Body>
          A short refresh may help with the next idea. You can keep learning.
        </Body>
      ) : null}
      {!!model.streak && (
        <Text style={styles.note}>
          {model.streak} consecutive learning{" "}
          {model.streak === 1 ? "day" : "days"}
        </Text>
      )}
      <Button
        label={
          model.completedToday || model.kind === "no_playable_content"
            ? "Explore Learn, if you’d like"
            : "View my path"
        }
        secondary
        compact
        onPress={() =>
          router.push(
            model.completedToday || model.kind === "no_playable_content"
              ? "/(tabs)/learn"
              : "/path",
          )
        }
      />
    </Screen>
  );
}
