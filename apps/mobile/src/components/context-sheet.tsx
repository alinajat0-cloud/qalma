import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import {
  splitTermText,
  type GlossaryTerm,
} from "../../../../packages/learning/glossary";
import { Button, styles, colors } from "./ui";
export function ContextSheet({
  title,
  close,
  children,
  closeLabel = "Back to lesson",
}: {
  title: string;
  close: () => void;
  closeLabel?: string;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent animationType="none" onRequestClose={close}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{
          flex: 1,
          backgroundColor: "#1F1F1D99",
          justifyContent: "flex-end",
        }}
      >
        <Pressable
          accessibilityLabel="Close context"
          onPress={close}
          style={{ flex: 1 }}
        />
        <View
          accessibilityViewIsModal
          style={{
            backgroundColor: colors.ivory,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            padding: 24,
            paddingBottom: Math.max(24, insets.bottom),
            maxHeight: "80%",
            width: "100%",
            maxWidth: 600,
            alignSelf: "center",
          }}
        >
          <Text accessibilityRole="header" style={styles.heading}>
            {title}
          </Text>
          <ScrollView keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
          <Button label={closeLabel} secondary onPress={close} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
export function TermBody({ children }: { children: string }) {
  const [term, setTerm] = useState<GlossaryTerm | null>(null);
  return (
    <>
      <Text style={styles.body}>
        {splitTermText(children).map((part, i) =>
          part.term ? (
            <Text
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`Define ${part.text}`}
              onPress={() => setTerm(part.term!)}
              style={{ textDecorationLine: "underline", color: colors.emerald }}
            >
              {part.text}
            </Text>
          ) : (
            part.text
          ),
        )}
      </Text>
      {term && (
        <ContextSheet title={term.title} close={() => setTerm(null)}>
          <Text style={styles.arabic}>{term.arabic}</Text>
          <Text style={styles.body}>{term.meaning}</Text>
        </ContextSheet>
      )}
    </>
  );
}
