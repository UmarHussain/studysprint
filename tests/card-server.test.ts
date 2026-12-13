import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createCard, getDeck } from "../lib/server/cards";
import { insertCard, readDeck } from "../lib/server/supabase";

vi.mock("server-only", () => ({}));
const id = "3583c3b1-74c3-4a86-9f8a-692554cd8104";
const deck = "90a6b29d-26d5-4813-99a2-b0116bb90462";
const card = { id, deck_id: deck, front: "Q", back: "A", box: 1 };

test.each([
  ["bad", deck, "Q", "A"], [id, "bad", "Q", "A"],
  [id, deck, " ", "A"], [id, deck, "Q", "x".repeat(201)],
])("server rejects invalid requests", async (key, parent, front, back) => {
  const insert = vi.fn();
  expect((await createCard(key, parent, front, back, insert)).error).toBeTruthy();
  expect(insert).not.toHaveBeenCalled();
});

test("saves trimmed cards in box 1 and allows intentional duplicates", async () => {
  const insert = vi.fn();
  for (const key of [id, deck]) {
    expect(await createCard(key, deck, " Q ", " A ", insert)).toEqual({ error: null });
  }
  expect(insert.mock.calls).toEqual([[card], [{ ...card, id: deck }]]);
});

test("confirmed failure gives safe feedback", async () => {
  const result = await createCard(id, deck, "Q", "A", async () => { throw Error("internal"); });
  expect(result.error).toMatch(/try again/i);
});

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://example.invalid");
  vi.stubEnv("SUPABASE_SECRET_KEY", "test-only");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test.each([{}, { deck_id: id }, { front: "changed" }, { back: "changed" }])(
  "lost response replay checks only original fields %j", async change => {
    const saved: typeof card[] = [];
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      if (init.method === "POST") {
        if (saved.length) return Response.json({ code: "23505" }, { status: 409 });
        saved.push(JSON.parse(String(init.body)));
        throw Error("lost");
      }
      if (new URL(url).searchParams.get("id") !== "eq." + id) throw Error("wrong key");
      return Response.json(saved[0]);
    });
    const save = () => createCard(id, deck, " Q ", "A ", insertCard);
    expect((await save()).error).toMatch(/confirm/i);
    expect(saved).toEqual([card]);
    saved[0] = { ...card, box: 4, ...change };
    const result = await save();
    if (Object.keys(change).length) expect(result).toMatchObject({ conflict: true });
    else expect(result.error).toBeNull();
    expect(saved).toEqual([{ ...card, box: 4, ...change }]);
  },
);

test("missing parent gives clear feedback", async () => {
  vi.stubGlobal("fetch", async () => Response.json({ code: "23503" }, { status: 409 }));
  expect((await createCard(id, deck, "Q", "A", insertCard)).error).toMatch(/deck.*exist/i);
});

test("invalid and nonexistent decks return null", async () => {
  const read = vi.fn().mockResolvedValue(null);
  expect(await getDeck("bad", read)).toBeNull();
  expect(read).not.toHaveBeenCalled();
  expect(await getDeck(deck, read)).toBeNull();
});

test("counts only selected cards across capped pages, oldest first with ID ties", async () => {
  const rows = ["a", "b", "c"].map(key => ({
    ...card, id: key, created_at: key === "a" ? "2026-01-02" : "2026-01-01",
  }));
  vi.stubGlobal("fetch", async (url: string) => {
    const { pathname, searchParams: params } = new URL(url);
    if (pathname.endsWith("/decks") && params.get("id") === "eq." + deck) {
      return Response.json([{ id: deck, name: "Bio" }]);
    }
    if (params.get("deck_id") !== "eq." + deck) throw Error("missing deck filter");
    const cursor = params.get("id")?.slice(3) ?? "";
    return Response.json(rows.filter(row => row.id > cursor).slice(0, 1));
  });
  const detail = await getDeck(deck, readDeck);
  expect(detail?.count).toBe(3);
  expect(detail?.cards.map(c => c.id)).toEqual(["b", "c", "a"]);
});

test("breaks timestamp ties by ascending ID even for reversed input", async () => {
  const first = { ...card, created_at: "2026-01-01" };
  const detail = await getDeck(deck, async () => ({
    id: deck, name: "Bio", cards: [{ ...first, id: deck }, first],
  }));
  expect(detail?.cards.map(row => row.id)).toEqual([id, deck]);
});
