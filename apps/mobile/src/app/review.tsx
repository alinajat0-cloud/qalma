import { QalmaBadge } from "../visuals/badge";
import { QalmaArt } from "../visuals/art";
import { getCompletionAsset } from "../../../../packages/visuals/registry";
import { getRecommendedPath } from "../../../../packages/learning/graph/recommend";
import {
  canUseReviewActivity,
  getPublishedTrust,
} from "../../../../packages/learning/governance/public";
import { LessonContext } from "../components/lesson-context";
import { useEffect, useRef, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { useLearning } from "../state/learning";
import { Screen, Title, Body, Kicker, Button } from "../components/ui";
import { InteractionView } from "../components/interaction";
import {
  startReview,
  completeReviewItem,
  reviewSummary,
} from "../../../../packages/learning/memory/sessions";
import { trackLearningEvent } from "../../../../packages/learning/analytics";
export default function Review() {
  const d = useLearning();
  const { concept } = useLocalSearchParams<{ concept?: string }>();
  const [started, setStarted] = useState(false);
  const starting = useRef(false);
  const [startFailed, setStartFailed] = useState(false);
  const session = d.state.activeReview;
  useEffect(() => {
    if (
      !d.ready ||
      d.blocked ||
      !d.profile ||
      started ||
      d.busy ||
      starting.current ||
      startFailed
    )
      return;
    starting.current = true;
    void d
      .update((old) => ({
        ...old,
        state: startReview(old.state, old.profile!, new Date(), {
          conceptId: concept,
          prerequisiteIds: getRecommendedPath({
            state: old.state,
            profile: old.profile!,
            now: new Date(),
          }).suggestedReviewConceptIds,
        }),
      }))
      .then((ok) => {
        starting.current = false;
        if (!ok) setStartFailed(true);
        if (ok) {
          setStarted(true);
          trackLearningEvent({ name: "review_session_started" });
        }
      });
  }, [d, started, concept, startFailed]);
  const [showResult, setShowResult] = useState<string | null>(null);
  const item =
    session?.items.find((i) => i.conceptId === showResult) ??
    session?.items.find((i) => !session.results[i.conceptId]);
  const summary = session ? reviewSummary(session) : null;
  return (
    <Screen back>
      {!started ? (
        <>
          <Body>
            {startFailed
              ? "Your review could not be saved. Please try again."
              : "Preparing your review…"}
          </Body>
          {startFailed && (
            <Button label="Try again" onPress={() => setStartFailed(false)} />
          )}
        </>
      ) : session?.completedAt && !showResult ? (
        <>
          <QalmaArt
            asset={getCompletionAsset("review-complete")}
            label="Review complete"
            height={180}
          />
          <Kicker>REVIEW COMPLETE</Kicker>
          {summary!.reinforced > 0 && (
            <QalmaBadge
              kind="concept-strengthened-badge"
              label="Ideas strengthened through review"
            />
          )}
          <Title>A little easier to bring back.</Title>
          <Body>
            {summary!.completed} ideas revisited. {summary!.reinforced}{" "}
            reinforced.
          </Body>
          {summary!.returningSooner > 0 && (
            <Body>
              {summary!.returningSooner} will return sooner for another look.
            </Body>
          )}
          <Button
            label="Back to Today"
            onPress={() => router.replace("/(tabs)")}
          />
        </>
      ) : !item || !session ? (
        <>
          <Title>You’re done with review for now.</Title>
          <Body>
            Your next small review will appear when it’s time. There’s no
            backlog to clear today.
          </Body>
          <Button
            label="Back to Today"
            onPress={() => router.replace("/(tabs)")}
          />
        </>
      ) : !canUseReviewActivity(
          item.lessonId,
          item.activity.provenance?.contentVersion,
        ) ? (
        <>
          <Title>This review is paused.</Title>
          <Body>
            The lesson’s availability or version has changed. Your previous
            learning and review results are still saved.
          </Body>
          <Button
            label="Back to Today"
            onPress={() => router.replace("/(tabs)")}
          />
        </>
      ) : (
        <>
          <Kicker>
            REVIEW · {session.items.indexOf(item) + 1} / {session.items.length}
          </Kicker>
          <Body>
            {item.reason === "recent struggle" ||
            item.reason === "recurring misconception"
              ? "Another look at a useful distinction."
              : "Bring a familiar idea back to mind."}
          </Body>
          <InteractionView
            key={`${session.id}:${item.conceptId}`}
            activity={item.activity}
            retryLabel="Practice again (first result stays saved)"
            lessonId={item.lessonId}
            previous={session.results[item.conceptId]}
            busy={d.busy}
            onComplete={async (signal) => {
              setShowResult(item.conceptId);
              const ok = await d.update((old) => ({
                ...old,
                state: completeReviewItem(
                  old.state,
                  session.id,
                  item.conceptId,
                  signal,
                ),
              }));
              if (ok) {
                setShowResult(item.conceptId);
                trackLearningEvent({ name: "review_item_attempted" });
              }
              return ok;
            }}
          />
          <LessonContext
            id={item.lessonId}
            sourceIds={item.activity.sourceIds}
            guideContext={{
              lessonId: item.lessonId,
              contentVersion:
                item.activity.provenance?.contentVersion ??
                getPublishedTrust(item.lessonId)!.contentVersion,
              conceptId: item.conceptId,
              activityId: item.activity.id,
              depth: item.activity.depth,
              entryPoint: "review",
              retrieval: session.results[item.conceptId]
                ? "after_attempt"
                : "before_attempt",
              hintLevel: 0,
            }}
          />
          {session.results[item.conceptId] && (
            <Button
              label={session.completedAt ? "Finish review" : "Next idea"}
              onPress={() => {
                setShowResult(null);
                if (session.completedAt)
                  trackLearningEvent({ name: "review_session_completed" });
              }}
            />
          )}
        </>
      )}
    </Screen>
  );
}
