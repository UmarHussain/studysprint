import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createDeck, listDecks } from "../lib/server/decks";
import { insertDeck, readDecks } from "../lib/server/supabase";

vi.mock("server-only", () => ({}));

const id = "3583c3b1-74c3-4a86-9f8a-692554cd8104";
const other = "90a6b29d-26d5-4813-99a2-b0116bb90462";
const saved = new Map<string, string>();

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://example.invalid");
  vi.stubEnv("SUPABASE_SECRET_KEY", "test-only");
  vi.stubGlobal("fetch", mockDatabase);
});

afterEach(() => {
  saved.clear();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

async function mockDatabase(url: string, init: RequestInit) {
  if (init.method === "POST") {
    const deck = JSON.parse(String(init.body));
    if (saved.has(deck.id)) {
      return Response.json({ code: "23505", message: "duplicate key" }, { status: 409 });
    }
    saved.set(deck.id, deck.name);
    return new Response(null, { status: 201 });
  }
  const key = new URL(url).searchParams.get("id")?.slice(3);
  return Response.json({ name: key && saved.get(key) });
}

test("same ID and normalized name replay succeeds with one persisted deck", async () => {
  expect(await createDeck(id, "Bio", insertDeck)).toEqual({ error: null });
  expect(await createDeck(id, " Bio ", insertDeck)).toEqual({ error: null });
  expect([...saved]).toEqual([[id, "Bio"]]);
});

test("same UUID with another name reports conflict and never overwrites", async () => {
  saved.set(id, "Math");
  const result = await createDeck(id, "Bio", insertDeck);
  expect(result.error).toMatch(/conflict/i);
  expect([...saved]).toEqual([[id, "Math"]]);
});

test("different UUIDs permit intentional duplicate names", async () => {
  await createDeck(id, "Bio", insertDeck);
  await createDeck(other, "Bio", insertDeck);
  expect([...saved]).toEqual([[id, "Bio"], [other, "Bio"]]);
});

test("lost response after persistence allows manual replay without another deck", async () => {
  const network = vi.fn(mockDatabase).mockImplementationOnce(async (url, init) => {
    await mockDatabase(url, init);
    throw new TypeError("Lost response");
  });
  vi.stubGlobal("fetch", network);
  const result = await createDeck(id, " Bio ", insertDeck);
  expect(result.error).toMatch(/confirm/i);
  expect(network).toHaveBeenCalledTimes(1);
  expect([...saved]).toEqual([[id, "Bio"]]);
  expect(await createDeck(id, "Bio", insertDeck)).toEqual({ error: null });
  expect([...saved]).toEqual([[id, "Bio"]]);
});

function row(n: number) {
  return {
    id: String(n).padStart(4, "0"),
    name: "Deck " + n,
    created_at: n === 3 ? "2026-12-14T00:00:00+00:00" : "2026-12-13T00:00:00+00:00",
    cards: [{ count: n }],
  };
}

function servePages(rows: ReturnType<typeof row>[], cap: number, concurrent = false) {
  let calls = 0;
  vi.stubGlobal("fetch", async (url: string) => {
    const params = new URL(url).searchParams;
    if (++calls > 5) throw Error("Pagination did not terminate");
    if (calls === 2 && concurrent) rows.unshift(row(0));
    const after = params.get("id")?.slice(3) ?? "";
    const offset = Number(params.get("offset"));
    const size = Math.min(cap, Number(params.get("limit") ?? cap));
    const matches = rows.filter(r => r.id > after);
    if (params.get("order") === "id.asc") {
      matches.sort((a, b) => a.id.localeCompare(b.id));
    }
    return Response.json(matches.slice(offset, offset + size));
  });
}

test("a reduced API cap still returns all decks with counts, newest first and ID ties", async () => {
  servePages([row(3), row(1), row(2)], 1);
  expect(await listDecks(readDecks)).toEqual([
    { id: "0003", name: "Deck 3", count: 3 },
    { id: "0001", name: "Deck 1", count: 1 },
    { id: "0002", name: "Deck 2", count: 2 },
  ]);
});

test("inserting before the page boundary never repeats a deck or skips original rows", async () => {
  const original = Array.from({ length: 502 }, (_, index) => row(index + 1));
  servePages([...original], 500, true);
  const decks = await listDecks(readDecks);
  expect(decks.map(d => d.id).sort()).toEqual(original.map(d => d.id));
});
