import { getPublishedTrust } from "../../../../../packages/learning/governance/public";
import {
  lessonVisitCursor,
  exploreJourney,
} from "../../../../../packages/learning/product/preferences";
import { curriculumIndex } from "../../../../../packages/learning/graph";
import { encounterConcepts } from "../../../../../packages/learning/memory/state";
import { Entrance } from "../../components/motion";
import { useFeedback } from "../../components/sensory";
import { trackLearningEvent } from "../../../../../packages/learning/analytics";
import { LessonContext } from "../../components/lesson-context";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  finishLesson,
  journeys,
  journeyStages,
  resolveLesson,
  resumeLesson,
} from "../../../../../packages/learning";
import {
  lessonPlan,
  planComplete,
  resumePlan,
} from "../../../../../packages/learning/interactions/plan";
import {
  canAdvanceInteraction,
  type InteractionSignal,
} from "../../../../../packages/learning/interactions/engine";
import { recordInteraction } from "../../../../../packages/learning/interactions/state";
import type { Depth } from "../../../../../packages/learning/interactions/schema";
import { useLearning } from "../../state/learning";
import {
  Screen,
  Kicker,
  Button,
  Progress,
  Title,
  styles,
} from "../../components/ui";
import { LessonBlockView } from "../../components/lesson-block";
import { InteractionView } from "../../components/interaction";
export default function Lesson() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const d = useLearning();
  if (!d.ready)
    return (
      <Screen>
        <Title>Loading your learning</Title>
      </Screen>
    );
  return <Player key={id} id={id} />;
}
function Player({ id }: { id: string }) {
  const feedback = useFeedback(),
    d = useLearning(),
    active = resumeLesson(d.state);
  const [depth, setDepth] = useState<Depth>(
    active?.lessonId === id
      ? active.depth
      : (d.profile?.contentDepth ?? "foundation"),
  );
  const preferences = {
    contentDepth: depth,
    newToTerminology: d.profile?.newToTerminology ?? true,
  };
  const lesson = curriculumIndex.released(id)
    ? resolveLesson(id, preferences)
    : null;
  const plan = lesson ? lessonPlan(lesson, depth) : [];
  const [step, setStep] = useState(() =>
    resumePlan(plan, active?.lessonId === id ? active.blockId : undefined),
  );
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!lesson || !plan[step]) return;
    trackLearningEvent({ name: "lesson_started", lessonId: id, depth });
    void d.update((old) => ({
      ...old,
      profile: old.profile ? exploreJourney(old.profile, lesson.journey) : null,
      state: {
        ...encounterConcepts(
          old.state,
          id,
          lesson.conceptIds,
          new Date().toISOString(),
        ),
        activeLesson: lessonVisitCursor(old.state, {
          lessonId: id,
          blockId: plan[step].id,
          depth,
          newToTerminology: preferences.newToTerminology,
        }),
      },
    }));
    // Mount captures the saved session once; navigation saves subsequent changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  useEffect(() => {
    if (plan[step]?.type === "interaction")
      trackLearningEvent({
        name: "interaction_started",
        lessonId: id,
        interactionId: plan[step].id,
        depth,
      });
    // Track entry, not unrelated storage changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, step, depth]);
  if (!lesson || !plan[step])
    return (
      <Screen back>
        <Title>Lesson not found</Title>
      </Screen>
    );
  const current = plan[step];
  const previous =
    current.type === "interaction"
      ? d.state.interactionHistory.findLast(
          (s) =>
            s.lessonId === id &&
            s.interactionId === current.id &&
            s.depth === depth,
        )
      : undefined;
  const ready =
    current.type === "teaching" ||
    canAdvanceInteraction(current.activity, previous);
  async function saveSignal(signal: InteractionSignal) {
    const ok = await d.update((old) => ({
      ...old,
      state: {
        ...recordInteraction(old.state, signal),
        activeLesson: lessonVisitCursor(old.state, {
          lessonId: id,
          blockId: current.id,
          depth,
          newToTerminology: preferences.newToTerminology,
        }),
      },
    }));
    if (ok) {
      trackLearningEvent({
        name: "interaction_completed",
        lessonId: id,
        interactionId: signal.interactionId,
        depth,
      });
      if (signal.attempts > 1)
        trackLearningEvent({
          name: "interaction_retry",
          lessonId: id,
          interactionId: signal.interactionId,
          depth,
        });
      if (signal.misconceptionIds.length)
        trackLearningEvent({
          name: "misconception_selected",
          lessonId: id,
          interactionId: signal.interactionId,
          depth,
          misconceptionIds: signal.misconceptionIds,
        });
      if (signal.interactionType === "shortRecall")
        trackLearningEvent({
          name: "recall_completed",
          lessonId: id,
          interactionId: signal.interactionId,
          depth,
        });
    }
    return ok;
  }
  async function changeDepth(nextDepth: Depth) {
    const nextLesson = resolveLesson(id, {
      ...preferences,
      contentDepth: nextDepth,
    })!;
    const nextPlan = lessonPlan(nextLesson, nextDepth);
    // Start at the first incomplete step so newly required teaching cannot be skipped.
    const reached = d.state.lessonReached[`${id}:${nextDepth}`] ?? [];
    const index = nextPlan.findIndex((s) =>
      s.type === "teaching"
        ? !reached.includes(s.id)
        : !canAdvanceInteraction(
            s.activity,
            d.state.interactionHistory.findLast(
              (a) =>
                a.lessonId === id &&
                a.interactionId === s.id &&
                a.depth === nextDepth,
            ),
          ),
    );
    const position = Math.max(0, index);
    const ok = await d.update((old) => ({
      ...old,
      state: {
        ...old.state,
        activeLesson: lessonVisitCursor(old.state, {
          lessonId: id,
          blockId: nextPlan[position].id,
          depth: nextDepth,
          newToTerminology: preferences.newToTerminology,
        }),
      },
    }));
    if (ok) {
      trackLearningEvent({
        name: "depth_changed",
        lessonId: id,
        depth: nextDepth,
      });
      setDepth(nextDepth);
      setStep(position);
      setMessage("");
    }
  }
  async function move(position: number) {
    if (!lesson) return;
    const key = `${id}:${depth}`;
    const ok = await d.update((old) => ({
      ...old,
      state: {
        ...old.state,
        lessonReached: {
          ...old.state.lessonReached,
          [key]: [
            ...new Set([
              ...(old.state.lessonReached[key] ?? []),
              ...(current.type === "teaching" ? [current.id] : []),
            ]),
          ],
        },
        activeLesson: lessonVisitCursor(old.state, {
          lessonId: id,
          blockId: plan[position].id,
          depth,
          newToTerminology: preferences.newToTerminology,
        }),
      },
    }));
    if (ok) {
      setStep(position);
      setMessage("");
    }
  }
  const nextStep = plan[step + 1];
  const optionalNext =
    nextStep?.type === "interaction" &&
    !nextStep.activity.required &&
    step + 1 === plan.length - 1;
  async function next() {
    if (!ready || !lesson) return;
    if (step < plan.length - 1 && !optionalNext) {
      await move(step + 1);
      return;
    }
    const reached = [
      ...new Set([
        ...(d.state.lessonReached[`${id}:${depth}`] ?? []),
        ...(current.type === "teaching" ? [current.id] : []),
      ]),
    ];
    const signals = d.state.interactionHistory.filter((s) => s.lessonId === id);
    if (!planComplete(plan, { reached, signals })) {
      const missing = plan.findIndex((s) =>
        s.type === "teaching"
          ? !reached.includes(s.id)
          : !canAdvanceInteraction(
              s.activity,
              signals.findLast(
                (a) => a.interactionId === s.id && a.depth === depth,
              ),
            ),
      );
      await move(Math.max(0, missing));
      setMessage("Let’s finish this part before completing the lesson.");
      return;
    }
    const ok = await d.update((old) => ({
      ...old,
      state: finishLesson(
        {
          ...old.state,
          lessonReached: {
            ...old.state.lessonReached,
            [`${id}:${depth}`]: reached,
          },
        },
        id,
      ),
    }));
    if (ok) {
      const journey = journeys.find((j) => j.id === lesson.journey)!;
      const before = journeyStages(journey, d.state).find((s) =>
        s.lessons.some((l) => l.id === id),
      );
      const after = journeyStages(journey, finishLesson(d.state, id)).find(
        (s) => s.id === before?.id,
      );
      feedback(after?.complete && !before?.complete ? "milestone" : "complete");
      if (!Object.keys(d.state.completedLessons).length)
        trackLearningEvent({ name: "first_lesson_complete" });
      trackLearningEvent({ name: "lesson_completed", lessonId: id, depth });
      router.replace({ pathname: "/completion", params: { id } });
    }
  }
  return (
    <Screen
      key={`${depth}-${current.id}`}
      header={
        <View
          style={{
            paddingHorizontal: 24,
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
          }}
        >
          <Button
            label="Leave lesson"
            secondary
            compact
            onPress={() => {
              trackLearningEvent({ name: "lesson_abandon" });
              router.replace("/(tabs)");
            }}
          />
          <Button
            label={d.state.savedItems.includes(id) ? "Saved ✓" : "Save"}
            secondary
            compact
            disabled={d.busy}
            onPress={() => {
              void d.update((old) => ({
                ...old,
                state: {
                  ...old.state,
                  savedItems: old.state.savedItems.includes(id)
                    ? old.state.savedItems.filter((x) => x !== id)
                    : [...old.state.savedItems, id],
                },
              }));
            }}
          />
        </View>
      }
      footer={
        <>
          <Button
            label={
              d.busy
                ? "Saving…"
                : current.type === "interaction" &&
                    !current.activity.required &&
                    !previous
                  ? "Finish without writing"
                  : step === plan.length - 1 || optionalNext
                    ? "Complete lesson"
                    : "Continue →"
            }
            disabled={d.busy || !ready}
            onPress={() => {
              void next();
            }}
          />
          {optionalNext && (
            <Button
              label="Explain in my own words (optional)"
              secondary
              compact
              disabled={d.busy || !ready}
              onPress={() => {
                void move(step + 1);
              }}
            />
          )}
          {step > 0 && (
            <Button
              label="Previous idea"
              secondary
              compact
              disabled={d.busy}
              onPress={() => {
                void move(step - 1);
              }}
            />
          )}
        </>
      }
    >
      <Kicker>
        {step + 1} / {plan.length} · {depth.toUpperCase()}
      </Kicker>
      <Progress done={step} total={plan.length} />
      {step === 0 && (
        <View style={{ gap: 6 }}>
          <Text style={styles.note}>
            Choose the depth of this lesson. Your completed lessons stay
            completed.
          </Text>
          {(["foundation", "comfortable", "deeper"] as Depth[]).map((value) => (
            <Button
              key={value}
              label={`${value === depth ? "Selected: " : ""}${value[0].toUpperCase()}${value.slice(1)}`}
              secondary
              compact
              disabled={d.busy || value === depth}
              onPress={() => {
                void changeDepth(value);
              }}
            />
          ))}
        </View>
      )}
      {message && (
        <Text accessibilityLiveRegion="polite" style={styles.note}>
          {message}
        </Text>
      )}
      <Entrance identity={current.id}>
        {current.type === "teaching" ? (
          <LessonBlockView
            key={current.id}
            block={current.block}
            tutorContext={{
              lessonId: id,
              blockId: current.id,
              sourceIds: lesson.sourceIds,
              ...preferences,
            }}
            onReady={() => {}}
          />
        ) : (
          <InteractionView
            key={`${depth}-${current.id}`}
            activity={current.activity}
            lessonId={id}
            previous={previous}
            busy={d.busy}
            onComplete={saveSignal}
          />
        )}
      </Entrance>
      <LessonContext
        id={id}
        sourceIds={lesson.sourceIds}
        guideContext={{
          lessonId: id,
          contentVersion: getPublishedTrust(id)!.contentVersion,
          conceptId: lesson.conceptIds[0],
          blockId: current.type === "teaching" ? current.block.id : undefined,
          activityId:
            current.type === "interaction" ? current.activity.id : undefined,
          depth,
          entryPoint: current.type === "interaction" ? "interaction" : "lesson",
          retrieval:
            current.type === "interaction"
              ? previous
                ? "after_attempt"
                : "before_attempt"
              : "not_active",
          hintLevel: 0,
        }}
      />
      <Text style={styles.note}>
        Your place and learning checks are saved on this device. Written answers
        stay in this session.
      </Text>
    </Screen>
  );
}
