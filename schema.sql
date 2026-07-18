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
