import Link from "next/link";
import { CardForm } from "../../../components/card-form";
import { getDeck } from "../../../lib/server/cards";
import { readDeck } from "../../../lib/server/supabase";
import { saveCard } from "../../actions";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deck = await getDeck(id, readDeck).catch(() => undefined);
  const home = <Link href="/" className="text-accent underline underline-offset-4">All decks</Link>;
  if (!deck) {
    return (
      <main>
        {home}
        <p role="alert" className="mt-8">
          {deck === null ? "Deck not found." : "Couldn’t load the deck. Refresh to try again."}
        </p>
      </main>
    );
  }

  return (
    <main className="mt-4">
      {home}
      <h1 className="mt-6 text-4xl font-bold tracking-tight wrap-anywhere sm:text-5xl">{deck.name}</h1>
      <div className="mt-3 flex items-center justify-between text-muted">
        <span>{deck.count} {deck.count === 1 ? "card" : "cards"}</span>
        {deck.count ? (
          <Link href={"/decks/" + deck.id + "/study"} prefetch={false}
            className="rounded-lg bg-accent px-5 py-2 font-semibold text-white hover:brightness-90">Study</Link>
        ) : (
          <button disabled className="cursor-not-allowed rounded-lg border border-line px-5 py-2">Study</button>
        )}
      </div>
      <CardForm key={deck.id} save={saveCard.bind(null, { deckId: deck.id })} />
      {!deck.count ? (
        <p className="border-t border-line py-6 text-muted">Add your first card using the question and answer fields above.</p>
      ) : (
        <ol aria-label="Cards" className="divide-y divide-line border-y border-line">
          {deck.cards.map(card => (
            <li key={card.id} className="flex items-start justify-between gap-4 py-5">
              <div className="min-w-0 whitespace-pre-wrap wrap-anywhere">
                <h2 className="text-lg font-semibold">{card.front}</h2>
                <p className="mt-1 text-muted">{card.back}</p>
              </div>
              <span className="shrink-0 rounded bg-accent/10 px-2 py-1 text-sm font-semibold text-accent">
                Box {card.box}
              </span>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
