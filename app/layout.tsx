import "./globals.css";

export const metadata = { title: "Decks · StudySprint" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="mx-auto max-w-3xl px-5 pb-16 sm:px-10">
        <header className="flex items-center gap-3 py-7 text-xl font-bold tracking-tight">
          <svg aria-hidden="true" width="34" height="32" viewBox="0 0 34 32" fill="none">
            <rect x="2" y="9" width="23" height="18" rx="3" transform="rotate(-14 2 9)"
              stroke="#2456c5" strokeWidth="2" />
            <rect x="9" y="10" width="25" height="19" rx="3" fill="#2456c5" />
            <path d="M14 16h15M14 21h9" stroke="white" strokeWidth="2" />
          </svg>
          StudySprint
        </header>
        {children}
      </body>
    </html>
  );
}
