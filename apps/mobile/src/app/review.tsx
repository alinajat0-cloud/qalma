import { useFeedback } from "../components/sensory";
import { trackLearningEvent } from "../../../../packages/learning/analytics";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  confidenceLabels,
  review,
  type Confidence,
} from "../../../../packages/learning";
import { glossary } from "../../../../packages/learning/glossary";
import { useLearning } from "../state/learning";
import { Screen, Title, Body, Kicker, Button, styles } from "../components/ui";
export default function Review() {
  const feedback = useFeedback();
  const d = useLearning(),
    { concept } = useLocalSearchParams<{ concept?: string }>();
  const [answer, setAnswer] = useState(""),
    [show, setShow] = useState(false),
    [scheduled, setScheduled] = useState("");
  const [now] = useState(() => Date.now());
  const q = concept
    ? d.state.reviewQueue.find((q) => q.conceptId === concept)
    : d.state.reviewQueue
        .filter((q) => Date.parse(q.due) <= now)
        .sort((a, b) => Date.parse(a.due) - Date.parse(b.due))[0];
  const term = glossary.find((t) => t.id === q?.conceptId);
  async function choose(conf: Confidence) {
    let date = "";
    const ok = await d.update((old) => {
      const state = review(old.state, q!.conceptId, conf);
      date = state.reviewQueue.find(
        (item) => item.conceptId === q!.conceptId,
      )!.due;
      return { ...old, state };
    });
    if (ok) {
      if (conf === "comfortable") feedback("remembered");
      trackLearningEvent({ name: "review_complete" });
      setScheduled(date);
    }
  }
  return (
    <Screen back>
      {scheduled ? (
        <>
          <Kicker>REVIEW SAVED</Kicker>
          <Title>A little easier to bring back.</Title>
          <Body>
            We’ll bring this back on{" "}
            {new Date(scheduled).toLocaleDateString(undefined, {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
            .
          </Body>
          <Button
            label="Back to Today"
            onPress={() => router.replace("/(tabs)")}
          />
        </>
      ) : !term ? (
        <>
          <Title>You’re up to date.</Title>
          <Body>
            No concepts are due right now. Your next review will appear here
            when it’s time.
          </Body>
          <Button
            label="Explore your memory"
            onPress={() => router.push("/(tabs)/library")}
          />
        </>
      ) : (
        <>
          <Kicker>
            {Date.parse(q!.due) > now
              ? "OPTIONAL EARLY PRACTICE"
              : "READY TO REVIEW"}
          </Kicker>
          <Title>What does {term.title} mean?</Title>
          <Body>
            Explain the idea before revealing it. An example can help.
          </Body>
          <TextInput
            accessibilityLabel="Your review answer"
            multiline
            maxLength={1200}
            style={styles.input}
            value={answer}
            onChangeText={setAnswer}
            placeholder="In my own words…"
            placeholderTextColor="#C9A96B"
          />
          {!show ? (
            <Button
              label="Reveal the explanation"
              disabled={!answer.trim()}
              onPress={() => setShow(true)}
            />
          ) : (
            <>
              <View style={styles.hero}>
                <Body>{term.meaning}</Body>
              </View>
              <Text style={styles.heading}>How well did that come back?</Text>
              {(Object.keys(confidenceLabels) as Confidence[]).map((conf) => (
                <Button
                  key={conf}
                  label={confidenceLabels[conf]}
                  secondary
                  disabled={d.busy}
                  onPress={() => {
                    void choose(conf);
                  }}
                />
              ))}
            </>
          )}
        </>
      )}
    </Screen>
  );
}
