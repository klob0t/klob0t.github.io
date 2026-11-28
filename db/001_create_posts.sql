CREATE TABLE IF NOT EXISTS public.posts (
    slug text PRIMARY KEY,
    title text NOT NULL,
    date date NOT NULL DEFAULT CURRENT_DATE,
    tags text[] NOT NULL DEFAULT '{}',
    markdown text NOT NULL
);
