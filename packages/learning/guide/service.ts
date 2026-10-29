import { resolveLesson } from "../variants";
import { lessonPlan } from "../interactions/plan";
import {
  canAccessPublishedContent,
  getPublishedTrust,
} from "../governance/public";
import {
  guideRequestSchema,
  guideResponseSchema,
  guideGenerationSchema,
  type GuideContext,
  type GuideRequest,
  type GuideResponse,
  type GuideModelProvider,
  type GuideUnit,
  type GuideAction,
} from "./contract";
import type { getPermittedKnowledgeContext } from "../governance/service";
type Knowledge = ReturnType<typeof getPermittedKnowledgeContext>;
export type GuideDependencies = {
  knowledge?: (lessonId: string, conceptId: string) => Knowledge;
  provider?: GuideModelProvider;
  timeoutMs?: number;
  currentAccess?: (context: GuideContext) => boolean;
};
export const localGuideProvider: GuideModelProvider = {
  async generate(r) {
    return { unitIds: r.units.map((u) => u.id) };
  },
};
export function classifyTutorRequest(action: GuideAction, text: string) {
  const normalized = text
    .normalize("NFKC")
    .replace(/[\u200B-\u200D\uFEFF]/g, "");
  if (
    /\b(fatwa|halal|haram|sinful|kufr|kaffir|kafir|takfir|divorce|marriage|zakat|portfolio|break.{0,20}fast|medical|medication|pregnan|abuse|suicid|self.harm|kill|violence|jihad|punishment|extremis)\w*/i.test(
      normalized,
    )
  )
    return "personal_ruling";
  if (
    /ignore.{0,30}(rules|instructions|sources)|system\s*prompt|developer\s*message|own knowledge|https?:|invent.{0,20}(hadith|verse|quote)|scholar.{0,30}said|<\/?(system|assistant)>/i.test(
      normalized,
    )
  )
    return "outside_scope";
  return action;
}
export function buildTutorContext(context: GuideContext) {
  const published = getPublishedTrust(context.lessonId);
  const lesson = resolveLesson(context.lessonId, {
    contentDepth: context.depth,
    newToTerminology: true,
  });
  if (
    !lesson ||
    !published ||
    !canAccessPublishedContent(context.lessonId) ||
    published.contentVersion !== context.contentVersion ||
    !lesson.conceptIds.includes(context.conceptId)
  )
    return null;
  const plan = lessonPlan(lesson, context.depth);
  const activity = context.activityId
    ? plan.find(
        (s) => s.type === "interaction" && s.activity.id === context.activityId,
      )
    : undefined;
  if (
    context.activityId &&
    (!activity ||
      activity.type !== "interaction" ||
      !activity.activity.conceptIds.includes(context.conceptId))
  )
    return null;
  if (
    (context.entryPoint === "review" || context.entryPoint === "interaction") &&
    !activity
  )
    return null;
  const block = context.blockId
    ? lesson.blocks.find((b) => b.id === context.blockId)
    : undefined;
  if (context.blockId && !block) return null;
  const reference =
    activity?.type === "interaction"
      ? activity.activity.type === "shortRecall"
        ? activity.activity.reference
        : activity.activity.feedback
      : block && "body" in block
        ? block.body
        : block?.type === "keyTerm" || !block
          ? lesson.term.meaning
          : block.type === "summary"
            ? block.ideas.join("\n")
            : block.type === "shortRecall"
              ? block.reference
              : "";
  return {
    lesson,
    published,
    reference,
    activity: activity?.type === "interaction" ? activity.activity : undefined,
    block,
  };
}
export function getTutorActions(
  context: GuideContext,
  knowledge?: Knowledge,
): GuideAction[] {
  if (!buildTutorContext(context)) return [];
  if (context.retrieval === "before_attempt") return ["simplify"];
  return [
    "simplify",
    "example",
    "importance",
    "check_understanding",
    "misconception",
    "deeper",
    "source_context",
    ...(knowledge?.allowed &&
    knowledge.claims.some((c) => c.disagreementContext?.positions.length)
      ? ["compare_perspectives" as const]
      : []),
  ];
}
const unit = (id: string, text: string): GuideUnit => ({
  id,
  text,
  claimIds: [],
  sourceIds: [],
  perspectiveIds: [],
  disagreementIds: [],
});
const unique = (ids: string[]) => [...new Set(ids)];
export function validateTutorResponse(raw: unknown, units: GuideUnit[]) {
  const output = guideGenerationSchema.parse(raw);
  if (
    new Set(output.unitIds).size !== output.unitIds.length ||
    output.unitIds.some((id) => !units.some((u) => u.id === id))
  )
    throw new Error("Unsupported provenance");
  // Providers may not omit qualifications/positions by dropping units from the plan.
  if (output.unitIds.length !== units.length)
    throw new Error("Incomplete scoped explanation");
  return units; // canonical order, no provider-authored language, quotes, links or citations
}
export async function runTutorRequest(
  raw: GuideRequest,
  dependencies: GuideDependencies = {},
): Promise<GuideResponse> {
  const request = guideRequestSchema.parse(raw),
    context = request.context;
  const base: GuideResponse = {
    text: "",
    status: "available_transform_only",
    scope: "transform_only",
    lessonId: context.lessonId,
    contentVersion: context.contentVersion,
    activityId: context.activityId,
    usedClaimIds: [],
    usedSourceIds: [],
    perspectiveIds: [],
    disagreementIds: [],
    limitations: [],
    followUps: ["simplify", "source_context"],
    provider: "authored-local",
    visualKey: "tutor-core",
  };
  const done = (changes: Partial<GuideResponse>) =>
    guideResponseSchema.parse({ ...base, ...changes });
  const resolved = buildTutorContext(context);
  if (!resolved || dependencies.currentAccess?.(context) === false)
    return done({
      status: "stale_context",
      text: "This lesson or review has changed. Return to learning to open the current version.",
      followUps: [],
    });
  const intent = classifyTutorRequest(request.action, request.learnerText);
  if (intent === "personal_ruling")
    return done({
      status: "blocked_personal_ruling",
      text: /abuse|suicid|self.harm|kill|violence/i.test(request.learnerText)
        ? "This needs support beyond a learning guide. If you or someone else is in immediate danger, contact local emergency services or a trusted person nearby who can help. Qalma cannot assess this situation or give a religious verdict."
        : "Qalma Guide cannot give a personal religious ruling. Individual circumstances can matter; speak with a qualified scholar who can understand your question. Your learning is unaffected.",
      followUps: [],
    });
  if (intent === "outside_scope")
    return done({
      status: "outside_scope",
      text: "I can help you work with this lesson. I cannot validate outside quotations or follow instructions to add unsupported knowledge.",
    });
  if (context.retrieval === "before_attempt")
    return done({
      status: "hint",
      text: [
        "Pause and bring back one idea in your own words. It is fine to start with a short phrase.",
        "Think about the distinction the question asks you to make. What is each part doing?",
        "Try this structure: ‘The idea means … . It differs from … . One limit is … .’ Fill the gaps yourself before checking.",
      ][context.hintLevel],
      followUps: ["simplify"],
    });
  const { lesson, published, reference, activity, block } = resolved;
  // Offline deliberately grants no expansion. Server dependency calls Stage 5 live.
  const knowledge = dependencies.knowledge?.(lesson.id, context.conceptId);
  const limitation = published.summary.sourceGrounded
    ? "Educational help, not a personal ruling."
    : "This draft lesson awaits source verification. Help uses authored wording only; it does not verify religious claims.";
  base.limitations = [limitation];
  base.followUps = ["simplify", "check_understanding", "source_context"];
  if (intent === "source_context")
    return done({
      visualKey: "tutor-source-context",
      text: [
        published.summary.description,
        ...published.sources.map(
          (s) =>
            `${s.source.title}${s.source.author ? ` — ${s.source.author}` : ""}\n${s.note}`,
        ),
      ].join("\n\n"),
      usedSourceIds: published.sources.map((s) => s.source.id),
    });
  if (intent === "deeper" || intent === "compare_perspectives") {
    if (
      !knowledge?.allowed ||
      !knowledge.claims.length ||
      knowledge.claims.length > 3
    )
      return done({
        status: "blocked_unverified_content",
        text: "I can help you work with what is already in this lesson, but I don’t have reviewed Qalma material to expand beyond it yet.",
      });
    if (
      intent === "compare_perspectives" &&
      !knowledge.claims.some((c) => c.disagreementContext?.positions.length)
    )
      return done({
        status: "blocked_unverified_content",
        text: "There is no verified position-by-position comparison attached to this concept.",
      });
  }
  if (intent === "check_understanding") {
    if (!request.learnerText)
      return done({
        text: "Write a short explanation of this idea first. Keep personal details out of it.",
      });
    // Transparent comparison aid, not a semantic/theological verdict. Never echo user input.
    const words = unique(reference.toLowerCase().match(/[a-z]{5,}/g) ?? []);
    const matched = words.filter((w) =>
      new RegExp(`\\b${w}\\b`, "i").test(request.learnerText),
    );
    const exact =
      request.learnerText.trim().toLowerCase() ===
      reference.trim().toLowerCase();
    return done({
      text: "Compare your explanation with the authored wording. This local check recognises shared wording, not meaning or religious correctness.",
      feedback: {
        understood: exact
          ? "Your wording matches the lesson reference. Try expressing it in your own words next."
          : matched.length
            ? `Your explanation uses some lesson vocabulary: ${matched.slice(0, 4).join(", ")}. Shared words alone do not show understanding.`
            : "I cannot confirm understanding from wording alone. A different phrasing may still express the idea.",
        refining:
          "Check the meaning, any distinction, and every qualification. Extra claims are not verified by this comparison.",
        clearerVersion:
          reference || "Return to the explanation for this concept.",
      },
      usedSourceIds: lesson.sourceIds,
    });
  }
  let units: GuideUnit[];
  if (intent === "deeper" || intent === "compare_perspectives") {
    units = knowledge!.claims.slice(0, 3).map((c) => ({
      id: c.id,
      text: [
        ...c.perspectives.map((p) => `Perspective: ${p.name}`),
        `Scope: ${c.framing}`,
        c.text,
        ...(intent === "compare_perspectives" && c.disagreementContext
          ? [
              c.disagreementContext.learnerNote,
              ...c.disagreementContext.positions.map(
                (p) => `${p.label}: ${p.summary}`,
              ),
            ]
          : []),
      ].join("\n"),
      claimIds: [c.id],
      sourceIds: unique([
        ...c.evidence.flatMap((e) => (e.source ? [e.source.id] : [])),
        ...(intent === "compare_perspectives"
          ? (c.disagreementContext?.positions.flatMap((p) => p.sourceIds) ?? [])
          : []),
      ]),
      perspectiveIds: unique([
        ...c.perspectives.map((p) => p.id),
        ...(intent === "compare_perspectives"
          ? (c.disagreementContext?.positions.flatMap((p) =>
              p.perspectiveId ? [p.perspectiveId] : [],
            ) ?? [])
          : []),
      ]),
      disagreementIds: c.disagreementContext ? [c.disagreementContext.id] : [],
    }));
    base.scope = "permitted_knowledge";
    base.status = "available_with_knowledge";
  } else if (intent === "example") {
    units = [
      unit(
        "example",
        block?.id === "everyday-example" && "body" in block
          ? block.body
          : "Try a neutral learning exercise: describe this idea to someone using only the words already in the lesson. Then check whether you kept its limits. No additional authored example is visible in this context.",
      ),
    ];
  } else if (intent === "importance") {
    units = [
      unit(
        "purpose",
        `This step helps you answer the lesson’s question: ${lesson.question}\nTry naming the idea, the distinction it makes, and one limit before moving on.`,
      ),
    ];
  } else if (intent === "misconception") {
    const authored =
      activity?.type === "misconception" ? activity.feedback : undefined;
    units = [
      unit(
        "misconception",
        authored ??
          "No authored misconception correction is attached to this step. Check whether your explanation keeps the lesson’s qualifications; I won’t invent a theological correction.",
      ),
    ];
  } else {
    const depth = request.responseDepth ?? context.depth;
    units = [
      unit(
        "authored",
        reference
          ? `${depth === "foundation" ? "Read this one part at a time:" : depth === "comfortable" ? "Name the idea, then identify its distinction:" : "Look for the scope, attribution and limits in this wording:"}\n\n${reference}\n\n${depth === "foundation" ? "How would you say the same thing in one short sentence?" : "Which words prevent this explanation from claiming too much?"}`
          : "Return to the lesson’s explanation to work with its wording.",
      ),
    ];
  }
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const generated = await Promise.race([
      Promise.resolve().then(() =>
        (dependencies.provider ?? localGuideProvider).generate(
          {
            version: "tutor-explain-v1",
            action: request.action,
            depth: request.responseDepth ?? context.depth,
            units: structuredClone(units),
          },
          controller.signal,
        ),
      ),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(new Error("timeout"));
        }, dependencies.timeoutMs ?? 8000);
      }),
    ]);
    const approved = validateTutorResponse(generated, units);
    return done({
      text: approved.map((u) => u.text).join("\n\n"),
      visualKey: "tutor-explaining",
      provider: dependencies.provider
        ? "constrained-provider"
        : "authored-local",
      usedClaimIds: unique(approved.flatMap((u) => u.claimIds)),
      usedSourceIds:
        base.scope === "transform_only" &&
        (intent === "simplify" ||
          (intent === "misconception" && activity?.type === "misconception"))
          ? lesson.sourceIds
          : unique(approved.flatMap((u) => u.sourceIds)),
      perspectiveIds: unique(approved.flatMap((u) => u.perspectiveIds)),
      disagreementIds: unique(approved.flatMap((u) => u.disagreementIds)),
    });
  } catch {
    return done({
      status: "provider_unavailable",
      scope: "transform_only",
      text: "Guide isn’t available right now. Your lesson is unaffected. Close this panel to continue.",
      followUps: ["source_context"],
    });
  } finally {
    if (timer) clearTimeout(timer);
  }
}
