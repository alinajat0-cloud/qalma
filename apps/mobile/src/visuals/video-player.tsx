import { useEffect } from "react";
import { useVideoPlayer, VideoView } from "expo-video";
import { AppState, View } from "react-native";
import { assetSources } from "./sources";
import type { AssetEntry } from "../../../../packages/visuals/registry";
import { playbackDeadline } from "../../../../packages/visuals/playback";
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
    const deadline = setTimeout(done, playbackDeadline(asset.duration));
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
    // A local asset may fail before the effect subscribes to native events.
    if (player.status === "error") done();
    return () => {
      clearTimeout(deadline);
      end.remove();
      status.remove();
      app.remove();
    };
  }, [player, done, asset.duration]);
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
