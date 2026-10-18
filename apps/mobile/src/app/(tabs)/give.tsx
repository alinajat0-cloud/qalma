import { useEffect, useState } from "react";
import { Image, Linking, Share, Text, View } from "react-native";
import { previewAppeals } from "../../../../../packages/giving/appeals";
import {
  donationUrl,
  progressPercent,
  type Fundraiser,
} from "../../../../../packages/giving/model";
import { fetchCampaigns, apiOrigin } from "../../api";
import {
  Screen,
  Title,
  Body,
  Kicker,
  Button,
  Progress,
  styles,
} from "../../components/ui";
export default function Give() {
  const [campaigns, setCampaigns] = useState<Fundraiser[]>([]),
    [status, setStatus] = useState<
      "loading" | "demo" | "published" | "offline"
    >("loading"),
    [index, setIndex] = useState(0),
    [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    fetchCampaigns()
      .then((result) => {
        if (alive) {
          setCampaigns(result.campaigns);
          setStatus(result.mode);
        }
      })
      .catch(() => {
        if (alive) {
          setCampaigns(previewAppeals);
          setStatus(apiOrigin ? "offline" : "demo");
        }
      });
    return () => {
      alive = false;
    };
  }, []);
  const f = campaigns[index],
    url = f ? donationUrl(f, status) : null,
    percent = f ? progressPercent(f) : null;
  async function open(url: string) {
    try {
      await Linking.openURL(url);
    } catch {
      setError("This page could not be opened. Please check your connection.");
    }
  }
  return (
    <Screen>
      <Kicker>GIVE WITH CARE</Kicker>
      <Title>One cause. A clear way to help.</Title>
      {status === "loading" ? (
        <Body>Finding current appeals…</Body>
      ) : !f ? (
        <Body>
          No published appeals are available right now. Please check back later.
        </Body>
      ) : (
        <>
          {status !== "published" && (
            <Text style={styles.note}>
              {status === "offline"
                ? "Current appeals could not be loaded. Showing a saved demo listing."
                : "Demo appeal · editorial approval pending."}
            </Text>
          )}
          {f.coverImage && apiOrigin && f.imageLicence ? (
            <>
              <Image
                accessibilityLabel={f.title}
                source={{
                  uri: `${apiOrigin.replace(/\/$/, "")}${f.coverImage}`,
                }}
                style={{ width: "100%", height: 220, borderRadius: 22 }}
              />
              <Text style={styles.note}>{f.imageLicence}</Text>
            </>
          ) : (
            <View style={styles.hero}>
              <Kicker>{f.location}</Kicker>
              <Text style={styles.heading}>{f.category}</Text>
              <Text style={styles.note}>
                A reviewed campaign photograph is not available.
              </Text>
            </View>
          )}
          <Text style={styles.heading}>{f.title}</Text>
          <Body>{f.summary}</Body>
          <Kicker>{f.provider}</Kicker>
          <Body>
            Read the organisation’s current allocation and impact information
            before giving.
          </Body>
          {percent !== null ? (
            <>
              <Progress done={percent} total={100} />
              <Text style={styles.note}>
                {f.currency} {f.amountRaised?.toLocaleString()} raised of{" "}
                {f.target?.toLocaleString()} · {f.dataMode} totals
              </Text>
            </>
          ) : (
            <Text style={styles.note}>
              Current fundraising totals and impact estimates are available from
              the provider.
            </Text>
          )}
          {!url && (
            <Body>
              This appeal is a preview. Giving is unavailable until current
              editorial approval is confirmed.
            </Body>
          )}
          {url && (
            <Button
              label={`Give with ${f.provider} ↗`}
              onPress={() => {
                void open(url);
              }}
            />
          )}
          {f.contextSlug && apiOrigin?.startsWith("https://") && (
            <Button
              label="Understand what’s happening"
              secondary
              onPress={() => {
                void open(`${apiOrigin}/context/${f.contextSlug}`);
              }}
            />
          )}
          {url && (
            <Button
              label="Share this appeal"
              secondary
              onPress={() => {
                void Share.share({ message: `${f.title} — ${url}` }).catch(() =>
                  setError("Sharing is unavailable right now."),
                );
              }}
            />
          )}
          {campaigns.length > 1 && (
            <Button
              label="See another cause"
              secondary
              onPress={() => setIndex((index + 1) % campaigns.length)}
            />
          )}
          <Text style={styles.note}>
            Checkout happens on the provider’s official website. Qalma stores no
            payment details.
          </Text>
        </>
      )}
      {error && (
        <Text accessibilityRole="alert" style={styles.note}>
          {error}
        </Text>
      )}
    </Screen>
  );
}
