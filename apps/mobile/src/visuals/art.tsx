import { NativeFallback } from "./native-fallback";
import { useState } from "react";
import { Image, View } from "react-native";
import type { AssetEntry } from "../../../../packages/visuals/registry";
import { assetSources } from "./sources";
/** Contain preserves every source pixel and transparent edge. No runtime colour/crop transforms. */
export function QalmaArt({
  asset,
  label,
  height = 190,
  decorative = false,
}: {
  asset: AssetEntry | null;
  label: string;
  height?: number;
  decorative?: boolean;
}) {
  const [failedKey, setFailedKey] = useState<string>();
  const source =
    asset && asset.format !== "mp4" ? assetSources[asset.key]?.() : undefined;
  return (
    <View
      style={{
        height: source && failedKey !== asset?.key ? height : undefined,
        minHeight: height,
        width: "100%",
        justifyContent: "center",
        marginVertical: decorative ? 0 : 12,
      }}
      accessible={false}
      accessibilityElementsHidden={decorative}
      importantForAccessibility={decorative ? "no-hide-descendants" : "auto"}
    >
      {source && failedKey !== asset?.key ? (
        <Image
          key={asset!.key}
          source={source}
          resizeMode="contain"
          accessibilityLabel={decorative ? undefined : label}
          accessible={!decorative}
          style={{ width: "100%", height: "100%" }}
          onError={() => setFailedKey(asset!.key)}
        />
      ) : (
        <NativeFallback
          kind={
            label.toLowerCase().includes("stage entrance")
              ? "gateway"
              : "context"
          }
          label={decorative ? "" : label}
        />
      )}
    </View>
  );
}
