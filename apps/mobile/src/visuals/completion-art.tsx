import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getCompletionAsset } from "../../../../packages/visuals/registry";
import { completionVisual } from "../../../../packages/visuals/completion";
import type { LearningState } from "../../../../packages/learning/model";
import { QalmaArt } from "./art";
export function CompletionArt({
  state,
  lessonId,
}: {
  state: LearningState;
  lessonId: string;
}) {
  const event = completionVisual(state, lessonId),
    [shown, setShown] = useState<{ receipt: string; kind: string }>();
  const receipt = event?.receipt,
    key = event?.key;
  useEffect(() => {
    let alive = true;
    if (!receipt || !key) return;
    const storage = `qalma.visual.v1.${receipt}`;
    void AsyncStorage.getItem(storage)
      .then(async (seen) => {
        if (seen || !alive) return;
        await AsyncStorage.setItem(storage, "seen");
        if (alive) setShown({ receipt, kind: key });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [receipt, key]);
  const kind = shown?.receipt === receipt ? shown!.kind : "lesson-complete";
  return event ? (
    <QalmaArt
      asset={getCompletionAsset(kind)}
      label={kind.replaceAll("-", " ")}
      height={kind === "journey-complete" ? 260 : 190}
    />
  ) : null;
}
