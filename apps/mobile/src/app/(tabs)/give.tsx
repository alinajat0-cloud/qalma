import { useState } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import {
  causeHubs,
  storyVerification,
} from "../../../../../packages/giving/stories";
import { useCampaigns } from "../../state/campaigns";
import { GiveArt } from "../../components/give-art";
import {
  Screen,
  Title,
  Body,
  Kicker,
  Button,
  styles,
} from "../../components/ui";
export default function Give() {
  const { campaigns, mode } = useCampaigns();
  const [hub, setHub] = useState<string | null>(null);
  const visible = campaigns.filter((c) => !hub || c.location === hub);
  return (
    <Screen>
      <Kicker>CARE BEYOND THE SCREEN</Kicker>
      <Title>Understand. Connect. Give.</Title>
      <Body>Meet a cause, understand the need, and choose how to help.</Body>
      {mode === "loading" ? (
        <Body>Finding current stories…</Body>
      ) : (
        <>
          {mode !== "published" && (
            <Text style={styles.note}>
              {mode === "offline"
                ? "Offline preview · current publication could not be confirmed."
                : "Editorial preview · these stories are not approved for giving."}
            </Text>
          )}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            <Button
              compact
              label="All places"
              secondary={hub !== null}
              onPress={() => setHub(null)}
            />
            {causeHubs(campaigns).map((h) => (
              <Button
                key={h.location}
                compact
                label={h.location}
                secondary={hub !== h.location}
                onPress={() => setHub(h.location)}
              />
            ))}
          </View>
          {visible.map((f) => (
            <View key={f.id} style={{ marginVertical: 20 }}>
              <GiveArt campaign={f} />
              <Kicker>{f.category}</Kicker>
              <Text style={styles.heading}>{f.title}</Text>
              <Body>{f.summary}</Body>
              <Text style={styles.note}>
                {f.provider} · {storyVerification(f, f.storyReview).reason}
              </Text>
              <Button
                label="Read the story"
                secondary
                onPress={() => router.push(`/give/${f.id}`)}
              />
            </View>
          ))}
          {!visible.length && (
            <Body>No approved stories are available for this place yet.</Body>
          )}
        </>
      )}
      <Text style={styles.note}>
        Qalma never holds donations. An approved appeal hands off to the
        partner’s official checkout.
      </Text>
    </Screen>
  );
}
