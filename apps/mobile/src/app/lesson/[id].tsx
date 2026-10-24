import { Entrance } from "../../components/motion";
import { useFeedback } from "../../components/sensory";
import {
  revealRecall,
  type RecallPhase,
  previousIdea,
} from "../../../../../packages/learning/lesson-flow";
import { trackLearningEvent } from "../../../../../packages/learning/analytics";
import { LessonContext } from "../../components/lesson-context";
import { useEffect, useState } from "react";
import { Keyboard, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  finishLesson,
  journeys,
  journeyStages,
  resolveLesson,
  resumeLesson,
} from "../../../../../packages/learning";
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
export default function Lesson() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Player key={id} id={id} />;
}
function Player({ id }: { id: string }) {
  const feedback = useFeedback();
  const d = useLearning(),
    active = resumeLesson(d.state),
    preferences =
      active?.lessonId === id
        ? {
            contentDepth: active.depth,
            newToTerminology: active.newToTerminology,
          }
        : {
            contentDepth: d.profile?.contentDepth ?? "foundation",
            newToTerminology: d.profile?.newToTerminology ?? true,
          },
    lesson = resolveLesson(id, preferences);
  const [step, setStep] = useState(() =>
      Math.max(
        0,
        lesson?.blocks.findIndex(
          (b) => active?.lessonId === id && b.id === active.blockId,
        ) ?? 0,
      ),
    ),
    [answered, setAnswered] = useState(false);
  const [recallAnswer, setRecallAnswer] = useState("");
  const [recallPhase, setRecallPhase] = useState<RecallPhase>("attempt");
  useEffect(() => {
    if (active?.lessonId === id) trackLearningEvent({ name: "lesson_resume" });
    if (!lesson || d.state.completedLessons[id] || active?.lessonId === id)
      return;
    void d.update((old) => ({
      ...old,
      state: {
        ...old.state,
        activeLesson: {
          lessonId: id,
          blockId: lesson.blocks[0].id,
          depth: preferences.contentDepth,
          newToTerminology: preferences.newToTerminology,
        },
      },
    }));
    // Capture the session representation once; progress changes are saved before navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  async function move(position: number) {
    if (!lesson) return;
    const ok = await d.update((old) => ({
      ...old,
      state: {
        ...old.state,
        activeLesson: {
          lessonId: id,
          blockId: lesson.blocks[position].id,
          depth: preferences.contentDepth,
          newToTerminology: preferences.newToTerminology,
        },
      },
    }));
    if (ok) {
      setStep(position);
      setAnswered(false);
      setRecallAnswer("");
      setRecallPhase("attempt");
    }
  }
  if (!lesson)
    return (
      <Screen back>
        <Title>Lesson not found</Title>
      </Screen>
    );
  const block = lesson.blocks[step],
    needsAnswer = ["multipleChoice", "trueFalse", "shortRecall"].includes(
      block.type,
    );
  async function next() {
    if (step < lesson!.blocks.length - 1) {
      await move(step + 1);
    } else {
      const ok = await d.update((old) => ({
        ...old,
        state: finishLesson(old.state, id),
      }));
      if (ok) {
        const journey = journeys.find((j) => j.id === lesson!.journey)!;
        const before = journeyStages(journey, d.state).find((s) =>
          s.lessons.some((l) => l.id === id),
        );
        const after = journeyStages(journey, finishLesson(d.state, id)).find(
          (s) => s.id === before?.id,
        );
        feedback(
          after?.complete && !before?.complete ? "milestone" : "complete",
        );
        if (!Object.keys(d.state.completedLessons).length)
          trackLearningEvent({ name: "first_lesson_complete" });
        router.replace({ pathname: "/completion", params: { id } });
      }
    }
  }
  return (
    <Screen
      key={`${step}-${recallPhase}`}
      header={
        <View
          style={{
            paddingHorizontal: 24,
            flexDirection: "row",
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
                : block.type === "shortRecall" && recallPhase === "attempt"
                  ? "I’m ready to compare"
                  : block.type === "shortRecall" && recallPhase === "compare"
                    ? "I’ve compared my answer"
                    : step === lesson.blocks.length - 1
                      ? "Complete lesson"
                      : "Continue →"
            }
            disabled={
              d.busy ||
              (block.type === "shortRecall"
                ? recallPhase === "attempt" && !recallAnswer.trim()
                : needsAnswer && !answered)
            }
            onPress={() => {
              if (block.type === "shortRecall" && recallPhase !== "checked") {
                Keyboard.dismiss();
                if (recallPhase === "attempt")
                  setRecallPhase(revealRecall(recallAnswer));
                else {
                  setRecallPhase("checked");
                  setAnswered(true);
                }
              } else void next();
            }}
          />

          {step > 0 && (
            <Button
              label="Previous idea"
              secondary
              compact
              disabled={d.busy}
              onPress={() => {
                void move(previousIdea(step));
              }}
            />
          )}
        </>
      }
    >
      <Kicker>
        {step + 1} / {lesson.blocks.length} · {lesson.minutes} MIN
      </Kicker>
      <Progress done={step} total={lesson.blocks.length} />
      <Entrance identity={block.id}>
        <LessonBlockView
          key={block.id}
          block={block}
          recall={
            block.type === "shortRecall"
              ? {
                  answer: recallAnswer,
                  setAnswer: setRecallAnswer,
                  phase: recallPhase,
                }
              : undefined
          }
          tutorContext={{
            lessonId: id,
            blockId: block.id,
            sourceIds: lesson.sourceIds,
            ...preferences,
          }}
          onReady={() => setAnswered(true)}
        />
      </Entrance>
      {(block.type !== "shortRecall" || recallPhase !== "attempt") && (
        <LessonContext id={id} sourceIds={lesson.sourceIds} />
      )}
      <Text style={styles.note}>
        Your place is saved on this device. Written answers stay in this
        session.
      </Text>
    </Screen>
  );
}
