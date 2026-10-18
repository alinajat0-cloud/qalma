import React from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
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
}: {
  children: React.ReactNode;
  back?: boolean;
}) {
  const s = useLearning();
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.root}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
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
            <Text accessibilityRole="alert" style={styles.body}>
              {s.error}
            </Text>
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
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function Button({
  label,
  onPress,
  secondary = false,
  compact = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  compact?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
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
        (pressed || disabled) && { opacity: 0.55 },
      ]}
    >
      <Text style={[styles.buttonText, secondary && { color: colors.ivory }]}>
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
      <View
        style={[
          styles.fill,
          { width: `${Math.min(100, total ? (done / total) * 100 : 0)}%` },
        ]}
      />
    </View>
  );
}
export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.charcoal },
  content: { padding: 24, paddingBottom: 44 },
  title: {
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    fontSize: 35,
    lineHeight: 42,
    color: colors.ivory,
    marginVertical: 18,
  },
  heading: {
    fontSize: 23,
    lineHeight: 30,
    fontWeight: "600",
    color: colors.ivory,
    marginVertical: 12,
  },
  body: {
    fontSize: 17,
    lineHeight: 27,
    color: colors.ivory,
    marginVertical: 9,
  },
  note: {
    fontSize: 13,
    lineHeight: 21,
    color: colors.gold,
    marginVertical: 10,
  },
  kicker: {
    fontSize: 11,
    lineHeight: 18,
    letterSpacing: 1.4,
    color: colors.gold,
    marginTop: 16,
  },
  hero: {
    backgroundColor: colors.emerald,
    padding: 24,
    borderRadius: 26,
    marginVertical: 20,
  },
  button: {
    minHeight: 52,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.ivory,
    padding: 16,
    borderRadius: 28,
    marginVertical: 9,
  },
  buttonText: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "600",
    color: colors.emerald,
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
    color: colors.ivory,
    textAlignVertical: "top",
    marginVertical: 16,
  },
  track: {
    height: 6,
    borderRadius: 4,
    backgroundColor: "#F7F3E922",
    overflow: "hidden",
    marginVertical: 14,
  },
  fill: { height: 6, backgroundColor: colors.gold },
  arabic: {
    fontSize: 68,
    lineHeight: 95,
    color: colors.gold,
    textAlign: "center",
    marginVertical: 20,
  },
});

export function NativeBrand() {
  return (
    <Image
      source={require("../../assets/qalma-wordmark.png")}
      accessibilityLabel="Qalma"
      resizeMode="contain"
      style={{ width: 112, height: 38, marginBottom: 8 }}
    />
  );
}
