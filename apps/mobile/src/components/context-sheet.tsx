import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import {
  splitTermText,
  type GlossaryTerm,
} from "../../../../packages/learning/glossary";
import { Button, styles, colors } from "./ui";
export function ContextSheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal transparent animationType="none" onRequestClose={close}>
      <View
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
            paddingBottom: 40,
            maxHeight: "80%",
            width: "100%",
            maxWidth: 600,
            alignSelf: "center",
          }}
        >
          <Text accessibilityRole="header" style={styles.heading}>
            {title}
          </Text>
          <ScrollView>{children}</ScrollView>
          <Button label="Back to lesson" secondary onPress={close} />
        </View>
      </View>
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
