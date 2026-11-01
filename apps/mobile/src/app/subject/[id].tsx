import { QalmaArt } from "../../visuals/art";
import {
  getSubjectAsset,
  getJourneyAsset,
} from "../../../../../packages/visuals/registry";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { getSubjectModel } from "../../../../../packages/learning/product/discovery";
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
export default function Subject() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    d = useLearning(),
    model = getSubjectModel(id, d.state, new Date());
  return (
    <Screen back>
      <Kicker>EXPLORE A SUBJECT</Kicker>
      <Title>{model?.title ?? "Subject unavailable"}</Title>
      {model && <QalmaArt asset={getSubjectAsset(id)} label={model.title} />}
      {!model ? (
        <Body>
          This subject could not be found. Explore the available areas in Learn.
        </Body>
      ) : model.comingSoon ? (
        <>
          <Body>Coming soon</Body>
          <Body>
            This subject is part of Qalma’s planned curriculum. Lessons are not
            available yet.
          </Body>
        </>
      ) : (
        <>
          {model.journeys.map((j) => (
            <View key={j.id} style={styles.row}>
              <QalmaArt asset={getJourneyAsset(j.id)} label={j.title} />
              <Text style={styles.heading}>{j.title}</Text>
              <Body>{j.description}</Body>
              <Text style={styles.note}>
                {j.playable
                  ? `${j.lessonCount} lessons · ${j.complete ? "Completed" : "Available in beta"}`
                  : "Coming soon"}
              </Text>
              {j.playable && (
                <>
                  <Progress done={j.completed} total={j.lessonCount ?? 0} />
                  <Button
                    label={`Open ${j.title}`}
                    onPress={() => router.push(`/journey/${j.id}`)}
                  />
                </>
              )}
            </View>
          ))}
        </>
      )}
    </Screen>
  );
}
