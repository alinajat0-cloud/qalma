import { useState } from "react";
import { View } from "react-native";
import { requestTutor } from "../api";
import type {
  ContextualTutorRequest,
  ContextualTutorResponse,
} from "../../../../packages/learning/tutor-contract";
import { Body, Kicker, Button, styles } from "./ui";
export function ContextualTutor({
  request,
}: {
  request: ContextualTutorRequest;
}) {
  const [result, setResult] = useState<ContextualTutorResponse | null>(null);
  const [busy, setBusy] = useState(false),
    [failed, setFailed] = useState(false);
  const label = {
    evaluateRecall: "Check my explanation",
    identifyMisconception: "Check for a misunderstanding",
    explainDifferently: "Explain differently",
    giveExample: "Give me an example",
  }[request.action];
  return (
    <View>
      <Button
        compact
        secondary
        label={busy ? "Checking…" : label}
        disabled={
          busy ||
          (request.action === "evaluateRecall" && !request.learnerText?.trim())
        }
        onPress={() => {
          setBusy(true);
          setFailed(false);
          setResult(null);
          void requestTutor(request)
            .then(setResult)
            .catch(() => setFailed(true))
            .finally(() => setBusy(false));
        }}
      />
      {failed && (
        <Body>
          The Tutor is unavailable. Use the lesson’s reference for self-review.
        </Body>
      )}
      {result && (
        <View style={styles.hero}>
          {result.mode === "authored" && (
            <Kicker>FROM THE AUTHORED LESSON</Kicker>
          )}
          <Body>{result.text}</Body>
          {result.understood.length > 0 && (
            <>
              <Kicker>YOU UNDERSTOOD</Kicker>
              {result.understood.map((s) => (
                <Body key={s}>{s}</Body>
              ))}
            </>
          )}
          {result.toAdd.length > 0 && (
            <>
              <Kicker>ONE THING TO ADD</Kicker>
              <Body>{result.toAdd[0]}</Body>
            </>
          )}
          {result.corrections.length > 0 && (
            <>
              <Kicker>NEEDS CORRECTING</Kicker>
              {result.corrections.map((s) => (
                <Body key={s}>{s}</Body>
              ))}
            </>
          )}
          {request.action === "evaluateRecall" && (
            <>
              <Kicker>A STRONGER ANSWER</Kicker>
              <Body>{result.strongerAnswer}</Body>
            </>
          )}
          <Button
            compact
            secondary
            label="Try again"
            onPress={() => setResult(null)}
          />
        </View>
      )}
    </View>
  );
}
