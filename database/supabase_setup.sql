-- Run this in Supabase Dashboard -> SQL Editor
-- pgcrypto is enabled by default on Supabase in the "extensions" schema
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.app_users (
    id            serial primary key,
    username      varchar(100) not null unique,
    email         varchar(255) not null unique,
    full_name     varchar(200) not null,
    password_hash text         not null,
    created_at    timestamptz  not null default now()
);

-- The API connects directly via Postgres, so lock the table from the public REST API.
alter table public.app_users enable row level security;

-- Seed an admin user: username = admin, password = Admin@123 (bcrypt hash, compatible with BCrypt.Net)
insert into public.app_users (username, email, full_name, password_hash)
values ('admin', 'admin@example.com', 'Administrator', extensions.crypt('Admin@123', extensions.gen_salt('bf', 11)))
on conflict (username) do nothing;
