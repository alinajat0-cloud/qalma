import { GiveTitle } from "../../../components/give-context";
import { router, useLocalSearchParams } from "expo-router";
import { getGiveHomeModel } from "../../../../../../packages/giving/maturity/service";
import { Screen, Body, Kicker, Button } from "../../../components/ui";
export default function GiveCause() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const home = getGiveHomeModel(),
    cause = home.causes.find((c) => c.id === id);
  if (!cause)
    return (
      <Screen back>
        <GiveTitle>Cause not found</GiveTitle>
      </Screen>
    );
  return (
    <Screen back>
      <Kicker>UNDERSTAND THE NEED</Kicker>
      <GiveTitle>{cause.title}</GiveTitle>
      <Body>{cause.description}</Body>
      <Kicker>EXPLORE THE CONTEXT</Kicker>
      {home.places
        .filter((p) => cause.placeIds.includes(p.id))
        .map((p) => (
          <Button
            key={p.id}
            secondary
            label={p.name}
            onPress={() => router.push(`/give/place/${p.id}`)}
          />
        ))}
      <Kicker>REVIEWED PROJECTS</Kicker>
      {home.activeProjects
        .filter((p) => cause.projectIds.includes(p.id))
        .map((p) => (
          <Button
            key={p.id}
            label={p.title}
            onPress={() => router.push(`/give/${p.id}`)}
          />
        ))}
      {!cause.projectIds.length && (
        <Body>
          No verified giving opportunities are available for this need yet.
        </Body>
      )}
    </Screen>
  );
}
