import { expect, test, vi } from "vitest";
import { createDeck, listDecks } from "../lib/server/decks";

test.each([null, "  ", "x".repeat(81)])("server rejects invalid input %j", async value => {
  const insert = vi.fn();
  expect(await createDeck(id, value, insert)).toHaveProperty("error");
  expect(insert).not.toHaveBeenCalled();
});

test("creates two intentionally identical trimmed decks", async () => {
  const saved: string[] = [];
  const insert = async ({ name }: { name: string }) => { saved.push(name); };
  await createDeck(id, " Biology ", insert);
  await createDeck(other, "Biology", insert);
  expect(saved).toEqual(["Biology", "Biology"]);
});

test("returns a safe error after a failed insert", async () => {
  const result = await createDeck(id, "Bio", async () => { throw Error("internal"); });
  expect(result.error).toBe("Couldn’t save the deck. Try again.");
});

test("lists newest first with ascending ID ties and exact counts", async () => {
  const recent = "2026-12-13T01:00:00+00:00";
  const rows = [
    { id: "a", name: "Old", created_at: "2026-12-12T01:00:00+00:00", cards: [{ count: 1 }] },
    { id: "c", name: "Bio", created_at: recent, cards: [{ count: 0 }] },
    { id: "b", name: "Bio", created_at: recent, cards: [{ count: 3 }] },
  ];
  expect(await listDecks(async () => rows)).toEqual([
    { id: "b", name: "Bio", count: 3 },
    { id: "c", name: "Bio", count: 0 },
    { id: "a", name: "Old", count: 1 },
  ]);
  expect(await listDecks(async () => [])).toEqual([]);
});

const id = "3583c3b1-74c3-4a86-9f8a-692554cd8104";
const other = "90a6b29d-26d5-4813-99a2-b0116bb90462";

test("creates a deck with the supplied UUID and normalized name", async () => {
  const insert = vi.fn().mockResolvedValue(undefined);
  expect(await createDeck(id, " Bio ", insert)).toEqual({ error: null });
  expect(insert).toHaveBeenCalledWith({ id, name: "Bio" });
});

test.each([null, "invalid", id + " ", id.replace("-4", "-0")])("rejects malformed v4 UUID %j", async invalid => {
  const insert = vi.fn();
  expect((await createDeck(invalid, "Bio", insert)).error).toBeTruthy();
  expect(insert).not.toHaveBeenCalled();
});
