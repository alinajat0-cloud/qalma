import { QalmaArt } from "../visuals/art";
import { getOnboardingAsset } from "../../../../packages/visuals/registry";
import { useEffect } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { useLearning } from "../state/learning";
import {
  Screen,
  Title,
  Body,
  Kicker,
  Button,
  Progress,
  styles,
} from "../components/ui";
import {
  onboardingPages,
  experiences,
  depths,
  freshOnboardingProfile,
  completeOnboarding,
  getOnboardingRecommendation,
} from "../../../../packages/learning/product/preferences";
import { curriculumIndex } from "../../../../packages/learning/graph";
import type { PersonalLearningProfile } from "../../../../packages/learning/model";
import { trackLearningEvent } from "../../../../packages/learning/analytics";
export default function Onboarding() {
  const d = useLearning(),
    p = d.profile ?? freshOnboardingProfile(),
    step = p.onboardingStep ?? (p.onboardingComplete ? 5 : 0),
    page = onboardingPages[step];
  useEffect(() => {
    trackLearningEvent({ name: "onboarding_started" });
  }, []);
  const update = (change: Partial<PersonalLearningProfile>) =>
    d.update((old) => ({
      ...old,
      profile: { ...(old.profile ?? freshOnboardingProfile()), ...change },
    }));
  const recommendation = getOnboardingRecommendation(p, d.state, new Date());
  const journey = recommendation.recommendedLearning
    ? curriculumIndex.getJourney(recommendation.recommendedLearning.journeyId)
    : undefined;
  async function finish() {
    const ok = await d.update((old) => ({
      ...old,
      profile: completeOnboarding(old.profile ?? p, old.state, new Date()),
    }));
    if (ok) {
      trackLearningEvent({ name: "onboarding_completed" });
      router.replace("/(tabs)");
    }
  }
  return (
    <Screen key={step}>
      <Progress done={step} total={6} />
      <Kicker>
        {step < 5 ? `MEET QALMA · ${step + 1} / 5` : "YOUR STARTING POINT"}
      </Kicker>
      <QalmaArt
        asset={getOnboardingAsset(step)}
        label={page?.title ?? "Your personal Journey"}
        height={200}
      />
      <Title>{page?.title ?? "A good place to begin."}</Title>
      <Body>
        {page?.body ??
          "Your path is ready. Your learning and reviews stay on this device."}
      </Body>
      {step < 5 ? (
        <>
          <Button
            label="Continue"
            disabled={d.busy}
            onPress={() => {
              void update({ onboardingStep: step + 1 });
            }}
          />
          <Button
            label="Skip introduction"
            secondary
            disabled={d.busy}
            onPress={() => {
              void update({ onboardingStep: 5 });
            }}
          />
        </>
      ) : step === 5 ? (
        <>
          <Body>This beta is for adults aged 18 and over.</Body>
          <Button
            label="I am 18 or older"
            selected={!!p.onboardingAdultConfirmed}
            secondary={!p.onboardingAdultConfirmed}
            disabled={d.busy}
            onPress={() => {
              void update({
                onboardingAdultConfirmed: !p.onboardingAdultConfirmed,
              });
            }}
          />
          <Kicker>HOW FAMILIAR ARE YOU WITH ISLAMIC STUDIES?</Kicker>
          {experiences.map((e) => (
            <Button
              key={e.id}
              label={e.label}
              selected={p.learnerExperience === e.id}
              secondary={p.learnerExperience !== e.id}
              disabled={d.busy}
              onPress={() => {
                void update({
                  learnerExperience: e.id,
                  contentDepth: e.depth,
                  newToTerminology: e.id === "beginning",
                });
              }}
            />
          ))}
          <Kicker>CHOOSE YOUR DEPTH</Kicker>
          <Body>
            Depth changes the explanation, not your place in the Journey.
          </Body>
          {depths.map((depth) => (
            <Button
              key={depth.id}
              label={`${depth.label} — ${depth.description}`}
              selected={p.contentDepth === depth.id}
              secondary={p.contentDepth !== depth.id}
              disabled={d.busy}
              onPress={() => {
                trackLearningEvent({ name: "onboarding_depth_selected" });
                void update({ contentDepth: depth.id });
              }}
            />
          ))}
          <Kicker>WHAT INTERESTS YOU? OPTIONAL</Kicker>
          <Body>
            Choose up to three areas. These guide suggestions; they aren’t a
            commitment.
          </Body>
          {curriculumIndex.data.domains.map((domain) => {
            const selected = domain.subjectIds.some((id) =>
              p.interestedSubjectIds?.includes(id),
            );
            const count = curriculumIndex.data.domains.filter((d) =>
              d.subjectIds.some((id) => p.interestedSubjectIds?.includes(id)),
            ).length;
            return (
              <Button
                key={domain.id}
                label={domain.title}
                selected={selected}
                secondary={!selected}
                disabled={d.busy || (!selected && count >= 3)}
                onPress={() => {
                  trackLearningEvent({ name: "onboarding_interest_selected" });
                  void update({
                    interestedSubjectIds: selected
                      ? (p.interestedSubjectIds ?? []).filter(
                          (id) => !domain.subjectIds.includes(id),
                        )
                      : [
                          ...new Set([
                            ...(p.interestedSubjectIds ?? []),
                            ...domain.subjectIds,
                          ]),
                        ],
                  });
                }}
              />
            );
          })}
          <Button
            label="Skip interests"
            secondary
            disabled={d.busy}
            onPress={() => {
              void update({
                interestedSubjectIds: [],
                onboardingStep: p.onboardingAdultConfirmed ? 6 : 5,
              });
            }}
          />
          <Button
            label="See my starting Journey"
            disabled={d.busy || !p.onboardingAdultConfirmed}
            onPress={() => {
              void update({ onboardingStep: 6 });
            }}
          />
        </>
      ) : (
        <>
          <View style={styles.row}>
            <Kicker>YOUR RECOMMENDED JOURNEY</Kicker>
            <Text style={styles.heading}>
              {journey?.title ?? "Your place is saved"}
            </Text>
            <Body>
              {journey?.description ??
                "We’ll show available learning on Today."}
            </Body>
            <Body>
              {depths.find((depth) => depth.id === p.contentDepth)?.label} depth
              · change it any time
            </Body>
          </View>
          <Body>{recommendation.reason}</Body>
          <Button
            label={d.busy ? "Saving…" : "Go to Today"}
            disabled={d.busy || !p.onboardingAdultConfirmed}
            onPress={() => {
              void finish();
            }}
          />
        </>
      )}
      {step > 0 && (
        <Button
          label="Back"
          secondary
          disabled={d.busy}
          onPress={() => {
            void update({ onboardingStep: step - 1 });
          }}
        />
      )}
    </Screen>
  );
}
