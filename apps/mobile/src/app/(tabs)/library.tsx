import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import {
  lessons,
  memoryConcepts,
  milestones,
  journeys,
} from "../../../../../packages/learning";
import { glossary } from "../../../../../packages/learning/glossary";
import { useLearning } from "../../state/learning";
import {
  Screen,
  Title,
  Body,
  Kicker,
  Button,
  styles,
} from "../../components/ui";
const sections = [
  "Learned",
  "Saved",
  "Concepts",
  "Glossary",
  "Journeys",
  "Another look",
] as const;
export default function Library() {
  const d = useLearning(),
    [section, setSection] = useState<(typeof sections)[number]>("Learned");
  const concepts = memoryConcepts(d.state),
    earned = milestones(d.state);
  const rows =
    section === "Saved"
      ? lessons.filter((l) => d.state.savedItems.includes(l.id))
      : lessons.filter((l) => d.state.completedLessons[l.id]);
  const terms =
    section === "Another look"
      ? glossary.filter((t) => d.state.weakConcepts.includes(t.id))
      : glossary.filter((t) => concepts.includes(t.id));
  return (
    <Screen>
      <Title>Your growing knowledge</Title>
      <Body>
        {concepts.length} concepts encountered ·{" "}
        {Object.keys(d.state.completedLessons).length} lessons learned
      </Body>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityLabel="Library sections"
      >
        {sections.map((s) => (
          <Button
            key={s}
            label={s}
            secondary={s !== section}
            onPress={() => setSection(s)}
          />
        ))}
      </ScrollView>
      <Kicker>{section}</Kicker>
      {section === "Learned" || section === "Saved" ? (
        rows.length ? (
          rows.map((l) => (
            <View key={l.id} style={styles.row}>
              <Text style={styles.heading}>{l.title}</Text>
              <Button
                label="Revisit lesson →"
                secondary
                onPress={() => router.push(`/lesson/${l.id}`)}
              />
            </View>
          ))
        ) : (
          <Body>
            {section === "Saved"
              ? "Save a lesson while reading to find it here."
              : "Your first completed lesson will appear here."}
          </Body>
        )
      ) : section === "Journeys" ? (
        earned.completedJourneys.length ? (
          journeys
            .filter((j) => earned.completedJourneys.includes(j.id))
            .map((j) => (
              <View key={j.id} style={styles.row}>
                <Body>✓ {j.title}</Body>
                <Button
                  label="Revisit Journey"
                  secondary
                  onPress={() => router.push(`/journey/${j.id}`)}
                />
              </View>
            ))
        ) : (
          <Body>Complete the stages in a Journey to add it here.</Body>
        )
      ) : section === "Glossary" ? (
        <>
          <Body>Words from your learning, with a short explanation.</Body>
          {terms.map((t) => (
            <View key={t.id} style={styles.row}>
              <Text style={styles.heading}>
                {t.title} · {t.arabic}
              </Text>
              <Body>{t.meaning}</Body>
            </View>
          ))}
          {!terms.length && (
            <Body>Start a lesson to grow your personal glossary.</Body>
          )}
        </>
      ) : terms.length ? (
        terms.map((t) => (
          <View key={t.id} style={styles.row}>
            <Text style={styles.heading}>{t.title}</Text>
            <Text style={styles.note}>
              {d.state.conceptMastery[t.id]?.reviews ?? 0} reviews
            </Text>
            <Button
              label={`Review ${t.title}`}
              secondary
              onPress={() =>
                router.push({ pathname: "/review", params: { concept: t.id } })
              }
            />
          </View>
        ))
      ) : (
        <Body>
          {section === "Another look"
            ? "Nothing marked for another look yet."
            : "Concepts from your completed lessons will appear here."}
        </Body>
      )}
      <Kicker>YOUR MILESTONES</Kicker>
      <Body>
        {earned.firstLesson
          ? "✓ First lesson learned"
          : "First lesson — ready when you are"}
      </Body>
      <Body>
        {earned.sevenLearningDays
          ? "✓ Seven learning days"
          : `${d.state.learningDays.length} / 7 learning days`}
      </Body>
    </Screen>
  );
}
