import { QalmaArt } from "../../visuals/art";
import { getJourneyAsset } from "../../../../../packages/visuals/registry";
import { getJourneySummary } from "../../../../../packages/learning/product/discovery";
import { exploreJourney } from "../../../../../packages/learning/product/preferences";
import { trackLearningEvent } from "../../../../../packages/learning/analytics";
import { router } from "expo-router";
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
  const summary = getJourneySummary(id, d.state, new Date());
  if (!j || !summary?.playable)
    return (
      <Screen back>
        <Title>Journey unavailable</Title>
        <Body>
          This Journey is not available to start. Your existing progress is
          saved.
        </Body>
      </Screen>
    );
  const stages = journeyStages(j, d.state),
    current = stages.findIndex((s) => !s.complete);
  return (
    <Screen back>
      <Immersive eyebrow={j.subject} title={j.title} />
      <QalmaArt asset={getJourneyAsset(j.id)} label={j.title} height={230} />
      <Body>{j.purpose}</Body>
      <Text style={styles.note}>
        {j.level} · {j.terms.length} lessons · 5–7 min/day
      </Text>
      <Progress
        done={d.state.journeyProgress[j.id] ?? 0}
        total={j.terms.length}
      />
      {summary.nextLessonId && (
        <Button
          label={summary.complete ? "Revisit Journey" : "Explore this Journey"}
          disabled={d.busy}
          onPress={() => {
            void d
              .update((old) => ({
                ...old,
                profile: old.profile ? exploreJourney(old.profile, j.id) : null,
              }))
              .then((ok) => {
                if (ok) {
                  trackLearningEvent({ name: "learn_journey_opened" });
                  router.push(`/lesson/${summary.nextLessonId!}`);
                }
              });
          }}
        />
      )}
      {d.profile?.primaryJourney !== j.id && (
        <Button
          label="Make this my current Journey"
          disabled={d.busy}
          onPress={() => {
            void d.update((old) => ({
              ...old,
              profile: old.profile
                ? exploreJourney(old.profile, j.id, true)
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
