"use server";

import { revalidatePath } from "next/cache";
import { createDeck } from "../lib/server/decks";
import { insertDeck } from "../lib/server/supabase";

export async function saveDeck(id: string, name: string) {
  const result = await createDeck(id, name, insertDeck);
  if (!result.error) revalidatePath("/");
  return result;
}
