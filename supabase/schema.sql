
create table public.decks (
    id uuid primary key default gen_random_uuid(),
    name text not null
        check (char_length(name) between 1 and 80),
    created_at timestamptz default now()
);

create table public.cards (
    id uuid primary key default gen_random_uuid(),
    deck_id uuid not null
        references public.decks(id) on delete cascade,
    front text not null
        check (char_length(front) between 1 and 200),
    back text not null
        check (char_length(back) between 1 and 200),
    box int not null default 1
        check (box between 1 and 5),
    created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.decks enable row level security;
alter table public.cards enable row level security;

-- Grant server-side permissions
grant select, insert on public.decks to service_role;
grant select, insert, update on public.cards to service_role;

-- Prevent direct public access
revoke all on public.decks from anon, authenticated;
revoke all on public.cards from anon, authenticated;

REVOKE TRUNCATE, REFERENCES, TRIGGER
ON TABLE public.decks, public.cards
FROM service_role;
