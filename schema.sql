create table if not exists categories (
    id serial primary key,
    name text not null unique
);

-- insert into categories (name) values
--     ('Government Office'),
--     ('Post Office'),
--     ('Bank'),
--     ('Police Station'),
--     ('Court')
-- on conflict do nothing;

create table if not exists shops (
    id serial primary key,
    name text not null,
    slug text unique not null,
    description text,
    category_id integer references categories(id),
    address text,
    city text,
    state text default 'Bihar',
    pincode text,
    phone text,
    email text,
    opening_time time,
    closing_time time,
    days_open text,
    meta_title text,
    meta_description text,
    meta_keywords text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists admin_users (
    id serial primary key,
    username text unique not null,
    password_hash text not null,
    created_at timestamptz not null default now()
);

create table if not exists shop_images (
    id serial primary key,
    shop_id integer not null references shops(id) on delete cascade,
    image_url text not null,
    alt_text text,
    is_primary boolean not null default false,
    created_at timestamptz not null default now()
);

create table if not exists markets (
    id serial primary key,
    name text not null,
    about_us text,
    address text,
    city text,
    state text default 'Bihar',
    pincode text,
    mobile_number text,
    banner_image text,
    meta_title text,
    meta_description text,
    meta_keywords text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table markets add column if not exists banner_image text;
alter table markets add column if not exists meta_title text;
alter table markets add column if not exists meta_description text;
alter table markets add column if not exists meta_keywords text;

alter table shops add column if not exists market_id integer references markets(id);

alter table categories add column if not exists slug text;
update categories set slug = trim(both '-' from regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')) where slug is null;
update categories c set slug = c.slug || '-' || sub.rn
from (select id, row_number() over (partition by slug order by id) as rn from categories) sub
where sub.id = c.id and sub.rn > 1;
alter table categories alter column slug set not null;
create unique index if not exists categories_slug_key on categories(slug);

alter table markets add column if not exists slug text;
update markets set slug = trim(both '-' from regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')) where slug is null;
update markets m set slug = m.slug || '-' || sub.rn
from (select id, row_number() over (partition by slug order by id) as rn from markets) sub
where sub.id = m.id and sub.rn > 1;
alter table markets alter column slug set not null;
create unique index if not exists markets_slug_key on markets(slug);

create table if not exists brands (
    id serial primary key,
    name text not null,
    slug text unique not null,
    image text,
    about text,
    status text not null default 'A' check (status in ('A', 'D')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table brands drop constraint if exists brands_status_check;
update brands set status = 'A' where status = 'active';
update brands set status = 'D' where status = 'inactive';
alter table brands alter column status set default 'A';
alter table brands add constraint brands_status_check check (status in ('A', 'D'));

alter table shops add column if not exists status text not null default 'A';
alter table shops drop constraint if exists shops_status_check;
alter table shops add constraint shops_status_check check (status in ('A', 'D'));

alter table categories add column if not exists status text not null default 'A';
alter table categories drop constraint if exists categories_status_check;
alter table categories add constraint categories_status_check check (status in ('A', 'D'));

alter table markets add column if not exists status text not null default 'A';
alter table markets drop constraint if exists markets_status_check;
alter table markets add constraint markets_status_check check (status in ('A', 'D'));

alter table shops add column if not exists views_count integer not null default 0;

alter table categories add column if not exists meta_title text;
alter table categories add column if not exists meta_description text;
alter table categories add column if not exists meta_keywords text;

alter table brands add column if not exists meta_title text;
alter table brands add column if not exists meta_description text;
alter table brands add column if not exists meta_keywords text;

create table if not exists users (
    id serial primary key,
    name text not null,
    email text unique not null,
    phone text,
    password_hash text not null,
    created_at timestamptz not null default now()
);

alter table shops add column if not exists user_id integer references users(id) on delete set null;

alter table shops drop constraint if exists shops_status_check;
alter table shops add constraint shops_status_check check (status in ('A', 'D', 'P'));

create table if not exists shop_hours (
    id serial primary key,
    shop_id integer not null references shops(id) on delete cascade,
    day_of_week smallint not null check (day_of_week between 1 and 7),
    is_closed boolean not null default false,
    opens_at time,
    closes_at time,
    unique (shop_id, day_of_week)
);

create table if not exists shop_brands (
    shop_id integer not null references shops(id) on delete cascade,
    brand_id integer not null references brands(id) on delete cascade,
    primary key (shop_id, brand_id)
);

create table if not exists search_logs (
    id serial primary key,
    keyword text not null,
    ip_address text,
    created_at timestamptz not null default now()
);

alter table search_logs add column if not exists location text;

create table if not exists shop_categories (
    shop_id integer not null references shops(id) on delete cascade,
    category_id integer not null references categories(id) on delete cascade,
    primary key (shop_id, category_id)
);

create table if not exists shop_markets (
    shop_id integer not null references shops(id) on delete cascade,
    market_id integer not null references markets(id) on delete cascade,
    primary key (shop_id, market_id)
);

-- The old `malls` table (mid/mallName/... camelCase columns) predates this
-- feature and is unused by the app. Rename it aside instead of dropping it,
-- so any manually-added rows aren't lost, then create the real table below.
-- Guarded so re-running this script (schema.sql runs idempotently on every
-- deploy) doesn't try to rename the new `malls` table on top of itself.
do $$
begin
  if to_regclass('public.malls') is not null and to_regclass('public.malls_legacy') is null then
    alter table malls rename to malls_legacy;
  end if;
end $$;

create table if not exists malls (
    id serial primary key,
    name text not null,
    slug text unique not null,
    about_us text,
    address text,
    city text,
    state text default 'Bihar',
    pincode text,
    mobile_number text,
    banner_image text,
    meta_title text,
    meta_description text,
    meta_keywords text,
    status text not null default 'A' check (status in ('A', 'D')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists shop_malls (
    shop_id integer not null references shops(id) on delete cascade,
    mall_id integer not null references malls(id) on delete cascade,
    primary key (shop_id, mall_id)
);

insert into shop_categories (shop_id, category_id)
select id, category_id from shops where category_id is not null
on conflict do nothing;

insert into shop_markets (shop_id, market_id)
select id, market_id from shops where market_id is not null
on conflict do nothing;

create table if not exists states (
    sid serial primary key,
    statename text not null,
    status text not null default 'A' check (status in ('A', 'D'))
);

create table if not exists citys (
    cid serial primary key,
    cityName text not null,
    stateId integer,
    status text not null default 'A' check (status in ('A', 'D'))
);

alter table shops add column if not exists area text;
alter table shops add column if not exists landmark text;
alter table shops add column if not exists website text;

alter table shops add column if not exists brif_description text;
alter table shops add column if not exists sevices text;
alter table shops add column if not exists contactperson text;

create table if not exists enquiries (
    id serial primary key,
    shop_id integer not null references shops(id) on delete cascade,
    name text not null,
    email text not null,
    mobile text not null,
    city text,
    comment text,
    status text not null default 'P' check (status in ('A', 'P', 'D')),
    created_at timestamptz not null default now()
);

create table if not exists reviews (
    id serial primary key,
    shop_id integer not null references shops(id) on delete cascade,
    user_id integer not null references users(id) on delete cascade,
    rating smallint not null check (rating between 1 and 5),
    comment text,
    status text not null default 'P' check (status in ('A', 'P', 'D')),
    created_at timestamptz not null default now(),
    unique (shop_id, user_id)
);

create table if not exists advertisements (
    id serial primary key,
    title text not null,
    banner_image text,
    link_url text,
    display_position text not null check (display_position in ('homepage_top', 'homepage_sidebar', 'shops_listing')),
    start_date date not null,
    end_date date not null,
    contact_name text,
    contact_email text,
    contact_phone text,
    status text not null default 'P' check (status in ('A', 'P', 'D')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table advertisements add column if not exists link_url text;
-- Contact fields are only meaningful for public "Advertise With Us" submissions;
-- admin-created ads have no submitter, so these can't stay NOT NULL.
alter table advertisements alter column contact_name drop not null;
alter table advertisements alter column contact_email drop not null;
