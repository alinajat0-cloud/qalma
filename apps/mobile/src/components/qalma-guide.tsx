import { QalmaArt } from "../visuals/art";
import { getTutorAsset } from "../../../../packages/visuals/registry";
import { useEffect, useRef, useState } from "react";
import { Text, TextInput, View } from "react-native";
import {
  guideLabels,
  type GuideAction,
  type GuideContext,
  type GuideResponse,
} from "../../../../packages/learning/guide/contract";
import {
  getTutorActions,
  runTutorRequest,
} from "../../../../packages/learning/guide/service";
import { Button, Body, Kicker, styles } from "./ui";
/** Mounted only while the contextual sheet is open. No profile, progress or transcript writes. */
export function QalmaGuide({
  context,
  showSources,
}: {
  context: GuideContext;
  showSources: () => void;
}) {
  const [result, setResult] = useState<GuideResponse | null>(null);
  const [text, setText] = useState("");
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [turns, setTurns] = useState(0);
  const [hint, setHint] = useState(0);
  const [exited, setExited] = useState(false);
  const [depth, setDepth] = useState(context.depth);
  const [more, setMore] = useState(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const current = {
    ...context,
    hintLevel: hint,
    retrieval: exited ? ("exited" as const) : context.retrieval,
  };
  const actions = getTutorActions(current);
  const run = async (action: GuideAction) => {
    if (busy || turns >= 6) return;
    if (action === "check_understanding" && !checking) {
      setChecking(true);
      setResult(null);
      return;
    }
    setBusy(true);
    setFailed(false);
    try {
      const next = await runTutorRequest({
        context: current,
        action,
        learnerText: action === "check_understanding" ? text : "",
        responseDepth: depth,
      });
      if (alive.current) {
        setResult(next);
        setTurns((n) => n + 1);
        if (next.status === "hint") setHint((n) => Math.min(2, n + 1));
        setText("");
        setChecking(false);
      }
    } catch {
      if (alive.current) {
        setResult(null);
        setFailed(true);
      }
    } finally {
      if (alive.current) setBusy(false);
    }
  };
  return (
    <View>
      <QalmaArt
        asset={getTutorAsset(
          busy ? "tutor-thinking" : (result?.visualKey ?? "tutor-core"),
        )}
        label="Qalma Guide: lamp, book and pen"
        height={100}
        decorative
      />
      <Kicker>AUTHORED LEARNING HELP · ON THIS DEVICE</Kicker>
      <Body>
        Work with this lesson’s wording. This is a local comparison aid, not a
        live AI scholar. Nothing you write here is saved or sent.
      </Body>
      {failed && (
        <Body>
          Guide isn’t available right now. Your lesson is unaffected. Close this
          panel to continue.
        </Body>
      )}
      {checking && (
        <>
          <TextInput
            accessibilityLabel="Your explanation for Qalma Guide"
            style={styles.input}
            multiline
            maxLength={1200}
            value={text}
            onChangeText={setText}
            placeholder="Here is how I understand this idea…"
            placeholderTextColor="#0F4D3C"
          />
          <Button
            label="Compare my explanation"
            disabled={busy || !text.trim()}
            onPress={() => void run("check_understanding")}
          />
        </>
      )}
      {busy && (
        <Text accessibilityLiveRegion="polite" style={styles.body}>
          Preparing lesson help…
        </Text>
      )}
      {result && (
        <View accessibilityLiveRegion="polite">
          <Body>{result.text}</Body>
          {result.feedback && (
            <>
              <Kicker>WHAT YOU UNDERSTOOD</Kicker>
              <Body>{result.feedback.understood}</Body>
              <Kicker>WHAT NEEDS REFINING</Kicker>
              <Body>{result.feedback.refining}</Body>
              <Kicker>A CLEARER VERSION</Kicker>
              <Body>{result.feedback.clearerVersion}</Body>
            </>
          )}
          {result.limitations.map((l) => (
            <Text key={l} style={styles.note}>
              {l}
            </Text>
          ))}
        </View>
      )}
      {current.retrieval === "before_attempt" && (
        <>
          <Body>
            Try a hint first. The explanation stays hidden while you recall.
          </Body>
          <Button
            label="Leave retrieval and show explanation"
            secondary
            onPress={() => {
              setExited(true);
              setResult(null);
            }}
          />
        </>
      )}
      {turns >= 6 ? (
        <Body>
          Take this idea back to your lesson. Close the Guide to finish this
          short session.
        </Body>
      ) : (
        <>
          {actions
            .filter(
              (action) =>
                more ||
                ["simplify", "check_understanding", "source_context"].includes(
                  action,
                ),
            )
            .map((action) => (
              <Button
                key={action}
                label={
                  current.retrieval === "before_attempt"
                    ? `Hint ${hint + 1}`
                    : guideLabels[action]
                }
                secondary
                compact
                disabled={busy}
                onPress={() => {
                  if (action === "source_context") {
                    showSources();
                    return;
                  }
                  void run(action);
                }}
              />
            ))}
          {current.retrieval !== "before_attempt" && (
            <Button
              label={more ? "Fewer options" : "More ways to explore"}
              secondary
              compact
              onPress={() => setMore(!more)}
            />
          )}
          {current.retrieval !== "before_attempt" && more && (
            <View>
              <Kicker>FOR THIS RESPONSE ONLY</Kicker>
              {(["foundation", "comfortable", "deeper"] as const).map(
                (value) => (
                  <Button
                    key={value}
                    label={
                      value === "foundation"
                        ? "Simpler"
                        : value === "comfortable"
                          ? "More structure"
                          : "Examine the limits"
                    }
                    compact
                    secondary={depth !== value}
                    disabled={busy}
                    onPress={() => setDepth(value)}
                  />
                ),
              )}
            </View>
          )}
        </>
      )}
    </View>
  );
}
