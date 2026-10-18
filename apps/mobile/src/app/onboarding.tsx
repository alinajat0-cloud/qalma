import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import {
  buildProfile,
  questions,
  journeys,
  today,
} from "../../../../packages/learning";
import { useLearning } from "../state/learning";
import {
  Screen,
  Title,
  Body,
  Kicker,
  Button,
  Progress,
  styles,
} from "../components/ui";
export default function Onboarding() {
  const d = useLearning(),
    [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>(
    (): Record<string, string[]> =>
      d.profile
        ? {
            contentDepth: [
              d.profile.contentDepth === "deeper" ? "Deeper" : "Foundation",
            ],
            newToTerminology: [
              d.profile.newToTerminology
                ? "Introduce terms gradually"
                : "Familiar with the terms",
            ],
            relationshipToIslam: [d.profile.relationshipToIslam],
            ageRange: [d.profile.ageRange],
            knowledgeLevel: [d.profile.knowledgeLevel],
            interests: d.profile.interests,
            goals: d.profile.goals,
            dailyMinutes: [`${d.profile.dailyMinutes} minutes`],
            optionalRegions: d.profile.optionalRegions,
            learningStyles: d.profile.learningStyles,
          }
        : {},
  );
  const q = questions[step],
    selected = q ? (answers[q.key] ?? []) : [],
    profile = buildProfile(answers),
    journey = journeys.find((j) => j.id === profile.primaryJourney)!;
  async function begin() {
    const next = d.profile
      ? {
          ...profile,
          activeJourneys: [
            ...new Set([...d.profile.activeJourneys, profile.primaryJourney]),
          ],
        }
      : profile;
    const ok = await d.update((old) => ({ ...old, profile: next }));
    if (ok) {
      const first = today(next, d.state).nextLesson;
      router.replace(first ? `/lesson/${first.id}` : "/(tabs)");
    }
  }
  return (
    <Screen key={step}>
      <Progress done={step} total={questions.length} />
      {q ? (
        <>
          <Kicker>
            YOUR STARTING POINT · {step + 1} / {questions.length}
          </Kicker>
          <Title>{q.title}</Title>
          <Body>{q.note}</Body>
          {q.options.map((o) => (
            <Button
              key={o}
              label={`${selected.includes(o) ? "✓ " : ""}${o}`}
              secondary={!selected.includes(o)}
              onPress={() =>
                setAnswers({
                  ...answers,
                  [q.key]: q.multi
                    ? selected.includes(o)
                      ? selected.filter((v) => v !== o)
                      : [...selected, o]
                    : [o],
                })
              }
            />
          ))}
          {!q.options.length && (
            <TextInput
              accessibilityLabel="Optional regions"
              style={styles.input}
              value={selected.join(", ")}
              onChangeText={(s) =>
                setAnswers({
                  ...answers,
                  [q.key]: s
                    .split(",")
                    .map((v) => v.trim())
                    .filter(Boolean),
                })
              }
              maxLength={160}
            />
          )}
          <Button
            label={step >= 6 && !selected.length ? "Skip for now" : "Continue"}
            disabled={step < 6 && !selected.length}
            onPress={() => setStep(step + 1)}
          />
          {step > 0 && (
            <Button label="Back" secondary onPress={() => setStep(step - 1)} />
          )}
        </>
      ) : (
        <>
          <Kicker>YOUR QALMA PATH IS READY</Kicker>
          <Title>A clear place to start.</Title>
          <View style={styles.hero}>
            <Text style={styles.heading}>Short lessons, one at a time</Text>
            <Body>
              {profile.contentDepth === "deeper"
                ? "Deeper explanations"
                : "Foundation explanations"}
            </Body>
            <Kicker>YOUR FOCUS</Kicker>
            <Body>{profile.interests.join(" · ") || "Foundations"}</Body>
            <Kicker>STARTING JOURNEY</Kicker>
            <Text style={styles.heading}>{journey.title}</Text>
            <Body>{journey.purpose}</Body>
          </View>
          <Text style={styles.note}>
            {profile.interests.includes(journey.subject)
              ? `Chosen from your interest in ${journey.subject}.`
              : "Start with foundations while we build more subjects. You can choose another Journey at any time."}
          </Text>
          <Button
            label={d.busy ? "Saving your path…" : "Start with one question"}
            disabled={d.busy}
            onPress={() => {
              void begin();
            }}
          />
          <Button
            label="Adjust my answers"
            secondary
            onPress={() => setStep(0)}
          />
        </>
      )}
    </Screen>
  );
}
