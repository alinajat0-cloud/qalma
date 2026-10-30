import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { getGivePlaceModel } from "../../../../../../packages/giving/maturity/service";
import {
  GiveTitle,
  GiveContextMark,
  GiveSourceButton,
} from "../../../components/give-context";
import { Screen, Body, Kicker, Button, styles } from "../../../components/ui";
export default function GivePlace() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const place = getGivePlaceModel(id);
  if (!place)
    return (
      <Screen back>
        <GiveTitle>Place not found</GiveTitle>
        <Body>This context is not available.</Body>
      </Screen>
    );
  return (
    <Screen back>
      <Kicker>UNDERSTAND THE CONTEXT</Kicker>
      <GiveTitle>{place.name}</GiveTitle>
      <GiveContextMark visualKey={place.visualKey} label={place.name} />
      <Body>{place.summary}</Body>
      <Body>{place.humanitarianContext}</Body>
      <Text style={styles.note}>
        Context checked {place.updatedAt} · bundled background, not live
        reporting{place.stale ? " · needs a fresh review" : ""}
      </Text>
      <Text accessibilityRole="header" style={styles.heading}>
        Humanitarian needs
      </Text>
      {place.causes.map((c) => (
        <View key={c.id} style={styles.row}>
          <Button
            secondary
            label={c.title}
            onPress={() => router.push(`/give/cause/${c.id}`)}
          />
          <Body>{c.description}</Body>
        </View>
      ))}
      <Text accessibilityRole="header" style={styles.heading}>
        Projects
      </Text>
      {!place.activeProjects.length && (
        <Body>
          There is no verified giving opportunity here yet. This page is for
          understanding the context.
        </Body>
      )}
      {place.activeProjects.map((p) => (
        <Button
          key={p.id}
          label={p.title}
          onPress={() => router.push(`/give/${p.id}`)}
        />
      ))}
      {!!place.otherProjects.length && (
        <Kicker>AWAITING REVIEW / ARCHIVED</Kicker>
      )}
      {place.otherProjects.map((p) => (
        <Button
          key={p.id}
          secondary
          label={`View record: ${p.title}`}
          onPress={() => router.push(`/give/${p.id}`)}
        />
      ))}
      <Text accessibilityRole="header" style={styles.heading}>
        Context sources
      </Text>
      {place.sources.map((s) => (
        <View key={s.id} style={styles.row}>
          <Body>{s.title}</Body>
          <Text style={styles.note}>
            {s.publisher} · {s.reportDate}
            {"\n"}Humanitarian context · checked {s.checkedAt}
          </Text>
          <GiveSourceButton id={s.id} label={s.publisher} />
        </View>
      ))}
    </Screen>
  );
}
