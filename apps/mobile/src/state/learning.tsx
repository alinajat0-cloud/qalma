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
type Snapshot = {
  profile: PersonalLearningProfile | null;
  state: LearningState;
};
type Store = Snapshot & {
  ready: boolean;
  busy: boolean;
  error: string;
  blocked: boolean;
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
      .then((raw) => {
        if (!active) return;
        if (raw) {
          const d = JSON.parse(raw);
          const valid = {
            profile: d.profile ? profileSchema.parse(d.profile) : null,
            state: stateSchema.parse(d.state),
          };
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
        profile: profileSchema.nullable().parse(candidate.profile),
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
  return (
    <Context.Provider value={{ ...data, ready, busy, error, blocked, update }}>
      {children}
    </Context.Provider>
  );
}
export function useLearning() {
  const value = useContext(Context);
  if (!value) throw new Error("LearningProvider missing");
  return value;
}
