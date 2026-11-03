import { AnimatedFill, useReducedMotion } from "./motion";
import { type } from "./type";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useLearning } from "../state/learning";
export const colors = {
  emerald: "#0F4D3C",
  ivory: "#F7F3E9",
  charcoal: "#1F1F1D",
  gold: "#C9A96B",
};
export function Screen({
  children,
  back = false,
  footer,
  header,
}: {
  children: React.ReactNode;
  back?: boolean;
  footer?: React.ReactNode;
  header?: React.ReactNode;
}) {
  const s = useLearning();
  const { fontScale } = useWindowDimensions();
  const scrollControls = fontScale > 1.5;
  return (
    <SafeAreaView
      edges={["top", "bottom", "left", "right"]}
      style={styles.root}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {s.ready && !s.blocked && !scrollControls && header}
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {s.ready && !s.blocked && scrollControls && header}
          {back && (
            <Button
              label="‹ Back"
              secondary
              onPress={() =>
                router.canGoBack() ? router.back() : router.replace("/(tabs)")
              }
            />
          )}
          {!s.ready ? (
            <ActivityIndicator
              color={colors.gold}
              accessibilityLabel="Loading your learning"
            />
          ) : s.blocked ? (
            <View>
              <Title>Let’s get you learning again.</Title>
              <Text accessibilityRole="alert" style={styles.body}>
                {s.error}
              </Text>
              <Body>
                You can start fresh. We’ll keep a private recovery copy of your
                old data on this device first.
              </Body>
              <Button
                label={
                  s.busy ? "Keeping a recovery copy…" : "Start fresh safely"
                }
                disabled={s.busy}
                onPress={() =>
                  Alert.alert(
                    "Start a new learning journey?",
                    "Your current progress will be replaced with an empty profile. A recovery copy stays on this device; it is not a cloud backup.",
                    [
                      { text: "Keep my data", style: "cancel" },
                      {
                        text: "Keep copy and reset",
                        onPress: () => {
                          void s.recover();
                        },
                      },
                    ],
                  )
                }
              />
            </View>
          ) : (
            <>
              {s.error ? (
                <Text accessibilityRole="alert" style={styles.note}>
                  {s.error}
                </Text>
              ) : null}
              {children}
            </>
          )}
          {s.ready && !s.blocked && scrollControls && footer}
        </ScrollView>
        {s.ready && !s.blocked && !scrollControls && footer && (
          <View
            style={{
              paddingHorizontal: 24,
              borderTopWidth: 1,
              borderTopColor: "#C9A96B40",
            }}
          >
            {footer}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function Button({
  selected,
  accessibilityLabel,
  label,
  onPress,
  secondary = false,
  compact = false,
  disabled = false,
}: {
  selected?: boolean;
  accessibilityLabel?: string;
  label: string;
  onPress: () => void;
  secondary?: boolean;
  compact?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        compact && {
          alignSelf: "flex-start",
          minHeight: 44,
          borderWidth: 0,
          paddingVertical: 8,
        },
        !secondary && {
          borderBottomWidth: pressed ? 1 : 4,
          borderBottomColor: "#082F25",
          transform: [{ translateY: pressed ? 3 : 0 }],
          shadowColor: colors.charcoal,
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: pressed ? 0 : 0.12,
          shadowRadius: 5,
          elevation: pressed ? 0 : 2,
        },
        (pressed || disabled) && { opacity: disabled ? 0.55 : 0.9 },
      ]}
    >
      <Text
        style={[styles.buttonText, secondary && { color: colors.charcoal }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Title({ children }: { children: React.ReactNode }) {
  return (
    <Text accessibilityRole="header" style={styles.title}>
      {children}
    </Text>
  );
}
export function Body({ children }: { children: React.ReactNode }) {
  return <Text style={styles.body}>{children}</Text>;
}
export function Kicker({ children }: { children: React.ReactNode }) {
  return <Text style={styles.kicker}>{children}</Text>;
}
export function Progress({ done, total }: { done: number; total: number }) {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: total,
        now: done,
        text: `${done} of ${total}`,
      }}
      style={styles.track}
    >
      <AnimatedFill
        fraction={total ? done / total : 0}
        color={colors.emerald}
      />
    </View>
  );
}
export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ivory },
  content: {
    padding: 24,
    paddingBottom: 44,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
  },
  title: {
    ...type.display,
    color: colors.charcoal,
    marginVertical: 18,
  },
  heading: {
    ...type.concept,
    fontWeight: "400",
    color: colors.charcoal,
    marginVertical: 12,
  },
  body: {
    ...type.body,
    color: colors.charcoal,
    marginVertical: 9,
  },
  note: {
    ...type.citation,
    color: colors.emerald,
    marginVertical: 10,
  },
  kicker: {
    ...type.metadata,
    color: colors.emerald,
    marginTop: 16,
  },
  hero: {
    backgroundColor: "#0F4D3C0C",
    padding: 24,
    borderRadius: 26,
    marginVertical: 20,
  },
  button: {
    minHeight: 52,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.emerald,
    padding: 16,
    borderRadius: 28,
    marginVertical: 9,
  },
  buttonText: {
    ...type.cta,
    color: colors.ivory,
  },
  secondary: { backgroundColor: "transparent" },
  row: { paddingVertical: 19, borderBottomWidth: 1, borderColor: "#C9A96B40" },
  input: {
    minHeight: 120,
    borderWidth: 1,
    borderColor: colors.gold,
    padding: 18,
    borderRadius: 16,
    fontSize: 17,
    lineHeight: 26,
    color: colors.charcoal,
    textAlignVertical: "top",
    marginVertical: 16,
  },
  track: {
    height: 6,
    borderRadius: 4,
    backgroundColor: "#0F4D3C18",
    overflow: "hidden",
    marginVertical: 14,
  },
  fill: { height: 6, backgroundColor: colors.emerald },
  arabic: {
    ...type.arabic,
    color: colors.emerald,
    textAlign: "center",
    marginVertical: 20,
  },
});

export function NativeBrand() {
  return (
    <Image
      source={require("../../assets/qalma-wordmark-transparent.png")}
      accessibilityLabel="Qalma"
      resizeMode="contain"
      style={{
        width: 112,
        height: 38,
        marginBottom: 8,
      }}
    />
  );
}

export function Immersive({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  const [opacity] = useState(() => new Animated.Value(1));
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      opacity.stopAnimation();
      opacity.setValue(1);
      return;
    }
    opacity.setValue(0);
    Animated.timing(opacity, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    }).start();
    return () => opacity.stopAnimation();
  }, [opacity, reduced]);
  return (
    <Animated.View
      style={{
        opacity,
        backgroundColor: colors.emerald,
        borderRadius: 30,
        padding: 28,
        marginVertical: 20,
      }}
    >
      <Text style={[styles.kicker, { color: colors.ivory }]}>{eyebrow}</Text>
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: colors.ivory }]}
      >
        {title}
      </Text>
      {children}
    </Animated.View>
  );
}
