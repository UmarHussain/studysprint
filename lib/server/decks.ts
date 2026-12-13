import { validateDeckName } from "../validation/deck";

export type DeckRequest = { id: string; name: string };

export async function createDeck(
  id: unknown,
  value: unknown,
  insert: (deck: DeckRequest) => Promise<void | "conflict" | "uncertain">,
) {
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (typeof id !== "string" || !uuid.test(id)) return { error: "Invalid deck ID." };
  const parsed = validateDeckName(typeof value === "string" ? value : "");
  if (parsed.name === undefined) return { error: parsed.error };
  try {
    const outcome = await insert({ id, name: parsed.name });
    if (outcome === "uncertain") {
      return { error: "Couldn’t confirm the save. Try again with the same name." };
    }
    if (outcome === "conflict") {
      return { conflict: true, error: "Deck ID conflict. Submit again to use a new ID." };
    }
  } catch {
    return { error: "Couldn’t save the deck. Try again." };
  }
  return { error: null };
}

type DeckRow = {
  id: string;
  name: string;
  created_at: string | null;
  cards: { count: number }[];
};

export async function listDecks(read: () => Promise<DeckRow[]>) {
  const rows = await read();
  return rows.sort((a, b) => {
    // Supabase returns UTC timestamps with microseconds. Date loses sub-millisecond precision.
    const left = a.created_at ?? "";
    const right = b.created_at ?? "";
    if (left === right) return a.id.localeCompare(b.id);
    return left > right ? -1 : 1;
  }).map(({ id, name, cards }) => ({ id, name, count: cards[0].count }));
}
