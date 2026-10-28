import { normalizePreferences } from "../../../../packages/learning/product/preferences";
import { migrateMemory } from "../../../../packages/learning/memory/state";
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  emptyState,
  profileSchema,
  stateSchema,
  type PersonalLearningProfile,
  type LearningState,
} from "../../../../packages/learning";
import { preserveAndReset } from "../../../../packages/learning/recovery";
type Snapshot = {
  profile: PersonalLearningProfile | null;
  state: LearningState;
};
type Store = Snapshot & {
  ready: boolean;
  busy: boolean;
  error: string;
  blocked: boolean;
  recover: () => Promise<boolean>;
  update: (fn: (old: Snapshot) => Snapshot) => Promise<boolean>;
};
const Context = createContext<Store | null>(null);
export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Snapshot>({
    profile: null,
    state: emptyState,
  });
  const current = useRef(data),
    lock = useRef(false);
  const [ready, setReady] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [blocked, setBlocked] = useState(false);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem("qalma.learning.v1")
      .then(async (raw) => {
        if (!active) return;
        if (raw) {
          const d = JSON.parse(raw);
          const valid = {
            profile: d.profile
              ? normalizePreferences(profileSchema.parse(d.profile))
              : null,
            state: migrateMemory(stateSchema.parse(d.state)),
          };
          if (JSON.stringify(valid) !== raw)
            await AsyncStorage.setItem(
              "qalma.learning.v1",
              JSON.stringify(valid),
            );
          if (!active) return;
          current.current = valid;
          setData(valid);
        }
      })
      .catch(() => {
        if (active) {
          setBlocked(true);
          setError(
            "We could not read your saved learning. Restart the app to try again. Your saved data has not been overwritten.",
          );
        }
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);
  async function update(fn: (old: Snapshot) => Snapshot) {
    if (lock.current || blocked || !ready) return false;
    lock.current = true;
    setBusy(true);
    try {
      const candidate = fn(current.current);
      const next = {
        profile: candidate.profile
          ? normalizePreferences(profileSchema.parse(candidate.profile))
          : null,
        state: stateSchema.parse(candidate.state),
      };
      await AsyncStorage.setItem("qalma.learning.v1", JSON.stringify(next));
      current.current = next;
      setData(next);
      setError("");
      return true;
    } catch {
      setError("Your change could not be saved. Please try again.");
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function recover() {
    if (lock.current || !blocked) return false;
    lock.current = true;
    setBusy(true);
    try {
      const next = { profile: null, state: stateSchema.parse(emptyState) };
      await preserveAndReset(AsyncStorage, JSON.stringify(next));
      current.current = next;
      setData(next);
      setBlocked(false);
      setError("");
      return true;
    } catch {
      setError(
        "We could not keep a recovery copy. Nothing has been reset. Free some device storage and try again.",
      );
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <Context.Provider
      value={{ ...data, ready, busy, error, blocked, update, recover }}
    >
      {children}
    </Context.Provider>
  );
}
export function useLearning() {
  const value = useContext(Context);
  if (!value) throw new Error("LearningProvider missing");
  return value;
}
