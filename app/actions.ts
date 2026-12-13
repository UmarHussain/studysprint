"use server";

import { revalidatePath } from "next/cache";
import { createDeck } from "../lib/server/decks";
import { insertDeck, insertCard } from "../lib/server/supabase";
import { createCard } from "../lib/server/cards";

export async function saveCard({ deckId }: { deckId: string }, id: string, front: string, back: string) {
  const result = await createCard(id, deckId, front, back, insertCard);
  if (!result.error) {
    revalidatePath("/");
    revalidatePath("/decks/" + deckId.toLowerCase());
  }
  return result;
}

export async function saveDeck(id: string, name: string) {
  const result = await createDeck(id, name, insertDeck);
  if (!result.error) revalidatePath("/");
  return result;
}
