import { QalmaArt } from "../visuals/art";
import { getGiveAsset } from "../../../../packages/visuals/registry";
import { useState } from "react";
import { Linking, Text, View, useWindowDimensions } from "react-native";
import {
  openGiveSource,
  resolveGiveVisual,
} from "../../../../packages/giving/maturity/service";
import { Button, Body, Kicker, styles } from "./ui";
/** Stage 8 hook: typographic context, never documentary imagery. */
export function GiveContextMark({
  visualKey,
  label,
}: {
  visualKey: string;
  label: string;
}) {
  const asset = getGiveAsset(visualKey);
  return (
    <View testID={resolveGiveVisual(visualKey)} style={styles.hero}>
      <QalmaArt
        asset={asset}
        label={
          asset
            ? `Illustration of ${label}; not documentary evidence`
            : "People, place and humanitarian context"
        }
        height={asset ? 190 : 90}
      />
      <Kicker>PLACE & PEOPLE</Kicker>
      <Text accessibilityRole="header" style={styles.heading}>
        {label}
      </Text>
    </View>
  );
}
export function GiveSourceButton({ id, label }: { id: string; label: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <Button
        secondary
        label={`Read source: ${label}`}
        onPress={() => {
          void openGiveSource(id, Linking.openURL).then((ok) => setFailed(!ok));
        }}
      />
      {failed && (
        <Body>
          The source could not open. Please check your connection and try again.
        </Body>
      )}
    </>
  );
}

/** At accessibility sizes, use the compact heading base while retaining OS scaling. */
export function GiveTitle({ children }: { children: React.ReactNode }) {
  const { fontScale } = useWindowDimensions();
  return (
    <Text
      accessibilityRole="header"
      style={[
        styles.title,
        fontScale > 1.5 && { fontSize: 24, lineHeight: 32 },
      ]}
    >
      {children}
    </Text>
  );
}
