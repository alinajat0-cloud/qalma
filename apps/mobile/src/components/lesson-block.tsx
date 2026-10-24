import { WordMap, ManuscriptFocus } from "./learning-visuals";
import { useFeedback } from "./sensory";
import {
  revealRecall,
  type RecallPhase,
} from "../../../../packages/learning/lesson-flow";
import { SourceDetail } from "./source-detail";
import { TermBody } from "./context-sheet";
import { ContextualTutor } from "./contextual-tutor";
import { semanticTutorAvailable } from "../api";
import type { ContextualTutorRequest } from "../../../../packages/learning/tutor-contract";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import type { LessonBlock } from "../../../../packages/learning";
import { glossary } from "../../../../packages/learning/glossary";
import sources from "../../../../packages/learning/sources.json";
import { Title, Body, Kicker, Button, Immersive, styles } from "./ui";
export function LessonBlockView({
  block,
  onReady,
  tutorContext,
  recall,
}: {
  tutorContext?: Omit<ContextualTutorRequest, "action" | "learnerText">;
  recall?: {
    answer: string;
    setAnswer: (value: string) => void;
    phase: RecallPhase;
  };
  block: LessonBlock;
  onReady: () => void;
}) {
  const feedback = useFeedback();
  const Prose = tutorContext?.newToTerminology === false ? Body : TermBody;
  const [choice, setChoice] = useState<number | null>(null),
    [localAnswer, setLocalAnswer] = useState(""),
    [localPhase, setPhase] = useState<RecallPhase>("attempt"),
    [sourceId, setSourceId] = useState<string | null>(null);
  const answer = recall?.answer ?? localAnswer;
  const setAnswer = recall?.setAnswer ?? setLocalAnswer;
  const phase = recall?.phase ?? localPhase;
  if (block.type === "openingQuestion")
    return (
      <>
        <Immersive eyebrow="START WITH ONE QUESTION" title={block.title} />
        <Prose>{block.body}</Prose>
      </>
    );
  if (block.type === "keyTerm") {
    const t = glossary.find((t) => t.id === block.conceptId);
    return t ? <WordMap term={t} /> : <Body>This concept is unavailable.</Body>;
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
              if (i === correct && choice === null) feedback("correct");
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
        <Title>
          {phase === "attempt" ? block.title : "Compare with the idea"}
        </Title>
        {phase === "attempt" && (
          <Body>
            Bring the idea back in your own words. The reference stays hidden
            until you’re ready.
          </Body>
        )}
        {phase === "attempt" ? (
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
        ) : (
          <View>
            <Kicker>YOUR WORDS</Kicker>
            <Body>{answer}</Body>
          </View>
        )}
        {semanticTutorAvailable && tutorContext && (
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
        {phase === "attempt" ? (
          !recall && (
            <Button
              label="I’m ready to compare"
              disabled={!answer.trim()}
              onPress={() => {
                setPhase(revealRecall(answer));
              }}
            />
          )
        ) : (
          <View style={styles.hero}>
            <Kicker>A REFERENCE TO COMPARE WITH</Kicker>
            <Body>{block.reference}</Body>
            <Body>What did you capture? What would you add?</Body>
            {!recall && (
              <Button
                label={
                  phase === "checked" ? "Compared ✓" : "I’ve compared my answer"
                }
                onPress={() => {
                  setPhase("checked");
                  onReady();
                }}
              />
            )}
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
            <View key={n} style={{ alignItems: "center" }}>
              <Kicker>0{i + 1}</Kicker>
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
            <Text style={[styles.heading, { color: "#0F4D3C" }]}>
              {item.label}
            </Text>
            <Kicker>STEP {i + 1}</Kicker>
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
              label={source.title}
              secondary
              onPress={() => setSourceId(id)}
            />
          ) : (
            <Text key={id} style={styles.note}>
              Source reference: {id}
            </Text>
          );
        })}

        {sourceId && (
          <SourceDetail
            id={sourceId}
            context={block.body}
            close={() => setSourceId(null)}
          />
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
  if (block.type === "image" && block.assetKey === "met-756811")
    return <ManuscriptFocus />;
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
