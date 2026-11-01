import { useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { Button, Body, Kicker, styles, colors } from "../ui";
import {
  QalmaChoice,
  QalmaOrder,
  QalmaCategorise,
  QalmaSourceChain,
  type VisualProps,
} from "./renderers";
import { Entrance } from "../motion";
/** Abstract teaching primitives: never historical figures, maps, logos or evidence. */
export function SourcePage({ number }: { number: number }) {
  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: 48,
        height: 58,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: colors.emerald,
        padding: 9,
        backgroundColor: colors.ivory,
      }}
    >
      <Text style={{ color: colors.emerald, fontSize: 16 }}>{number}</Text>
      <View style={{ height: 2, backgroundColor: colors.gold, marginTop: 6 }} />
    </View>
  );
}
export function QalmaTimeline(props: VisualProps) {
  const { width, fontScale } = useWindowDimensions(),
    a = props.activity;
  if (!("correctOrder" in a)) return null;
  return (
    <View>
      <Kicker>SEQUENCE OVERVIEW</Kicker>
      <View
        style={{
          flexDirection: width > 700 && fontScale < 1.5 ? "row" : "column",
          gap: 12,
        }}
      >
        {props.response.order?.map((id, i) => (
          <View
            key={id}
            style={{
              flex: width > 700 && fontScale < 1.5 ? 1 : undefined,
              borderLeftWidth: 2,
              borderColor: colors.gold,
              padding: 16,
            }}
          >
            <SourcePage number={i + 1} />
            <Body>{a.items.find((n) => n.id === id)?.label}</Body>
          </View>
        ))}
      </View>
      <QalmaOrder {...props} />
    </View>
  );
}
export function QalmaStoryStrip(props: VisualProps) {
  const [scene, setScene] = useState(0),
    a = props.activity;
  if (!("correctOrder" in a)) return null;
  const order = props.response.order ?? [],
    id = order[Math.min(scene, order.length - 1)];
  return (
    <View>
      <Kicker>
        PART {scene + 1} OF {order.length}
      </Kicker>
      <Entrance identity={id}>
        <View style={styles.hero}>
          <SourcePage number={scene + 1} />
          <Body>{a.items.find((i) => i.id === id)?.label}</Body>
        </View>
      </Entrance>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        <Button
          secondary
          compact
          label="Previous part"
          disabled={scene === 0}
          onPress={() => setScene((n) => n - 1)}
        />
        <Button
          secondary
          compact
          label="Next part"
          disabled={scene >= order.length - 1}
          onPress={() => setScene((n) => n + 1)}
        />
      </View>
      <QalmaOrder {...props} />
    </View>
  );
}
export function QalmaConceptMap(props: VisualProps) {
  const a = props.activity;
  if (!("targets" in a)) return null;
  return (
    <View>
      <Kicker>CONCEPT CONNECTIONS</Kicker>
      {a.targets.map((t) => (
        <View key={t.id} style={styles.hero}>
          <Text accessibilityRole="header" style={styles.heading}>
            {t.label}
          </Text>
          {a.items
            .filter((i) => props.response.assignments?.[i.id] === t.id)
            .map((i) => (
              <Body key={i.id}>{i.label}</Body>
            ))}
        </View>
      ))}
      <QalmaCategorise {...props} />
    </View>
  );
}
export const QalmaLabelDiagram = QalmaConceptMap;
export const QalmaProcess = QalmaTimeline;
export function QalmaIllustratedChoice(props: VisualProps) {
  if (!("options" in props.activity)) return null;
  return (
    <View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
        {props.activity.options.map((o, i) => (
          <View key={o.id} style={{ width: 100, gap: 8 }}>
            <SourcePage number={i + 1} />
            <Text style={styles.note}>{o.label}</Text>
          </View>
        ))}
      </View>
      <QalmaChoice {...props} />
    </View>
  );
}
export const extendedVisualRenderers = {
  timeline: QalmaTimeline,
  storyStrip: QalmaStoryStrip,
  sourceChain: QalmaSourceChain,
  conceptMap: QalmaConceptMap,
  labelledDiagram: QalmaLabelDiagram,
  process: QalmaProcess,
  illustratedChoice: QalmaIllustratedChoice,
};
