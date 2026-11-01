import { QalmaArt } from "../../visuals/art";
import { getGiveAsset } from "../../../../../packages/visuals/registry";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { getGiveHomeModel } from "../../../../../packages/giving/maturity/service";
import { GiveTitle, GiveContextMark } from "../../components/give-context";
import { Screen, Body, Kicker, Button, styles } from "../../components/ui";
export default function Give() {
  const home = getGiveHomeModel();
  return (
    <Screen>
      <Kicker>CARE BEYOND THE SCREEN</Kicker>
      <GiveTitle>Understand a place. Find a way to help.</GiveTitle>
      <Body>
        Learn about people’s needs, explore the evidence, and choose whether to
        give.
      </Body>
      <QalmaArt
        asset={getGiveAsset("give-overview")}
        label="Care for people and places"
        height={100}
      />
      <Text style={styles.note}>{home.freshness}</Text>
      {home.featuredContext && (
        <>
          <GiveContextMark
            visualKey={home.featuredContext.visualKey}
            label={home.featuredContext.name}
          />
          <Body>{home.featuredContext.summary}</Body>
          <Button
            label="Learn about this need"
            onPress={() =>
              router.push(`/give/place/${home.featuredContext!.id}`)
            }
          />
        </>
      )}
      <Text accessibilityRole="header" style={styles.heading}>
        Explore by place
      </Text>
      {home.places.map((p) => (
        <View key={p.id} style={styles.row}>
          <Button
            secondary
            label={p.name}
            onPress={() => router.push(`/give/place/${p.id}`)}
          />
          <QalmaArt
            asset={getGiveAsset(p.visualKey)}
            label={`${p.name}: contextual illustration, not documentary evidence`}
            height={110}
          />
          <Body>{p.summary}</Body>
        </View>
      ))}
      <Text accessibilityRole="header" style={styles.heading}>
        Ways people need support
      </Text>
      {home.causes.map((c) => (
        <Button
          key={c.id}
          secondary
          label={c.title}
          onPress={() => router.push(`/give/cause/${c.id}`)}
        />
      ))}
      <Text accessibilityRole="header" style={styles.heading}>
        Projects ready for giving
      </Text>
      {home.activeProjects.length ? (
        home.activeProjects.map((p) => (
          <Button
            key={p.id}
            label={p.title}
            onPress={() => router.push(`/give/${p.id}`)}
          />
        ))
      ) : (
        <Body>
          No projects have completed the current partner and project checks. You
          can still explore every place and its sources.
        </Body>
      )}
      <Text accessibilityRole="header" style={styles.heading}>
        Project updates
      </Text>
      <Body>
        {home.updates.length
          ? "Read the latest reported updates on each project’s evidence page."
          : "No reviewed project updates are available yet."}
      </Body>
      <Text style={styles.note}>
        Giving is always optional. Qalma does not receive or process donations.
      </Text>
    </Screen>
  );
}
