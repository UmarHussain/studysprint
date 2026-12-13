// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import Deck from "../app/decks/[id]/page";
import Page from "../app/decks/[id]/study/page";
import { readDeck } from "../lib/server/supabase";
import { assess } from "../app/study-actions";

vi.mock("../lib/server/supabase", () => ({ readDeck: vi.fn() }));
vi.mock("../app/study-actions", () => ({ assess: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({}) }));
afterEach(cleanup);
const id = "3583c3b1-74c3-4a86-9f8a-692554cd8104";
const params = Promise.resolve({ id });
const deck = { id, name: "Biology" };

test("direct study URL for an empty deck offers no session", async () => {
  vi.mocked(readDeck).mockResolvedValue({ ...deck, cards: [] });
  render(await Page({ params }));
  expect(screen.getByText(/add a card/i)).toBeTruthy();
  expect(screen.queryByText("Session Complete")).toBeNull();
});

test("Study links to latest deck, ordered by box, time and ID", async () => {
  const user = userEvent.setup();
  const cards = ["c", "b", "a", "d"].map(key => ({
    deck_id: id, id: key, front: key, back: "Answer", box: key === "d" ? 2 : 1,
    created_at: key === "c" ? "2026-01-02" : key === "d" ? "2025-12-31" : "2026-01-01",
  }));
  vi.mocked(readDeck).mockResolvedValueOnce({ ...deck, cards: cards.slice(0, 1) })
    .mockResolvedValue({ ...deck, cards });
  vi.mocked(assess).mockResolvedValue("saved");
  render(await Deck({ params }));
  expect(screen.getByRole("link", { name: "Study" }).getAttribute("href")).toBe("/decks/" + id + "/study");
  cleanup();
  render(await Page({ params }));
  expect(screen.getByText("Biology")).toBeTruthy();
  for (const front of ["a", "b", "c", "d"]) {
    expect(screen.getByText(front)).toBeTruthy();
    await user.click(screen.getByText("Show Answer"));
    await user.click(screen.getByText("Got it"));
  }
});
