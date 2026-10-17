import { useState } from "react";
import { Text } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { finishLesson, lessons } from "../../../../../packages/learning";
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
  const d = useLearning(),
    lesson = lessons.find((l) => l.id === id);
  const [step, setStep] = useState(0),
    [answered, setAnswered] = useState(false);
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
      setStep(step + 1);
      setAnswered(false);
    } else {
      const ok = await d.update((old) => ({
        ...old,
        state: finishLesson(old.state, id),
      }));
      if (ok) router.replace({ pathname: "/completion", params: { id } });
    }
  }
  return (
    <Screen key={step}>
      <Kicker>
        {step + 1} / {lesson.blocks.length} · {lesson.minutes} MIN
      </Kicker>
      <Progress done={step} total={lesson.blocks.length} />
      <LessonBlockView
        key={block.id}
        block={block}
        onReady={() => setAnswered(true)}
      />
      <Button
        label={
          d.busy
            ? "Saving…"
            : step === lesson.blocks.length - 1
              ? "Complete lesson"
              : "Continue →"
        }
        disabled={d.busy || (needsAnswer && !answered)}
        onPress={() => {
          void next();
        }}
      />
      {step > 0 && (
        <Button
          label="Previous idea"
          secondary
          onPress={() => {
            setStep(step - 1);
            setAnswered(false);
          }}
        />
      )}
      <Button
        label={d.state.savedItems.includes(id) ? "Saved ✓" : "Save this lesson"}
        secondary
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
      <Button
        label="Leave lesson"
        secondary
        onPress={() => router.replace("/(tabs)")}
      />
      <Text style={styles.note}>
        Reflections stay in this session. Completed lessons are saved on this
        device.
      </Text>
    </Screen>
  );
}
