/** The native shell supplies Linking; failure keeps the learner in Qalma. */
export async function openOriginalSource(
  url: string,
  open: (url: string) => Promise<unknown>,
): Promise<boolean> {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password)
      return false;
    await open(url);
    return true;
  } catch {
    return false;
  }
}
