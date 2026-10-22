import { router } from "expo-router";
import { View, Text } from "react-native";
import { today } from "../../../../packages/learning";
import { useLearning } from "../state/learning";
import { Screen, Title, Body, Kicker, Button, styles } from "../components/ui";
export default function Method() {
  const d = useLearning();
  return (
    <Screen
      footer={
        <Button
          label={d.busy ? "Saving…" : "Let’s try one idea"}
          disabled={d.busy || !d.profile}
          onPress={() => {
            void d
              .update((old) => ({
                ...old,
                state: { ...old.state, methodIntroduced: true },
              }))
              .then((ok) => {
                if (!ok || !d.profile) return;
                const next = today(d.profile, d.state).nextLesson;
                router.replace(next ? `/lesson/${next.id}` : "/(tabs)");
              });
          }}
        />
      }
    >
      <Kicker>A SMALL RITUAL, A LASTING IDEA</Kicker>
      <Title>Meet it. Recall it. Keep it.</Title>
      <Body>
        Your Journey is a path through related ideas, one short lesson at a
        time.
      </Body>
      {[
        ["Learn", "Meet one idea through an explanation and an example."],
        [
          "Recall",
          "Close the explanation and try your own words. Then compare—this is practice, not a judgement.",
        ],
        [
          "Review",
          "Ideas return over time. Tell Qalma what feels comfortable and what needs another look.",
        ],
        [
          "Remember",
          "Watch your understanding grow. A few minutes is enough for today.",
        ],
      ].map(([title, body], i) => (
        <View key={title} style={styles.row}>
          <Kicker>0{i + 1}</Kicker>
          <Text style={styles.heading}>{title}</Text>
          <Body>{body}</Body>
        </View>
      ))}
    </Screen>
  );
}
