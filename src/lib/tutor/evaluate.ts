import { readingEdition, sectionPassage } from "../reading/catalog";
import { groundedQuestion, type RecallQuestion } from "../recall/engine";
import type { InferenceScores, TutorEvidence, TutorResult } from "./types";
export function tutorEvidence(q: RecallQuestion): TutorEvidence {
  if (!groundedQuestion(q))
    throw new Error("This question no longer matches its reading.");
  const r = readingEdition(q.briefId);
  const matched = r?.sections.filter(
    (s) =>
      sectionPassage(s).includes(q.passage) ||
      q.passage.includes(sectionPassage(s)),
  );
  const ideas = matched?.flatMap((s) => s.concepts).slice(0, 5) ?? [];
  return {
    ideas: ideas.length
      ? ideas
      : (q.passage.match(/[^.!?]+[.!?]?/g) ?? [q.passage])
          .filter((s) => s.trim().length > 25)
          .slice(0, 3)
          .map((s, i) => ({
            id: `passage-${i}`,
            statement: s.trim(),
            explanation: s.trim(),
          })),
    context: q.passage,
    why:
      matched?.[0]?.why ??
      "Being able to explain the passage helps you use its ideas without losing the source’s qualifications.",
    qualification:
      r?.disagreements ??
      "This feedback concerns the cited passage. It does not establish a religious ruling or settle disagreement between traditions.",
  };
}
export function composeTutorFeedback(
  evidence: TutorEvidence,
  answer: string,
  scores: InferenceScores[] | null,
): TutorResult {
  const copied =
    answer.trim().length > 60 &&
    evidence.context.toLowerCase().includes(answer.trim().toLowerCase());
  const valid =
    evidence.ideas.length > 0 &&
    scores?.length === evidence.ideas.length &&
    scores.every(
      (s) =>
        [s.entailment, s.contradiction, s.neutral].every(
          (n) => Number.isFinite(n) && n >= 0 && n <= 1,
        ) && Math.abs(s.entailment + s.contradiction + s.neutral - 1) < 0.01,
    );
  if (!valid)
    return {
      mode: "self-review",
      summary:
        "The semantic tutor is unavailable, so I haven’t graded your answer. Compare your explanation with the ideas below, then try again in your own words.",
      understood: [],
      revisit: evidence.ideas.map((i) => i.explanation),
      corrections: [],
      strongerAnswer: evidence.context,
      why: evidence.why,
      qualification: evidence.qualification,
      copied,
      assessed: 0,
      total: evidence.ideas.length,
    };
  const understood: string[] = [],
    revisit: string[] = [],
    corrections: string[] = [];
  evidence.ideas.forEach((idea, i) => {
    const score = scores![i];
    if (
      score.contradiction >= 0.72 &&
      score.contradiction > score.entailment + 0.25
    )
      corrections.push(`One part may need correcting: ${idea.explanation}`);
    else if (
      score.entailment >= 0.65 &&
      score.entailment > score.contradiction + 0.3
    )
      understood.push(idea.explanation);
    else revisit.push(idea.explanation);
  });
  const summary = copied
    ? "Your answer stays close to the passage. That can be a useful start, but try explaining the idea without looking before judging what you remember."
    : corrections.length
      ? "You’ve made a useful attempt. One part seems to pull against the reading; let’s check that distinction together."
      : understood.length === evidence.ideas.length
        ? "You’ve got the central ideas. Your wording can differ from the reading—the important thing is that your explanation preserves its meaning."
        : understood.length
          ? "You’re partly there. You’ve explained some of the ideas clearly; one useful next step is to connect them to the parts below."
          : "Let’s work through this together. I couldn’t confidently connect your answer to the key ideas yet. Compare these explanations, then make another attempt.";
  return {
    mode: "semantic",
    summary,
    understood,
    revisit,
    corrections,
    strongerAnswer: evidence.context,
    why: evidence.why,
    qualification: evidence.qualification,
    copied,
    assessed: copied ? 0 : understood.length,
    total: evidence.ideas.length,
  };
}
