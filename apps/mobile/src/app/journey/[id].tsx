import { PathMap } from "../../components/path-map";
import { WorldLandmark } from "../../components/world";
import { recommendedPath } from "../../../../../packages/learning/path";
import { useLocalSearchParams } from "expo-router";
import { Text } from "react-native";
import { journeys, journeyStages } from "../../../../../packages/learning";
import { useLearning } from "../../state/learning";
import {
  Immersive,
  Screen,
  Title,
  Body,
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
      <Immersive eyebrow={j.subject} title={j.title} />
      <Body>{j.purpose}</Body>
      <Text style={styles.note}>
        {j.level} · {j.terms.length} lessons · 5–7 min/day
      </Text>
      <Progress
        done={d.state.journeyProgress[j.id] ?? 0}
        total={j.terms.length}
      />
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
      <WorldLandmark journey={j.id} compact />
      {d.profile && (
        <PathMap
          stages={recommendedPath(
            { ...d.profile, primaryJourney: j.id },
            d.state,
          ).stages.filter((s) => s.journeyId === j.id)}
        />
      )}
      {current < 0 && (
        <Body>
          Journey complete. Your concepts remain in the review queue so you can
          keep practising.
        </Body>
      )}
    </Screen>
  );
}
