import { useEffect } from "react";
import { useVideoPlayer, VideoView } from "expo-video";
import { AppState, View } from "react-native";
import { assetSources } from "./sources";
import type { AssetEntry } from "../../../../packages/visuals/registry";
/** Only mounted by OneShotArt after motion and persistence checks. Never loops. */
export function ApprovedVideo({
  asset,
  done,
  height,
}: {
  asset: AssetEntry;
  done: () => void;
  height: number;
}) {
  const player = useVideoPlayer(assetSources[asset.key](), (p) => {
    p.loop = false;
    p.muted = true;
    p.play();
  });
  useEffect(() => {
    const end = player.addListener("playToEnd", done);
    const status = player.addListener("statusChange", (s) => {
      if (s.status === "error") done();
    });
    const app = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        player.pause();
        done();
      }
    });
    return () => {
      end.remove();
      status.remove();
      app.remove();
    };
  }, [player, done]);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <VideoView
        player={player}
        nativeControls={false}
        contentFit="contain"
        style={{ width: "100%", height }}
      />
    </View>
  );
}
