import { useState } from "react";
import { Linking, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { progressPercent } from "../../../../../packages/giving/model";
import {
  storyDonationUrl,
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
  Progress,
  styles,
} from "../../components/ui";
export default function GiveStory() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { campaigns, mode } = useCampaigns();
  const [error, setError] = useState("");
  const f = campaigns.find((c) => c.id === id);
  if (!f)
    return (
      <Screen back>
        <Title>
          {mode === "loading" ? "Opening the story…" : "Story unavailable"}
        </Title>
      </Screen>
    );
  const verification = storyVerification(f, f.storyReview),
    url = storyDonationUrl(f, mode, f.storyReview),
    percent = verification.verified ? progressPercent(f) : null;
  return (
    <Screen
      back
      footer={
        url ? (
          <Button
            label={`Give with ${f.provider} ↗`}
            onPress={() => {
              void Linking.openURL(url).catch(() =>
                setError("The partner page could not open. Please try again."),
              );
            }}
          />
        ) : undefined
      }
    >
      <GiveArt campaign={f} />
      <Kicker>
        {f.location} · {f.category}
      </Kicker>
      <Title>{f.title}</Title>
      <Body>{f.summary}</Body>
      <Kicker>THE STORY</Kicker>
      {f.story && verification.verified ? (
        f.story.paragraphs.map((p, i) => <Body key={i}>{p}</Body>)
      ) : (
        <Body>
          This is an organisation-led appeal. A fuller account of the people and
          work behind it will appear after editorial review.
        </Body>
      )}
      {f.story && verification.verified && (
        <>
          <Kicker>WHAT IS NEEDED</Kicker>
          <Body>{f.story.need}</Body>
        </>
      )}
      <View style={styles.hero}>
        <Kicker>THE ORGANISATION</Kicker>
        <Text style={styles.heading}>{f.provider}</Text>
        <Body>{verification.reason}</Body>
        <Text style={styles.note}>
          Official page metadata: {f.lastVerified ?? "Not checked"}. This alone
          does not verify a beneficiary story.
        </Text>
        {percent !== null ? (
          <>
            <Progress done={percent} total={100} />
            <Body>
              {f.currency} {f.amountRaised?.toLocaleString()} of{" "}
              {f.target?.toLocaleString()} · {f.dataMode} totals
            </Body>
          </>
        ) : (
          <Body>
            Verified fundraising totals are not available in Qalma. No progress
            estimate is shown.
          </Body>
        )}
      </View>
      <Kicker>BEFORE YOU GIVE</Kicker>
      <Body>
        Check who receives the donation, how funds may be allocated, and whether
        the appeal is still active. The partner controls the transaction.
      </Body>
      {!url && (
        <Body>
          Giving is unavailable here until the campaign, story consent and any
          image rights have current editorial approval.
        </Body>
      )}
      {error && (
        <Text accessibilityRole="alert" style={styles.note}>
          {error}
        </Text>
      )}
    </Screen>
  );
}
