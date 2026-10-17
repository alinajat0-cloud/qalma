import { useLocalSearchParams, router } from "expo-router";
import { Text, View } from "react-native";
import { journeys, journeyStages } from "../../../../../packages/learning";
import { useLearning } from "../../state/learning";
import {
  Screen,
  Title,
  Body,
  Kicker,
  Button,
  Progress,
  styles,
} from "../../components/ui";
export default function Journey() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    d = useLearning();
  const j = journeys.find((j) => j.id === id);
  if (!j)
    return (
      <Screen back>
        <Title>Journey not found</Title>
      </Screen>
    );
  const stages = journeyStages(j, d.state),
    current = stages.findIndex((s) => !s.complete);
  return (
    <Screen back>
      <Kicker>{j.subject}</Kicker>
      <Title>{j.title}</Title>
      <Body>{j.purpose}</Body>
      <Text style={styles.note}>{j.level} · 5 learning days · 5–7 min/day</Text>
      <Progress done={d.state.journeyProgress[j.id] ?? 0} total={5} />
      {d.profile?.primaryJourney !== j.id && (
        <Button
          label="Make this my current Journey"
          disabled={d.busy}
          onPress={() => {
            void d.update((old) => ({
              ...old,
              profile: old.profile
                ? {
                    ...old.profile,
                    primaryJourney: j.id,
                    activeJourneys: [
                      ...new Set([...old.profile.activeJourneys, j.id]),
                    ],
                  }
                : null,
            }));
          }}
        />
      )}
      {stages.map((stage, index) => (
        <View
          key={stage.id}
          style={[
            styles.row,
            {
              borderLeftWidth: 2,
              borderLeftColor: stage.complete ? "#C9A96B" : "#0F4D3C",
              paddingLeft: 20,
            },
          ]}
        >
          <Kicker>
            {stage.complete
              ? "COMPLETED"
              : index === current
                ? "CURRENT STAGE"
                : "UP NEXT"}{" "}
            · {index + 1}
          </Kicker>
          <Text style={styles.heading}>{stage.title}</Text>
          <Text style={styles.note}>
            {stage.done} / {stage.total} lessons
          </Text>
          {(index === current || stage.complete) &&
            stage.lessons.map((l) => (
              <Button
                key={l.id}
                label={`${d.state.completedLessons[l.id] ? "✓ " : ""}${l.title}`}
                secondary
                onPress={() => router.push(`/lesson/${l.id}`)}
              />
            ))}
        </View>
      ))}
      {current < 0 && (
        <Body>
          Journey complete. Your concepts remain in the review queue so you can
          keep practising.
        </Body>
      )}
    </Screen>
  );
}
