import { getPublishedTrust } from "../../../../packages/learning/governance/public";
import { sourceRole } from "../../../../packages/learning/source-roles";
import { openOriginalSource } from "../../../../packages/learning/source-link";
import { useState } from "react";
import { Linking, Text, View } from "react-native";
import sources from "../../../../packages/learning/sources.json";
import { ContextSheet } from "./context-sheet";
import { Body, Button, Kicker, styles } from "./ui";
export function SourceDetail({
  id,
  lessonId,
  context,
  close,
  closeLabel,
}: {
  id: string;
  lessonId?: string;
  context?: string;
  close: () => void;
  closeLabel?: string;
}) {
  const source = sources.find((s) => s.id === id);
  const provenance = lessonId
    ? getPublishedTrust(lessonId)?.sources.find((s) => s?.source.id === id)
    : undefined;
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
          {provenance?.relationships.map((relation) => (
            <View key={relation.claimId} style={styles.hero}>
              <Kicker>{relation.role.replaceAll("_", " ")}</Kicker>
              <Body>{relation.claim}</Body>
              <Body>{relation.context}</Body>
              <Text style={styles.note}>
                {relation.locator.surah
                  ? `Qur’an ${relation.locator.surah}:${relation.locator.ayah}`
                  : relation.locator.hadithNumber
                    ? `${relation.locator.collection} ${relation.locator.hadithNumber}`
                    : "Precise locator verification pending."}
              </Text>
              {!relation.verified && (
                <Text style={styles.note}>
                  Claim support is awaiting verification.
                </Text>
              )}
            </View>
          ))}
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
