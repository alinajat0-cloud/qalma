import { curriculumRoadmap } from "../../../../../packages/learning/roadmap";
import { Text, View } from "react-native";
import { router } from "expo-router";
import {
  journeys,
  today,
  journeyStages,
} from "../../../../../packages/learning";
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
export default function Learn() {
  const d = useLearning();
  if (!d.profile) return null;
  const p = today(d.profile, d.state);
  const others = journeys.filter((j) => j.id !== p.journey.id);
  return (
    <Screen>
      <Title>Your learning paths</Title>
      <Kicker>CONTINUE YOUR JOURNEY</Kicker>
      <View style={styles.hero}>
        <Text style={styles.heading}>{p.journey.title}</Text>
        <Body>{p.journey.purpose}</Body>
        <Progress
          done={d.state.journeyProgress[p.journey.id] ?? 0}
          total={p.journey.terms.length}
        />
        <Button
          label="See my next stage"
          onPress={() => router.push(`/journey/${p.journey.id}`)}
        />
      </View>
      <Kicker>YOUR ACTIVE JOURNEYS</Kicker>
      {others
        .filter((j) => d.profile!.activeJourneys.includes(j.id))
        .map((j) => (
          <View key={j.id} style={styles.row}>
            <Text style={styles.heading}>{j.title}</Text>
            <Button
              label={`${d.state.journeyProgress[j.id] ?? 0} of ${j.terms.length} lessons · Continue`}
              secondary
              onPress={() => router.push(`/journey/${j.id}`)}
            />
          </View>
        ))}
      <Kicker>EXPLORE ANOTHER SUBJECT</Kicker>
      {others
        .filter((j) => !d.profile!.activeJourneys.includes(j.id))
        .map((j) => (
          <View key={j.id} style={styles.row}>
            <Text style={styles.note}>
              {j.subject}
              {d.profile!.interests.includes(j.subject)
                ? " · From your interests"
                : ""}
            </Text>
            <Text style={styles.heading}>{j.title}</Text>
            <Body>{j.purpose}</Body>
            <Text style={styles.note}>
              {j.level} · {journeyStages(j, d.state).length} stages ·{" "}
              {j.terms.length} lessons
            </Text>
            <Button
              label="Explore Journey →"
              secondary
              onPress={() => router.push(`/journey/${j.id}`)}
            />
          </View>
        ))}
      <Kicker>THE WORLD AHEAD</Kicker>
      <Body>
        Future paths we’re planning. These lessons are not available yet.
      </Body>
      {curriculumRoadmap.map((family) => (
        <View key={family.id} style={styles.row}>
          <Text style={styles.heading}>{family.title}</Text>
          <Body>{family.focus}</Body>
          <Text style={styles.note}>
            In planning · content and specialist review still required
          </Text>
        </View>
      ))}
    </Screen>
  );
}
