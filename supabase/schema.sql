create extension if not exists pgcrypto;

create table judgments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  citation text unique,
  court text not null check (court in ('SC','CA','HC')),
  year int not null,
  judge text,
  subject text,
  headnote text,
  body text,
  pdf_path text,
  created_at timestamptz default now()
);

create table legislation (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  year int,
  jurisdiction text default 'federal'
);
create table legislation_sections (
  id uuid primary key default gen_random_uuid(),
  legislation_id uuid references legislation on delete cascade,
  section_no text not null,
  heading text,
  body text not null
);

-- How one judgment treats another (followed, distinguished, overruled...)
create table citation_links (
  from_id uuid references judgments on delete cascade,
  to_id uuid references judgments on delete cascade,
  treatment text,
  primary key (from_id, to_id)
);

create table bookmarks (
  user_id uuid references auth.users on delete cascade,
  judgment_id uuid references judgments on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, judgment_id)
);

alter table judgments enable row level security;
alter table bookmarks enable row level security;
create policy "signed-in users read judgments" on judgments for select to authenticated using (true);
create policy "own bookmarks" on bookmarks for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Fictional sample rows for local testing only
insert into judgments (title, citation, court, year, subject, headnote, body) values
('Adeyemi v. Okafor (sample)', '(2020) 5 NWLR (Pt. 1717) 1', 'SC', 2020, 'Contract', 'Sample headnote.', 'Sample body text.'),
('Eze v. Nwosu (sample)', '(2021) LPELR-00001(HC)', 'HC', 2021, 'Land law', 'Sample headnote.', 'Sample body text.');
