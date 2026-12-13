import { validateCard } from "../validation/card";
import { validId } from "../validation/uuid";

export type Card = { id: string; deck_id: string; front: string; back: string; box: number };

export async function createCard(
  id: unknown, deckId: unknown, front: unknown, back: unknown,
  insert: (card: Card) => Promise<void | "uncertain" | "conflict" | "missing">,
) {
  if (!validId(id) || !validId(deckId)) return { error: "Invalid card or deck ID." };
  const parsed = validateCard(front, back);
  if (parsed.errors) return { error: parsed.errors.front ?? parsed.errors.back! };
  try {
    const result = await insert({ id, deck_id: deckId.toLowerCase(), front: parsed.front, back: parsed.back, box: 1 });
    if (result === "missing") return { error: "This deck no longer exists." };
    if (result === "uncertain") return { error: "Couldn’t confirm the save. Retry with the same question and answer." };
    if (result === "conflict") return { conflict: true, error: "Save conflict. Choose Add card again." };
    return { error: null };
  } catch {
    return { error: "Couldn’t save the card. Try again." };
  }
}

type DeckDetail = {
  id: string;
  name: string;
  cards: (Card & { created_at: string | null })[];
};

export async function getDeck(id: string, read: (id: string) => Promise<DeckDetail | null>) {
  if (!validId(id)) return null;
  const deck = await read(id.toLowerCase());
  if (!deck) return null;
  deck.cards.sort((a, b) => {
    if (a.created_at === b.created_at) return a.id.localeCompare(b.id);
    if (!a.created_at) return 1;
    if (!b.created_at) return -1;
    return a.created_at < b.created_at ? -1 : 1;
  });
  return { ...deck, count: deck.cards.length };
}
