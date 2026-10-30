import { useEffect, useRef, useState } from "react";
import { Linking, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  getGiveProjectModel,
  handoffMessage,
  openGiveDonation,
  type GiveHandoffState,
} from "../../../../../packages/giving/maturity/service";
import { checkGiveHandoff } from "../../../../../packages/giving/maturity/remote";
import { apiOrigin } from "../../api";
import { ContextSheet } from "../../components/context-sheet";
import { GiveTitle, GiveSourceButton } from "../../components/give-context";
import { Screen, Body, Kicker, Button, styles } from "../../components/ui";
export default function GiveProject() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const project = getGiveProjectModel(id);
  const [sheet, setSheet] = useState<"partner" | "evidence" | "handoff" | null>(
    null,
  );
  const [handoff, setHandoff] = useState<GiveHandoffState>("idle");
  const [busy, setBusy] = useState(false);
  const attempt = useRef(0);
  useEffect(
    () => () => {
      attempt.current++;
    },
    [id],
  );
  function cancelHandoff() {
    attempt.current++;
    setBusy(false);
    setHandoff("cancelled");
    setSheet(null);
  }
  const close = () => {
    setSheet(null);
  };
  if (!project)
    return (
      <Screen back>
        <GiveTitle>Project not found</GiveTitle>
        <Body>This project is not available.</Body>
      </Screen>
    );
  async function confirm() {
    if (busy || !project?.donation) return;
    setBusy(true);
    const currentAttempt = ++attempt.current;
    const checked = await checkGiveHandoff(
      apiOrigin,
      project.id,
      project.donation.url,
    );
    if (attempt.current !== currentAttempt) return;
    const result =
      checked === "available"
        ? await openGiveDonation({
            projectId: project.id,
            confirmed: true,
            online: true,
            open: Linking.openURL,
          })
        : checked;
    if (attempt.current !== currentAttempt) return;
    setHandoff(result);
    setBusy(false);
    setSheet(null);
  }
  return (
    <Screen back>
      <Kicker>
        {project.status === "active" && project.donation
          ? "REVIEWED PROJECT"
          : "PROJECT RECORD"}
      </Kicker>
      <GiveTitle>{project.title}</GiveTitle>
      {project.place && (
        <Button
          secondary
          label={`Context: ${project.place.name}`}
          onPress={() => router.push(`/give/place/${project.place!.id}`)}
        />
      )}
      <Body>{project.summary}</Body>
      <Text style={styles.note}>
        {project.causes.map((c) => c.title).join(" · ")}
        {"\n"}Record updated {project.updatedAt}
        {project.stale ? " · fresh review needed" : ""}
      </Text>
      <Kicker>Status: {project.status}</Kicker>
      <Body>{project.availability}</Body>
      <View style={styles.hero}>
        <Text accessibilityRole="header" style={styles.heading}>
          Who is responsible?
        </Text>
        <Body>{project.partner?.name ?? "Partner unavailable"}</Body>
        <Text style={styles.note}>
          {project.trust.partnerVerified
            ? "Partner details reviewed against listed sources"
            : "Partner review pending or no longer current"}
          {"\n"}Project checked:{" "}
          {project.trust.lastCheckedAt ?? "Not yet approved"}
          {"\n"}Next review: {project.trust.reviewDueAt ?? "Not scheduled"}
        </Text>
        <Button
          secondary
          label="Inspect partner details"
          onPress={() => setSheet("partner")}
        />
        <Button
          secondary
          label={`Inspect evidence (${project.evidence.length})`}
          onPress={() => setSheet("evidence")}
        />
      </View>
      <Text accessibilityRole="header" style={styles.heading}>
        Reported use and impact
      </Text>
      {!project.impact.length && (
        <Body>
          No reviewed impact claim is available. Qalma does not estimate what a
          donation would achieve.
        </Body>
      )}
      {project.impact.map((c, i) => (
        <View key={i} style={styles.row}>
          <Body>{c.text}</Body>
          <Text style={styles.note}>
            {c.attribution} · {c.asOf} · {c.scope}
          </Text>
          <GiveSourceButton id={c.sourceId} label={c.attribution} />
        </View>
      ))}
      {project.stories.map((s) => (
        <View key={s.id}>
          <Text accessibilityRole="header" style={styles.heading}>
            {s.title}
          </Text>
          <Body>{s.summary}</Body>
          <GiveSourceButton id={s.sourceId} label="Story attribution" />
        </View>
      ))}
      <Text style={styles.note}>
        Qalma informs and connects. The partner handles all payments and
        receipts. Your learning progress is separate from giving.
      </Text>
      {project.donation && (
        <Button
          label="Continue to giving options"
          onPress={() => {
            setHandoff("confirmation");
            setSheet("handoff");
          }}
        />
      )}
      {!!handoffMessage[handoff] && handoff !== "confirmation" && (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={styles.body}
        >
          {handoffMessage[handoff]}
        </Text>
      )}
      {sheet === "partner" && (
        <ContextSheet
          title="Partner details"
          close={close}
          closeLabel="Back to project"
        >
          <Body>{project.partner?.name ?? "Unknown partner"}</Body>
          <Body>
            {project.partner?.verified
              ? "Partner details checked against documented review requirements. This is not a guarantee of outcomes."
              : "This partner has not completed Qalma’s current documented review. An official-looking website alone is not verification."}
          </Body>
          {project.partner?.registration && (
            <Body>
              Registration: {project.partner.registration.jurisdiction} ·{" "}
              {project.partner.registration.number}
            </Body>
          )}
          {!project.partner?.registration && (
            <Body>Registration evidence has not yet been recorded.</Body>
          )}
          <Body>Website: {project.partner?.website ?? "Unavailable"}</Body>
          <Body>
            Last review: {project.partner?.lastCheckedAt ?? "Not completed"}
          </Body>
        </ContextSheet>
      )}
      {sheet === "evidence" && (
        <ContextSheet
          title="Project evidence"
          close={close}
          closeLabel="Back to project"
        >
          <Body>
            These links are source records. A partner appeal page does not
            establish every impact claim or complete a partner review.
          </Body>
          {!project.evidence.length && <Body>No evidence is available.</Body>}
          {project.evidence.map((e) => (
            <View key={e.id} style={styles.row}>
              <Body>{e.title}</Body>
              <Text style={styles.note}>
                {e.source.publisher} · {e.source.reportDate}
                {"\n"}
                {e.source.role.replaceAll("_", " ")} · checked {e.checkedAt}
                {"\n"}Supports: {e.supports.join(", ")}
              </Text>
              <GiveSourceButton id={e.source.id} label={e.source.publisher} />
            </View>
          ))}
        </ContextSheet>
      )}
      {sheet === "handoff" && project.donation && (
        <ContextSheet
          title="You’re leaving Qalma"
          close={cancelHandoff}
          closeLabel="Cancel — stay in Qalma"
        >
          <Body>Donation handled by {project.donation.partner}.</Body>
          <Body>{project.donation.notice}</Body>
          <Body>
            A connection and current project checks are required. Opening the
            page does not confirm a donation.
          </Body>
          <Button
            disabled={busy}
            label={
              busy ? "Checking current availability…" : "Continue to partner"
            }
            onPress={() => {
              void confirm();
            }}
          />
        </ContextSheet>
      )}
    </Screen>
  );
}
