import { startSession, study } from "../lib/study";
import { expect, test, vi } from "vitest";
import { nextBox } from "../lib/server/leitner";

vi.mock("server-only", () => ({}));

test("correct in box 2 moves to 3", () => expect(nextBox(2, "got")).toBe(3));
test("correct in box 5 stays in 5", () => expect(nextBox(5, "got")).toBe(5));
test("miss in box 4 resets to 1", () => expect(nextBox(4, "missed")).toBe(1));

const cards = [3, 1, 2].map(box => ({
  id: String(box), deck_id: "deck", front: "Q", back: "A", box, created_at: null,
}));

test("boxes 3, 1, 2 start with box 1", () => {
  expect(startSession(cards).queue[0].box).toBe(1);
});

test.each([1, 2, 3, 4, 5])("both assessments in box %i", box => {
  expect(nextBox(box, "missed")).toBe(1);
  expect(nextBox(box, "got")).toBe([2, 3, 4, 5, 5][box - 1]);
});

test("each confirmed grade consumes exactly one starting card, including misses and box 5", () => {
  let session = startSession([...cards, { ...cards[0], box: 5, id: "5" }]);
  for (const box of [1, 2, 3, 5]) {
    expect(session.queue[session.outcomes.length].box).toBe(box);
    session = study(session, "reveal");
    session = study(session, "pending");
    session = study(session, "missed");
    expect(session.status).toBe("hidden");
  }
  expect(session.outcomes).toEqual(["missed", "missed", "missed", "missed"]);
  expect(session.queue).toHaveLength(4);
});


test("only pending grades can be confirmed once, failures retain progress and restart discards it", () => {
  const initial = startSession(cards);
  expect(study(initial, "got")).toEqual(initial);
  const pending = study(study(initial, "reveal"), "pending");
  expect(pending.outcomes).toEqual([]);
  const failed = study(pending, "failed");
  expect(failed.outcomes).toEqual([]);
  const saved = study(study(failed, "pending"), "got");
  expect(study(saved, "got").outcomes).toEqual(["got"]);
  const conflict = study(study(study(saved, "reveal"), "pending"), "restart");
  expect(conflict.outcomes).toEqual([]);
  expect(conflict.queue).toEqual([]);
});
