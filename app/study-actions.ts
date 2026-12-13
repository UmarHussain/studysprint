"use server";

import { revalidatePath } from "next/cache";
import { nextBox } from "../lib/server/leitner";
import { updateBox } from "../lib/server/supabase";
import { validId } from "../lib/validation/uuid";

export async function assess(deck: unknown, card: unknown, expected: unknown, grade: unknown) {
  if (!validId(deck) || !validId(card) || typeof expected !== "number" ||
      !Number.isInteger(expected) || expected < 1 || expected > 5 ||
      (grade !== "got" && grade !== "missed")) return "failed" as const;

  const deckId = deck.toLowerCase();
  const result = await updateBox(deckId, card.toLowerCase(), expected, nextBox(expected, grade));
  if (result === "saved") revalidatePath("/decks/" + deckId);
  return result;
}
