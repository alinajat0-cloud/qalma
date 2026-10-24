import { sourceRole } from "../../../../packages/learning/source-roles";
import { openOriginalSource } from "../../../../packages/learning/source-link";
import { useState } from "react";
import { Linking, Text, View } from "react-native";
import sources from "../../../../packages/learning/sources.json";
import { ContextSheet } from "./context-sheet";
import { Body, Button, Kicker, styles } from "./ui";
export function SourceDetail({
  id,
  context,
  close,
  closeLabel,
}: {
  id: string;
  context?: string;
  close: () => void;
  closeLabel?: string;
}) {
  const source = sources.find((s) => s.id === id);
  const [details, setDetails] = useState(false);
  const [error, setError] = useState(false);
  return (
    <ContextSheet title="Source" close={close} closeLabel={closeLabel}>
      {source ? (
        <>
          <Kicker>{sourceRole(id)?.label}</Kicker>
          <Text style={styles.heading}>{source.title}</Text>
          <Body>{source.author}</Body>
          <Text style={styles.note}>{source.institution}</Text>
          <Body>{sourceRole(id)?.purpose}</Body>
          <Kicker>CONNECTION TO THIS LESSON</Kicker>
          <Body>
            {context ??
              "This reference accompanies the lesson’s explanation. It lets you check the wider context and attribution; it is not a specialist review of Qalma’s lesson."}
          </Body>
          <Button
            label={details ? "Hide source details" : "About this source"}
            secondary
            onPress={() => setDetails(!details)}
          />
          {details && (
            <View style={styles.hero}>
              <Body>{source.perspective_label}</Body>
              {source.school_label && <Body>{source.school_label}</Body>}
              <Body>{source.provenance.note}</Body>
              <Text style={styles.note}>
                Published: {source.published_at ?? "Not recorded"}. Metadata
                checked: {source.last_verified_at}.
              </Text>
              <Body>Qalma lesson: specialist review pending.</Body>
            </View>
          )}
          <Button
            label="View original source ↗"
            secondary
            onPress={() => {
              setError(false);
              void openOriginalSource(source.url, Linking.openURL).then(
                (opened) => setError(!opened),
              );
            }}
          />
          {error && (
            <Text accessibilityRole="alert" selectable style={styles.note}>
              Couldn’t open the original. You can still read the source details
              here. Try again, or copy this address: {source.url}
            </Text>
          )}
        </>
      ) : (
        <Body>This source’s details are currently unavailable.</Body>
      )}
    </ContextSheet>
  );
}
