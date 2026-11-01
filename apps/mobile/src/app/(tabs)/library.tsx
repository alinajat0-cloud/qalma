import { QalmaBadge } from "../../visuals/badge";
import { QalmaArt } from "../../visuals/art";
import { getJourneyAsset } from "../../../../../packages/visuals/registry";
import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { getLibraryModel } from "../../../../../packages/learning/product/library";
import { trackLearningEvent } from "../../../../../packages/learning/analytics";
import { useLearning } from "../../state/learning";
import {
  Screen,
  Title,
  Body,
  Kicker,
  Button,
  styles,
} from "../../components/ui";
const sections = ["In progress", "Learned", "Review", "Saved"] as const;
export default function Library() {
  const d = useLearning(),
    [section, setSection] = useState<(typeof sections)[number]>("In progress"),
    [journey, setJourney] = useState<string>();
  const model = useMemo(
    () => getLibraryModel(d.profile, d.state, new Date(), journey, d.ready),
    [d.profile, d.state, d.ready, journey],
  );
  const [limit, setLimit] = useState(20);
  const rows =
    section === "Saved"
      ? model.saved
      : section === "Learned"
        ? model.completed
        : model.inProgress;
  function openLesson(id: string) {
    trackLearningEvent({ name: "library_item_opened" });
    router.push(`/lesson/${id}`);
  }
  return (
    <Screen>
      <Kicker>LIBRARY · YOUR LEARNING ARCHIVE</Kicker>
      <Title>What you’ve kept.</Title>
      <Body>Your lessons, saved ideas and memory practice, in one place.</Body>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {sections.map((s) => (
          <Button
            key={s}
            label={s}
            selected={s === section}
            secondary={s !== section}
            compact
            onPress={() => {
              setSection(s);
              setLimit(20);
            }}
          />
        ))}
      </View>
      {model.journeys.length > 1 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Button
            label="All Journeys"
            selected={!journey}
            secondary
            compact
            onPress={() => setJourney(undefined)}
          />
          {model.journeys.map((j) => (
            <Button
              key={j.id}
              label={j.title}
              selected={journey === j.id}
              secondary
              compact
              onPress={() => setJourney(j.id)}
            />
          ))}
        </View>
      )}
      <Kicker>{section}</Kicker>
      {section === "Review" ? (
        <>
          {!model.readyToReview.length && <Body>{model.empty.review}</Body>}
          {model.readyToReview.map((c) => (
            <View key={c.id} style={styles.row}>
              <Text style={styles.heading}>{c.title}</Text>
              <Body>{c.label}</Body>
              {c.reviewable && (
                <Button
                  label={`Revisit ${c.title}`}
                  secondary
                  compact
                  onPress={() => {
                    trackLearningEvent({ name: "library_item_opened" });
                    router.push({
                      pathname: "/review",
                      params: { concept: c.id },
                    });
                  }}
                />
              )}
            </View>
          ))}
          {!!model.recentlyStrengthened.length && (
            <Kicker>IDEAS YOU’VE BEEN STRENGTHENING</Kicker>
          )}
          {model.recentlyStrengthened.map((c) => (
            <View key={c.id} style={styles.row}>
              <Text style={styles.heading}>{c.title}</Text>
              <Body>{c.label}</Body>
            </View>
          ))}
        </>
      ) : (
        <>
          {!rows.length && (
            <Body>
              {section === "Saved"
                ? model.empty.saved
                : section === "Learned"
                  ? model.empty.completed
                  : model.empty.inProgress}
            </Body>
          )}
          {rows.slice(0, limit).map((l) => (
            <View key={l.id} style={styles.row}>
              <Text style={styles.heading}>{l.title}</Text>
              <Text style={styles.note}>
                {l.completed ? "Learned" : "In progress"}
                {!l.playable ? " · Currently unavailable" : ""}
                {l.trust ? ` · ${l.trust.label}` : ""}
              </Text>
              {l.playable && (
                <Button
                  label={l.completed ? "Revisit lesson" : "Continue lesson"}
                  secondary
                  compact
                  onPress={() => openLesson(l.id)}
                />
              )}
            </View>
          ))}
          {rows.length > limit && (
            <Button
              label="Show more lessons"
              secondary
              onPress={() => setLimit(limit + 20)}
            />
          )}
          {section === "In progress" &&
            model.inProgressJourneys.map((j) => (
              <View key={j.id} style={styles.row}>
                <QalmaArt
                  asset={getJourneyAsset(j.id)}
                  label={j.title}
                  height={80}
                />
                <Text style={styles.heading}>{j.title}</Text>
                <Body>{j.completed} lessons learned</Body>
                <Button
                  label="Open Journey"
                  secondary
                  compact
                  onPress={() => router.push(`/journey/${j.id}`)}
                />
              </View>
            ))}
          {section === "Learned" &&
            model.completedJourneys.map((j) => (
              <View key={j.id} style={styles.row}>
                <QalmaArt
                  asset={getJourneyAsset(j.id)}
                  label={j.title}
                  height={80}
                />
                <Text style={styles.heading}>{j.title}</Text>
                <QalmaBadge
                  kind="journey-complete-badge"
                  label="Journey complete"
                />
              </View>
            ))}
        </>
      )}
    </Screen>
  );
}
