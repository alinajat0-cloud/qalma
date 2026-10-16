import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  Text,
  View,
  Pressable,
  TextInput,
  StyleSheet,
  Image,
  Linking,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import {
  buildProfile,
  emptyState,
  finishLesson,
  journeys,
  lessons,
  milestones,
  profileSchema,
  questions,
  review,
  stateSchema,
  today,
  type LearningState,
  type PersonalLearningProfile,
} from "../../packages/learning";
import { fetchCatalog, transition } from "./src/api";
const c = {
  emerald: "#0F4D3C",
  charcoal: "#1F1F1D",
  ivory: "#F7F3E9",
  gold: "#C9A96B",
};
type Screen =
  "Today" | "Learn" | "Library" | "Give" | "Profile" | "Lesson" | "Review";
export default function App() {
  const [profile, setProfile] = useState<PersonalLearningProfile | null>(null),
    [state, setState] = useState<LearningState>(emptyState),
    [ready, setReady] = useState(false),
    [error, setError] = useState("");
  const { view } = useLocalSearchParams<{ view?: string }>();
  const screen: Screen = (
    [
      "Today",
      "Learn",
      "Library",
      "Give",
      "Profile",
      "Lesson",
      "Review",
    ] as string[]
  ).includes(view ?? "")
    ? (view as Screen)
    : "Today";
  const setScreen = (next: Screen) => router.setParams({ view: next });
  const [onboarding, setOnboarding] = useState(true),
    [qIndex, setQIndex] = useState(0),
    [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [lessonId, setLessonId] = useState(lessons[0].id),
    [step, setStep] = useState(0),
    [answer, setAnswer] = useState(""),
    [feedback, setFeedback] = useState(false),
    [catalog, setCatalog] = useState(
      "Bundled demo lessons · awaiting specialist review",
    );
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem("qalma.learning.v1")
      .then((raw) => {
        if (!active) return;
        if (raw) {
          const d = JSON.parse(raw);
          setProfile(d.profile ? profileSchema.parse(d.profile) : null);
          setState(stateSchema.parse(d.state));
          setOnboarding(!d.profile);
        }
      })
      .catch(() => {
        if (active)
          setError(
            "Saved learning could not be loaded. Restart before making changes.",
          );
      })
      .finally(() => {
        if (active) setReady(true);
      });
    fetchCatalog()
      .then(() => {
        if (active)
          setCatalog("Backend reachable · bundled demo curriculum active");
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  async function completeCurrentLesson() {
    let next;
    try {
      next = await transition({
        action: "complete",
        lessonId: lesson.id,
        state,
      });
    } catch {
      next = finishLesson(state, lesson.id);
    }
    if (await save(profile, next)) setStep(5);
  }
  async function reviewCurrentConcept(confidence: "revisit" | "comfortable") {
    if (!reviewItem) return;
    let next;
    try {
      next = await transition({
        action: "review",
        conceptId: reviewItem.conceptId,
        confidence,
        state,
      });
    } catch {
      next = review(state, reviewItem.conceptId, confidence);
    }
    if (await save(profile, next)) {
      setScreen("Today");
      setFeedback(false);
    }
  }
  async function save(
    nextProfile: PersonalLearningProfile | null,
    nextState: LearningState,
  ) {
    try {
      await AsyncStorage.setItem(
        "qalma.learning.v1",
        JSON.stringify({ profile: nextProfile, state: nextState }),
      );
      setProfile(nextProfile);
      setState(nextState);
      setError("");
      return true;
    } catch {
      setError("Progress could not be saved on this device. Please try again.");
      return false;
    }
  }
  function start(id: string) {
    setLessonId(id);
    setStep(0);
    setAnswer("");
    setFeedback(false);
    setScreen("Lesson");
  }
  const lesson = lessons.find((l) => l.id === lessonId)!,
    plan = profile ? today(profile, state) : null,
    q = questions[qIndex];
  const reviewItem = plan?.due[0] ?? state.reviewQueue[0],
    reviewLesson = lessons.find((l) => l.term.id === reviewItem?.conceptId);
  const button = (label: string, onPress: () => void, secondary = false) => (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.button, secondary && styles.secondary]}
    >
      <Text style={[styles.buttonText, secondary && { color: c.ivory }]}>
        {label}
      </Text>
    </Pressable>
  );
  if (!ready)
    return (
      <SafeAreaView style={styles.root}>
        <ActivityIndicator color={c.gold} />
      </SafeAreaView>
    );
  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Image
          source={require("./assets/qalma-wordmark.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        {!onboarding && button("Profile", () => setScreen("Profile"), true)}
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {error ? (
          <Text accessibilityRole="alert" style={styles.note}>
            {error}
          </Text>
        ) : null}
        {onboarding ? (
          <>
            <Text style={styles.kicker}>
              YOUR OWN PATH · {Math.min(qIndex + 1, questions.length)} /{" "}
              {questions.length}
            </Text>
            {q ? (
              <>
                <Text style={styles.title}>{q.title}</Text>
                <Text style={styles.body}>{q.note}</Text>
                {q.options.length ? (
                  q.options.map((option) => {
                    const selected = answers[q.key]?.includes(option);
                    return (
                      <Pressable
                        key={option}
                        accessibilityRole="button"
                        accessibilityState={{ selected: !!selected }}
                        style={[styles.option, selected && styles.selected]}
                        onPress={() =>
                          setAnswers({
                            ...answers,
                            [q.key]: q.multi
                              ? selected
                                ? (answers[q.key] ?? []).filter(
                                    (x) => x !== option,
                                  )
                                : [...(answers[q.key] ?? []), option]
                              : [option],
                          })
                        }
                      >
                        <Text style={styles.body}>
                          {option}
                          {selected ? " ✓" : ""}
                        </Text>
                      </Pressable>
                    );
                  })
                ) : (
                  <TextInput
                    style={styles.input}
                    accessibilityLabel="Optional regions"
                    placeholder="Optional place or region"
                    placeholderTextColor={c.gold}
                    value={answers[q.key]?.[0] ?? ""}
                    onChangeText={(v) =>
                      setAnswers({ ...answers, [q.key]: [v] })
                    }
                  />
                )}{" "}
                {button(qIndex >= 6 ? "Continue / skip" : "Continue", () => {
                  if (qIndex >= 6 || answers[q.key]?.length)
                    setQIndex(qIndex + 1);
                })}
                {qIndex > 0 &&
                  button("Back", () => setQIndex(qIndex - 1), true)}
              </>
            ) : (
              <>
                <Text style={styles.title}>A path of your own.</Text>
                <Text style={styles.body}>
                  {
                    journeys.find(
                      (j) => j.id === buildProfile(answers).primaryJourney,
                    )?.title
                  }
                </Text>
                <Text style={styles.body}>
                  Start with one five-minute lesson. Your preferences stay on
                  this device.
                </Text>
                {button("Build my Journey", () => {
                  void save(buildProfile(answers), state).then((ok) => {
                    if (ok) {
                      setOnboarding(false);
                      setScreen("Today");
                    }
                  });
                })}
                {button("Edit answers", () => setQIndex(0), true)}
              </>
            )}
          </>
        ) : screen === "Today" ? (
          <>
            <Text style={styles.kicker}>YOUR DAILY MOMENT</Text>
            <Text style={styles.title}>A little wiser.\nEvery day.</Text>
            <View style={styles.hero}>
              <Text style={styles.kicker}>YOUR NEXT LESSON · 5 MIN</Text>
              <Text style={styles.heading}>
                {plan?.nextLesson?.title ?? "Your Journey is complete."}
              </Text>
              <Text style={styles.body}>{plan?.journey.purpose}</Text>
              {plan?.nextLesson
                ? button("Start my lesson →", () => start(plan.nextLesson!.id))
                : button("Explore another Journey", () => setScreen("Learn"))}
            </View>
            {button(
              `Review · ${plan?.due.length ?? 0} due`,
              () => {
                setScreen("Review");
                setAnswer("");
                setFeedback(false);
              },
              true,
            )}
            <Text style={styles.body}>
              {Object.keys(state.completedLessons).length} lessons learned ·{" "}
              {state.learningDays.length} learning days
            </Text>
          </>
        ) : screen === "Learn" ? (
          <>
            <Text style={styles.kicker}>FOLLOW YOUR CURIOSITY</Text>
            <Text style={styles.title}>Your Journeys</Text>
            {journeys.map((j) => (
              <View key={j.id} style={styles.section}>
                <Text style={styles.heading}>{j.title}</Text>
                <Text style={styles.body}>{j.purpose}</Text>
                <Text style={styles.note}>
                  {state.journeyProgress[j.id] ?? 0} / 5 lessons
                </Text>
                {button(
                  "Make this my Journey",
                  () => {
                    if (profile)
                      void save(
                        {
                          ...profile,
                          primaryJourney: j.id,
                          activeJourneys: [
                            ...new Set([...profile.activeJourneys, j.id]),
                          ],
                        },
                        state,
                      );
                  },
                  true,
                )}
                {lessons
                  .filter((l) => l.journey === j.id)
                  .map((l) => (
                    <Pressable
                      key={l.id}
                      onPress={() => start(l.id)}
                      style={styles.option}
                    >
                      <Text style={styles.body}>
                        {state.completedLessons[l.id] ? "✓ " : ""}
                        {l.title} →
                      </Text>
                    </Pressable>
                  ))}
              </View>
            ))}
          </>
        ) : screen === "Lesson" ? (
          <>
            <Text style={styles.kicker}>LESSON · {step + 1} / 6</Text>
            {step === 0 ? (
              <>
                <Text style={styles.title}>{lesson.title}</Text>
                <Text style={styles.body}>{lesson.question}</Text>
              </>
            ) : step === 1 ? (
              <>
                <Text style={styles.title}>{lesson.term.title}</Text>
                <Text style={styles.arabic}>{lesson.term.arabic}</Text>
                <Text style={styles.body}>{lesson.term.meaning}</Text>
              </>
            ) : step === 2 ? (
              <>
                <Text style={styles.title}>Connect the idea.</Text>
                <View style={styles.hero}>
                  <Text style={styles.heading}>{lesson.term.title}</Text>
                  <Text style={styles.body}>↓</Text>
                  <Text style={styles.body}>{lesson.term.meaning}</Text>
                </View>
                <Text style={styles.body}>
                  Think of a moment when this idea could matter in your day.
                </Text>
              </>
            ) : step === 3 ? (
              <>
                <Text style={styles.title}>Keep the context.</Text>
                <Text style={styles.body}>
                  An introductory explanation, awaiting specialist review.
                  Follow the source context in the web glossary.
                </Text>
                {button(
                  "Open source context ↗",
                  () => {
                    const origin = process.env.EXPO_PUBLIC_API_URL;
                    if (origin?.startsWith("https://"))
                      void Linking.openURL(
                        `${origin}/glossary/${lesson.term.id}`,
                      );
                    else
                      setError(
                        "Set the public API URL to open source context.",
                      );
                  },
                  true,
                )}
              </>
            ) : step === 4 ? (
              <>
                <Text style={styles.title}>What stayed with you?</Text>
                <Text style={styles.body}>{lesson.question}</Text>
                <TextInput
                  accessibilityLabel="Your recall answer"
                  multiline
                  style={styles.input}
                  value={answer}
                  onChangeText={setAnswer}
                  maxLength={1200}
                />
                {button("Review my answer", () => setFeedback(true))}
                {feedback && (
                  <>
                    <Text style={styles.kicker}>SELF-REVIEW · NO AI SCORE</Text>
                    <Text style={styles.body}>{lesson.term.meaning}</Text>
                    <Text style={styles.body}>
                      Compare the main idea with your answer. What would you
                      add?
                    </Text>
                  </>
                )}
              </>
            ) : (
              <>
                <Text style={styles.title}>
                  Something new, now part of your path.
                </Text>
                <Text style={styles.body}>
                  Lesson complete. Review this concept tomorrow.
                </Text>
                <Text style={styles.body}>
                  {state.journeyProgress[lesson.journey] ?? 0} / 5 lessons
                </Text>
                {button("Back to Today", () => setScreen("Today"))}
              </>
            )}
            {step < 4 && button("Continue →", () => setStep(step + 1))}
            {step === 4 &&
              feedback &&
              button("Complete lesson", () => {
                void completeCurrentLesson();
              })}
            {step < 5 && button("Leave lesson", () => setScreen("Today"), true)}
          </>
        ) : screen === "Review" ? (
          <>
            <Text style={styles.title}>Bring it back to mind.</Text>
            {reviewLesson ? (
              <>
                <Text style={styles.body}>{reviewLesson.question}</Text>
                <Text style={styles.note}>
                  {plan?.due.length ? "Due now" : "Optional early practice"}
                </Text>
                <TextInput
                  accessibilityLabel="Your review answer"
                  multiline
                  style={styles.input}
                  value={answer}
                  onChangeText={setAnswer}
                />
                {button("Compare my answer", () => setFeedback(true))}
                {feedback && (
                  <>
                    <Text style={styles.body}>{reviewLesson.term.meaning}</Text>
                    <Text style={styles.note}>
                      Your own confidence, not an AI assessment.
                    </Text>
                    {(["revisit", "comfortable"] as const).map((conf) => (
                      <View key={conf}>
                        {button(
                          conf === "revisit"
                            ? "Practise again tomorrow"
                            : "Feeling comfortable",
                          () => {
                            void reviewCurrentConcept(conf);
                          },
                        )}
                      </View>
                    ))}
                  </>
                )}
              </>
            ) : (
              <Text style={styles.body}>
                Complete a lesson to start your review queue.
              </Text>
            )}
          </>
        ) : screen === "Library" ? (
          <>
            <Text style={styles.title}>What you’re taking with you.</Text>
            <Text style={styles.heading}>Your milestones</Text>
            <Text style={styles.body}>
              {milestones(state).firstLesson
                ? "✓ First lesson learned"
                : "Your first lesson is waiting."}
            </Text>
            <Text style={styles.body}>
              {state.learningDays.length} learning days ·{" "}
              {milestones(state).completedJourneys.length} completed Journeys
            </Text>
            {lessons
              .filter((l) => state.completedLessons[l.id])
              .map((l) => (
                <Pressable
                  key={l.id}
                  style={styles.option}
                  onPress={() => start(l.id)}
                >
                  <Text style={styles.body}>{l.term.title} →</Text>
                </Pressable>
              ))}
          </>
        ) : screen === "Give" ? (
          <>
            <Text style={styles.kicker}>SMALL ACTS, REAL CARE</Text>
            <Text style={styles.title}>Make room for kindness.</Text>
            <Text style={styles.body}>
              Explore official humanitarian appeals in Qalma. Donations happen
              with the organisation, never inside this app.
            </Text>
            {button("Open Give ↗", () => {
              const origin = process.env.EXPO_PUBLIC_API_URL;
              if (origin?.startsWith("https://"))
                void Linking.openURL(`${origin}/give`);
              else
                setError(
                  "Set EXPO_PUBLIC_API_URL to open the existing Give service.",
                );
            })}
          </>
        ) : (
          <>
            <Text style={styles.title}>Your Qalma</Text>
            <Text style={styles.body}>
              {profile?.dailyMinutes} minutes a day · {profile?.knowledgeLevel}
            </Text>
            <Text style={styles.note}>{catalog}</Text>
            <Text style={styles.body}>
              Progress is saved on this device. Cloud sync and live tutoring are
              not enabled.
            </Text>
            {button("Edit learning preferences", () => {
              setAnswers({});
              setQIndex(0);
              setOnboarding(true);
            })}
          </>
        )}
      </ScrollView>
      {!onboarding && screen !== "Lesson" && (
        <View style={styles.tabs}>
          {(["Today", "Learn", "Library", "Give"] as const).map((tab) => (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: screen === tab }}
              key={tab}
              style={styles.tab}
              onPress={() => setScreen(tab)}
            >
              <Text
                style={{
                  color: screen === tab ? c.gold : c.ivory,
                  fontWeight: screen === tab ? "700" : "400",
                }}
              >
                {tab}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.charcoal },
  header: {
    paddingHorizontal: 22,
    paddingTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: { width: 112, height: 38 },
  content: { padding: 25, paddingBottom: 45 },
  title: {
    fontSize: 38,
    lineHeight: 44,
    color: c.ivory,
    fontWeight: "700",
    marginVertical: 22,
    letterSpacing: -1.2,
  },
  heading: {
    fontSize: 26,
    lineHeight: 33,
    color: c.ivory,
    fontWeight: "600",
    marginVertical: 12,
  },
  body: { fontSize: 17, lineHeight: 27, color: c.ivory, marginVertical: 10 },
  kicker: { color: c.gold, fontSize: 10, letterSpacing: 1.5, marginTop: 15 },
  hero: {
    backgroundColor: c.emerald,
    padding: 24,
    borderRadius: 28,
    marginVertical: 20,
  },
  button: {
    backgroundColor: c.ivory,
    padding: 17,
    borderRadius: 30,
    alignItems: "center",
    marginVertical: 10,
  },
  buttonText: { color: c.emerald, fontWeight: "700", fontSize: 15 },
  secondary: {
    backgroundColor: "transparent",
    borderColor: c.gold,
    borderWidth: 1,
  },
  option: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#C9A96B66",
    marginVertical: 6,
  },
  selected: { backgroundColor: c.emerald, borderColor: c.gold },
  input: {
    color: c.ivory,
    borderColor: c.gold,
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    minHeight: 110,
    fontSize: 17,
    textAlignVertical: "top",
    marginVertical: 15,
  },
  note: { fontSize: 12, lineHeight: 20, color: c.gold, marginVertical: 10 },
  section: {
    borderBottomColor: "#C9A96B55",
    borderBottomWidth: 1,
    paddingVertical: 22,
  },
  arabic: {
    fontSize: 72,
    color: c.gold,
    textAlign: "center",
    marginVertical: 25,
  },
  tabs: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderColor: "#C9A96B55",
    paddingBottom: 12,
  },
  tab: { flex: 1, alignItems: "center", paddingVertical: 20 },
});
