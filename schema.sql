-- One-time rename of the legacy "shop" naming to "listing" across the schema.
-- Guarded so re-running this script (it runs idempotently on every deploy)
-- is a no-op once the rename has already happened, and so a fresh database
-- (which never had the old names) just skips straight to the `create table
-- if not exists listings ...` statements below.
do $$
begin
  if to_regclass('public.shops') is not null and to_regclass('public.listings') is null then
    alter table shops rename to listings;
  end if;
  if to_regclass('public.shop_images') is not null and to_regclass('public.listing_images') is null then
    alter table shop_images rename to listing_images;
  end if;
  if to_regclass('public.shop_hours') is not null and to_regclass('public.listing_hours') is null then
    alter table shop_hours rename to listing_hours;
  end if;
  if to_regclass('public.shop_brands') is not null and to_regclass('public.listing_brands') is null then
    alter table shop_brands rename to listing_brands;
  end if;
  if to_regclass('public.shop_categories') is not null and to_regclass('public.listing_categories') is null then
    alter table shop_categories rename to listing_categories;
  end if;
  if to_regclass('public.shop_markets') is not null and to_regclass('public.listing_markets') is null then
    alter table shop_markets rename to listing_markets;
  end if;
  if to_regclass('public.shop_malls') is not null and to_regclass('public.listing_malls') is null then
    alter table shop_malls rename to listing_malls;
  end if;

  if exists (select 1 from information_schema.columns where table_name = 'listing_images' and column_name = 'shop_id') then
    alter table listing_images rename column shop_id to listing_id;
  end if;
  if exists (select 1 from information_schema.columns where table_name = 'listing_hours' and column_name = 'shop_id') then
    alter table listing_hours rename column shop_id to listing_id;
  end if;
  if exists (select 1 from information_schema.columns where table_name = 'listing_brands' and column_name = 'shop_id') then
    alter table listing_brands rename column shop_id to listing_id;
  end if;
  if exists (select 1 from information_schema.columns where table_name = 'listing_categories' and column_name = 'shop_id') then
    alter table listing_categories rename column shop_id to listing_id;
  end if;
  if exists (select 1 from information_schema.columns where table_name = 'listing_markets' and column_name = 'shop_id') then
    alter table listing_markets rename column shop_id to listing_id;
  end if;
  if exists (select 1 from information_schema.columns where table_name = 'listing_malls' and column_name = 'shop_id') then
    alter table listing_malls rename column shop_id to listing_id;
  end if;
  if exists (select 1 from information_schema.columns where table_name = 'enquiries' and column_name = 'shop_id') then
    alter table enquiries rename column shop_id to listing_id;
  end if;
  if exists (select 1 from information_schema.columns where table_name = 'reviews' and column_name = 'shop_id') then
    alter table reviews rename column shop_id to listing_id;
  end if;
end $$;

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

create table if not exists listings (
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

create table if not exists listing_images (
    id serial primary key,
    listing_id integer not null references listings(id) on delete cascade,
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

alter table listings add column if not exists market_id integer references markets(id);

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

alter table listings add column if not exists status text not null default 'A';
alter table listings drop constraint if exists shops_status_check;
alter table listings add constraint shops_status_check check (status in ('A', 'D'));

alter table categories add column if not exists status text not null default 'A';
alter table categories drop constraint if exists categories_status_check;
alter table categories add constraint categories_status_check check (status in ('A', 'D'));

alter table markets add column if not exists status text not null default 'A';
alter table markets drop constraint if exists markets_status_check;
alter table markets add constraint markets_status_check check (status in ('A', 'D'));

alter table listings add column if not exists views_count integer not null default 0;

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

alter table listings add column if not exists user_id integer references users(id) on delete set null;

alter table listings drop constraint if exists shops_status_check;
alter table listings add constraint shops_status_check check (status in ('A', 'D', 'P'));

create table if not exists listing_hours (
    id serial primary key,
    listing_id integer not null references listings(id) on delete cascade,
    day_of_week smallint not null check (day_of_week between 1 and 7),
    is_closed boolean not null default false,
    opens_at time,
    closes_at time,
    unique (listing_id, day_of_week)
);

create table if not exists listing_brands (
    listing_id integer not null references listings(id) on delete cascade,
    brand_id integer not null references brands(id) on delete cascade,
    primary key (listing_id, brand_id)
);

create table if not exists search_logs (
    id serial primary key,
    keyword text not null,
    ip_address text,
    created_at timestamptz not null default now()
);

alter table search_logs add column if not exists location text;

create table if not exists listing_categories (
    listing_id integer not null references listings(id) on delete cascade,
    category_id integer not null references categories(id) on delete cascade,
    primary key (listing_id, category_id)
);

create table if not exists listing_markets (
    listing_id integer not null references listings(id) on delete cascade,
    market_id integer not null references markets(id) on delete cascade,
    primary key (listing_id, market_id)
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

create table if not exists listing_malls (
    listing_id integer not null references listings(id) on delete cascade,
    mall_id integer not null references malls(id) on delete cascade,
    primary key (listing_id, mall_id)
);

insert into listing_categories (listing_id, category_id)
select id, category_id from listings where category_id is not null
on conflict do nothing;

insert into listing_markets (listing_id, market_id)
select id, market_id from listings where market_id is not null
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

alter table listings add column if not exists area text;
alter table listings add column if not exists landmark text;
alter table listings add column if not exists website text;

alter table listings add column if not exists brif_description text;
alter table listings add column if not exists sevices text;
alter table listings add column if not exists contactperson text;

create table if not exists enquiries (
    id serial primary key,
    listing_id integer not null references listings(id) on delete cascade,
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
    listing_id integer not null references listings(id) on delete cascade,
    user_id integer not null references users(id) on delete cascade,
    rating smallint not null check (rating between 1 and 5),
    comment text,
    status text not null default 'P' check (status in ('A', 'P', 'D')),
    created_at timestamptz not null default now(),
    unique (listing_id, user_id)
);

create table if not exists advertisements (
    id serial primary key,
    title text not null,
    banner_image text,
    link_url text,
    display_position text not null check (display_position in ('homepage_top', 'homepage_sidebar', 'listings_page')),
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

-- The display_position check constraint originally allowed 'shops_listing';
-- widen it to also accept the renamed 'listings_page' value so existing rows
-- using the old value (if any) still satisfy the constraint, then migrate them.
do $$
begin
  alter table advertisements drop constraint if exists advertisements_display_position_check;
  alter table advertisements add constraint advertisements_display_position_check
    check (display_position in ('homepage_top', 'homepage_sidebar', 'shops_listing', 'listings_page'));
  update advertisements set display_position = 'listings_page' where display_position = 'shops_listing';
  alter table advertisements drop constraint if exists advertisements_display_position_check;
  alter table advertisements add constraint advertisements_display_position_check
    check (display_position in ('homepage_top', 'homepage_sidebar', 'listings_page'));
end $$;

create table if not exists jobs (
    id serial primary key,
    user_id integer not null references users(id) on delete cascade,
    title text not null,
    slug text unique not null,
    description text,
    skills_required text,
    experience text,
    positions integer not null default 1,
    location text,
    status text not null default 'P' check (status in ('A', 'P', 'D')),
    job_status text not null default 'open' check (job_status in ('open', 'closed')),
    views_count integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table jobs add column if not exists views_count integer not null default 0;

create table if not exists job_applications (
    id serial primary key,
    job_id integer not null references jobs(id) on delete cascade,
    name text not null,
    email text not null,
    phone text not null,
    message text,
    resume_url text,
    created_at timestamptz not null default now()
);

alter table job_applications add column if not exists resume_url text;
