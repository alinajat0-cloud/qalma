import { TermBody } from "./context-sheet";
import { ContextualTutor } from "./contextual-tutor";
import { tutorEnabled } from "../api";
import type { ContextualTutorRequest } from "../../../../packages/learning/tutor-contract";
import { useState } from "react";
import { Linking, Text, TextInput, View } from "react-native";
import type { LessonBlock } from "../../../../packages/learning";
import { glossary } from "../../../../packages/learning/glossary";
import sources from "../../../../packages/learning/sources.json";
import { Title, Body, Kicker, Button, Immersive, styles } from "./ui";
export function LessonBlockView({
  block,
  onReady,
  tutorContext,
}: {
  tutorContext?: Omit<ContextualTutorRequest, "action" | "learnerText">;
  block: LessonBlock;
  onReady: () => void;
}) {
  const Prose = tutorContext?.newToTerminology === false ? Body : TermBody;
  const [choice, setChoice] = useState<number | null>(null),
    [answer, setAnswer] = useState(""),
    [revealed, setRevealed] = useState(false),
    [linkError, setLinkError] = useState("");
  if (block.type === "openingQuestion")
    return (
      <>
        <Immersive eyebrow="START WITH ONE QUESTION" title={block.title} />
        <Prose>{block.body}</Prose>
      </>
    );
  if (block.type === "keyTerm") {
    const t = glossary.find((t) => t.id === block.conceptId);
    return t ? (
      <>
        <Kicker>A WORD TO KEEP</Kicker>
        <Text style={styles.arabic}>{t.arabic}</Text>
        <Title>{t.title}</Title>
        <Body>{t.meaning}</Body>
      </>
    ) : (
      <Body>This concept is unavailable.</Body>
    );
  }
  if (block.type === "multipleChoice" || block.type === "trueFalse") {
    const opts = block.type === "trueFalse" ? ["True", "False"] : block.options;
    const correct =
      block.type === "trueFalse" ? (block.correct ? 0 : 1) : block.correct;
    return (
      <>
        <Kicker>CHECK THE IDEA</Kicker>
        <Title>{block.title}</Title>
        {opts.map((o, i) => (
          <Button
            key={o}
            label={`${choice === i ? "Selected: " : ""}${o}`}
            secondary={choice !== i}
            onPress={() => {
              setChoice(i);
              onReady();
            }}
          />
        ))}
        {choice !== null && (
          <View accessibilityLiveRegion="polite" style={styles.hero}>
            <Text style={styles.heading}>
              {choice === correct
                ? "That’s the distinction."
                : "Take another look."}
            </Text>
            <Body>{block.explanation}</Body>
          </View>
        )}
      </>
    );
  }
  if (block.type === "shortRecall")
    return (
      <>
        <Kicker>BRING IT BACK TO MIND</Kicker>
        <Title>{block.title}</Title>
        <Body>Try your own words before looking back.</Body>
        <TextInput
          accessibilityLabel="Your recall answer"
          style={styles.input}
          value={answer}
          onChangeText={setAnswer}
          multiline
          maxLength={1200}
          placeholder="What do you remember?"
          placeholderTextColor="#C9A96B"
        />
        {tutorEnabled && tutorContext && (
          <>
            <Body>
              Optional: your answer will be sent to Qalma and, when available,
              its AI provider. Qalma does not save it.
            </Body>
            <ContextualTutor
              key={answer}
              request={{
                ...tutorContext,
                action: "evaluateRecall",
                learnerText: answer,
              }}
            />
          </>
        )}
        {!revealed ? (
          <Button
            label="Compare with the explanation"
            disabled={!answer.trim()}
            onPress={() => {
              setRevealed(true);
              onReady();
            }}
          />
        ) : (
          <View style={styles.hero}>
            <Kicker>A REFERENCE TO COMPARE WITH</Kicker>
            <Body>{block.reference}</Body>
            <Body>What did you capture? What would you add?</Body>
          </View>
        )}
      </>
    );
  if (block.type === "comparison")
    return (
      <>
        <Kicker>NOTICE THE DIFFERENCE</Kicker>
        <Title>{block.title}</Title>
        {block.items.map((item, i) => (
          <View
            key={item.label}
            style={[
              styles.row,
              {
                borderLeftWidth: 3,
                borderLeftColor: i % 2 ? "#C9A96B" : "#0F4D3C",
                paddingLeft: 16,
              },
            ]}
          >
            <Text style={styles.heading}>{item.label}</Text>
            <Prose>{item.detail}</Prose>
          </View>
        ))}
      </>
    );
  if (block.type === "relationship")
    return (
      <>
        <Title>{block.title}</Title>
        <View style={styles.hero}>
          {block.nodes.map((n, i) => (
            <View key={n}>
              <Text style={[styles.heading, { textAlign: "center" }]}>{n}</Text>
              {i < block.nodes.length - 1 && (
                <Text style={[styles.note, { textAlign: "center" }]}>↓</Text>
              )}
            </View>
          ))}
        </View>
        <Prose>{block.body}</Prose>
      </>
    );
  if (block.type === "timeline")
    return (
      <>
        <Title>{block.title}</Title>
        {block.items.map((item, i) => (
          <View
            key={item.label}
            style={[
              styles.row,
              {
                borderLeftWidth: 2,
                borderLeftColor: "#C9A96B",
                paddingLeft: 22,
              },
            ]}
          >
            <Kicker>
              {i + 1} · {item.label}
            </Kicker>
            <Prose>{item.detail}</Prose>
          </View>
        ))}
        <Text style={styles.note}>{block.qualification}</Text>
      </>
    );
  if (block.type === "sourceContext")
    return (
      <>
        <Kicker>SOURCE CONTEXT</Kicker>
        <View
          style={{
            borderLeftWidth: 3,
            borderLeftColor: "#C9A96B",
            paddingLeft: 16,
          }}
        >
          <Title>{block.title}</Title>
          <Prose>{block.body}</Prose>
        </View>
        {block.sourceIds.map((id) => {
          const source = sources.find((s) => s.id === id);
          return source ? (
            <Button
              key={id}
              label={`${source.title} ↗`}
              secondary
              onPress={() => {
                void Linking.openURL(source.url).catch(() =>
                  setLinkError(
                    "This source could not be opened. Check your connection and try again.",
                  ),
                );
              }}
            />
          ) : (
            <Text key={id} style={styles.note}>
              Source reference: {id}
            </Text>
          );
        })}
        <Text style={styles.note}>
          Introductory editorial content · specialist review pending
        </Text>
        {linkError && (
          <Text accessibilityRole="alert" style={styles.note}>
            {linkError}
          </Text>
        )}
      </>
    );
  if (block.type === "summary")
    return (
      <>
        <Kicker>TAKE THESE IDEAS WITH YOU</Kicker>
        <Title>{block.title}</Title>
        {block.ideas.map((idea, i) => (
          <View key={idea} style={styles.row}>
            <Kicker>0{i + 1}</Kicker>
            <Body>{idea}</Body>
          </View>
        ))}
      </>
    );
  if (block.type === "image")
    return (
      <>
        <Title>{block.title}</Title>
        <View style={styles.hero}>
          <Body>Visual reserved for a reviewed image</Body>
          <Text style={styles.note}>No historical depiction is shown.</Text>
        </View>
        <Body>{block.caption}</Body>
        <Text style={styles.note}>{block.credit}</Text>
      </>
    );
  return (
    <>
      <Kicker>
        {block.type === "application"
          ? "TRY IT IN EVERYDAY LIFE"
          : block.type === "reflection"
            ? "MAKE A CONNECTION"
            : "ONE IDEA AT A TIME"}
      </Kicker>
      <Title>{block.title}</Title>
      <Prose>{block.body}</Prose>
      {tutorEnabled && tutorContext && block.type === "explanation" && (
        <>
          <ContextualTutor
            request={{ ...tutorContext, action: "explainDifferently" }}
          />
          <ContextualTutor
            request={{ ...tutorContext, action: "giveExample" }}
          />
        </>
      )}
      {(block.type === "reflection" || block.type === "application") && (
        <TextInput
          accessibilityLabel="Your private reflection"
          multiline
          maxLength={1200}
          value={answer}
          onChangeText={setAnswer}
          style={styles.input}
          placeholder="An example, or a question…"
          placeholderTextColor="#C9A96B"
        />
      )}
    </>
  );
}
