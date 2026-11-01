import { useMemo, useState } from "react";
import { Animated, PanResponder, Text } from "react-native";
import { useReducedMotion } from "../motion";
import { colors } from "../ui";
import { visualMotionDuration } from "../../../../../packages/visuals/learning";
/** A bounded drag handle; ordinary move buttons remain the primary accessible alternative. */
export function SequenceDragHandle({
  label,
  disabled,
  move,
}: {
  label: string;
  disabled: boolean;
  move: (delta: -1 | 1) => void;
}) {
  const reduced = useReducedMotion();
  const [offset] = useState(() => new Animated.Value(0));
  const responder = useMemo(() => {
    const settle = () =>
      Animated.timing(offset, {
        toValue: 0,
        duration: visualMotionDuration(reduced),
        useNativeDriver: true,
      }).start();
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => !disabled && Math.abs(g.dy) > 8,
      onPanResponderMove: (_, g) => {
        if (!reduced) offset.setValue(Math.max(-48, Math.min(48, g.dy)));
      },
      onPanResponderRelease: (_, g) => {
        if (!disabled && Math.abs(g.dy) >= 32) move(g.dy < 0 ? -1 : 1);
        settle();
      },
      onPanResponderTerminate: settle,
    });
  }, [disabled, move, offset, reduced]);
  return (
    <Animated.View
      {...responder.panHandlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`Position of ${label}`}
      accessibilityHint="Swipe up or down to move one position, or use the move buttons."
      accessibilityState={{ disabled }}
      accessibilityActions={[
        { name: "increment", label: "Move later" },
        { name: "decrement", label: "Move earlier" },
      ]}
      onAccessibilityAction={(e) => {
        if (!disabled) move(e.nativeEvent.actionName === "increment" ? 1 : -1);
      }}
      style={{
        minHeight: 48,
        justifyContent: "center",
        padding: 12,
        transform: [{ translateY: offset }],
      }}
    >
      <Text style={{ color: colors.emerald }}>↕ Drag to move</Text>
    </Animated.View>
  );
}
