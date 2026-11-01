import { SequenceDragHandle } from "./drag-handle";
import { useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import type { LessonInteraction } from "../../../../../packages/learning/interactions/schema";
import type { Response } from "../../../../../packages/learning/interactions/engine";
import {
  moveVisualItem,
  selectVisualOption,
  visualFamilyByType,
} from "../../../../../packages/visuals/learning";
import { Body, Button, Kicker, styles, colors } from "../ui";
import { Entrance } from "../motion";
export type VisualProps = {
  activity: LessonInteraction;
  response: Response;
  locked: boolean;
  update: (patch: Partial<Response>) => void;
};
const panel = {
  padding: 18,
  borderRadius: 22,
  backgroundColor: "#0F4D3C0C",
  marginVertical: 8,
};
export function QalmaChoice({
  activity: a,
  response,
  locked,
  update,
}: VisualProps) {
  if (!("options" in a)) return null;
  return (
    <View>
      {a.options.map((o, i) => (
        <View key={o.id} style={panel}>
          <Kicker>OPTION {i + 1}</Kicker>
          <Button
            label={o.label}
            selected={response.selected?.includes(o.id)}
            secondary={!response.selected?.includes(o.id)}
            disabled={locked}
            onPress={() => update(selectVisualOption(a.type, response, o.id))}
          />
        </View>
      ))}
    </View>
  );
}
export function QalmaCompare(props: VisualProps) {
  const { width, fontScale } = useWindowDimensions(),
    { activity: a, response, locked, update } = props;
  if (!("options" in a)) return null;
  return (
    <View
      style={{
        flexDirection: width > 650 && fontScale <= 1.3 ? "row" : "column",
        gap: 12,
      }}
    >
      {a.options.map((o, i) => (
        <View
          key={o.id}
          style={[
            panel,
            { flex: width > 650 && fontScale <= 1.3 ? 1 : undefined },
          ]}
        >
          <Kicker>CONSIDER {i + 1}</Kicker>
          <Body>{o.label}</Body>
          <Button
            label={
              response.selected?.includes(o.id)
                ? "Selected"
                : "Choose this explanation"
            }
            accessibilityLabel={`Choose: ${o.label}`}
            selected={response.selected?.includes(o.id)}
            secondary={!response.selected?.includes(o.id)}
            disabled={locked}
            onPress={() => update(selectVisualOption(a.type, response, o.id))}
          />
        </View>
      ))}
    </View>
  );
}
export function QalmaMatch({
  activity: a,
  response,
  locked,
  update,
}: VisualProps) {
  const [selected, setSelected] = useState<string>();
  if (!("targets" in a)) return null;
  return (
    <View>
      <Body>
        Select an idea, then choose its connection. Check your connections when
        you are ready.
      </Body>
      {a.items.map((item) => (
        <View key={item.id} style={panel}>
          <Button
            label={item.label}
            selected={selected === item.id}
            secondary={selected !== item.id}
            disabled={locked}
            onPress={() => setSelected(item.id)}
          />
          {response.assignments?.[item.id] && (
            <Text style={styles.note}>
              Connected to:{" "}
              {
                a.targets.find((t) => t.id === response.assignments?.[item.id])
                  ?.label
              }
            </Text>
          )}
          {selected === item.id && (
            <Entrance identity={selected}>
              <Kicker>CONNECT WITH</Kicker>
              {a.targets.map((t) => (
                <Button
                  key={t.id}
                  label={t.label}
                  accessibilityLabel={`${item.label}: connect to ${t.label}`}
                  secondary={response.assignments?.[item.id] !== t.id}
                  selected={response.assignments?.[item.id] === t.id}
                  disabled={locked}
                  onPress={() => {
                    update({
                      assignments: { ...response.assignments, [item.id]: t.id },
                    });
                    setSelected(undefined);
                  }}
                />
              ))}
            </Entrance>
          )}
        </View>
      ))}
    </View>
  );
}
export function QalmaCategorise({
  activity: a,
  response,
  locked,
  update,
}: VisualProps) {
  if (!("targets" in a)) return null;
  return (
    <View>
      {a.items.map((item) => (
        <View key={item.id} style={panel}>
          <Text accessibilityRole="header" style={styles.heading}>
            {item.label}
          </Text>
          {a.targets.map((t) => (
            <Button
              key={t.id}
              label={t.label}
              accessibilityLabel={`${item.label}: ${t.label}`}
              selected={response.assignments?.[item.id] === t.id}
              secondary={response.assignments?.[item.id] !== t.id}
              disabled={locked}
              onPress={() =>
                update({
                  assignments: { ...response.assignments, [item.id]: t.id },
                })
              }
            />
          ))}
        </View>
      ))}
    </View>
  );
}
export function QalmaRelationship(props: VisualProps) {
  const a = props.activity;
  return (
    <View>
      <Kicker>IDEAS & CONNECTIONS</Kicker>
      <Body>Connect each idea using the choices below.</Body>
      {"targets" in a &&
        a.items.slice(0, 6).map((item) => (
          <Entrance
            key={item.id}
            identity={props.response.assignments?.[item.id]}
          >
            <View
              style={{
                ...panel,
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
              }}
            >
              <Text style={{ ...styles.note, flex: 1 }}>{item.label}</Text>
              <Text accessibilityLabel="connects to">→</Text>
              <Text style={{ ...styles.note, flex: 1 }}>
                {a.targets.find(
                  (t) => t.id === props.response.assignments?.[item.id],
                )?.label ?? "Choose a connection"}
              </Text>
            </View>
          </Entrance>
        ))}
      <QalmaMatch {...props} />
    </View>
  );
}
export function QalmaMapVisual(props: VisualProps) {
  // Current activity metadata supplies labels/relative points, not verified geographic geometry.
  // Do not fabricate country borders or treat unqualified points as a factual map.
  return (
    <View>
      <Kicker>PLACE RELATIONSHIPS</Kicker>
      <QalmaCategorise {...props} />
    </View>
  );
}
export function QalmaOrder({
  activity: a,
  response,
  locked,
  update,
}: VisualProps) {
  if (!("correctOrder" in a)) return null;
  const order = response.order ?? [];
  return (
    <View>
      <Body>
        Build the sequence. Move each piece earlier or later; given pieces stay
        in place.
      </Body>
      {order.map((id, i) => {
        const item = a.items.find((x) => x.id === id);
        if (!item) return null;
        const fixed = a.fixedIds.includes(id);
        return (
          <View key={id}>
            {i > 0 && (
              <View
                accessible={false}
                style={{
                  height: 24,
                  width: 2,
                  backgroundColor: colors.gold,
                  marginLeft: 24,
                }}
              />
            )}
            <View style={panel}>
              <Kicker>
                {i + 1} / {order.length}
                {fixed ? " · GIVEN" : ""}
              </Kicker>
              <Text accessibilityRole="header" style={styles.heading}>
                {item.label}
              </Text>
              {!fixed && (
                <SequenceDragHandle
                  label={item.label}
                  disabled={locked}
                  move={(delta) =>
                    update({
                      order: moveVisualItem(order, a.fixedIds, id, delta),
                    })
                  }
                />
              )}
              {!fixed && (
                <View
                  style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                >
                  {([-1, 1] as const).map((delta) => (
                    <Button
                      key={delta}
                      compact
                      secondary
                      label={delta < 0 ? "Move earlier" : "Move later"}
                      accessibilityLabel={`Move ${item.label} ${delta < 0 ? "earlier" : "later"}`}
                      disabled={
                        locked ||
                        moveVisualItem(order, a.fixedIds, id, delta).every(
                          (v, index) => v === order[index],
                        )
                      }
                      onPress={() =>
                        update({
                          order: moveVisualItem(order, a.fixedIds, id, delta),
                        })
                      }
                    />
                  ))}
                </View>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}
export function QalmaSourceChain(props: VisualProps) {
  // The lesson's context panel owns source access, including retrieval gating.
  return (
    <View>
      <Kicker>FOLLOW THE TRANSMISSION</Kicker>
      <QalmaOrder {...props} />
    </View>
  );
}
export function QalmaSequence(props: VisualProps) {
  return (
    <View>
      <Kicker>BUILD THE SEQUENCE</Kicker>
      <QalmaOrder {...props} />
    </View>
  );
}
export function QalmaReveal({
  activity: a,
  response,
  locked,
  update,
}: VisualProps) {
  if (a.type !== "reveal") return null;
  return (
    <View>
      {a.items.map((item) => (
        <View key={item.id} style={panel}>
          <Button
            label={item.label}
            accessibilityLabel={`Explore ${item.label}`}
            secondary
            disabled={locked}
            onPress={() =>
              update({
                revealed: [...new Set([...(response.revealed ?? []), item.id])],
              })
            }
          />
          {response.revealed?.includes(item.id) && (
            <Entrance identity={item.id}>
              <Body>{item.explanation}</Body>
            </Entrance>
          )}
        </View>
      ))}
    </View>
  );
}
export const qalmaVisualRenderers = {
  choice: QalmaChoice,
  compare: QalmaCompare,
  match: QalmaMatch,
  categorise: QalmaCategorise,
  diagram: QalmaCategorise,
  source: QalmaMatch,
  relationship: QalmaRelationship,
  map: QalmaMapVisual,
  order: QalmaOrder,
  sequence: QalmaSequence,
  sourceChain: QalmaSourceChain,
  reveal: QalmaReveal,
  recall: () => null,
};
export function VisualActivity(props: VisualProps) {
  const Renderer =
    qalmaVisualRenderers[visualFamilyByType[props.activity.type]];
  return <Renderer {...props} />;
}
