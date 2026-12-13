import "server-only";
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
