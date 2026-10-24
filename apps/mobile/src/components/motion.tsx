import { createContext, useContext, useEffect, useState } from "react";
import { AccessibilityInfo, Animated } from "react-native";
import { motionDuration } from "../../../../packages/learning/sensory";
const MotionContext = createContext(true);
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        if (alive) setReduced(v);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduced,
    );
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return (
    <MotionContext.Provider value={reduced}>{children}</MotionContext.Provider>
  );
}
export const useReducedMotion = () => useContext(MotionContext);
export function Entrance({
  children,
  identity,
}: {
  children: React.ReactNode;
  identity?: string;
}) {
  const reduced = useReducedMotion();
  const [value] = useState(() => new Animated.Value(1));
  useEffect(() => {
    value.stopAnimation();
    if (reduced) {
      value.setValue(1);
      return;
    }
    value.setValue(0);
    Animated.timing(value, {
      toValue: 1,
      duration: motionDuration(false, "enter"),
      useNativeDriver: true,
    }).start();
    return () => value.stopAnimation();
  }, [identity, reduced, value]);
  return (
    <Animated.View
      style={{
        opacity: value,
        transform: [
          {
            translateY: value.interpolate({
              inputRange: [0, 1],
              outputRange: [8, 0],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}
export function AnimatedFill({
  fraction,
  color,
}: {
  fraction: number;
  color: string;
}) {
  const reduced = useReducedMotion();
  const [v] = useState(
    () => new Animated.Value(reduced ? Math.max(0, Math.min(1, fraction)) : 0),
  );
  useEffect(() => {
    Animated.timing(v, {
      toValue: Math.max(0, Math.min(1, fraction)),
      duration: motionDuration(reduced, "progress"),
      useNativeDriver: false,
    }).start();
    return () => v.stopAnimation();
  }, [fraction, reduced, v]);
  return (
    <Animated.View
      style={{
        height: "100%",
        backgroundColor: color,
        width: v.interpolate({
          inputRange: [0, 1],
          outputRange: ["0%", "100%"],
        }),
      }}
    />
  );
}
