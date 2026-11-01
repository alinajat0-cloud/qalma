import { QalmaArt } from "../visuals/art";
import { getPathwayAsset } from "../../../../packages/visuals/registry";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import type { PathStage, PathNode } from "../../../../packages/learning/path";
import { Entrance } from "./motion";
import { useFeedback } from "./sensory";
import { type } from "./type";
import { colors, styles } from "./ui";
export function PathMap({ stages }: { stages: PathStage[] }) {
  return (
    <View>
      {stages.map((s, i) => (
        <View key={s.id} style={{ marginTop: 24 }}>
          <Text style={[type.metadata, { color: colors.emerald }]}>
            CHAPTER {i + 1} ·{" "}
            {s.complete ? "COMPLETE" : `${s.done} / ${s.total} LESSONS`}
          </Text>
          <QalmaArt
            asset={getPathwayAsset(
              s.complete ? "stage-milestone" : "stage-gateway",
            )}
            label={s.complete ? "Stage complete" : "Stage entrance"}
            height={90}
            decorative
          />
          <Text
            accessibilityRole="header"
            style={[
              type.journey,
              { color: colors.charcoal, marginVertical: 14 },
            ]}
          >
            {s.title}
          </Text>
          <View style={{ alignSelf: "flex-end", width: 110 }}>
            <QalmaArt
              asset={getPathwayAsset(
                [
                  "garden-rest-bench",
                  "date-palm",
                  "manuscript-stand",
                  "small-library-doorway",
                ][[...s.id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 4],
              )}
              label=""
              height={90}
              decorative
            />
          </View>
          {s.nodes.map((node, index) => (
            <PathStop
              key={node.id}
              node={node}
              index={index}
              last={index === s.nodes.length - 1}
            />
          ))}
        </View>
      ))}
    </View>
  );
}
function PathStop({
  node,
  index,
  last,
}: {
  node: PathNode;
  index: number;
  last: boolean;
}) {
  const feedback = useFeedback();
  const { fontScale } = useWindowDimensions();
  const stacked = fontScale > 1.5;
  const active = node.state === "current",
    complete = node.state === "completed",
    review = node.state === "review";
  const interactive =
    (node.kind === "lesson" && node.state !== "locked") || review;

  return (
    <Entrance identity={node.state}>
      <View
        style={{
          minHeight: 126,
          paddingLeft: !stacked && index % 2 ? 40 : 0,
          paddingRight: stacked || index % 2 ? 0 : 30,
          flexDirection: stacked ? "column" : "row",
          gap: 18,
          alignItems: "flex-start",
        }}
      >
        <View style={{ width: 78, alignItems: "center" }}>
          {!last && !stacked && (
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={{
                position: "absolute",
                top: 68,
                bottom: -60,
                width: 3,
                backgroundColor: complete ? "#C9A96B" : "#0F4D3C20",
              }}
            />
          )}
          <Pressable
            disabled={!interactive}
            accessibilityRole={interactive ? "button" : "text"}
            accessibilityLabel={`${node.title}. ${node.state === "review" ? "Review due" : node.state}.`}
            accessibilityHint={
              node.state === "locked"
                ? "Continue earlier lessons to reach this point."
                : undefined
            }
            accessibilityState={{ disabled: !interactive }}
            onPress={() => {
              feedback("start");
              if (node.lessonId) router.push(`/lesson/${node.lessonId}`);
              else if (node.conceptId)
                router.push({
                  pathname: "/review",
                  params: { concept: node.conceptId },
                });
            }}
            style={({ pressed }) => ({
              width: 76,
              height: 76,
              borderRadius: node.kind === "milestone" ? 22 : 38,
              backgroundColor: "transparent",
              borderWidth: active ? 3 : 1,
              borderColor: active ? colors.gold : "#0F4D3C28",
              borderBottomWidth: pressed ? 2 : 7,
              transform: [{ translateY: pressed ? 4 : 0 }],
              alignItems: "center",
              justifyContent: "center",
              shadowColor: colors.charcoal,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: interactive ? 0.12 : 0,
              shadowRadius: 6,
              elevation: interactive ? 3 : 0,
            })}
          >
            <QalmaArt
              asset={getPathwayAsset(
                node.kind === "milestone"
                  ? "stage-milestone"
                  : complete
                    ? "completed-lesson-marker"
                    : review
                      ? "review-checkpoint"
                      : node.state === "locked"
                        ? "locked-future-marker"
                        : "current-lesson-landmark",
              )}
              label=""
              height={70}
              decorative
            />
          </Pressable>
        </View>
        <View
          style={{
            flex: stacked ? undefined : 1,
            width: stacked ? "100%" : undefined,
            paddingTop: 6,
            paddingBottom: 26,
          }}
        >
          <Text style={[type.metadata, { color: colors.emerald }]}>
            {active
              ? "YOU ARE HERE"
              : review
                ? "READY TO REMEMBER"
                : node.kind === "milestone"
                  ? "MILESTONE"
                  : node.state === "locked"
                    ? "AHEAD"
                    : complete
                      ? "LEARNED"
                      : "READY"}
          </Text>
          <Text
            style={[
              type.concept,
              {
                color: node.state === "locked" ? "#56574F" : colors.charcoal,
                marginVertical: 7,
              },
            ]}
          >
            {node.title}
          </Text>
          {active && (
            <Text style={styles.note}>
              Your next small step · tap to continue
            </Text>
          )}
          {node.kind === "review" && node.state === "locked" && (
            <Text style={styles.note}>Returns when your review is due</Text>
          )}
        </View>
      </View>
    </Entrance>
  );
}
