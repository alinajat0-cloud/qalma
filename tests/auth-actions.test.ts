import { beforeEach, describe, it, expect, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  requireUser: vi.fn(),
  signInWithOtp: vi.fn(),
  signOut: vi.fn(),
  single: vi.fn(),
  revalidatePath: vi.fn(),
}));
vi.mock("@/lib/supabase/server", () => ({ createClient: mocks.createClient }));
vi.mock("@/lib/auth/session", () => ({ requireUser: mocks.requireUser }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`REDIRECT:${path}`);
  },
}));
import { authenticate, updateProfile, signOut } from "../src/app/auth/actions";
const query = {
  update: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  select: vi.fn().mockReturnThis(),
  single: mocks.single,
};
const client = {
  auth: { signInWithOtp: mocks.signInWithOtp, signOut: mocks.signOut },
  from: vi.fn(() => query),
};
function form(values: Record<string, string>) {
  const f = new FormData();
  Object.entries(values).forEach(([key, value]) => f.set(key, value));
  return f;
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.createClient.mockResolvedValue(client);
  mocks.requireUser.mockResolvedValue({ user: { id: "owner-id" }, client });
});
describe("Auth and profile server actions", () => {
  it("never pretends to send an email in preview mode", async () => {
    mocks.createClient.mockResolvedValue(null);
    expect(
      (
        await authenticate(
          {},
          form({ email: "reader@example.com", mode: "magic" }),
        )
      ).error,
    ).toContain("not configured");
    expect(mocks.signInWithOtp).not.toHaveBeenCalled();
  });
  it("returns a friendly delivery failure without exposing provider details", async () => {
    mocks.signInWithOtp.mockResolvedValue({
      error: { message: "private provider diagnostic" },
    });
    const result = await authenticate(
      {},
      form({ email: "reader@example.com", mode: "magic" }),
    );
    expect(result.error).toContain("could not send");
    expect(JSON.stringify(result)).not.toContain("private provider");
  });
  it("does not report a profile saved when no row was updated", async () => {
    mocks.single.mockResolvedValue({ data: null, error: { code: "PGRST116" } });
    expect(
      (await updateProfile({}, form({ displayName: "Reader", bio: "" }))).error,
    ).toContain("could not be saved");
    expect(query.eq).toHaveBeenCalledWith("id", "owner-id");
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
  it("reports profile success only after database acknowledgement", async () => {
    mocks.single.mockResolvedValue({ data: { id: "owner-id" }, error: null });
    expect(
      (
        await updateProfile(
          {},
          form({ displayName: "Reader", bio: "Research interests" }),
        )
      ).message,
    ).toContain("updated");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/", "layout");
  });
  it("does not imply successful sign-out after a provider error", async () => {
    mocks.signOut.mockResolvedValue({ error: { message: "Unavailable" } });
    await expect(signOut()).rejects.toThrow("REDIRECT:/profile?error=signout");
  });
});
