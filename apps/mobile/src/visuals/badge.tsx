import { useState } from "react";
import { Text, View, Image } from "react-native";
import { getBadgeAsset } from "../../../../packages/visuals/registry";
import { assetSources } from "./sources";
/** Caller supplies an authoritative state; this component never awards achievements. */
export function QalmaBadge({ kind, label }: { kind: string; label: string }) {
  const a = getBadgeAsset(kind);
  const [failed, setFailed] = useState<string>();
  return (
    <View
      accessible
      accessibilityLabel={label}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginVertical: 8,
        flexWrap: "wrap",
      }}
    >
      {a && failed !== a.key ? (
        <Image
          accessible={false}
          onError={() => setFailed(a.key)}
          source={assetSources[a.key]()}
          resizeMode="contain"
          style={{ width: 38, height: 38 }}
        />
      ) : (
        <Text accessible={false} style={{ color: "#0F4D3C", fontSize: 22 }}>
          ✓
        </Text>
      )}
      <Text style={{ fontSize: 15, color: "#0F4D3C", flexShrink: 1 }}>
        {label}
      </Text>
    </View>
  );
}
