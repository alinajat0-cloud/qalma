import { QalmaArt } from "../../visuals/art";
import {
  getSubjectAsset,
  getJourneyAsset,
} from "../../../../../packages/visuals/registry";
import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { getLearnModel } from "../../../../../packages/learning/product/discovery";
import { useLearning } from "../../state/learning";
import {
  Screen,
  Title,
  Body,
  Kicker,
  Button,
  styles,
} from "../../components/ui";
export default function Learn() {
  const d = useLearning(),
    [domain, setDomain] = useState<string>();
  const model = useMemo(
    () =>
      d.profile ? getLearnModel(d.profile, d.state, new Date(), domain) : null,
    [d.profile, d.state, domain],
  );
  if (!model) return <Screen>{null}</Screen>;
  return (
    <Screen>
      <Kicker>LEARN · FOLLOW YOUR CURIOSITY</Kicker>
      <Title>{model.selectedDomain?.title ?? "A world to explore."}</Title>
      {domain ? (
        <Button
          label="All domains"
          secondary
          compact
          onPress={() => setDomain(undefined)}
        />
      ) : (
        <>
          {model.recommended && (
            <View style={styles.row}>
              <Kicker>YOUR RECOMMENDED JOURNEY</Kicker>
              <QalmaArt
                asset={getJourneyAsset(model.recommended.id)}
                label={model.recommended.title}
              />
              <Text style={styles.heading}>{model.recommended.title}</Text>
              <Button
                label="View my path"
                secondary
                compact
                onPress={() => router.push("/path")}
              />
            </View>
          )}
          <Body>Explore a knowledge area. Your main path stays saved.</Body>
          {model.domains.map((item) => (
            <View key={item.id} style={styles.row}>
              <Text style={styles.heading}>{item.title}</Text>
              <Button
                label={`Explore ${item.title}`}
                secondary
                compact
                onPress={() => setDomain(item.id)}
              />
            </View>
          ))}
        </>
      )}
      {model.selectedDomain && (
        <>
          <Kicker>SUBJECTS</Kicker>
          {model.subjects.map((s) => (
            <View key={s.id} style={styles.row}>
              <QalmaArt
                asset={getSubjectAsset(s.id)}
                label={s.title}
                height={150}
              />
              <Text style={styles.heading}>{s.title}</Text>
              <Text style={styles.note}>
                {s.playable
                  ? `${s.journeyCount} available Journey`
                  : "Coming soon"}
              </Text>
              <Button
                label={s.playable ? `Explore ${s.title}` : `About ${s.title}`}
                secondary
                compact
                onPress={() => router.push(`/subject/${s.id}`)}
              />
            </View>
          ))}
        </>
      )}
    </Screen>
  );
}
