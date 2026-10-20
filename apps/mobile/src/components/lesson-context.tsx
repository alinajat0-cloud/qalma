import { trackLearningEvent } from "../../../../packages/learning/analytics";
import { lessonTrust } from "../../../../packages/learning/trust";
import { useState } from "react";
import { Linking, Text } from "react-native";
import sources from "../../../../packages/learning/sources.json";
import { resolveLesson } from "../../../../packages/learning";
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
  const [error, setError] = useState(false);
  const deeper = resolveLesson(id, {
    contentDepth: "deeper",
    newToTerminology: false,
  });
  const [action, setAction] = useState("Go deeper");
  const foundation = resolveLesson(id, {
    contentDepth: "foundation",
    newToTerminology: false,
  });
  const explanation =
    action === "Go deeper"
      ? (deeper?.blocks.find((b) => b.id === "reading-context") ??
        deeper?.blocks.find((b) => b.id === "depth-context"))
      : action === "Give an example"
        ? foundation?.blocks.find((b) => b.id === "everyday-example")
        : action === "Why does this matter?"
          ? deeper?.blocks.find((b) => b.type === "application")
          : foundation?.blocks.find((b) => b.id === "plain-explanation");
  return (
    <>
      {trust.disagreement && (
        <Button
          label="Scholars differed · context"
          secondary
          compact
          onPress={() => {
            trackLearningEvent({ name: "disagreement_opened" });
            setOpen("disagreement");
          }}
        />
      )}
      <Button
        label="Sources & context"
        secondary
        compact
        onPress={() => {
          trackLearningEvent({ name: "source_opened" });
          setOpen("sources");
        }}
      />
      <Button
        label="Help with this idea"
        secondary
        compact
        onPress={() => setOpen("help")}
      />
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
          <Text style={styles.note}>
            Qalma editorial lesson · specialist review pending. Source metadata
            checks are not a scholarly review of this lesson.
          </Text>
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
                Authored lesson support, not a live AI response. Personal
                rulings are outside this tool’s scope.
              </Text>
              {[
                "Explain differently",
                "Give an example",
                "Go deeper",
                "Why does this matter?",
              ].map((label) => (
                <Button
                  key={label}
                  label={label}
                  secondary={action !== label}
                  onPress={() => setAction(label)}
                />
              ))}
              <Text style={styles.body}>
                {explanation && "body" in explanation
                  ? explanation.body
                  : "There is not enough additional reviewed material attached to this lesson to go deeper reliably. Explore the attached sources, or ask a qualified teacher for personal religious guidance."}
              </Text>
            </>
          ) : (
            sourceIds.map((id) => {
              const source = sources.find((s) => s.id === id);
              return source ? (
                <Text key={id} style={styles.body}>
                  {source.title}
                  {"\n"}
                  {source.author} · {source.institution}
                  {"\n"}
                  <Text style={styles.note}>
                    {source.source_type.replaceAll("_", " ")}
                    {"\n"}
                    {source.perspective_label}
                    {source.school_label ? ` · ${source.school_label}` : ""}
                    {"\n"}
                    {source.provenance.note}
                  </Text>
                  {"\n"}
                  <Text
                    accessibilityRole="link"
                    style={{ textDecorationLine: "underline" }}
                    onPress={() =>
                      void Linking.openURL(source.url).catch(() =>
                        setError(true),
                      )
                    }
                  >
                    Open original source ↗
                  </Text>
                </Text>
              ) : (
                <Text key={id} style={styles.note}>
                  Source unavailable: {id}
                </Text>
              );
            })
          )}
          {error && (
            <Text accessibilityRole="alert" style={styles.note}>
              Unable to open the source. Please try again.
            </Text>
          )}
        </ContextSheet>
      )}
    </>
  );
}
