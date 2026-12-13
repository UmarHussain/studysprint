import Link from "next/link";
import { Study } from "../../../../components/study";
import { getDeck } from "../../../../lib/server/cards";
import { readDeck } from "../../../../lib/server/supabase";
import { assess } from "../../../study-actions";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deck = await getDeck(id, readDeck).catch(() => undefined);
  return (
    <main className="mt-4">
      <Link href={deck ? "/decks/" + deck.id : "/"} className="text-accent underline underline-offset-4">
        {deck ? "Back to Deck" : "All decks"}
      </Link>
      {!deck ? (
        <p role="alert" className="mt-8">
          {deck === null ? "Deck not found." : "Couldn’t load the deck. Refresh to try again."}
        </p>
      ) : (
        <>
          <h1 className="mt-6 text-3xl font-bold tracking-tight wrap-anywhere sm:text-4xl">{deck.name}</h1>
          {deck.count ? <Study key={deck.id} cards={deck.cards} save={assess} /> : (
            <p className="mt-6">Add a card to this deck before studying.</p>
          )}
        </>
      )}
    </main>
  );
}
