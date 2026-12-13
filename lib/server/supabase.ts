import "server-only";
import type { Card } from "./cards";
import { createClient } from "@supabase/supabase-js";
import type { DeckRequest } from "./decks";

function database() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Database configuration unavailable.");
  return createClient(url, key, {
    db: { retry: false },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export async function insertDeck(deck: DeckRequest) {
  const client = database();
  const { error, status } = await client.from("decks").insert(deck);
  if (!error) return;
  if (!status || status >= 500 || status === 408) return "uncertain" as const;
  if (error.code !== "23505") throw new Error("Insert failed.");

  const { data, error: lookupError } = await client.from("decks")
    .select("name").eq("id", deck.id).single();
  if (lookupError) return "uncertain" as const;
  if (data.name !== deck.name) return "conflict" as const;
}

export async function readDecks() {
  const client = database();
  const rows = [];
  let cursor: string | undefined;
  for (;;) {
    const query = client.from("decks")
      .select("id,name,created_at,cards(count)")
      .order("id")
      .limit(500);
    if (cursor) query.gt("id", cursor);
    const { data, error } = await query;
    if (error) throw new Error("Read failed.");
    if (!data.length) return rows;
    rows.push(...data);
    cursor = data[data.length - 1].id;
  }
}
export async function insertCard(card: Card) {
  const client = database();
  const { error, status } = await client.from("cards").insert(card);
  if (!error) return;
  if (!status || status >= 500 || status === 408) return "uncertain" as const;
  if (error.code === "23503") return "missing" as const;
  if (error.code !== "23505") throw new Error("Insert failed.");

  const { data, error: lookupError } = await client.from("cards")
    .select("deck_id,front,back").eq("id", card.id).single();
  if (lookupError) return "uncertain" as const;
  if (data.deck_id !== card.deck_id || data.front !== card.front || data.back !== card.back) {
    return "conflict" as const;
  }
}

export async function readDeck(id: string) {
  const client = database();
  const { data: deck, error } = await client.from("decks").select("id,name").eq("id", id).maybeSingle();
  if (error) throw new Error("Deck read failed.");
  if (!deck) return null;

  const cards = [];
  let cursor: string | undefined;
  for (;;) {
    const query = client.from("cards").select("id,deck_id,front,back,box,created_at")
      .eq("deck_id", id).order("id").limit(500);
    if (cursor) query.gt("id", cursor);
    const { data, error } = await query;
    if (error) throw new Error("Card read failed.");
    if (!data.length) return { ...deck, cards };
    cards.push(...data);
    cursor = data[data.length - 1].id;
  }
}

// Expected-box matching cannot guarantee exactly-once grading. A concurrent write
// may leave the box unchanged or move it away and back before this update.
export async function updateBox(deckId: string, cardId: string, expected: number, box: number) {
  const { data, error, status } = await database().from("cards").update({ box })
    .eq("deck_id", deckId).eq("id", cardId).eq("box", expected)
    .select("id,box").maybeSingle();
  if (error) {
    return status >= 400 && status < 500 && status !== 408 ? "failed" as const : "uncertain" as const;
  }
  if (!data) return "conflict" as const;
  return data.id === cardId && data.box === box ? "saved" as const : "uncertain" as const;
}
