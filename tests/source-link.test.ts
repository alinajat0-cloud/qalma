import { expect, it, vi } from "vitest";
import { openOriginalSource } from "../packages/learning/source-link";
it("opens the canonical HTTPS source only on request", async () => {
  const open = vi.fn().mockResolvedValue(undefined);
  expect(await openOriginalSource("https://example.org/source", open)).toBe(
    true,
  );
  expect(open).toHaveBeenCalledWith("https://example.org/source");
});
it("returns a recoverable failure when the OS cannot open a source", async () => {
  expect(
    await openOriginalSource(
      "https://example.org/source",
      vi.fn().mockRejectedValue(new Error("unavailable")),
    ),
  ).toBe(false);
});
it("does not dispatch malformed, credential-bearing or non-web source links", async () => {
  const open = vi.fn();
  for (const url of [
    "bad",
    "javascript:alert(1)",
    "file:///private/data",
    "https://user:secret@example.org",
  ]) {
    expect(await openOriginalSource(url, open)).toBe(false);
  }
  expect(open).not.toHaveBeenCalled();
});
