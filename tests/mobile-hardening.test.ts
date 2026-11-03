import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { playbackDeadline } from "../packages/visuals/playback";
import { assetEntries } from "../packages/visuals/registry";

describe("Decorative playback failure deadline", () => {
  it("allows each supplied clip to finish, with bounded loading time", () => {
    for (const a of assetEntries.filter((a) => a.format === "mp4")) {
      expect(playbackDeadline(a.duration)).toBeGreaterThan(a.duration * 1000);
      expect(playbackDeadline(a.duration)).toBeLessThanOrEqual(60000);
    }
  });
  it.each([NaN, Infinity, -1, 0, 1e9])(
    "remains bounded for invalid duration %s",
    (value) => {
      expect(playbackDeadline(value)).toBeGreaterThanOrEqual(10000);
      expect(playbackDeadline(value)).toBeLessThanOrEqual(60000);
    },
  );
});

/** Exercise the actual Metro middleware without booting Metro or native modules. */
function middleware() {
  const next = vi.fn();
  const upstream = vi.fn(() => next);
  const context = {
    module: {
      exports: {} as {
        server: {
          enhanceMiddleware: (
            m: unknown,
            s: unknown,
          ) => (req: { url: string }, res: object, done: unknown) => void;
        };
      },
    },
    require: (id: string) =>
      id === "path"
        ? path
        : {
            getDefaultConfig: () => ({
              resolver: {},
              server: { enhanceMiddleware: upstream },
            }),
          },
    __dirname: path.resolve("apps/mobile"),
    URL,
  };
  vm.runInNewContext(
    fs.readFileSync("apps/mobile/metro.config.js", "utf8"),
    context,
  );
  return {
    handle: context.module.exports.server.enhanceMiddleware(next, {}),
    next,
    upstream,
  };
}
function request(value: string) {
  return `/assets/?unstable_path=${encodeURIComponent(value)}&platform=ios`;
}
describe("Stage 9 Metro asset boundary", () => {
  it("does not swallow or retry a downstream middleware failure", () => {
    const { handle, next } = middleware();
    next.mockImplementation(() => {
      throw new Error("upstream failure");
    });
    expect(() => handle({ url: "/index.bundle" }, {}, undefined)).toThrow(
      "upstream failure",
    );
    expect(next).toHaveBeenCalledTimes(1);
  });
  it("normalizes the observed local double encoding and preserves filename and query", () => {
    const { handle, next, upstream } = middleware();
    const req = { url: request(".%2Fassets%2Fapproved%2Fjourney-covers") };
    handle(req, {}, undefined);
    const url = new URL(req.url, "http://localhost");
    expect(url.searchParams.get("unstable_path")).toBe(
      "./assets/approved/journey-covers",
    );
    expect(url.searchParams.get("platform")).toBe("ios");
    expect(next).toHaveBeenCalledTimes(1);
    expect(upstream).toHaveBeenCalledTimes(1);
  });
  it.each([
    "https://example.org" + request(".%2Fassets%2Fapproved"),
    "//example.org" + request(".%2Fassets%2Fapproved"),
    "/other/?unstable_path=.%252Fassets%252Fapproved",
    request("./assets/approved/subject covers"),
    request(".%2Fassets%2F..%2Fprivate"),
    request(".%2Fassets%2F%252e%252e%252fprivate"),
    request(".%2Fassets%2F%255cprivate"),
    request(".%2Fassets%2F%00private"),
    request(".%2Fassets%2F%5cprivate"),
    request(".%2Fassets%2F%invalid"),
  ])("leaves unsupported or unsafe input unchanged: %s", (input) => {
    const { handle, next } = middleware();
    const req = { url: input };
    handle(req, {}, undefined);
    expect(req.url).toBe(input);
    expect(next).toHaveBeenCalledTimes(1);
  });
  it("is idempotent across repeated handling", () => {
    const { handle } = middleware();
    const req = { url: request(".%2Fassets%2Fapproved%2Fsubject covers") };
    handle(req, {}, undefined);
    const once = req.url;
    handle(req, {}, undefined);
    expect(req.url).toBe(once);
  });
});
