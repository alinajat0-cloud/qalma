"use client";
import { useEffect, useState } from "react";
import {
  emptyState,
  profileSchema,
  stateSchema,
  type PersonalLearningProfile,
  type LearningState,
} from "@/lib/daily/model";
export function useDaily() {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<PersonalLearningProfile | null>(null);
  const [state, setState] = useState<LearningState>(emptyState);
  const [error, setError] = useState("");
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const p = profileSchema.safeParse(
          JSON.parse(localStorage.getItem("qalma.daily.profile.v1") ?? "null"),
        );
        if (p.success) setProfile(p.data);
        const s = stateSchema.safeParse(
          JSON.parse(localStorage.getItem("qalma.daily.state.v1") ?? "null"),
        );
        if (s.success) setState(s.data);
      } catch {
        setError(
          "Your saved learning could not be read. Your older library is still available.",
        );
      }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  function saveProfile(p: PersonalLearningProfile) {
    try {
      localStorage.setItem("qalma.daily.profile.v1", JSON.stringify(p));
      setProfile(p);
      return true;
    } catch {
      setError(
        "This browser cannot save your path. Enable browser storage and try again.",
      );
      return false;
    }
  }
  function saveState(s: LearningState) {
    try {
      localStorage.setItem("qalma.daily.state.v1", JSON.stringify(s));
      setState(s);
      return true;
    } catch {
      setError(
        "Progress could not be saved. Please enable browser storage and try again.",
      );
      return false;
    }
  }
  return { ready, profile, state, saveProfile, saveState, error };
}
