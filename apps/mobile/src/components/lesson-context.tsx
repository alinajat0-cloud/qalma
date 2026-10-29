import { getPublishedTrust } from "../../../../packages/learning/governance/public";
import { sourceRole } from "../../../../packages/learning/source-roles";
import { resolveLesson } from "../../../../packages/learning";
import { QalmaGuide } from "./qalma-guide";
import type { GuideContext } from "../../../../packages/learning/guide/contract";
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
  guideContext,
}: {
  id: string;
  sourceIds: string[];
  guideContext?: GuideContext;
}) {
  const [open, setOpen] = useState<"sources" | "help" | "disagreement" | null>(
    null,
  );
  const trust = lessonTrust(id);
  const published = getPublishedTrust(id);
  const [sourceId, setSourceId] = useState<string | null>(null);
  const fallbackLesson = resolveLesson(id, {
    contentDepth: "foundation",
    newToTerminology: true,
  });
  return (
    <>
      <Text style={styles.note}>
        {published?.summary.label ?? "Lesson context"} ·{" "}
        {published?.summary.description ?? "Review status unavailable."}
      </Text>
      <Button
        label={
          guideContext?.retrieval === "before_attempt"
            ? "Leave retrieval to view sources"
            : "Sources & context"
        }
        secondary
        compact
        onPress={() => {
          trackLearningEvent({ name: "source_opened" });
          setOpen("sources");
        }}
      />
      {guideContext && (
        <Button
          label="Qalma Guide"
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
                : "Qalma Guide"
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
            guideContext ? (
              <QalmaGuide
                key={JSON.stringify(guideContext)}
                context={guideContext}
                showSources={() => setOpen("sources")}
              />
            ) : null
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
