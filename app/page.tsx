import { DeckForm } from "../components/deck-form";
import { DeckList } from "../components/deck-list";
import { listDecks } from "../lib/server/decks";
import { readDecks } from "../lib/server/supabase";
import { saveDeck } from "./actions";

export const dynamic = "force-dynamic";

export default async function Home() {
  const decks = await listDecks(readDecks).catch(() => null);
  return (
    <main className="mt-8 sm:mt-16">
      <h1 className="mb-8 text-5xl font-bold tracking-tight">Decks</h1>
      <DeckForm save={saveDeck} />
      {decks ? <DeckList decks={decks} /> : (
        <p role="alert">Couldn’t load decks. Refresh to try again.</p>
      )}
    </main>
  );
}
