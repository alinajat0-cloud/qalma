import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Button, Body, Kicker } from "./ui";
const key = "qalma.reminder-preference.v1";
/** Records interest only; no OS permission or fake notification scheduling. */
export function ReminderPreference() {
  const [choice, setChoice] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    void AsyncStorage.getItem(key)
      .then((value) => {
        setChoice(value);
        setReady(true);
      })
      .catch(() => setError(true));
  }, []);
  async function choose(value: string) {
    try {
      await AsyncStorage.setItem(key, value);
      setChoice(value);
    } catch {
      setError(true);
    }
  }
  if (error && !ready)
    return (
      <Body>
        Reminder preferences are unavailable on this device. No notification has
        been scheduled.
      </Body>
    );
  if (!ready || choice) return null;
  return (
    <>
      <Kicker>MAKE A LITTLE SPACE TOMORROW</Kicker>
      <Body>When would a learning reminder suit you?</Body>
      <Body>
        Reminders are not available yet. This saves a preference on your device
        only; no notification is scheduled.
      </Body>
      {["Morning", "Afternoon", "Evening", "Not now"].map((value) => (
        <Button
          key={value}
          label={value}
          secondary
          onPress={() => void choose(value)}
        />
      ))}
      {error && (
        <Body>
          Your preference could not be saved. You can try again later.
        </Body>
      )}
    </>
  );
}
