// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { DeckList } from "../components/deck-list";
import Page from "../app/decks/[id]/page";
import { saveCard } from "../app/actions";
import { revalidatePath } from "next/cache";
import { readDeck, insertCard } from "../lib/server/supabase";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("../lib/server/supabase", () => ({ readDeck: vi.fn(), insertCard: vi.fn() }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });
const id = "3583c3b1-74c3-4a86-9f8a-692554cd8104";
const deck = { id, name: "Biology" };
const params = Promise.resolve({ id });

test("homepage links to the selected deck with its count", () => {
  render(<DeckList decks={[{ ...deck, count: 2 }]} />);
  expect(screen.getByRole("link", { name: /Biology/ }).getAttribute("href")).toBe("/decks/" + id);
  expect(screen.getByText("2 cards")).toBeTruthy();
});

test("empty deck invites creation and study stays unavailable", async () => {
  vi.mocked(readDeck).mockResolvedValue({ ...deck, cards: [] });
  render(await Page({ params }));
  expect(screen.getByText("0 cards")).toBeTruthy();
  expect(screen.getByText(/first card/i)).toBeTruthy();
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Study" }).disabled).toBe(true);
});

test("detail shows name, count, question, answer and box", async () => {
  const card = { id, deck_id: id, front: "Question?", back: "Answer", box: 3, created_at: null };
  vi.mocked(readDeck).mockResolvedValue({ ...deck, cards: [card] });
  render(await Page({ params }));
  for (const value of ["Biology", "1 card", "Question?", "Answer", "Box 3"]) {
    expect(screen.getByText(value)).toBeTruthy();
  }
});

test("only confirmed saves refresh both counts", async () => {
  vi.mocked(insertCard).mockResolvedValueOnce("uncertain").mockResolvedValue(undefined);
  await saveCard({ deckId: id }, id, "Q", "A");
  expect(revalidatePath).not.toHaveBeenCalled();
  await saveCard({ deckId: id }, id, "Q", "A");
  expect(revalidatePath).toHaveBeenCalledWith("/");
  expect(revalidatePath).toHaveBeenCalledWith("/decks/" + id);
});
