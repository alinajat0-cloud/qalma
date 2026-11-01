import { useState } from "react";
import { router } from "expo-router";
import { getBrandAsset } from "../../../../packages/visuals/registry";
import { OneShotArt } from "../visuals/one-shot-art";
import { Screen, NativeBrand, Title, Body, Button } from "./ui";
export function Welcome() {
  const [account, setAccount] = useState(false);
  return (
    <Screen>
      <OneShotArt
        asset={getBrandAsset()}
        receipt="welcome-video"
        height={240}
        fallback={<NativeBrand />}
      />
      <Title>A little learning, every day.</Title>
      <Body>Learn Islam in a few minutes. Remember what you learn.</Body>
      <Button
        label="Begin your journey"
        onPress={() => router.replace("/onboarding")}
      />
      <Button
        secondary
        label="I already have an account"
        onPress={() => setAccount(true)}
      />
      {account && (
        <Body>
          This mobile beta keeps progress on this device. Account sign-in and
          cloud restore are not available yet. Existing local progress opens
          automatically.
        </Body>
      )}
    </Screen>
  );
}
