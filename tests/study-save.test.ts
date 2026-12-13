import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { assess } from "../app/study-actions";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
const deck = "3583c3b1-74c3-4a86-9f8a-692554cd8104";
const card = "90a6b29d-26d5-4813-99a2-b0116bb90462";

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://example.invalid");
  vi.stubEnv("SUPABASE_SECRET_KEY", "test-only");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test.each([[2, "got", 3], [5, "got", 5], [1, "missed", 1], [4, "missed", 1]] as const)(
  "conditional update from %i with %s confirms returned row", async (expected, grade, result) => {
    let saved = expected as number;
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      const params = new URL(url).searchParams;
      if (init.method !== "PATCH" || params.get("deck_id") !== "eq." + deck ||
          params.get("id") !== "eq." + card || params.get("box") !== "eq." + saved) {
        return Response.json([]);
      }
      saved = JSON.parse(String(init.body)).box;
      return Response.json([{ id: card, box: saved }]);
    });
    expect(await assess(deck, card, expected, grade)).toBe("saved");
    expect(saved).toBe(result);
  },
);

test.each([
  ["bad", card, 1, "got"], [deck, "bad", 1, "got"], [deck, card, 0, "got"],
  [deck, card, 6, "got"], [deck, card, 1.5, "got"], [deck, card, "2", "got"],
  [deck, card, 2, 5], [deck, card, 2, "other"],
])("invalid input cannot write", async (d, c, box, grade) => {
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  expect(await assess(d, c, box, grade)).toBe("failed");
  expect(request).not.toHaveBeenCalled();
});

test.each([
  [200, [], "conflict"], [200, [{ id: card, box: 5 }], "uncertain"],
  [403, { code: "42501" }, "failed"], [503, {}, "uncertain"], [408, {}, "uncertain"],
  [0, {}, "uncertain"],
] as const)("update response %i %j", async (status, body, outcome) => {
  const request = vi.fn(async () => {
    if (!status) throw Error("response lost");
    return Response.json(body, { status });
  });
  vi.stubGlobal("fetch", request);
  expect(await assess(deck, card, 2, "got")).toBe(outcome);
  expect(request).toHaveBeenCalledTimes(1);
});
