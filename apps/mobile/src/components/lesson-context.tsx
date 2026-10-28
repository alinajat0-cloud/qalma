import { getPublishedTrust } from "../../../../packages/learning/governance/public";
import { sourceRole } from "../../../../packages/learning/source-roles";
import { resolveLesson } from "../../../../packages/learning";
import {
  authoredHelp,
  availableHelpActions,
  type HelpAction,
} from "../../../../packages/learning/help";
import { ContextualTutor } from "./contextual-tutor";
import { semanticTutorAvailable } from "../api";
import { SourceDetail } from "./source-detail";
import { trackLearningEvent } from "../../../../packages/learning/analytics";
import { lessonTrust } from "../../../../packages/learning/trust";
import { useState } from "react";
import { Text } from "react-native";
import sources from "../../../../packages/learning/sources.json";
import { ContextSheet } from "./context-sheet";
import { Button, styles } from "./ui";
/** Shows canonical metadata, never promotes metadata checks into scholarly review. */
export function LessonContext({
  id,
  sourceIds,
}: {
  id: string;
  sourceIds: string[];
}) {
  const [open, setOpen] = useState<"sources" | "help" | "disagreement" | null>(
    null,
  );
  const trust = lessonTrust(id);
  const published = getPublishedTrust(id);
  const [sourceId, setSourceId] = useState<string | null>(null);
  const actions = availableHelpActions(id, semanticTutorAvailable);
  const [action, setAction] = useState<HelpAction>(
    () => actions[0] ?? "Explain differently",
  );
  const selectedAction = actions.includes(action) ? action : actions[0];
  const explanation = selectedAction ? authoredHelp(id, selectedAction) : null;
  const fallbackLesson = resolveLesson(id, {
    contentDepth: "foundation",
    newToTerminology: true,
  });
  const fallbackBlock =
    fallbackLesson?.blocks.find((b) => b.type === "explanation") ??
    fallbackLesson?.blocks[0];
  return (
    <>
      <Text style={styles.note}>
        {published?.summary.label ?? "Lesson context"} ·{" "}
        {published?.summary.description ?? "Review status unavailable."}
      </Text>
      <Button
        label="Sources & context"
        secondary
        compact
        onPress={() => {
          trackLearningEvent({ name: "source_opened" });
          setOpen("sources");
        }}
      />
      {actions.length > 0 && (
        <Button
          label="Help with this idea"
          secondary
          compact
          onPress={() => setOpen("help")}
        />
      )}
      {open && (
        <ContextSheet
          title={
            open === "sources"
              ? "Sources & context"
              : open === "disagreement"
                ? "Understanding disagreement"
                : "Grounded in this lesson"
          }
          close={() => setOpen(null)}
        >
          {open === "sources" && (
            <Text style={styles.note}>
              {published?.summary.description ?? "Review status unavailable."}{" "}
              Source metadata checks are not a scholarly review of this lesson.
            </Text>
          )}
          {open === "disagreement" ? (
            <Text style={styles.body}>
              {trust.disagreement?.body}
              {"\n\n"}This introductory lesson does not document a
              position-by-position ruling comparison. Ask a qualified teacher
              about your own practice.
            </Text>
          ) : open === "help" ? (
            <>
              <Text style={styles.note}>
                {explanation
                  ? "From the authored lesson."
                  : "Additional help is available only when a grounded Tutor connection is enabled."}{" "}
                Personal rulings are outside this tool’s scope.
              </Text>
              {actions.map((label) => (
                <Button
                  key={label}
                  label={label}
                  secondary={selectedAction !== label}
                  onPress={() => setAction(label)}
                />
              ))}
              <Text style={styles.body}>
                {explanation
                  ? explanation.text
                  : "There is not enough additional reviewed material attached to this lesson to go deeper reliably. Explore the attached sources, or ask a qualified teacher for personal religious guidance."}
              </Text>
              {!explanation &&
                fallbackBlock &&
                semanticTutorAvailable &&
                (selectedAction === "Explain differently" ||
                  selectedAction === "Give me an example") && (
                  <ContextualTutor
                    key={selectedAction}
                    request={{
                      lessonId: id,
                      blockId: fallbackBlock.id,
                      sourceIds,
                      action:
                        selectedAction === "Explain differently"
                          ? "explainDifferently"
                          : "giveExample",
                    }}
                  />
                )}
            </>
          ) : (
            sourceIds.map((id) => {
              const source = sources.find((s) => s.id === id);
              return source ? (
                <Button
                  key={id}
                  label={`${sourceRole(id)?.label} · ${source.title}`}
                  secondary
                  onPress={() => {
                    setOpen(null);
                    setSourceId(id);
                  }}
                />
              ) : (
                <Text key={id} style={styles.note}>
                  Source unavailable: {id}
                </Text>
              );
            })
          )}
          {open === "sources" && trust.disagreement && (
            <Button
              label="More context"
              secondary
              onPress={() => {
                trackLearningEvent({ name: "disagreement_opened" });
                setOpen("disagreement");
              }}
            />
          )}
        </ContextSheet>
      )}
      {sourceId && (
        <SourceDetail
          id={sourceId}
          lessonId={id}
          closeLabel="Back to sources"
          context={
            fallbackLesson?.blocks
              .filter(
                (b) =>
                  b.type === "sourceContext" && b.sourceIds.includes(sourceId),
              )
              .map((b) => ("body" in b ? b.body : ""))
              .join(" ") || fallbackLesson?.term.usageNote
          }
          close={() => {
            setSourceId(null);
            setOpen("sources");
          }}
        />
      )}
    </>
  );
}
