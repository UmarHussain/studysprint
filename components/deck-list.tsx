import Link from "next/link";

type Deck = { id: string; name: string; count: number };

export function DeckList({ decks }: { decks: Deck[] }) {
  if (!decks.length) {
    return <p className="border-t border-line py-6 text-muted">No decks yet. Enter a name above to create the first deck.</p>;
  }
  return (
    <ul aria-label="Shared decks" className="divide-y divide-line border-y border-line">
      {decks.map(deck => (
        <li key={deck.id}>
          <Link href={"/decks/" + deck.id} className="flex items-baseline justify-between gap-5 py-5 hover:text-accent">
            <span className="text-xl font-semibold wrap-anywhere">{deck.name}</span>
            <span className="shrink-0 text-muted tabular-nums">
              {deck.count} {deck.count === 1 ? "card" : "cards"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
