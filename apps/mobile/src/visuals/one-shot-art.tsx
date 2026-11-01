import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Platform } from "react-native";
import { requireOptionalNativeModule } from "expo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AssetEntry } from "../../../../packages/visuals/registry";
import { useReducedMotion } from "../components/motion";
/** Visual receipts are device-local and separate from learning/progression. */
export function OneShotArt({
  asset,
  receipt,
  fallback,
  height = 180,
}: {
  asset: AssetEntry | null;
  receipt: string;
  fallback: React.ReactNode;
  height?: number;
}) {
  const reduced = useReducedMotion(),
    [playingReceipt, setPlayingReceipt] = useState<string>();
  const done = useCallback(() => setPlayingReceipt(undefined), []);
  const supported =
    Platform.OS === "web" || !!requireOptionalNativeModule("ExpoVideo");
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      if (!asset || reduced || !supported) return;
      const key = `qalma.visual.v1.${receipt}`;
      void AsyncStorage.getItem(key)
        .then(async (seen) => {
          if (seen || !alive) return;
          await AsyncStorage.setItem(key, "seen");
          if (alive) setPlayingReceipt(receipt);
        })
        .catch(() => {});
      return () => {
        alive = false;
        done();
      };
    }, [asset, receipt, reduced, supported, done]),
  );
  if (playingReceipt !== receipt || !asset || reduced || !supported)
    return <>{fallback}</>;
  const Video = require("./video-player")
    .ApprovedVideo as typeof import("./video-player").ApprovedVideo;
  return <Video asset={asset} done={done} height={height} />;
}
