import {
  profileSchema,
  type PersonalLearningProfile,
  type LearningState,
} from "../model";
import { curriculumIndex, betaLessonIds, type CurriculumIndex } from "../graph";
import { getRecommendedPath } from "../graph/recommend";
import { subjectAliases } from "../graph/taxonomy";
export const onboardingPages = [
  {
    visualKey: "onboarding-daily-learning",
    title:
      "Learn something meaningful about Islam every day — and remember it.",
    body: "One short lesson. A few minutes to understand an idea and make it yours.",
  },
  {
    visualKey: "onboarding-guided-path",
    title: "A clear path. Room to explore.",
    body: "Follow a Journey one lesson at a time, or explore another subject whenever you’re curious.",
  },
  {
    visualKey: "onboarding-interactive-learning",
    title: "Try the idea for yourself.",
    body: "Match, order, compare and check your understanding. Learning is more than reading.",
  },
  {
    visualKey: "onboarding-review-memory",
    title: "Remember what you learn.",
    body: "Important ideas return for short reviews. Your daily learning has a finish line.",
  },
  {
    visualKey: "onboarding-trusted-sources",
    title: "Sources and context, close at hand.",
    body: "Open the sources behind each lesson. Current beta lessons are drafts awaiting specialist review.",
  },
  {
    visualKey: "onboarding-personal-journey",
    title: "Your starting point.",
    body: "Choose what feels useful. You can change your depth and explore freely later.",
  },
];
export const experiences = [
  { id: "beginning", label: "I’m beginning", depth: "foundation" },
  { id: "some_basics", label: "I know some basics", depth: "foundation" },
  {
    id: "comfortable",
    label: "I’m comfortable with the basics",
    depth: "comfortable",
  },
  { id: "deeper", label: "I want deeper study", depth: "deeper" },
] as const;
export const depths = [
  {
    id: "foundation",
    label: "Foundation",
    description: "Clear explanations and essential ideas.",
  },
  {
    id: "comfortable",
    label: "Comfortable",
    description: "More context and comparison.",
  },
  {
    id: "deeper",
    label: "Deeper",
    description: "Nuance, methodology and synthesis.",
  },
] as const;
const legacyNames: Record<string, string> = {
  Foundations: "foundations",
  Hadith: "hadith",
  "Fiqh & Madhhabs": "madhhabs",
  Spirituality: "spirituality",
  "Qur’an": "quran",
};
export function normalizePreferences(
  profile: PersonalLearningProfile,
  index = curriculumIndex,
): PersonalLearningProfile {
  const legacy = profile.onboardingComplete === undefined;
  const requested =
    profile.interestedSubjectIds ??
    profile.interests.flatMap(
      (id) => legacyNames[id] ?? subjectAliases[id] ?? [],
    );
  const validJourneys = (ids: string[]) =>
    [...new Set(ids)].filter((id) => index.journeyById.has(id));
  return {
    ...profile,
    onboardingComplete: profile.onboardingComplete ?? true,
    onboardingAdultConfirmed: profile.onboardingAdultConfirmed ?? legacy,
    onboardingVersion: 1,
    legacyOnboardingMigration: profile.legacyOnboardingMigration ?? legacy,
    learnerExperience:
      profile.learnerExperience ??
      (profile.newToTerminology
        ? "beginning"
        : profile.contentDepth === "deeper"
          ? "deeper"
          : "comfortable"),
    interestedSubjectIds: [
      ...new Set(
        requested.flatMap((id) =>
          index.subjectById.has(id) ? [id] : (subjectAliases[id] ?? []),
        ),
      ),
    ].filter((id) => index.subjectById.has(id)),
    preferredJourneyIds: validJourneys(profile.preferredJourneyIds ?? []),
    activeJourneys: validJourneys(profile.activeJourneys),
    primaryJourney: index.journeyById.has(profile.primaryJourney)
      ? profile.primaryJourney
      : index.data.defaultStartingJourneyId,
  };
}
export function freshOnboardingProfile(): PersonalLearningProfile {
  return profileSchema.parse({
    version: 2,
    contentDepth: "foundation",
    newToTerminology: true,
    interests: [],
    primaryJourney: curriculumIndex.data.defaultStartingJourneyId,
    activeJourneys: [],
    onboardingComplete: false,
    onboardingAdultConfirmed: false,
    onboardingVersion: 1,
    onboardingStep: 0,
    learnerExperience: "beginning",
    interestedSubjectIds: [],
    preferredJourneyIds: [],
  });
}
export function learnerDestination(
  ready: boolean,
  profile: PersonalLearningProfile | null,
) {
  return !ready
    ? "loading"
    : !profile || !normalizePreferences(profile).onboardingComplete
      ? "onboarding"
      : "today";
}
export function getOnboardingRecommendation(
  profile: PersonalLearningProfile,
  state: LearningState,
  now: Date,
  index = curriculumIndex,
) {
  const p = normalizePreferences(profile, index);
  // Preferences may influence a first start; existing primary paths remain authoritative.
  const hasPlace =
    !!state.activeLesson ||
    Object.keys(state.completedLessons).length > 0 ||
    !!p.onboardingComplete;
  return getRecommendedPath({
    state,
    profile: hasPlace ? p : { ...p, primaryJourney: "", activeJourneys: [] },
    now,
    index,
  });
}
export function completeOnboarding(
  profile: PersonalLearningProfile,
  state: LearningState,
  now: Date,
) {
  const p = normalizePreferences(profile);
  if (!p.onboardingAdultConfirmed)
    throw new Error("Adult beta confirmation required");
  const recommendation = getOnboardingRecommendation(p, state, now);
  const primaryJourney =
    !state.activeLesson &&
    !Object.keys(state.completedLessons).length &&
    !p.onboardingComplete
      ? (recommendation.recommendedLearning?.journeyId ??
        curriculumIndex.data.defaultStartingJourneyId)
      : p.primaryJourney;
  return {
    ...p,
    onboardingComplete: true,
    onboardingStep: 6,
    primaryJourney,
    activeJourneys: [...new Set([...p.activeJourneys, primaryJourney])],
  };
}
export function exploreJourney(
  profile: PersonalLearningProfile,
  id: string,
  makePrimary = false,
  index: CurriculumIndex = curriculumIndex,
) {
  if (
    !index
      .getJourneyStages(id)
      .some((s) =>
        index
          .getStageLessons(s.id)
          .some((l) => index.released(l.id, betaLessonIds)),
      )
  )
    return profile;
  return {
    ...profile,
    activeJourneys: [...new Set([...profile.activeJourneys, id])],
    ...(makePrimary ? { primaryJourney: id } : {}),
  };
}

/** Reopening learned content must not overwrite an unfinished lesson elsewhere. */
export function lessonVisitCursor(
  state: LearningState,
  cursor: NonNullable<LearningState["activeLesson"]>,
) {
  return state.completedLessons[cursor.lessonId] ? state.activeLesson : cursor;
}
