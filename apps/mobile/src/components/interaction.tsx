import { useState } from "react";
import { Keyboard, Text, TextInput, View } from "react-native";
import {
  interactionSchema,
  type LessonInteraction,
} from "../../../../packages/learning/interactions/schema";
import {
  answerKey,
  initialOrder as orderForActivity,
  evaluateInteraction,
  makeSignal,
  type InteractionSignal,
  type Response,
  type Understanding,
} from "../../../../packages/learning/interactions/engine";
import { Body, Button, Kicker, Title, styles } from "./ui";
import { useFeedback } from "./sensory";
/** All activities use ordinary labelled controls; no drag gesture is required. */
export function InteractionView({
  activity,
  retryLabel = "Try once more",
  lessonId,
  previous,
  onComplete,
  busy,
}: {
  retryLabel?: string;
  activity: LessonInteraction;
  lessonId: string;
  previous?: InteractionSignal;
  onComplete: (signal: InteractionSignal) => Promise<boolean>;
  busy: boolean;
}) {
  const valid = interactionSchema.safeParse(activity);
  return valid.success ? (
    <Activity
      key={`${activity.id}-${activity.depth}`}
      retryLabel={retryLabel}
      activity={valid.data}
      lessonId={lessonId}
      previous={previous}
      onComplete={onComplete}
      busy={busy}
    />
  ) : (
    <View accessibilityLiveRegion="polite">
      <Title>This activity needs an editorial check.</Title>
      <Body>
        Your progress is safe. Leave this lesson and try another; this activity
        has not been counted as completed.
      </Body>
    </View>
  );
}
function Activity({
  activity: a,
  retryLabel,
  lessonId,
  previous,
  onComplete,
  busy,
}: {
  retryLabel: string;
  activity: LessonInteraction;
  lessonId: string;
  previous?: InteractionSignal;
  onComplete: (s: InteractionSignal) => Promise<boolean>;
  busy: boolean;
}) {
  const feedback = useFeedback();
  const [started] = useState(Date.now);
  const initialOrder = orderForActivity(a);
  const [response, setResponse] = useState<Response>({ order: initialOrder });
  const [result, setResult] = useState<InteractionSignal | undefined>(previous);
  const [attempts, setAttempts] = useState(previous?.attempts ?? 0);
  const [compare, setCompare] = useState(false);
  const [saving, setSaving] = useState(false);
  const locked = busy || saving || Boolean(result);
  const update = (patch: Partial<Response>) =>
    setResponse((old) => ({ ...old, ...patch }));
  async function submit() {
    if (locked) return;
    const signal = makeSignal(a, lessonId, response, attempts + 1, started);
    if (!signal) return;
    Keyboard.dismiss();
    setSaving(true);
    const ok = await onComplete(signal);
    setSaving(false);
    if (ok) {
      setAttempts(signal.attempts);
      setResult(signal);
      if (signal.correct) feedback("correct");
    }
  }
  return (
    <View style={{ gap: 16 }}>
      <Kicker>
        {a.type === "shortRecall"
          ? a.required
            ? "PUT THE IDEAS TOGETHER"
            : "OPTIONAL · IN YOUR OWN WORDS"
          : "TRY THE IDEA"}
      </Kicker>
      <Title>{a.prompt}</Title>
      {"qualification" in a && a.qualification && (
        <Body>{a.qualification}</Body>
      )}
      {"options" in a &&
        a.options.map((o) => (
          <Button
            key={o.id}
            label={`${response.selected?.includes(o.id) ? "Selected: " : ""}${o.label}`}
            selected={response.selected?.includes(o.id)}
            secondary={!response.selected?.includes(o.id)}
            disabled={locked}
            onPress={() =>
              update({
                selected:
                  a.type === "multiChoice"
                    ? response.selected?.includes(o.id)
                      ? response.selected.filter((id) => id !== o.id)
                      : [...(response.selected ?? []), o.id]
                    : [o.id],
              })
            }
          />
        ))}
      {"targets" in a && (
        <>
          {a.type === "map" && a.points && (
            <View
              accessible
              accessibilityLabel={`Learning map. ${a.qualification ?? "Use the labelled controls below."}`}
              style={[styles.hero, { height: 180 }]}
            >
              {a.points.map((p) => (
                <Text
                  key={p.itemId}
                  style={{
                    position: "absolute",
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                  }}
                >
                  {a.items.find((i) => i.id === p.itemId)?.label}
                </Text>
              ))}
            </View>
          )}
          {a.items.map((item) => (
            <View key={item.id} style={styles.row}>
              <Text accessibilityRole="header" style={styles.heading}>
                {item.label}
              </Text>
              {a.targets.map((t) => (
                <Button
                  key={t.id}
                  label={`${response.assignments?.[item.id] === t.id ? "Selected: " : ""}${t.label}`}
                  accessibilityLabel={`${item.label}: ${t.label}${response.assignments?.[item.id] === t.id ? ", selected" : ""}`}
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
        </>
      )}
      {"correctOrder" in a && (
        <>
          <Body>Use Move earlier or Move later. No dragging is needed.</Body>
          {response.order?.map((id, i, order) => {
            const fixed = a.fixedIds.includes(id);
            const move = (delta: number) => {
              const next = [...order];
              let target = i + delta;
              while (a.fixedIds.includes(next[target])) target += delta;
              if (target < 0 || target >= order.length) return;
              [next[i], next[target]] = [next[target], next[i]];
              update({ order: next });
            };
            return (
              <View key={id} style={styles.row}>
                <Text style={styles.heading}>
                  {i + 1}. {a.items.find((x) => x.id === id)!.label}
                  {fixed ? " · Given" : ""}
                </Text>
                {!fixed && (
                  <>
                    <Button
                      label="Move earlier"
                      accessibilityLabel={`Move ${a.items.find((x) => x.id === id)!.label} earlier`}
                      compact
                      secondary
                      disabled={
                        locked ||
                        !order.slice(0, i).some((x) => !a.fixedIds.includes(x))
                      }
                      onPress={() => move(-1)}
                    />
                    <Button
                      label="Move later"
                      accessibilityLabel={`Move ${a.items.find((x) => x.id === id)!.label} later`}
                      compact
                      secondary
                      disabled={
                        locked ||
                        !order.slice(i + 1).some((x) => !a.fixedIds.includes(x))
                      }
                      onPress={() => move(1)}
                    />
                  </>
                )}
              </View>
            );
          })}
        </>
      )}
      {a.type === "reveal" &&
        a.items.map((item) => (
          <View key={item.id} style={styles.row}>
            <Button
              label={`${response.revealed?.includes(item.id) ? "Opened: " : "Explore: "}${item.label}`}
              secondary
              disabled={locked}
              onPress={() =>
                update({
                  revealed: [
                    ...new Set([...(response.revealed ?? []), item.id]),
                  ],
                })
              }
            />
            {response.revealed?.includes(item.id) && (
              <Body>{item.explanation}</Body>
            )}
          </View>
        ))}
      {a.type === "shortRecall" && !result && (
        <>
          <Body>
            A sentence is enough. Your wording does not need to match. Your
            answer stays in this session.
          </Body>
          <TextInput
            accessibilityLabel="Your short explanation"
            multiline
            maxLength={1200}
            style={styles.input}
            value={response.text ?? ""}
            editable={!compare && !locked}
            onChangeText={(text) => update({ text })}
          />
          {!compare ? (
            <Button
              label="Compare the ideas"
              disabled={locked || !response.text?.trim()}
              onPress={() => {
                Keyboard.dismiss();
                setCompare(true);
              }}
            />
          ) : (
            <>
              <Kicker>A REFERENCE, NOT A WORDING TEST</Kicker>
              <Body>{a.reference}</Body>
              <Body>How did your understanding compare?</Body>
              {(
                [
                  ["incorrect", "I misunderstood the idea"],
                  ["incomplete", "I have part of it"],
                  ["acceptable", "I captured the main idea"],
                  ["strong", "I explained the distinction and its limits"],
                ] as [Understanding, string][]
              ).map(([understanding, label]) => (
                <Button
                  key={understanding}
                  label={`${response.understanding === understanding ? "Selected: " : ""}${label}`}
                  selected={response.understanding === understanding}
                  secondary={response.understanding !== understanding}
                  disabled={locked}
                  onPress={() => update({ understanding })}
                />
              ))}
            </>
          )}
        </>
      )}
      {!result && (
        <Button
          label={
            saving
              ? "Saving…"
              : a.type === "reveal"
                ? "I explored these ideas"
                : a.type === "shortRecall"
                  ? "Save my check"
                  : "Check the idea"
          }
          disabled={locked || !evaluateInteraction(a, response).complete}
          onPress={() => {
            void submit();
          }}
        />
      )}
      {result && (
        <View accessibilityLiveRegion="polite" style={styles.hero}>
          <Text accessibilityRole="header" style={styles.heading}>
            {result.correct === false
              ? "A distinction to revisit"
              : result.correct === true
                ? "You made the connection"
                : a.type === "reveal"
                  ? "Ideas explored"
                  : "Reflection saved"}
          </Text>
          <Body>{a.feedback}</Body>
          {answerKey(a).map((line, i) => (
            <Body key={i}>{line}</Body>
          ))}
          {result.struggled && a.reviewEligible && (
            <Body>
              {a.essential && result.correct === false
                ? "Try once more to secure this key distinction."
                : "We’ll bring this idea back in Review. You can keep moving."}
            </Body>
          )}
          {a.type !== "shortRecall" && a.type !== "reveal" && (
            <Button
              label={retryLabel}
              secondary
              disabled={busy}
              onPress={() => {
                setResult(undefined);
                update({ selected: [], assignments: {}, order: initialOrder });
              }}
            />
          )}
        </View>
      )}
    </View>
  );
}
