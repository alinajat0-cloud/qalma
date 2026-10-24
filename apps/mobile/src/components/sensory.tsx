import { createContext, useContext, useRef } from "react";
import { useAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import {
  feedbackPlan,
  type FeedbackEvent,
} from "../../../../packages/learning/sensory";
import { useLearning } from "../state/learning";
import { useReducedMotion } from "./motion";
const Context = createContext<(event: FeedbackEvent) => void>(() => {});
export function SensoryProvider({ children }: { children: React.ReactNode }) {
  const { state } = useLearning();
  const reduced = useReducedMotion();
  const last = useRef(0);
  const player = useAudioPlayer(require("../../assets/learning-tone.wav"));
  function feedback(event: FeedbackEvent) {
    if (Date.now() - last.current < 700) return;
    last.current = Date.now();
    const plan = feedbackPlan(event, state.sensory, reduced);
    if (plan.haptic && Platform.OS !== "web")
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(
        () => {},
      );
    if (plan.sound) {
      void player
        .seekTo(0)
        .then(() => player.play())
        .catch(() => {});
    }
  }
  return <Context.Provider value={feedback}>{children}</Context.Provider>;
}
export const useFeedback = () => useContext(Context);
